/* eslint-disable @next/next/no-img-element -- T10 troca pelo loader do R2 */
import type { SectionProps } from "@/lib/pages/definition";

const CLASSES = ["tall", "", "", "wide", "", ""];

export function Galeria({ v }: SectionProps) {
  return (
    <section id="portfolio" className="ruled" data-section="galeria" aria-labelledby="port-t">
      <div className="wrap">
        <div className="sec-head rv">
          <span className="sec-num">伍 — 05</span>
          <h2 id="port-t">{v("galeria.titulo")}</h2>
          <p>{v("galeria.texto")}</p>
        </div>
        <div className="gallery rv" id="gallery">
          {CLASSES.map((cls, i) => {
            const k = `galeria.foto${i + 1}`;
            return (
              <figure key={k} className={cls || undefined} tabIndex={0}>
                <img src={v(k)} alt={v(`${k}.alt`)} loading="lazy" />
                <figcaption>{v(`${k}.legenda`)}</figcaption>
              </figure>
            );
          })}
        </div>
        <p className="more-row rv">
          <a className="btn ghost" href={v("galeria.link")}>
            {v("galeria.link.texto")} <span className="arr" aria-hidden="true">→</span>
          </a>
        </p>
      </div>
    </section>
  );
}
