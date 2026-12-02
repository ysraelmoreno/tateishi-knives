import type { Metadata } from "next";
import { PageRenderer } from "@/components/pages/PageRenderer";
import { JsonLd } from "@/components/seo/JsonLd";
import { cuteleiroDefinition as def } from "@/lib/pages/cuteleiro/definition";
import { person } from "@/lib/seo/jsonld";
import { pageMetadata, SITE_URL } from "@/lib/seo/meta";

export const metadata: Metadata = pageMetadata({ ...def.seo, path: def.rota });

// AboutPage + Person (#rafael), SEO.md §3. A foto vem do padrão da abertura (T17 passa a usar o valor publicado).
const aboutPage = {
  "@type": "AboutPage",
  "@id": `${SITE_URL}${def.rota}`,
  url: `${SITE_URL}${def.rota}`,
  name: def.seo.title,
  inLanguage: "pt-BR",
  mainEntity: { "@id": `${SITE_URL}/cuteleiro#rafael` }, // @id do person() (SEO.md §3)
};
const rafael = person({ image: "/fotos/cuteleiro.jpg" });

export default function CuteleiroPage() {
  // T17 troca content={null} por loadPageContent("cuteleiro").
  return (
    <>
      <JsonLd data={[aboutPage, rafael]} />
      <PageRenderer def={def} content={null} data={null} />
    </>
  );
}
