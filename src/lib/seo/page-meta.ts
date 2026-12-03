// Metadata das 4 páginas do builder (T26): `seo.*` publicado em `valores` ou o template da definição (SEO.md §4.2).
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Metadata } from "next";
import type { HomeValue } from "@/lib/home/types";
import { PAGES, sanitizeOptions } from "@/lib/pages/registry";
import { getPage } from "@/lib/pages/repo";
import { safeImageSrc, type PageId } from "@/lib/pages/schema";
import { pageMetadata } from "./meta";

/** Puro: valores publicados (ou nada) → Metadata. Vazio volta ao template; imagem só se passar na regra do builder. */
export function builderSeo(
  def: { rota: string; seo: { title: string; description: string } },
  valores: Record<string, HomeValue> | undefined,
): Metadata {
  const v = (k: string) => (typeof valores?.[k] === "string" ? (valores[k] as string).trim() : "");
  const title = v("seo.title") || def.seo.title;
  const img = safeImageSrc(v("seo.image"));
  return pageMetadata({
    title,
    description: v("seo.description") || def.seo.description,
    path: def.rota,
    image: img ? { url: img, alt: title } : undefined,
  });
}

/** Só o publicado (nunca o rascunho nem cookies): a página continua estática; publishPage revalida a rota. */
export async function builderMetadata(page: PageId): Promise<Metadata> {
  const { env } = await getCloudflareContext({ async: true });
  const def = PAGES[page].def;
  const c = await getPage(env.DB, page, "published", sanitizeOptions(def));
  return builderSeo(def, c?.valores);
}
