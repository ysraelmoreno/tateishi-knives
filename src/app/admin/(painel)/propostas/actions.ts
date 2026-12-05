"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { first } from "@/lib/db";
import { getDb, getEnv } from "@/lib/env";
import {
  createProposal,
  deleteDraft,
  setProposalStatus,
  updateDraft,
} from "@/lib/proposals/repo";
import { PROPOSAL_STATUS, ProposalInputSchema, type ProposalStatus } from "@/lib/proposals/schema";
import { dropProposalPdf } from "@/lib/proposals/storage";
import { setQuoteStatus } from "@/lib/quotes/admin-repo";
import { quotesKey } from "@/lib/quotes/key";
import { fieldErrors } from "@/lib/quotes/schema";

export type ProposalResult<T = object> = ({ ok: true } & T) | { ok: false; erro: string; campos?: Record<string, string> };

const SEM_CHAVE = { ok: false, erro: "Chave dos dados (QUOTES_KEY) ausente: nada foi salvo." } as const;
const SUMIU = { ok: false, erro: "Essa proposta não existe mais. Recarregue a página." } as const;

const validId = (id: unknown): id is string => typeof id === "string" && id.length > 0 && id.length <= 120;

// Layout: Início/menus; e as telas de propostas e orçamentos.
const revalidate = () => revalidatePath("/admin", "layout");

/** Cria (id null) ou atualiza um rascunho. */
export async function saveProposal(
  id: string | null,
  quoteId: string | null,
  raw: unknown,
): Promise<ProposalResult<{ id: string; numero?: number }>> {
  await requireAdmin();
  const parsed = ProposalInputSchema.safeParse(raw);
  if (!parsed.success) {
    const campos = fieldErrors(parsed.error);
    // Erro dentro de uma faca: aponta o campo exato (itens.0.valor) para o formulário marcar.
    for (const i of parsed.error.issues) if (i.path[0] === "itens" && i.path.length > 1) campos[i.path.join(".")] ??= i.message;
    return { ok: false, erro: "Confira os campos marcados.", campos };
  }
  const key = await quotesKey();
  if (!key) return SEM_CHAVE;
  const db = getDb();
  if (id) {
    if (!validId(id)) return SUMIU;
    if (!(await updateDraft(db, key, id, parsed.data)))
      return { ok: false, erro: "Essa proposta já foi enviada. Para mudar, toque em “Editar de novo”." };
    revalidate();
    return { ok: true, id };
  }
  if (quoteId !== null && (!validId(quoteId) || !(await first(db, "SELECT 1 FROM quotes WHERE id = ?", quoteId))))
    return { ok: false, erro: "O orçamento dessa proposta não existe mais." };
  const r = await createProposal(db, key, parsed.data, quoteId);
  revalidate();
  return { ok: true, id: r.id, numero: r.numero };
}

export async function changeProposalStatus(id: string, status: string): Promise<ProposalResult> {
  await requireAdmin();
  if (!validId(id) || !(PROPOSAL_STATUS as readonly string[]).includes(status)) return { ok: false, erro: "Situação inválida." };
  const db = getDb();
  const st = status as ProposalStatus;
  if (!(await setProposalStatus(db, id, st))) return { ok: false, erro: "Essa mudança não vale para a proposta agora. Recarregue a página." };
  if (st === "rascunho") await dropProposalPdf(getEnv().MEDIA, id).catch(() => {});
  if (st === "aceita") {
    const q = await first<{ quote_id: string | null }>(db, "SELECT quote_id FROM proposals WHERE id = ?", id);
    if (q?.quote_id) await setQuoteStatus(db, q.quote_id, "fechado");
  }
  revalidate();
  return { ok: true };
}

export async function removeDraft(id: string): Promise<ProposalResult> {
  await requireAdmin();
  if (!validId(id) || !(await deleteDraft(getDb(), id))) return { ok: false, erro: "Só dá para excluir rascunho." };
  revalidate();
  return { ok: true };
}
