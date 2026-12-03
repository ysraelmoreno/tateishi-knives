import { BasicEditor } from "@/components/admin/builder/basic/BasicEditor";
import { getDb } from "@/lib/env";
import { isPageId, PAGES, sanitizeOptions } from "@/lib/pages/registry";
import { getPage } from "@/lib/pages/repo";

// Page builder (modos Básico e Avançado, ?modo=avancado): ?p=<página> do registro; abre o rascunho ou, sem ele, o publicado (null = fábrica).
export default async function PaginaPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string; modo?: string }>;
}) {
  const { p, modo } = await searchParams;
  const page = isPageId(p) ? p : "home";
  const db = getDb();
  const opts = sanitizeOptions(PAGES[page].def);
  const saved =
    (await getPage(db, page, "draft", opts)) ?? (await getPage(db, page, "published", opts));
  return (
    <BasicEditor
      key={page}
      page={page}
      saved={saved}
      modo={modo === "avancado" ? "avancado" : "basico"}
    />
  );
}
