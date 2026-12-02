import type { Metadata } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PageRenderer } from "@/components/pages/PageRenderer";
import { listCatalog } from "@/lib/catalog/queries";
import { catalogoDefinition as def } from "@/lib/pages/catalogo/definition";
import { pageMetadata } from "@/lib/seo/meta";

// Estática (sem searchParams): filtros lidos no cliente; canonical /catalogo sem query (SEO.md §2.1).
export const metadata: Metadata = pageMetadata({ ...def.seo, path: def.rota });

export default async function CatalogPage() {
  const { env } = await getCloudflareContext({ async: true });
  const knives = await listCatalog(env.DB);
  // T17 troca content={null} por loadPageContent("catalogo").
  return <PageRenderer def={def} content={null} data={{ knives }} />;
}
