import type { Metadata } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PageRenderer } from "@/components/pages/PageRenderer";
import { listPortfolio } from "@/lib/catalog/queries";
import { portfolioDefinition as def } from "@/lib/pages/portfolio/definition";
import { pageMetadata } from "@/lib/seo/meta";

export const metadata: Metadata = pageMetadata({ ...def.seo, path: def.rota });

export default async function PortfolioPage() {
  const { env } = await getCloudflareContext({ async: true });
  const knives = await listPortfolio(env.DB);
  // T17 troca content={null} por loadPageContent("portfolio").
  return <PageRenderer def={def} content={null} data={{ knives }} />;
}
