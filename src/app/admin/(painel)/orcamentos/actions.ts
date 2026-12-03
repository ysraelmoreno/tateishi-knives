"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { first } from "@/lib/db";
import { quotesKey } from "@/lib/quotes/key";
import { isQuoteStatus, NOTA_MAX, setQuoteNote, setQuoteStatus } from "@/lib/quotes/admin-repo";
import { getDb } from "@/lib/env";

export type QuoteResult = { ok: true } | { ok: false; erro: string };

const NOT_FOUND: QuoteResult = { ok: false, erro: "Esse orçamento não existe mais. Recarregue a página." };

async function exists(id: unknown) {
  return typeof id === "string" && id.length <= 120 && !!(await first(getDb(), "SELECT 1 FROM quotes WHERE id = ?", id));
}

// Layout: o selo de novos do menu e o Início contam por status.
const revalidate = () => revalidatePath("/admin", "layout");

export async function changeQuoteStatus(id: string, status: string): Promise<QuoteResult> {
  await requireAdmin();
  if (!isQuoteStatus(status)) return { ok: false, erro: "Situação inválida." };
  if (!(await exists(id))) return NOT_FOUND;
  await setQuoteStatus(getDb(), id, status);
  revalidate();
  return { ok: true };
}

export async function saveQuoteNote(id: string, nota: string): Promise<QuoteResult> {
  await requireAdmin();
  if (typeof nota !== "string") return { ok: false, erro: "Nota inválida." };
  const texto = nota.trim();
  if (texto.length > NOTA_MAX) return { ok: false, erro: `Use no máximo ${NOTA_MAX} caracteres.` };
  if (!(await exists(id))) return NOT_FOUND;
  const key = await quotesKey();
  if (!key) return { ok: false, erro: "Chave dos orçamentos ausente (QUOTES_KEY). A nota não foi salva." };
  await setQuoteNote(getDb(), key, id, texto);
  revalidate();
  return { ok: true };
}
