import { all, first, run } from "@/lib/db";
import { decryptRow, encryptField, encryptRow, isEncrypted } from "./crypto";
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
  /** Quantas fotos de referência (photos.ts). */
  fotos: number;
};

export const NOTA_MAX = 2000;

export const isQuoteStatus = (s: unknown): s is QuoteStatus =>
  typeof s === "string" && (QUOTE_STATUS as readonly string[]).includes(s);

/** Orçamentos por página na lista do painel. */
export const QUOTES_PAGE = 20;

/** Só o que a linha da lista mostra (o detalhe lê o resto com getQuote). */
export type QuoteListItem = Pick<QuoteRow, "id" | "created_at" | "status" | "nome" | "tipo" | "comprimento" | "cidade" | "uf">;
const LIST_COLS = "id, created_at, status, nome, tipo, comprimento, cidade, uf";

const listStmt = (db: D1Database, status: QuoteStatus | undefined, page: number) => {
  const off = (Math.max(1, Math.floor(page)) - 1) * QUOTES_PAGE;
  return status
    ? db
        .prepare(`SELECT ${LIST_COLS} FROM quotes WHERE status = ? ORDER BY created_at DESC, id LIMIT ? OFFSET ?`)
        .bind(status, QUOTES_PAGE, off)
    : db.prepare(`SELECT ${LIST_COLS} FROM quotes ORDER BY created_at DESC, id LIMIT ? OFFSET ?`).bind(QUOTES_PAGE, off);
};
const countStmt = (db: D1Database) => db.prepare("SELECT status, COUNT(*) AS n FROM quotes GROUP BY status");
const toCounts = (rows: { status: QuoteStatus; n: number }[]) => {
  const out = Object.fromEntries(QUOTE_STATUS.map((s) => [s, 0])) as Record<QuoteStatus, number>;
  for (const r of rows) if (isQuoteStatus(r.status)) out[r.status] = r.n;
  return out;
};

/** Mais novo primeiro, `QUOTES_PAGE` por página (1 = a primeira); `status` filtra. */
export async function listQuotes(db: D1Database, key: CryptoKey | null, status?: QuoteStatus, page = 1): Promise<QuoteListItem[]> {
  const rows = (await listStmt(db, status, page).all<QuoteListItem>()).results;
  return Promise.all(rows.map((r) => decryptRow(key, r)));
}

export async function countQuotesByStatus(db: D1Database): Promise<Record<QuoteStatus, number>> {
  return toCounts((await countStmt(db).all<{ status: QuoteStatus; n: number }>()).results);
}

/** Tela de orçamentos numa ida só ao banco (D1 batch): página da lista, contagens e, se pedido, o detalhe. */
export async function loadQuotesScreen(
  db: D1Database,
  key: CryptoKey | null,
  o: { status?: QuoteStatus; page: number; id?: string },
) {
  const stmts = [listStmt(db, o.status, o.page), countStmt(db)];
  if (o.id) stmts.push(db.prepare("SELECT * FROM quotes WHERE id = ?").bind(o.id));
  const [list, counts, det] = await db.batch(stmts);
  const row = det?.results[0] as QuoteRow | undefined;
  return {
    quotes: await Promise.all((list.results as QuoteListItem[]).map((r) => decryptRow(key, r))),
    counts: toCounts(counts.results as { status: QuoteStatus; n: number }[]),
    q: row ? await decryptRow(key, row) : null,
  };
}

export async function getQuote(db: D1Database, key: CryptoKey | null, id: string): Promise<QuoteRow | null> {
  const row = await first<QuoteRow>(db, "SELECT * FROM quotes WHERE id = ?", id);
  return row ? decryptRow(key, row) : null;
}

/**
 * Cifra orçamentos gravados antes da criptografia (texto puro), até `limite` por chamada.
 * O nome é obrigatório, então "nome sem prefixo enc:" marca a linha antiga.
 * ponytail: varre a tabela (LIKE sem índice); some quando não houver mais linha antiga.
 */
export async function encryptLegacyQuotes(db: D1Database, key: CryptoKey, limite = 50): Promise<number> {
  const rows = await all<QuoteRow>(db, "SELECT * FROM quotes WHERE nome NOT LIKE 'enc:v1:%' LIMIT ?", limite);
  if (!rows.length) return 0;
  const stmts = [];
  for (const r of rows) {
    if (isEncrypted(r.nome)) continue;
    const e = await encryptRow(key, r.id, r);
    stmts.push(
      db
        .prepare(
          "UPDATE quotes SET nome = ?, whatsapp = ?, email = ?, cidade = ?, personalizacao = ?, referencias = ?, mensagem = ?, nota = ? WHERE id = ?",
        )
        .bind(e.nome, e.whatsapp, e.email, e.cidade, e.personalizacao, e.referencias, e.mensagem, e.nota, r.id),
    );
  }
  if (stmts.length) await db.batch(stmts);
  return stmts.length;
}

const touch = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')";

export async function setQuoteStatus(db: D1Database, id: string, status: string) {
  if (!isQuoteStatus(status)) throw new Error(`Status inválido: ${status}`);
  await run(db, `UPDATE quotes SET status = ?, ${touch} WHERE id = ?`, status, id);
}

export async function setQuoteNote(db: D1Database, key: CryptoKey, id: string, nota: string) {
  if (typeof nota !== "string" || nota.length > NOTA_MAX) throw new Error(`Nota com mais de ${NOTA_MAX} caracteres`);
  await run(db, `UPDATE quotes SET nota = ?, ${touch} WHERE id = ?`, await encryptField(key, id, "nota", nota), id);
}
