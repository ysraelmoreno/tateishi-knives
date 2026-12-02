import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PageRenderer } from "@/components/pages/PageRenderer";
import "@/components/pages/home/home.css";
import { listFeatured } from "@/lib/catalog/queries";
import { homeDefinition } from "@/lib/pages/home/definition";
import { pageMetadata } from "@/lib/seo/meta";

export function generateMetadata() {
  return pageMetadata({ ...homeDefinition.seo, path: "/" });
}

export default async function Home() {
  // Modo async: funciona também no build (página estática; revalidada pelo painel com revalidatePath).
  const { env } = await getCloudflareContext({ async: true });
  const featured = await listFeatured(env.DB);
  // T17 troca `content={null}` (fábrica) pelo conteúdo publicado.
  return <PageRenderer def={homeDefinition} content={null} data={{ featured }} />;
}
