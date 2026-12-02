// Conteúdo do page builder no D1 (`page_content`, PK page+state). Recebe o `db` por parâmetro.
import { first, run } from "@/lib/db";
import type { HomeContent, HomeState } from "@/lib/home/types";
import {
  MAX_PAGE_BYTES,
  PageIdSchema,
  parsePageJson,
  sanitizePage,
  type PageId,
  type SanitizeOptions,
  type SanitizeResult,
} from "./schema";

const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

/** Conteúdo salvo da página (já passado de novo pelo sanitize) ou null = fábrica. */
export async function getPage(
  db: D1Database,
  page: PageId,
  state: HomeState,
  opts?: SanitizeOptions,
): Promise<HomeContent | null> {
  PageIdSchema.parse(page);
  const row = await first<{ json: string }>(
    db,
    "SELECT json FROM page_content WHERE page = ? AND state = ?",
    page,
    state,
  );
  return row ? parsePageJson(row.json, opts).content : null;
}

export class PageTooLargeError extends Error {
  constructor() {
    super(`Conteúdo acima de ${MAX_PAGE_BYTES / 1024} KB`);
  }
}

/** Valida a página, limpa o conteúdo e grava o rascunho. Payload grande demais é recusado (não apaga o rascunho). */
export async function saveDraft(
  db: D1Database,
  page: unknown,
  input: unknown,
  opts?: SanitizeOptions,
): Promise<SanitizeResult & { page: PageId }> {
  const id = PageIdSchema.parse(page);
  const result = sanitizePage(input, opts);
  if (result.descartados.some((d) => d.startsWith("conteúdo"))) throw new PageTooLargeError();
  await run(
    db,
    `INSERT INTO page_content (page, state, json, updated_at) VALUES (?, 'draft', ?, ${NOW})
     ON CONFLICT (page, state) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at`,
    id,
    JSON.stringify(result.content),
  );
  return { ...result, page: id };
}

/** Copia o rascunho para o publicado. Sem rascunho → false e o publicado fica como está. */
export async function publish(db: D1Database, page: PageId): Promise<boolean> {
  PageIdSchema.parse(page);
  const r = await run(
    db,
    `INSERT INTO page_content (page, state, json, updated_at)
       SELECT page, 'published', json, ${NOW} FROM page_content WHERE page = ? AND state = 'draft'
     ON CONFLICT (page, state) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at`,
    page,
  );
  return r.meta.changes > 0;
}

/** Restaurar página original: apaga rascunho e publicado (volta aos valores de fábrica do código). */
export async function restoreFactory(db: D1Database, page: PageId): Promise<void> {
  PageIdSchema.parse(page);
  await run(db, "DELETE FROM page_content WHERE page = ?", page);
}
