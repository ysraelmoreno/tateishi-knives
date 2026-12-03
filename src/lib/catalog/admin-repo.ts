import { typeSlug } from "@/components/catalog/format";
import { all, first, run } from "@/lib/db";
import { COLS } from "./queries";
import { rowToKnife, type Knife, type KnifeRow } from "./schema";

// Catálogo do painel (T14): lê tudo (publicadas ou não) e aplica as ações da lista.
// Quem chama (actions.ts) faz requireAdmin() e revalida affectedPaths().

export async function listAdminKnives(db: D1Database): Promise<Knife[]> {
  const rows = await all<KnifeRow>(db, `SELECT ${COLS} FROM knives ORDER BY ordem, id`);
  return rows.map(rowToKnife);
}

/** Só o que as actions precisam para validar e revalidar. */
export const getAdminKnife = (db: D1Database, id: string) =>
  first<{ id: string; tipo: string; fotos: string }>(db, "SELECT id, tipo, fotos FROM knives WHERE id = ?", id);

const touch = "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')";

export async function setPublished(db: D1Database, id: string, publicado: boolean) {
  await run(db, `UPDATE knives SET publicado = ?, ${touch} WHERE id = ?`, publicado ? 1 : 0, id);
}

export async function setFeatured(db: D1Database, id: string, destaque: boolean) {
  await run(db, `UPDATE knives SET destaque = ?, ${touch} WHERE id = ?`, destaque ? 1 : 0, id);
}

/** Vendida; `portfolio` = resposta de "Quer contar a história dela no portfólio?". */
export async function markSold(db: D1Database, id: string, { portfolio }: { portfolio: boolean }) {
  await run(db, `UPDATE knives SET status = 'vendida', portfolio = ?, ${touch} WHERE id = ?`, portfolio ? 1 : 0, id);
}

/** Desfaz "vendida" (botão "Disponível" do protótipo). */
export async function markAvailable(db: D1Database, id: string) {
  await run(db, `UPDATE knives SET status = 'disponivel', ${touch} WHERE id = ?`, id);
}

/**
 * Cópia como rascunho: `<id>-copia`, `<id>-copia-2`… Mesma ficha técnica; como no protótipo, nasce sem fotos,
 * história e portfólio (é o atalho para séries: a peça nova tem fotos próprias), despublicada e sem destaque.
 */
export async function duplicateKnife(db: D1Database, id: string): Promise<string> {
  const base = `${id}-copia`;
  const taken = new Set(
    (await all<{ id: string }>(db, "SELECT id FROM knives WHERE id = ? OR id LIKE ?", base, `${base}-%`)).map(
      (r) => r.id,
    ),
  );
  let novo = base;
  for (let n = 2; taken.has(novo); n++) novo = `${base}-${n}`;
  const r = await run(
    db,
    `INSERT INTO knives (id, nome, tipo, aco, comprimento_mm, hrc, cabo, preco, preco_max, status, publicado, destaque, portfolio,
       descricao, historia, ano, fotos, posicao, peso_g, espessura_mm, chanfro, saya, ordem)
     SELECT ?, nome || ' (cópia)', tipo, aco, comprimento_mm, hrc, cabo, preco, preco_max,
       CASE status WHEN 'vendida' THEN 'disponivel' ELSE status END, 0, 0, 0,
       descricao, '', ano, '[]', NULL, peso_g, espessura_mm, chanfro, saya, ordem
     FROM knives WHERE id = ?`,
    novo,
    id,
  );
  if (!r.meta.changes) throw new Error(`faca ${id} não existe`);
  return novo;
}

export async function deleteKnife(db: D1Database, id: string) {
  await run(db, "DELETE FROM knives WHERE id = ?", id);
}

/** Páginas públicas que mostram a faca: revalidar depois de qualquer ação. */
export function affectedPaths(k: { id: string; tipo: string }): string[] {
  const slug = typeSlug(k.tipo);
  return [
    "/",
    "/catalogo",
    ...(slug ? [`/catalogo/${slug}`] : []),
    "/portfolio",
    `/faca/${k.id}`,
    "/sitemap.xml",
  ];
}
