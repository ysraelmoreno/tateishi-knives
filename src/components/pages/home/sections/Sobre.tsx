/* eslint-disable @next/next/no-img-element -- T10 troca pelo loader do R2 */
import type { CSSProperties } from "react";
import { TextLines } from "@/components/pages/PageRenderer";
import type { SectionProps } from "@/lib/pages/definition";

export function Sobre({ v }: SectionProps) {
  return (
    <section id="cuteleiro" data-section="sobre" aria-labelledby="sobre-t">
      <div className="wrap about">
        <figure className="portrait rv">
          <img
            src={v("sobre.foto")}
            alt={v("sobre.foto.alt")}
            loading="lazy"
            width={900}
            height={1352}
          />
          <span className="stamp" aria-hidden="true" lang="ja">
            立<br />石
          </span>
        </figure>
        <div className="txt rv">
          <p className="eyebrow">
            <span className="sec-num">肆 — 04</span>&nbsp;<span>{v("sobre.sobretitulo")}</span>
          </p>
          <h2 id="sobre-t">{v("sobre.titulo")}</h2>
          {v("sobre.citacao").trim() && (
            <blockquote>
              <TextLines text={v("sobre.citacao")} />
            </blockquote>
          )}
          <p>
            <TextLines text={v("sobre.texto1")} />
          </p>
          <p style={{ marginTop: 28 }}>
            <a className="btn ghost" href={v("sobre.link")}>
              {v("sobre.link.texto")} <span className="arr" aria-hidden="true">→</span>
            </a>
          </p>
          <div className="sig">
            <span className="mark" style={{ "--s": 0.022 } as CSSProperties} aria-hidden="true" />
            <b>{v("sobre.assinatura")}</b> — <span>{v("sobre.cargo")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
