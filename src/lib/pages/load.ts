import { getCloudflareContext } from "@opennextjs/cloudflare";
import { draftMode } from "next/headers";
import { isAdmin } from "@/lib/auth/guard";
import type { HomeContent } from "@/lib/home/types";
import { PAGES, sanitizeOptions } from "./registry";
import { getPage } from "./repo";
import type { PageId } from "./schema";

/**
 * Prévia do editor: draftMode() ligado (pela /api/admin/preview) **e** sessão admin. Fora do draft mode não lê
 * cookie nenhum, então as páginas continuam estáticas no build.
 */
export async function isPreviewing(): Promise<boolean> {
  return (await draftMode()).isEnabled && (await isAdmin());
}

/** Conteúdo da página: `published` (ou o `draft`, só na prévia; sem rascunho → publicado). null = fábrica. */
export async function loadPageContent(page: PageId): Promise<HomeContent | null> {
  const { env } = await getCloudflareContext({ async: true });
  const opts = sanitizeOptions(PAGES[page].def);
  if (await isPreviewing()) {
    const draft = await getPage(env.DB, page, "draft", opts);
    if (draft) return draft;
  }
  return getPage(env.DB, page, "published", opts);
}
