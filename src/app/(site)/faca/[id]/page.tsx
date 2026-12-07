import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { CatalogCard } from "@/components/catalog/CatalogCard";
import { KnifeGallery } from "@/components/catalog/KnifeGallery";
import { KnifeSpecs } from "@/components/catalog/KnifeSpecs";
import {
  isRange,
  priceText,
  isStainless,
  ogUrl,
  photoAlt,
  photoUrl,
  typeHref,
  typeSlug,
} from "@/components/catalog/format";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { WhatsAppIcon } from "@/components/site/FloatWhatsApp";
import { kanjiOf, STATUS_LABEL } from "@/components/site/KnifeCard";
import { getKnife, listCatalog, listPortfolio } from "@/lib/catalog/queries";
import type { Knife } from "@/lib/catalog/schema";
import { product } from "@/lib/seo/jsonld";
import { knifeDescription, knifeTitle, pageMetadata, SITE_URL } from "@/lib/seo/meta";
import { getPrazo, prazoTexto } from "@/lib/settings";
import { interestHref } from "@/lib/whatsapp";
import "@/components/catalog/catalog.css";

// Página da faca, fora do builder. Estática: gerada para as publicadas e revalidada pelo painel (T14).
// O D1 vem do contexto assíncrono, que também vale no build (getDb() síncrono não funciona em SSG).
type Params = { params: Promise<{ id: string }> };

const db = async () => (await getCloudflareContext({ async: true })).env.DB;

/** Publicadas que têm página: catálogo + portfólio (vendidas abrem com "Encomende uma parecida"). */
export async function generateStaticParams() {
  const d = await db();
  const [cat, port] = await Promise.all([listCatalog(d), listPortfolio(d)]);
  return [...new Set([...cat, ...port].map((k) => k.id))].map((id) => ({ id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const k = await getKnife(await db(), (await params).id);
  if (!k) return { title: "Faca não encontrada", robots: { index: false } };
  // T26: seo_title/seo_description/og_image do painel; vazio = template. og_image ≠ capa não tem og.jpg: usa 1600.
  const cover = k.fotos[0];
  const og = k.og_image && k.fotos.includes(k.og_image) ? k.og_image : cover;
  return pageMetadata({
    title: k.seo_title || knifeTitle(k),
    description: k.seo_description || knifeDescription(k),
    path: `/faca/${k.id}`,
    image: og
      ? { url: og === cover ? ogUrl(og) : photoUrl(og, 1600), alt: photoAlt(k, k.fotos.indexOf(og) + 1) }
      : undefined,
  });
}

/** "Outras facas <tipo>": até 3 do mesmo tipo à venda; sem nenhuma, completa com o resto do catálogo. */
function related(k: Knife, catalog: Knife[]) {
  const others = catalog.filter((x) => x.id !== k.id);
  const same = others.filter((x) => x.tipo === k.tipo);
  return { same: same.length > 0, list: [...same, ...others.filter((x) => x.tipo !== k.tipo)].slice(0, 3) };
}

export default async function KnifePage({ params }: Params) {
  const d = await db();
  const k = await getKnife(d, (await params).id);
  if (!k) notFound();
  const [catalogo, prazo] = await Promise.all([listCatalog(d), getPrazo(d)]);
  const rel = related(k, catalogo);

  const sold = k.status === "vendida";
  const fotos = k.fotos;
  if (fotos[0]) preload(photoUrl(fotos[0], 1600), { as: "image", fetchPriority: "high" });
  const resumo = k.descricao.split(/(?<=[.!?])\s/)[0];
  const price = sold ? "Vendida" : (priceText(k) ?? "Sob consulta");
  const orcamento = `/orcamento?faca=${encodeURIComponent(k.nome)}`;
  const crumbs = sold
    ? [
        { name: "Início", path: "/" },
        { name: "Portfólio", path: "/portfolio" },
        { name: k.nome, path: `/faca/${k.id}` },
      ]
    : [
        { name: "Início", path: "/" },
        { name: "Catálogo", path: "/catalogo" },
        { name: k.tipo, path: typeHref(k.tipo) },
        { name: k.nome, path: `/faca/${k.id}` },
      ];
  const ld = product(
    k,
    fotos.map((f) => SITE_URL + photoUrl(f, 1600)),
  );

  return (
    <div className="wrap faca-page">
      <div className="pdp-wrap">
        <Breadcrumbs items={crumbs} />
        {ld && <JsonLd data={ld} />}

        <article className="pdp" aria-labelledby="nome">
          <KnifeGallery nome={k.nome} tipo={k.tipo} kanji={k.kanji} fotos={fotos} posicao={k.posicao} />

          <div className="info">
            <span className="eyebrow">
              {k.tipo}
              <span className="jp" lang="ja" aria-hidden="true">
                {kanjiOf(k)}
              </span>
            </span>
            <h1 id="nome">{k.nome}</h1>
            <div className="pricebox">
              <p className="price">
                {k.status === "encomenda" && k.preco != null && !isRange(k) && <small>a partir de</small>}
                {price}
              </p>
              <span className={`badge ${k.status}`}>{STATUS_LABEL[k.status]}</span>
            </div>
            {k.status === "encomenda" && (
              <p className="prazo">
                Faço sob encomenda. Leva em média {prazoTexto(prazo)}, e a gente combina no orçamento.
              </p>
            )}
            {k.status === "disponivel" && (
              <p className="prazo">Pronta para enviar. Mando para todo o Brasil, bem embalada.</p>
            )}
            {resumo && <p className="lead">{resumo}</p>}

            <div className="pdp-actions">
              {/* cart: fase 2 troca o link de interesse por "Comprar" (checkout de terceiros) */}
              <a
                className="btn"
                href={interestHref(k, "faca")}
                target="_blank"
                rel="noopener nofollow"
              >
                <WhatsAppIcon />
                Consultar no WhatsApp
              </a>
              <Link className="btn ghost" href={orcamento}>
                {sold ? "Encomende uma parecida" : "Encomendar parecida"}{" "}
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <KnifeSpecs knife={k} />
          </div>
        </article>

        <div className="more">
          <section className="desc" aria-labelledby="desc-t">
            <h2 id="desc-t">Sobre esta faca</h2>
            {k.descricao
              .split(/\n+/)
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            {k.historia && (
              <div className="story">
                <h2>A história</h2>
                <p>{k.historia}</p>
              </div>
            )}
          </section>
          <aside className="care" aria-labelledby="care-t">
            <span className="k" lang="ja" aria-hidden="true">
              手入
            </span>
            <h2 id="care-t">Cuidados com a faca</h2>
            <ul>
              <li>Lave à mão logo após o uso e seque bem. Nunca na lava-louças.</li>
              <li>
                {isStainless(k.aco)
                  ? "Aço inoxidável: resiste à ferrugem, mas não deixe de molho."
                  : "Aço carbono: cria pátina com o uso. Seque na hora e passe uma gota de óleo mineral se for guardar."}
              </li>
              <li>Use tábua de madeira ou polietileno. Evite vidro, pedra e ossos congelados.</li>
              <li>
                Afie em pedra d&apos;água (1000 e 6000). No primeiro ano, a afiação de manutenção comigo
                sai sem custo.
              </li>
              <li>
                Guarde em {k.saya ? "sua saya, " : ""}suporte magnético ou protetor de lâmina, nunca
                solta na gaveta.
              </li>
            </ul>
          </aside>
        </div>
      </div>

      {rel.list.length > 0 && (
        <section className="related" aria-labelledby="rel-t">
          <div className="head">
            <h2 id="rel-t">{rel.same ? `Outras facas ${k.tipo}` : "Outras facas"}</h2>
            <Link href={rel.same ? typeHref(k.tipo) : "/catalogo"}>
              Ver {rel.same && typeSlug(k.tipo) ? `todas as ${k.tipo.toLowerCase()}` : "o catálogo"}{" "}
              →
            </Link>
          </div>
          <div className="products">
            {rel.list.map((x) => (
              <CatalogCard key={x.id} knife={x} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
