import Link from "next/link";
import { TextLines } from "@/components/pages/PageRenderer";
import { safeHref } from "@/components/catalog/format";
import type { SectionProps } from "@/lib/pages/definition";
import type { PortfolioData } from "@/lib/pages/portfolio/definition";
import { PortfolioList } from "./PortfolioList";
import "./portfolio.css";

export function PortfolioTop({ v }: SectionProps<PortfolioData>) {
  return (
    <section data-section="topo" className="pf-top" aria-labelledby="pf-t">
      <div className="wrap pf-intro">
        <p className="eyebrow">{v("topo.sobretitulo")}</p>
        <h1 id="pf-t">
          {v("topo.titulo")} <em>{v("topo.destaque")}</em>.
        </h1>
        <p>
          <TextLines text={v("topo.texto")} />
        </p>
      </div>
    </section>
  );
}

export function PortfolioPieces({ v, data }: SectionProps<PortfolioData>) {
  return (
    <section data-section="pecas" className="pf-sec" aria-label="Peças do portfólio">
      <div className="wrap">
        <PortfolioList
          knives={data.knives}
          texts={{ vazio: v("pecas.vazio"), semHistoria: v("pecas.semHistoria"), botao: v("pecas.botao") }}
        />
      </div>
    </section>
  );
}

export function PortfolioCta({ v }: SectionProps<PortfolioData>) {
  return (
    <section data-section="cta" className="pf-next" aria-labelledby="pf-next-t">
      <div className="wrap">
        <div>
          <p className="eyebrow">{v("cta.sobretitulo")}</p>
          <h2 id="pf-next-t">{v("cta.titulo")}</h2>
        </div>
        <div style={{ display: "grid", gap: 24 }}>
          <p>
            <TextLines text={v("cta.texto")} />
          </p>
          <Link className="btn" href={safeHref(v("cta.link"))}>
            {v("cta.botao")}{" "}
            <span className="arr" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
