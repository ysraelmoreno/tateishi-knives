import { z } from "zod";

// Formato em docs/pages/CONTRATO.md; colunas em migrations/0001_init.sql.
// Tipo: nome de uma categoria (tabela categorias, painel) ou "Sob encomenda"; validado em upsert.ts.
export const KNIFE_STATUS = ["disponivel", "vendida", "encomenda"] as const;

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Foto: arquivo do seed (/fotos/x.jpg), objeto do R2 servido em /img/fotos/… ou chave R2 fotos/<uuid>…; nunca `..`. */
export const PHOTO_RE =
  /^(?:\/fotos\/[\w-]+\.(?:jpe?g|png|webp)|\/?(?:img\/)?fotos\/[0-9a-f-]{36}(?:\/\d{2,4}\.webp)?)$/i;
/** object-position: "center 62%", "left top", "40% 50%". */
export const POSITION_RE = /^(?:left|center|right|\d{1,3}%)(?: (?:top|center|bottom|\d{1,3}%))?$/;

const text = (max: number) => z.string().trim().max(max);
const intOrNull = (min: number, max: number) => z.number().int().min(min).max(max).nullable();

export const KnifeSchema = z.object({
  id: z.string().min(2).max(80).regex(SLUG_RE),
  nome: z.string().trim().min(2).max(80),
  tipo: z.string().trim().min(1).max(40),
  aco: text(60),
  comprimento_mm: intOrNull(30, 600),
  hrc: intOrNull(40, 70),
  cabo: text(80),
  preco: intOrNull(0, 1_000_000),
  /** Faixa: "até" (maior que `preco`); null = preço único. */
  preco_max: intOrNull(0, 1_000_000).optional(),
  status: z.enum(KNIFE_STATUS),
  publicado: z.boolean(),
  destaque: z.boolean(),
  portfolio: z.boolean(),
  descricao: text(2000),
  historia: text(3000),
  ano: intOrNull(1990, 2100),
  fotos: z.array(z.string().regex(PHOTO_RE)).max(12),
  posicao: z.string().regex(POSITION_RE).nullable(),
  peso_g: intOrNull(1, 5000),
  espessura_mm: z.number().min(0.5).max(20).nullable(),
  chanfro: text(40),
  saya: z.boolean(),
  ordem: z.number().int(),
  // SEO (T26): vazio/null = template de SEO.md §4.2; og_image = uma das fotos (null = capa).
  seo_title: z.string().trim().max(60).nullable().optional(),
  seo_description: z.string().trim().max(155).nullable().optional(),
  og_image: z.string().regex(PHOTO_RE).nullable().optional(),
  /** Só leitura: kanji da categoria (queries.ts), nunca gravado. */
  kanji: z.string().nullable().optional(),
});

export type Knife = z.infer<typeof KnifeSchema>;
export type KnifeType = string;
export type KnifeStatus = (typeof KNIFE_STATUS)[number];

/** Linha crua do D1 (booleanos como 0/1, fotos como JSON). */
export type KnifeRow = Omit<Knife, "publicado" | "destaque" | "portfolio" | "saya" | "fotos"> & {
  publicado: number;
  destaque: number;
  portfolio: number;
  saya: number;
  fotos: string;
};

export function rowToKnife(row: KnifeRow): Knife {
  let fotos: unknown;
  try {
    fotos = JSON.parse(row.fotos);
  } catch {
    fotos = [];
  }
  return {
    ...row,
    publicado: !!row.publicado,
    destaque: !!row.destaque,
    portfolio: !!row.portfolio,
    saya: !!row.saya,
    preco_max: row.preco_max ?? null,
    seo_title: row.seo_title || null,
    seo_description: row.seo_description || null,
    og_image: row.og_image && PHOTO_RE.test(row.og_image) ? row.og_image : null,
    fotos: Array.isArray(fotos)
      ? fotos.filter((f): f is string => typeof f === "string" && PHOTO_RE.test(f))
      : [],
  };
}
