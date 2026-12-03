// Categorias (tipos de faca) cadastradas no painel (migrations/0005_categorias.sql). Fonte única do orçamento,
// do wizard, do filtro do catálogo, das landings /catalogo/<slug>, do rodapé e do sitemap.
// Módulo sem Cloudflare em nível de módulo: o D1 chega por parâmetro (testes passam o D1 local).
import { z } from "zod";
import { all, first } from "@/lib/db";
import { PHOTO_RE, SLUG_RE } from "./schema";
import { slugify } from "./types";

export type Variacao = { nome: string; resumo: string; foto: string | null };
export type Categoria = {
  slug: string;
  nome: string;
  kanji: string;
  resumo: string;
  foto: string | null;
  orcamento: boolean;
  ordem: number;
  variacoes: Variacao[];
  titulo: string;
  descricao: string;
  intro: string;
};

/** Tipo de faca que não é categoria: peça feita sob medida, sem landing nem card no orçamento. */
export const SOB_ENCOMENDA = "Sob encomenda";
/** Card "Não sei, me ajude" do orçamento. */
export const NAO_SEI = "Não sei";

type Row = Omit<Categoria, "orcamento" | "variacoes"> & { orcamento: number; variacoes: string };

const COLS = "slug, nome, kanji, resumo, foto, orcamento, ordem, variacoes, titulo, descricao, intro";

const VariacaoSchema = z.object({
  nome: z.string().trim().min(1).max(40),
  resumo: z.string().trim().max(80).default(""),
  foto: z.string().regex(PHOTO_RE).nullable().default(null),
});

function parseVariacoes(json: string): Variacao[] {
  try {
    const r = z.array(VariacaoSchema).safeParse(JSON.parse(json));
    return r.success ? r.data : [];
  } catch {
    return [];
  }
}

const fromRow = (r: Row): Categoria => ({ ...r, orcamento: r.orcamento === 1, variacoes: parseVariacoes(r.variacoes) });

export async function listCategorias(db: D1Database): Promise<Categoria[]> {
  return (await all<Row>(db, `SELECT ${COLS} FROM categorias ORDER BY ordem, nome`)).map(fromRow);
}

export async function getCategoria(db: D1Database, slug: string): Promise<Categoria | null> {
  if (!SLUG_RE.test(slug) || slug.length > 40) return null;
  const r = await first<Row>(db, `SELECT ${COLS} FROM categorias WHERE slug = ?`, slug);
  return r ? fromRow(r) : null;
}

/** Valor gravado no pedido: "Gyuto" ou, com variação, "Gyuto K-tip". */
export const tipoEfetivo = (tipo: string, variacao: string) => (variacao ? `${tipo} ${variacao}` : tipo);

/** Valores aceitos em quotes.tipo: categorias do orçamento, cada variação delas e "Não sei". */
export const quoteTipos = (cats: Categoria[]) => [
  ...cats.filter((c) => c.orcamento).flatMap((c) => [c.nome, ...c.variacoes.map((v) => tipoEfetivo(c.nome, v.nome))]),
  NAO_SEI,
];

/** Valores aceitos em knives.tipo. */
export const knifeTipos = (cats: Categoria[]) => [...cats.map((c) => c.nome), SOB_ENCOMENDA];

/** Tipos do wizard da faca: categorias e "Sob encomenda". */
export const wizardTipos = async (db: D1Database) => [
  ...(await listCategorias(db)).map((c) => ({ nome: c.nome, kanji: c.kanji })),
  { nome: SOB_ENCOMENDA, kanji: "注文" },
];

/** tipo → kanji, para os cards das facas. */
export const kanjiMap = (cats: Categoria[]): Record<string, string> =>
  Object.fromEntries(cats.map((c) => [c.nome, c.kanji]));

const M = {
  nome: "Dê um nome de 2 a 40 letras.",
  foto: "Foto inválida: use um endereço /fotos/<arquivo>.jpg ou uma foto do catálogo.",
};

export const CategoriaSchema = z.object({
  nome: z.string().trim().min(2, M.nome).max(40, M.nome),
  kanji: z.string().trim().max(6).default(""),
  resumo: z.string().trim().max(80).default(""),
  foto: z.string().regex(PHOTO_RE, M.foto).nullable().default(null),
  orcamento: z.boolean(),
  ordem: z.number().int().min(0).max(999),
  variacoes: z.array(VariacaoSchema).max(12),
  titulo: z.string().trim().max(60).default(""),
  descricao: z.string().trim().max(155).default(""),
  intro: z.string().trim().max(1500).default(""),
});
export type CategoriaInput = z.infer<typeof CategoriaSchema>;

export type SaveResult = { ok: true; slug: string } | { ok: false; campos: Record<string, string> };

/**
 * Cria (original = null) ou edita uma categoria. O slug é sempre slugify(nome) (typeSlug não precisa do banco):
 * renomear muda o endereço da landing e leva junto knives.tipo. Nome e slug são únicos; "Sob encomenda" e
 * "Não sei" são reservados.
 */
export async function saveCategoria(db: D1Database, raw: unknown, original: string | null): Promise<SaveResult> {
  const r = CategoriaSchema.safeParse(raw);
  if (!r.success) {
    const campos: Record<string, string> = {};
    for (const i of r.error.issues) campos[String(i.path[0])] ??= i.message;
    return { ok: false, campos };
  }
  const c = r.data;
  if ([SOB_ENCOMENDA, NAO_SEI].some((n) => n.toLowerCase() === c.nome.toLowerCase()))
    return { ok: false, campos: { nome: "Esse nome é reservado." } };
  const nomes = new Set(c.variacoes.map((v) => v.nome.toLowerCase()));
  if (nomes.size !== c.variacoes.length) return { ok: false, campos: { variacoes: "Há variações com o mesmo nome." } };

  const antes = original ? await getCategoria(db, original) : null;
  if (original && !antes) return { ok: false, campos: { slug: "Categoria não encontrada." } };
  const slug = slugify(c.nome);
  if (slug.length < 2) return { ok: false, campos: { nome: M.nome } };
  const outra = await first<{ slug: string }>(
    db,
    "SELECT slug FROM categorias WHERE (lower(nome) = lower(?1) OR slug = ?2) AND slug != ?3",
    c.nome,
    slug,
    antes?.slug ?? "",
  );
  if (outra) return { ok: false, campos: { nome: "Já existe uma categoria com esse nome ou endereço." } };

  const vals = [
    c.nome, c.kanji, c.resumo, c.foto, c.orcamento ? 1 : 0, c.ordem, JSON.stringify(c.variacoes),
    c.titulo, c.descricao, c.intro, slug, antes?.slug ?? slug,
  ];
  const stmts = [
    antes
      ? db
          .prepare(
            `UPDATE categorias SET nome = ?1, kanji = ?2, resumo = ?3, foto = ?4, orcamento = ?5, ordem = ?6,
             variacoes = ?7, titulo = ?8, descricao = ?9, intro = ?10, slug = ?11 WHERE slug = ?12`,
          )
          .bind(...vals)
      : db
          .prepare(
            `INSERT INTO categorias (nome, kanji, resumo, foto, orcamento, ordem, variacoes, titulo, descricao, intro, slug)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`,
          )
          .bind(...vals.slice(0, 11)),
  ];
  if (antes && antes.nome !== c.nome)
    stmts.push(db.prepare("UPDATE knives SET tipo = ? WHERE tipo = ?").bind(c.nome, antes.nome));
  await db.batch(stmts);
  return { ok: true, slug };
}

/** Apaga a categoria. Recusa se alguma faca (mesmo rascunho) ainda usa o tipo. */
export async function deleteCategoria(db: D1Database, slug: string): Promise<{ ok: boolean; erro?: string }> {
  const c = await getCategoria(db, slug);
  if (!c) return { ok: false, erro: "Categoria não encontrada." };
  const n = await first<{ n: number }>(db, "SELECT count(*) AS n FROM knives WHERE tipo = ?", c.nome);
  if (n && n.n > 0)
    return { ok: false, erro: `${n.n} ${n.n === 1 ? "faca usa" : "facas usam"} esta categoria. Mude o tipo delas antes.` };
  await db.prepare("DELETE FROM categorias WHERE slug = ?").bind(slug).run();
  return { ok: true };
}
