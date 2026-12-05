"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { first } from "@/lib/db";
import { getDb, getEnv } from "@/lib/env";
import { proposalPdf } from "@/lib/proposals/pdf";
import {
  createProposal,
  deleteDraft,
  getProposal,
  markSent,
  setProposalStatus,
  updateDraft,
} from "@/lib/proposals/repo";
import { PROPOSAL_STATUS, ProposalInputSchema, type ProposalStatus } from "@/lib/proposals/schema";
import { dropProposalPdf, storeProposalPdf } from "@/lib/proposals/storage";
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
): Promise<ProposalResult<{ id: string }>> {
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
  return { ok: true, id: r.id };
}

/** Rascunho → enviada: cria o link público e guarda o PDF (cifrado) no R2. */
export async function sendProposal(id: string): Promise<ProposalResult> {
  await requireAdmin();
  if (!validId(id)) return SUMIU;
  const key = await quotesKey();
  if (!key) return SEM_CHAVE;
  const db = getDb();
  const token = await markSent(db, key, id);
  if (!token) return { ok: false, erro: "Não deu para enviar: a proposta não é mais rascunho ou não abriu." };
  const p = await getProposal(db, key, id);
  if (p) {
    try {
      await storeProposalPdf(getEnv().MEDIA, key, id, await proposalPdf(p));
    } catch (err) {
      // O download gera de novo se o PDF não estiver no R2.
      console.error("proposta: falha ao guardar PDF", err instanceof Error ? err.message : err);
    }
    // Orçamento novo que recebeu proposta passa a respondido.
    if (p.quote_id) await db.prepare("UPDATE quotes SET status = 'respondido', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND status = 'novo'").bind(p.quote_id).run();
  }
  revalidate();
  return { ok: true };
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
