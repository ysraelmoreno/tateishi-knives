import { getCloudflareContext } from "@opennextjs/cloudflare";
import { DraftPreview } from "@/components/pages/DraftPreview";
import { PageRenderer } from "@/components/pages/PageRenderer";
import "@/components/pages/home/home.css";
import { listFeatured } from "@/lib/catalog/queries";
import { homeDefinition } from "@/lib/pages/home/definition";
import { loadPageContent } from "@/lib/pages/load";
import { pageMetadata } from "@/lib/seo/meta";

export function generateMetadata() {
  return pageMetadata({ ...homeDefinition.seo, path: "/" });
}

export default async function Home() {
  // Modo async: funciona também no build (página estática; revalidada pelo painel com revalidatePath).
  const { env } = await getCloudflareContext({ async: true });
  const [featured, content] = await Promise.all([listFeatured(env.DB), loadPageContent("home")]);
  const data = { featured };
  return (
    <DraftPreview page="home" data={data}>
      <PageRenderer def={homeDefinition} content={content} data={data} />
    </DraftPreview>
  );
}
