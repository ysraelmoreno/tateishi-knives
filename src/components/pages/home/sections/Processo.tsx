/* eslint-disable @next/next/no-img-element -- T10 troca pelo loader do R2 */
import { TextLines } from "@/components/pages/PageRenderer";
import type { SectionProps } from "@/lib/pages/definition";

const KANJI = ["鍛", "焼", "研", "仕"];

export function Processo({ v }: SectionProps) {
  return (
    <section id="processo" className="process" data-section="processo" aria-labelledby="proc-t">
      <div className="wrap">
        <div className="sec-head rv">
          <span className="sec-num">参 — 03</span>
          <h2 id="proc-t">{v("processo.titulo")}</h2>
          <p>{v("processo.texto")}</p>
        </div>
        <figure className="proc-img rv">
          <img
            src={v("processo.foto")}
            alt={v("processo.foto.alt")}
            loading="lazy"
            width={1600}
            height={2400}
          />
        </figure>
        <ol className="steps">
          {KANJI.map((k, i) => (
            <li key={k} className="step rv">
              <span className="k" aria-hidden="true" lang="ja">
                {k}
              </span>
              <div>
                <h3>
                  <span>{v(`processo.passo${i + 1}.titulo`)}</span> <small>0{i + 1}</small>
                </h3>
                <p>
                  <TextLines text={v(`processo.passo${i + 1}.texto`)} />
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="more-row rv">
          <a className="btn ghost on-dark" href={v("processo.link")}>
            {v("processo.link.texto")} <span className="arr" aria-hidden="true">→</span>
          </a>
        </p>
      </div>
    </section>
  );
}
