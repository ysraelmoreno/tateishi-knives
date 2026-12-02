// Metadados de SEO (SEO.md §4 e contrato §12). Puro: sem banco, sem request.
import type { Metadata } from "next";
import type { Knife } from "@/lib/catalog/schema";

export const SITE_URL = "https://tateishiknives.com";
export const BRAND = "R. Tateishi";
/** Dados do dono (02/12/2026): oficina em Sorocaba/SP e Instagram oficial. */
export const INSTAGRAM_URL = "https://www.instagram.com/tateishi_knives/";
export const INSTAGRAM_HANDLE = "@tateishi_knives";
export const DEFAULT_OG = { url: "/og-padrao.jpg", width: 1200, height: 630, alt: "R. Tateishi — Cutelaria Artesanal" };
/** Palavras que nunca entram em título, descrição ou texto (SEO.md §1.2). */
export const FORBIDDEN_WORDS: string[] = ["arma", "tático", "combate", "defesa", "facão"];

const SUFFIX = ` | ${BRAND}`;
const TITLE_MAX = 60;
const DESC_MAX = 155;

/** Até 60 caracteres: tira " | R. Tateishi" e, se ainda passar, corta com "…". */
export function fitTitle(title: string): string {
  let t = title.trim().replace(/\s+/g, " ");
  if (t.length <= TITLE_MAX) return t;
  if (t.endsWith(SUFFIX)) t = t.slice(0, -SUFFIX.length).trimEnd();
  return t.length <= TITLE_MAX ? t : t.slice(0, TITLE_MAX - 1).trimEnd() + "…";
}

/** Até 155 caracteres, cortando na última palavra inteira (com "…"). */
export function fitDescription(text: string): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (t.length <= DESC_MAX) return t;
  const cut = t.slice(0, DESC_MAX); // reserva 1 para o "…"
  const space = cut.lastIndexOf(" ");
  return (space > 0 ? cut.slice(0, space) : cut.slice(0, DESC_MAX - 1)).replace(/[\s,.;:—-]+$/, "") + "…";
}

/** Metadata de uma página pública: title absoluto, canonical sem query, Open Graph e Twitter. */
export function pageMetadata(o: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  noindex?: boolean;
}): Metadata {
  const title = fitTitle(o.title);
  const description = fitDescription(o.description);
  const path = o.path.split(/[?#]/)[0] || "/";
  const images = [o.image ? { url: o.image.url, alt: o.image.alt } : DEFAULT_OG];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: BRAND,
      locale: "pt_BR",
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
    ...(o.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const tipoLabel = (tipo: string) => (tipo === "Churrasco" ? "de churrasco" : tipo.toLowerCase());
/** "Aço 52100" → "52100" (o template já diz "aço"). */
const steel = (aco: string) => aco.trim().replace(/^aço\s+/i, "");

/** "{nome}: faca {tipo} artesanal em {aço}" → "{nome} em {aço}" → "{nome}" (o 1º que couber em 60). */
export function knifeTitle(k: Knife): string {
  const aco = steel(k.aco);
  const options = [
    aco ? `${k.nome}: faca ${tipoLabel(k.tipo)} artesanal em ${aco}` : `${k.nome}: faca ${tipoLabel(k.tipo)} artesanal`,
    aco ? `${k.nome} em ${aco}` : "",
  ];
  return options.find((t) => t && t.length <= TITLE_MAX) ?? fitTitle(k.nome);
}

/** "{tipo} artesanal, aço {aço}, {mm} mm, {hrc} HRC, cabo {cabo}. {preço}." */
export function knifeDescription(k: Knife): string {
  const specs = [
    `${k.tipo === "Churrasco" ? "Faca de churrasco" : k.tipo} artesanal`,
    k.aco && `aço ${steel(k.aco)}`,
    k.comprimento_mm != null && `${k.comprimento_mm} mm`,
    k.hrc != null && `${k.hrc} HRC`,
    k.cabo && `cabo ${k.cabo}`,
  ].filter(Boolean);
  const price =
    k.status === "vendida"
      ? "Peça vendida: encomende uma parecida."
      : k.preco == null
        ? "Preço sob consulta."
        : `${BRL.format(k.preco).replace(/\s/g, " ")}.`;
  return fitDescription(`${specs.join(", ")}. ${price}`);
}
