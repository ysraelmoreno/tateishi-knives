import { TextLines } from "@/components/pages/PageRenderer";
import type { CSSProperties } from "react";
import { WhatsAppIcon } from "@/components/site/FloatWhatsApp";
import type { SectionProps } from "@/lib/pages/definition";

export function Cta({ v }: SectionProps) {
  return (
    <section id="encomenda" className="pt0" data-section="cta" aria-labelledby="cta-t">
      <div className="wrap">
        <div className="cta rv">
          <span className="k brush" aria-hidden="true" style={{ "--s": 0.16 } as CSSProperties} />
          <div>
            <p className="eyebrow">
              <span className="sec-num">漆 — 07</span>&nbsp;<span>{v("cta.sobretitulo")}</span>
            </p>
            <h2 id="cta-t">{v("cta.titulo")}</h2>
            <p>
              <TextLines text={v("cta.texto")} />
            </p>
          </div>
          <div className="cta-side">
            <ul>
              <li>{v("cta.item1")}</li>
              <li>{v("cta.item2")}</li>
              <li>{v("cta.item3")}</li>
            </ul>
            <a className="btn" href={v("cta.botao1.link")}>
              {v("cta.botao1.texto")} <span className="arr" aria-hidden="true">→</span>
            </a>
            {/* Passa pela rota de interesse (conta o clique e lê o número no D1, T09). */}
            <a
              className="btn ghost"
              href="/api/interesse/geral?origem=home"
              target="_blank"
              rel="noopener nofollow"
            >
              <WhatsAppIcon /> {v("cta.botao2.texto")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
