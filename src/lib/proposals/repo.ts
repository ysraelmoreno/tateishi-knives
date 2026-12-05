import { all, first, run } from "@/lib/db";
import { decryptField, encryptField } from "@/lib/quotes/crypto";
import { calcTotais } from "./money";
import {
  type ProposalInput,
  type ProposalItem,
  type ProposalShownStatus,
  type ProposalStatus,
  PROPOSAL_FILTERS,
  todaySP,
} from "./schema";

// Propostas no D1 (migration 0010). Quem chama (admin/propostas/actions.ts, rotas) faz requireAdmin().
// Dados do cliente cifrados como nos orçamentos, com AAD "proposal:<id>:<campo>".

export const PROPOSAL_SENSITIVE = ["nome", "whatsapp", "email", "cidade", "itens", "observacoes", "token"] as const;

export type Proposal = Omit<ProposalInput, "itens"> & {
  id: string;
  numero: number;
  quote_id: string | null;
  status: ProposalStatus;
  itens: ProposalItem[];
  total: number;
  /** Token do link público (vazio enquanto nunca foi enviada). */
  token: string;
  enviada_em: string | null;
  created_at: string;
  updated_at: string;
  /** Algum campo cifrado não abriu (chave ausente ou trocada). */
  locked: boolean;
};

type Row = Omit<Proposal, "itens" | "locked"> & { itens: string; token_hash: string | null };

export type ProposalListItem = Pick<Proposal, "id" | "numero" | "created_at" | "status" | "nome" | "total" | "validade" | "quote_id">;
const LIST_COLS = "id, numero, created_at, status, nome, total, validade, quote_id";

export const PROPOSALS_PAGE = 20;
const LOCK = "🔒";

const dec = (key: CryptoKey | null, id: string, field: string, v: string) => decryptField(key, id, field, v, "proposal");

async function decryptRow(key: CryptoKey | null, r: Row): Promise<Proposal> {
  const out = { ...r } as unknown as Record<string, unknown>;
  for (const f of PROPOSAL_SENSITIVE) if (typeof out[f] === "string") out[f] = await dec(key, r.id, f, out[f] as string);
  let itens: ProposalItem[] = [];
  let locked = PROPOSAL_SENSITIVE.some((f) => String(out[f] ?? "").startsWith(LOCK));
  try {
    itens = JSON.parse(out.itens as string);
  } catch {
    locked = true;
  }
  delete out.token_hash;
  return { ...(out as unknown as Proposal), itens, locked };
}

async function encryptInput(key: CryptoKey, id: string, p: ProposalInput) {
  const e = (f: string, v: string) => encryptField(key, id, f, v, "proposal");
  return {
    nome: await e("nome", p.nome),
    whatsapp: await e("whatsapp", p.whatsapp),
    email: await e("email", p.email),
    cidade: await e("cidade", p.cidade),
    itens: await e("itens", JSON.stringify(p.itens)),
    observacoes: await e("observacoes", p.observacoes),
  };
}

const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

/** Token do link público: 32 bytes aleatórios (256 bits), base64url, 43 caracteres. */
export const newToken = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
export const TOKEN_RE = /^[\w-]{43}$/;

export async function hashToken(token: string): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  return Array.from(h, (b) => b.toString(16).padStart(2, "0")).join("");
}

const touch = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')";

/** Cria rascunho; devolve id e número (sequencial, para o cliente citar). */
export async function createProposal(
  db: D1Database,
  key: CryptoKey,
  p: ProposalInput,
  quoteId: string | null,
): Promise<{ id: string; numero: number }> {
  const id = crypto.randomUUID();
  const e = await encryptInput(key, id, p);
  const { total } = calcTotais(p);
  await run(
    db,
    `INSERT INTO proposals (id, numero, quote_id, nome, whatsapp, email, cidade, uf, itens, frete, desconto, sinal_tipo, sinal,
       total, prazo, validade, pagamento, observacoes)
     SELECT ?, COALESCE(MAX(numero), 0) + 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM proposals`,
    id,
    quoteId,
    e.nome,
    e.whatsapp,
    e.email,
    e.cidade,
    p.uf,
    e.itens,
    p.frete,
    p.desconto,
    p.sinal_tipo,
    p.sinal,
    total,
    p.prazo,
    p.validade,
    p.pagamento,
    e.observacoes,
  );
  const r = await first<{ numero: number }>(db, "SELECT numero FROM proposals WHERE id = ?", id);
  return { id, numero: r?.numero ?? 0 };
}

/** Só rascunho muda: o que o cliente recebeu não muda por baixo dele. false se não é (mais) rascunho. */
export async function updateDraft(db: D1Database, key: CryptoKey, id: string, p: ProposalInput): Promise<boolean> {
  const e = await encryptInput(key, id, p);
  const { total } = calcTotais(p);
  const r = await run(
    db,
    `UPDATE proposals SET nome = ?, whatsapp = ?, email = ?, cidade = ?, uf = ?, itens = ?, frete = ?, desconto = ?,
       sinal_tipo = ?, sinal = ?, total = ?, prazo = ?, validade = ?, pagamento = ?, observacoes = ?, ${touch}
     WHERE id = ? AND status = 'rascunho'`,
    e.nome,
    e.whatsapp,
    e.email,
    e.cidade,
    p.uf,
    e.itens,
    p.frete,
    p.desconto,
    p.sinal_tipo,
    p.sinal,
    total,
    p.prazo,
    p.validade,
    p.pagamento,
    e.observacoes,
    id,
  );
  return r.meta.changes > 0;
}

export async function getProposal(db: D1Database, key: CryptoKey | null, id: string): Promise<Proposal | null> {
  const r = await first<Row>(db, "SELECT * FROM proposals WHERE id = ?", id);
  return r ? decryptRow(key, r) : null;
}

/** Link público: rascunho não abre (mesmo com o token certo). */
export async function getProposalByToken(db: D1Database, key: CryptoKey | null, token: string): Promise<Proposal | null> {
  if (!TOKEN_RE.test(token)) return null;
  const r = await first<Row>(db, "SELECT * FROM proposals WHERE token_hash = ? AND status != 'rascunho'", await hashToken(token));
  return r ? decryptRow(key, r) : null;
}

/** Rascunho → enviada. Gera o token na primeira vez (reenviar mantém o mesmo link). Devolve o token. */
export async function markSent(db: D1Database, key: CryptoKey, id: string): Promise<string | null> {
  const p = await getProposal(db, key, id);
  if (!p || p.status !== "rascunho" || p.locked) return null;
  const token = p.token || newToken();
  await run(
    db,
    `UPDATE proposals SET status = 'enviada', token = ?, token_hash = ?, enviada_em = strftime('%Y-%m-%dT%H:%M:%fZ','now'), ${touch}
     WHERE id = ? AND status = 'rascunho'`,
    await encryptField(key, id, "token", token, "proposal"),
    await hashToken(token),
    id,
  );
  return token;
}

/** Transições permitidas a partir do status gravado. */
const NEXT: Record<ProposalStatus, ProposalStatus[]> = {
  rascunho: [],
  enviada: ["aceita", "recusada", "rascunho"],
  aceita: ["enviada", "recusada"],
  recusada: ["enviada", "aceita"],
};

export const canMove = (de: ProposalStatus, para: ProposalStatus) => NEXT[de].includes(para);

export async function setProposalStatus(db: D1Database, id: string, para: ProposalStatus): Promise<boolean> {
  const p = await first<{ status: ProposalStatus }>(db, "SELECT status FROM proposals WHERE id = ?", id);
  if (!p || !canMove(p.status, para)) return false;
  const r = await run(db, `UPDATE proposals SET status = ?, ${touch} WHERE id = ? AND status = ?`, para, id, p.status);
  return r.meta.changes > 0;
}

export async function deleteDraft(db: D1Database, id: string): Promise<boolean> {
  const r = await run(db, "DELETE FROM proposals WHERE id = ? AND status = 'rascunho'", id);
  return r.meta.changes > 0;
}

export const isProposalFilter = (s: unknown): s is ProposalShownStatus =>
  typeof s === "string" && (PROPOSAL_FILTERS as readonly string[]).includes(s);

export async function listProposals(
  db: D1Database,
  key: CryptoKey | null,
  o: { filtro?: ProposalShownStatus; page?: number; hoje?: string } = {},
): Promise<ProposalListItem[]> {
  const hoje = o.hoje ?? todaySP();
  const off = (Math.max(1, Math.floor(o.page ?? 1)) - 1) * PROPOSALS_PAGE;
  const rows =
    o.filtro === "expirada"
      ? await all<ProposalListItem>(db, `SELECT ${LIST_COLS} FROM proposals WHERE status = 'enviada' AND validade < ? ORDER BY created_at DESC, id LIMIT ? OFFSET ?`, hoje, PROPOSALS_PAGE, off)
      : o.filtro === "enviada"
        ? await all<ProposalListItem>(db, `SELECT ${LIST_COLS} FROM proposals WHERE status = 'enviada' AND validade >= ? ORDER BY created_at DESC, id LIMIT ? OFFSET ?`, hoje, PROPOSALS_PAGE, off)
        : o.filtro
          ? await all<ProposalListItem>(db, `SELECT ${LIST_COLS} FROM proposals WHERE status = ? ORDER BY created_at DESC, id LIMIT ? OFFSET ?`, o.filtro, PROPOSALS_PAGE, off)
          : await all<ProposalListItem>(db, `SELECT ${LIST_COLS} FROM proposals ORDER BY created_at DESC, id LIMIT ? OFFSET ?`, PROPOSALS_PAGE, off);
  return Promise.all(rows.map(async (r) => ({ ...r, nome: await dec(key, r.id, "nome", r.nome) })));
}

export async function countProposals(db: D1Database, hoje = todaySP()): Promise<Record<ProposalShownStatus, number>> {
  const rows = await all<{ st: ProposalShownStatus; n: number }>(
    db,
    "SELECT CASE WHEN status = 'enviada' AND validade < ? THEN 'expirada' ELSE status END AS st, COUNT(*) AS n FROM proposals GROUP BY st",
    hoje,
  );
  const out = Object.fromEntries(PROPOSAL_FILTERS.map((s) => [s, 0])) as Record<ProposalShownStatus, number>;
  for (const r of rows) if (isProposalFilter(r.st)) out[r.st] = r.n;
  return out;
}

/** Propostas de um orçamento (detalhe do orçamento no painel), mais nova primeiro. */
export async function listByQuote(db: D1Database, quoteId: string): Promise<Omit<ProposalListItem, "nome">[]> {
  return all(db, "SELECT id, numero, created_at, status, total, validade, quote_id FROM proposals WHERE quote_id = ? ORDER BY created_at DESC", quoteId);
}
