import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { CatalogCard } from "@/components/catalog/CatalogCard";
import { TypeIntro } from "@/components/catalog/TypeIntro";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { KANJI, KnifeCard } from "@/components/site/KnifeCard";
import { listCatalog, listPortfolio } from "@/lib/catalog/queries";
import { getTypeContent, TYPE_SLUGS, typeFromSlug, typeLabel } from "@/lib/catalog/types";
import { BRAND, pageMetadata } from "@/lib/seo/meta";
import { interestHref } from "@/lib/whatsapp";
import "@/components/catalog/catalog.css";

// Landing por tipo (T25, SEO.md §2.1/§4.2). Estática: os 9 slugs no build, revalidada pelo painel
// (affectedPaths da T14 já inclui /catalogo/<slug>). Slug fora da lista → 404.
type Params = { params: Promise<{ tipo: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(TYPE_SLUGS).map((tipo) => ({ tipo }));
}

const db = async () => (await getCloudflareContext({ async: true })).env.DB;

/** À venda/encomenda do tipo e as já entregues (vendidas) do tipo. */
async function load(slug: string) {
  const tipo = typeFromSlug(slug);
  if (!tipo) return null;
  const d = await db();
  const [content, cat, port] = await Promise.all([
    getTypeContent(d, slug),
    listCatalog(d),
    listPortfolio(d),
  ]);
  if (!content) return null;
  return {
    tipo,
    content,
    venda: cat.filter((k) => k.tipo === tipo),
    entregues: port.filter((k) => k.tipo === tipo && k.status === "vendida"),
  };
}

const firstSentence = (s: string) => s.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/, "");

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const slug = (await params).tipo;
  const t = await load(slug);
  if (!t) return { title: "Página não encontrada", robots: { index: false } };
  const n = t.venda.length;
  const pecas =
    n === 0 ? "Peças sob encomenda" : `${n} ${n === 1 ? "peça" : "peças"} à venda ou sob encomenda`;
  return pageMetadata({
    title: `${t.content.titulo} feita à mão | ${BRAND}`,
    description: `${firstSentence(t.content.descricao)}. ${pecas}. Fale no WhatsApp.`,
    path: `/catalogo/${slug}`,
    // Tipo sem nenhuma peça (catálogo ou portfólio): noindex e fora do sitemap.
    noindex: t.venda.length + t.entregues.length === 0,
  });
}

export default async function TypePage({ params }: Params) {
  const slug = (await params).tipo;
  const t = await load(slug);
  if (!t) notFound();
  const { tipo, content, venda, entregues } = t;
  const label = typeLabel(tipo);
  const nome = tipo === "Churrasco" ? "de churrasco" : tipo.toLowerCase();

  return (
    <div className="wrap tipo-page">
      <Breadcrumbs
        items={[
          { name: "Início", path: "/" },
          { name: "Catálogo", path: "/catalogo" },
          { name: tipo, path: `/catalogo/${slug}` },
        ]}
      />
      <header className="page-head">
        <h1>
          Faca {label} artesanal
          <span lang="ja" aria-hidden="true">
            {KANJI[tipo] ?? ""}
          </span>
        </h1>
        <p>{content.descricao}</p>
      </header>

      <TypeIntro text={content.intro} />

      <section className="tipo-grade" aria-labelledby="venda-t">
        <h2 id="venda-t">À venda e sob encomenda</h2>
        {venda.length > 0 ? (
          <div className="products">
            {venda.map((k) => (
              <KnifeCard key={k.id} knife={k} interestHref={interestHref(k, "tipo")} />
            ))}
          </div>
        ) : (
          <p className="tipo-vazio">
            Nenhuma faca {nome} pronta no
            momento. Encomende a sua ou veja o <Link href="/catalogo">catálogo completo</Link>.
          </p>
        )}
      </section>

      {entregues.length > 0 && (
        <section className="related" aria-labelledby="entregues-t">
          <div className="head">
            <h2 id="entregues-t">Já entregues</h2>
            <Link href="/portfolio">Ver o portfólio →</Link>
          </div>
          <div className="products">
            {entregues.map((k) => (
              <CatalogCard key={k.id} knife={k} />
            ))}
          </div>
        </section>
      )}

      <section className="cat-cta" aria-labelledby="cta-t">
        <h2 id="cta-t">Uma faca {nome} desenhada para você</h2>
        <p>
          Escolha o perfil, o aço, o comprimento e o cabo. A conversa acontece pelo WhatsApp, do desenho à
          entrega, com envio para todo o Brasil.
        </p>
        <Link className="btn" href="/orcamento">
          Pedir orçamento <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
