import { all, first, run } from "@/lib/db";
import { QUOTE_STATUS, type QuoteStatus } from "./schema";

// Orçamentos do painel (T16). Quem chama (orcamentos/actions.ts) faz requireAdmin().

export type QuoteRow = {
  id: string;
  created_at: string;
  updated_at: string;
  status: QuoteStatus;
  nome: string;
  whatsapp: string;
  email: string;
  cidade: string;
  uf: string;
  tipo: string;
  uso: string;
  comprimento: string;
  aco: string;
  cabo: string;
  personalizacao: string;
  faixa: string;
  prazo: string;
  referencias: string;
  mensagem: string;
  contato_pref: string;
  faca_ref: string | null;
  nota: string;
};

export const NOTA_MAX = 2000;

export const isQuoteStatus = (s: unknown): s is QuoteStatus =>
  typeof s === "string" && (QUOTE_STATUS as readonly string[]).includes(s);

/** Mais novo primeiro; `status` filtra. */
export function listQuotes(db: D1Database, status?: QuoteStatus): Promise<QuoteRow[]> {
  return status
    ? all<QuoteRow>(db, "SELECT * FROM quotes WHERE status = ? ORDER BY created_at DESC, id", status)
    : all<QuoteRow>(db, "SELECT * FROM quotes ORDER BY created_at DESC, id");
}

export async function countQuotesByStatus(db: D1Database): Promise<Record<QuoteStatus, number>> {
  const rows = await all<{ status: QuoteStatus; n: number }>(
    db,
    "SELECT status, COUNT(*) AS n FROM quotes GROUP BY status",
  );
  const out = Object.fromEntries(QUOTE_STATUS.map((s) => [s, 0])) as Record<QuoteStatus, number>;
  for (const r of rows) if (isQuoteStatus(r.status)) out[r.status] = r.n;
  return out;
}

export const getQuote = (db: D1Database, id: string) => first<QuoteRow>(db, "SELECT * FROM quotes WHERE id = ?", id);

const touch = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')";

export async function setQuoteStatus(db: D1Database, id: string, status: string) {
  if (!isQuoteStatus(status)) throw new Error(`Status inválido: ${status}`);
  await run(db, `UPDATE quotes SET status = ?, ${touch} WHERE id = ?`, status, id);
}

export async function setQuoteNote(db: D1Database, id: string, nota: string) {
  if (typeof nota !== "string" || nota.length > NOTA_MAX) throw new Error(`Nota com mais de ${NOTA_MAX} caracteres`);
  await run(db, `UPDATE quotes SET nota = ?, ${touch} WHERE id = ?`, nota, id);
}
