import type { Metadata } from "next";
import { DraftPreview } from "@/components/pages/DraftPreview";
import { PageRenderer } from "@/components/pages/PageRenderer";
import { JsonLd } from "@/components/seo/JsonLd";
import { cuteleiroDefinition as def } from "@/lib/pages/cuteleiro/definition";
import { loadPageContent } from "@/lib/pages/load";
import { person } from "@/lib/seo/jsonld";
import { pageMetadata, SITE_URL } from "@/lib/seo/meta";

export const metadata: Metadata = pageMetadata({ ...def.seo, path: def.rota });

// AboutPage + Person (#rafael), SEO.md §3. A foto é a da abertura (publicada ou de fábrica).
const aboutPage = {
  "@type": "AboutPage",
  "@id": `${SITE_URL}${def.rota}`,
  url: `${SITE_URL}${def.rota}`,
  name: def.seo.title,
  inLanguage: "pt-BR",
  mainEntity: { "@id": `${SITE_URL}/cuteleiro#rafael` }, // @id do person() (SEO.md §3)
};

export default async function CuteleiroPage() {
  const content = await loadPageContent("cuteleiro");
  const foto = content?.valores["abertura.foto"];
  const rafael = person({ image: typeof foto === "string" && foto ? foto : "/fotos/cuteleiro.jpg" });
  return (
    <>
      <JsonLd data={[aboutPage, rafael]} />
      <DraftPreview page="cuteleiro" data={null}>
        <PageRenderer def={def} content={content} data={null} />
      </DraftPreview>
    </>
  );
}
