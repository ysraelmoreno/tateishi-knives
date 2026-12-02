import Link from "next/link";
import { safeHref } from "@/components/catalog/format";
import { TextLines } from "@/components/pages/PageRenderer";
import type { SectionProps } from "@/lib/pages/definition";
import type { CatalogData } from "@/lib/pages/catalogo/definition";
import { CatalogBrowser } from "./CatalogBrowser";
import "@/components/catalog/catalog.css";

export function CatalogTop({ v }: SectionProps<CatalogData>) {
  return (
    <section data-section="topo" className="wrap page-head" aria-labelledby="cat-t">
        <span className="eyebrow">{v("topo.sobretitulo")}</span>
        <h1 id="cat-t">
          {v("topo.titulo")}{" "}
          <span lang="ja" aria-hidden="true">
            {v("topo.kanji")}
          </span>
        </h1>
        <p>
          <TextLines text={v("topo.texto")} />
        </p>
    </section>
  );
}

export function CatalogGrid({ v, data }: SectionProps<CatalogData>) {
  return (
    <section data-section="grade" className="cat-grade" aria-label="Facas do catálogo">
      <CatalogBrowser
        knives={data.knives}
        empty={{
          titulo: v("grade.vazio.titulo"),
          texto: v("grade.vazio.texto"),
          botao: v("grade.vazio.botao"),
        }}
      />
    </section>
  );
}

export function CatalogCta({ v }: SectionProps<CatalogData>) {
  return (
    <section data-section="cta" className="wrap cat-cta-sec" aria-labelledby="cat-cta-t">
      <div className="cat-cta">
        <span className="eyebrow">{v("cta.sobretitulo")}</span>
        <h2 id="cat-cta-t">{v("cta.titulo")}</h2>
        <p>
          <TextLines text={v("cta.texto")} />
        </p>
        <Link className="btn" href={safeHref(v("cta.link"))}>
          {v("cta.botao")} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
