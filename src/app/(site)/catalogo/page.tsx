import type { Metadata } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { DraftPreview } from "@/components/pages/DraftPreview";
import { PageRenderer } from "@/components/pages/PageRenderer";
import { listCatalog } from "@/lib/catalog/queries";
import { catalogoDefinition as def } from "@/lib/pages/catalogo/definition";
import { loadPageContent } from "@/lib/pages/load";
import { pageMetadata } from "@/lib/seo/meta";

// Estática (sem searchParams): filtros lidos no cliente; canonical /catalogo sem query (SEO.md §2.1).
export const metadata: Metadata = pageMetadata({ ...def.seo, path: def.rota });

export default async function CatalogPage() {
  const { env } = await getCloudflareContext({ async: true });
  const [knives, content] = await Promise.all([listCatalog(env.DB), loadPageContent("catalogo")]);
  const data = { knives };
  return (
    <DraftPreview page="catalogo" data={data}>
      <PageRenderer def={def} content={content} data={data} />
    </DraftPreview>
  );
}
