// Registro das páginas do page builder (T19): id → definição, rota pública e nome no seletor.
import { catalogoDefinition } from "./catalogo/definition";
import { cuteleiroDefinition } from "./cuteleiro/definition";
import type { PageDefinition } from "./definition";
import { homeDefinition } from "./home/definition";
import { portfolioDefinition } from "./portfolio/definition";
import type { PageId, SanitizeOptions } from "./schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Entry = { def: PageDefinition<any>; rota: string; label: string };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const entry = (def: PageDefinition<any>): Entry => ({ def, rota: def.rota, label: def.label });

export const PAGES: Record<PageId, Entry> = {
  home: entry(homeDefinition),
  catalogo: entry(catalogoDefinition),
  portfolio: entry(portfolioDefinition),
  cuteleiro: entry(cuteleiroDefinition),
};

export const isPageId = (p: unknown): p is PageId => typeof p === "string" && Object.hasOwn(PAGES, p);

/** Seções e tipos de campo da definição: o sanitize valida cópias de seção e URLs de imagem/link. */
export function sanitizeOptions(def: PageDefinition<unknown>): SanitizeOptions {
  return {
    sections: def.sections.map((s) => s.id),
    fieldTypes: Object.fromEntries(def.sections.flatMap((s) => s.fields.map((f) => [f.key, f.tipo]))),
  };
}
