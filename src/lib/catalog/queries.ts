import { all, first } from "@/lib/db";
import { catalog, featured, portfolio } from "./rules";
import { rowToKnife, SLUG_RE, type Knife, type KnifeRow } from "./schema";

// Leitura pública. O catálogo é pequeno (dezenas de peças): lê as publicadas e aplica as regras em TS,
// para as regras do CONTRATO ficarem num lugar só (rules.ts).
// ponytail: lê tudo de uma vez; trocar por WHERE/LIMIT no SQL se passar de algumas centenas de facas.

export const COLS =
  "id, nome, tipo, aco, comprimento_mm, hrc, cabo, preco, preco_max, status, publicado, destaque, portfolio, descricao, historia, ano, fotos, posicao, peso_g, espessura_mm, chanfro, saya, ordem, seo_title, seo_description, og_image";

// Kanji da categoria do tipo (cards e página da faca).
const SELECT = `SELECT ${COLS}, (SELECT kanji FROM categorias c WHERE c.nome = knives.tipo) AS kanji FROM knives`;

async function listPublished(db: D1Database): Promise<Knife[]> {
  const rows = await all<KnifeRow>(
    db,
    `${SELECT} WHERE publicado = 1 ORDER BY ordem, id`,
  );
  return rows.map(rowToKnife);
}

export const listCatalog = async (db: D1Database) => catalog(await listPublished(db));
export const listPortfolio = async (db: D1Database) => portfolio(await listPublished(db));
export const listFeatured = async (db: D1Database) => featured(await listPublished(db));

/** Faca publicada pelo id (inclui vendidas: a página da faca vale para o portfólio). Não publicada → null. */
export async function getKnife(db: D1Database, id: string): Promise<Knife | null> {
  if (!SLUG_RE.test(id) || id.length > 80) return null;
  const row = await first<KnifeRow>(
    db,
    `${SELECT} WHERE id = ? AND publicado = 1`,
    id,
  );
  return row ? rowToKnife(row) : null;
}
