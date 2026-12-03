import { typeSlug } from "@/lib/catalog/types";
import type { Knife } from "@/lib/catalog/schema";

export const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
export const NUM = new Intl.NumberFormat("pt-BR");

/** "R$ 1.200", faixa "R$ 1.200 – R$ 1.800" ou null (sem preço = "Sob consulta" em quem chama). */
export function priceText(k: { preco: number | null; preco_max?: number | null }): string | null {
  if (k.preco == null) return null;
  return k.preco_max != null && k.preco_max > k.preco ? `${BRL.format(k.preco)} – ${BRL.format(k.preco_max)}` : BRL.format(k.preco);
}
/** Faixa já diz "de… até"; "a partir de" só para preço único. */
export const isRange = (k: { preco: number | null; preco_max?: number | null }) =>
  k.preco != null && k.preco_max != null && k.preco_max > k.preco;

/** Slug da landing do tipo (/catalogo/<slug>, T25): fonte única em lib/catalog/types.ts. */
export { typeSlug };

/** Link da landing do tipo, ou o catálogo quando o tipo não tem landing. */
export const typeHref = (tipo: string) => {
  const slug = typeSlug(tipo);
  return slug ? `/catalogo/${slug}` : "/catalogo";
};

/**
 * URL pública de uma foto: `/fotos/x.jpg` (seed) passa direto; chave do R2 vira `/img/fotos/<uuid>/<w>.webp`.
 * ponytail: troca pelo loader de lib/images.ts quando a T10 for mesclada.
 */
export function photoUrl(foto: string, width: 480 | 960 | 1600 = 960): string {
  if (foto.startsWith("/fotos/")) return foto;
  const uuid = foto.match(/[0-9a-f-]{36}/i)?.[0];
  return uuid ? `/img/fotos/${uuid}/${width}.webp` : foto;
}

/** Imagem de compartilhamento (SEO.md §4.3): og.jpg da capa no R2; foto do seed vai como está. */
export function ogUrl(foto: string): string {
  if (foto.startsWith("/fotos/")) return foto;
  const uuid = foto.match(/[0-9a-f-]{36}/i)?.[0];
  return uuid ? `/img/fotos/${uuid}/og.jpg` : foto;
}

/** Alt padrão de cada foto (SEO.md §5): "{nome}, faca {tipo} artesanal — foto {n}". */
export const photoAlt = (k: Pick<Knife, "nome" | "tipo">, n: number) =>
  `${k.nome}, faca ${k.tipo.toLowerCase()} artesanal — foto ${n}`;

/** Linha "aço · 61 HRC · 210 mm" do card do catálogo. */
export const metaLine = (k: Pick<Knife, "aco" | "hrc" | "comprimento_mm">) =>
  [k.aco, k.hrc && `${k.hrc} HRC`, k.comprimento_mm && `${k.comprimento_mm} mm`]
    .filter(Boolean)
    .join(" · ");

/** Aço inoxidável? (decide o texto de cuidados, como no protótipo). */
export const isStainless = (aco: string) => /inox|vg-10|aeb-l/i.test(aco);

/** Link do builder: só caminho interno ou https (o sanitizePage já filtra; aqui é a 2ª camada). */
export const safeHref = (href: string, fallback = "/orcamento") =>
  /^\/(?!\/)|^https:\/\//.test(href) ? href : fallback;

/** Imagem do builder: só /fotos/…, /img/fotos/… ou https (2ª camada depois do sanitizePage). */
export const safeImg = (src: string, fallback = "") =>
  /^\/(?:img\/)?fotos\/[\w./-]+$/.test(src) && !src.includes("..") ? src : /^https:\/\//.test(src) ? src : fallback;
