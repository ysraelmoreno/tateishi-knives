import type { Metadata } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { DraftPreview } from "@/components/pages/DraftPreview";
import { PageRenderer } from "@/components/pages/PageRenderer";
import { listPortfolio } from "@/lib/catalog/queries";
import { portfolioDefinition as def } from "@/lib/pages/portfolio/definition";
import { loadPageContent } from "@/lib/pages/load";
import { pageMetadata } from "@/lib/seo/meta";

export const metadata: Metadata = pageMetadata({ ...def.seo, path: def.rota });

export default async function PortfolioPage() {
  const { env } = await getCloudflareContext({ async: true });
  const [knives, content] = await Promise.all([listPortfolio(env.DB), loadPageContent("portfolio")]);
  const data = { knives };
  return (
    <DraftPreview page="portfolio" data={data}>
      <PageRenderer def={def} content={content} data={data} />
    </DraftPreview>
  );
}
