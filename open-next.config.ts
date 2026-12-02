import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

// Páginas públicas estáticas com revalidação sob demanda (revalidatePath do painel), SEO.md §6:
// HTML em cache no R2 (binding NEXT_INC_CACHE_R2_BUCKET), tags no D1 (NEXT_TAG_CACHE_D1) e cache interception
// (serve do cache sem carregar o Next: menos CPU). Sem fila: não há revalidação por tempo.
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  tagCache: d1NextTagCache,
  enableCacheInterception: true,
});
