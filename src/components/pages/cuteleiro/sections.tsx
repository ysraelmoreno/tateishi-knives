import type { CSSProperties } from "react";
import Link from "next/link";
import { safeImg } from "@/components/catalog/format";
import { TextLines } from "@/components/pages/PageRenderer";
import type { SectionProps } from "@/lib/pages/definition";
import "./cuteleiro.css";

// Seções de docs/pages/cuteleiro, na ordem do protótipo. Textos e fotos vêm de v(key) (lib/pages/cuteleiro/definition.ts).
type P = SectionProps<null>;
type V = P["v"];

/** 1..n */
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

function SecHead({ v, id, prefix, dark }: { v: V; id: string; prefix: string; dark?: boolean }) {
  return (
    <div className="sec-head rv">
      <span className="sec-num" style={dark ? { color: "var(--hanko-2)" } : undefined}>
        {v(`${prefix}.numero`)}
      </span>
      <h2 id={id}>{v(`${prefix}.titulo`)}</h2>
      <p>
        <TextLines text={v(`${prefix}.texto`)} />
      </p>
    </div>
  );
}

/** Parágrafos separados por linha em branco. */
const paragraphs = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim());

export function Abertura({ v }: P) {
  const foto = safeImg(v("abertura.foto"), "/fotos/cuteleiro.jpg");
  return (
    <section data-section="abertura" className="c-hero" aria-labelledby="c-titulo">
      <span className="brush" aria-hidden="true" />
      <div className="wrap c-hero-grid">
        <div>
          <p className="eyebrow">{v("abertura.sobretitulo")}</p>
          <h1 id="c-titulo">{v("abertura.titulo")}</h1>
          <p className="lede">
            <TextLines text={v("abertura.texto")} />
          </p>
          <div className="actions">
            <Link className="btn" href="/orcamento">
              {v("abertura.botao")}{" "}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </Link>
            <a className="btn ghost" href="#processo">
              {v("abertura.botao2")}
            </a>
          </div>
        </div>
        <figure className="c-portrait rv">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt={v("abertura.alt")} width={900} height={1352} fetchPriority="high" />
          <span className="stamp" aria-hidden="true">
            立<br />石
          </span>
        </figure>
      </div>
    </section>
  );
}

export function Historia({ v }: P) {
  const [first, ...rest] = paragraphs(v("historia.texto"));
  return (
    <section data-section="historia" id="historia" className="ruled" aria-labelledby="hist-t">
      <div className="wrap c-split">
        <div className="sec-head-v rv">
          <span className="sec-num">{v("historia.numero")}</span>
          <h2 id="hist-t">{v("historia.titulo")}</h2>
        </div>
        <div className="c-prose rv">
          {first && <p className="c-drop">{first}</p>}
          {rest.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Nome({ v }: P) {
  return (
    <section data-section="nome" id="nome" className="c-nome" aria-labelledby="nome-t">
      <div className="wrap c-nome-grid">
        <div className="c-kanji rv" aria-hidden="true">
          <span className="brush" />
        </div>
        <div className="rv">
          <span className="sec-num">{v("nome.numero")}</span>
          <h2 id="nome-t">{v("nome.titulo")}</h2>
          <div className="c-glifos">
            {(["立", "石"] as const).map((k, i) => (
              <div key={k}>
                <b lang="ja">{k}</b>
                <span>
                  <i>{v(`nome.glifo${i + 1}.leitura`)}</i>
                  {v(`nome.glifo${i + 1}.sentido`)}
                </span>
              </div>
            ))}
          </div>
          <p>
            <TextLines text={v("nome.texto")} />
          </p>
        </div>
      </div>
    </section>
  );
}

const PRINCIPIOS_K = ["一", "二", "三"];
export function Filosofia({ v }: P) {
  return (
    <section data-section="filosofia" id="filosofia" aria-labelledby="filo-t">
      <div className="wrap">
        <SecHead v={v} id="filo-t" prefix="filosofia" />
        <ol className="c-principios">
          {range(3).map((n) => (
            <li className="rv" key={n}>
              <span className="k" aria-hidden="true">
                {PRINCIPIOS_K[n - 1]}
              </span>
              <h3>{v(`filosofia.${n}.titulo`)}</h3>
              <p>{v(`filosofia.${n}.texto`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Oficina({ v }: P) {
  const nota = v("oficina.nota");
  return (
    <section data-section="oficina" id="oficina" className="ruled" aria-labelledby="ofi-t">
      <div className="wrap">
        <SecHead v={v} id="ofi-t" prefix="oficina" />
        <div className="c-oficina rv">
          {range(3).map((n) => {
            const src = safeImg(v(`oficina.${n}.foto`));
            const legenda = v(`oficina.${n}.legenda`);
            return src ? (
              <figure key={n} className={n === 1 ? "big" : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={v(`oficina.${n}.alt`)} loading="lazy" />
                {legenda && <figcaption>{legenda}</figcaption>}
              </figure>
            ) : null;
          })}
        </div>
        {nota && <p className="c-nota">{nota}</p>}
      </div>
    </section>
  );
}

export function Trajetoria({ v }: P) {
  return (
    <section data-section="trajetoria" id="trajetoria" className="pt0" aria-labelledby="tl-t">
      <div className="wrap">
        <SecHead v={v} id="tl-t" prefix="trajetoria" />
        <ol className="c-timeline">
          {/* Marco sem ano nem título fica de fora (os de fábrica 2 a 4 vêm vazios até o Rafael confirmar). */}
          {range(5)
            .filter((n) => v(`trajetoria.${n}.ano`).trim() || v(`trajetoria.${n}.titulo`).trim())
            .map((n) => (
              <li className="rv" key={n}>
                <time>{v(`trajetoria.${n}.ano`)}</time>
                <div>
                  <h3>{v(`trajetoria.${n}.titulo`)}</h3>
                  <p>{v(`trajetoria.${n}.texto`)}</p>
                </div>
              </li>
            ))}
        </ol>
      </div>
    </section>
  );
}

export function Materiais({ v }: P) {
  return (
    <section data-section="materiais" id="materiais" className="ruled" aria-labelledby="mat-t">
      <div className="wrap">
        <SecHead v={v} id="mat-t" prefix="materiais" />
        <div className="c-mat">
          {range(4).map((n) => (
            <article className="rv" key={n}>
              <h3>{v(`materiais.${n}.titulo`)}</h3>
              <p className="c-mat-sub">{v(`materiais.${n}.texto`)}</p>
              <dl>
                {v(`materiais.${n}.lista`)
                  .split("\n")
                  .filter((l) => l.trim())
                  .map((line, i) => {
                    const [dt, ...dd] = line.split("|");
                    return (
                      <div key={i}>
                        <dt>{dt.trim()}</dt>
                        <dd>{dd.join("|").trim()}</dd>
                      </div>
                    );
                  })}
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Processo({ v }: P) {
  const foto = safeImg(v("processo.foto"));
  return (
    <section data-section="processo" id="processo" className="process" aria-labelledby="proc-t">
      <div className="wrap">
        <SecHead v={v} id="proc-t" prefix="processo" dark />
        {foto && (
          <figure className="proc-img rv">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto} alt={v("processo.alt")} loading="lazy" width={1600} height={2400} />
          </figure>
        )}
        <ol className="c-etapas">
          {range(6).map((n) => (
            <li className="rv" key={n}>
              <span className="k" aria-hidden="true">
                {v(`processo.${n}.kanji`)}
              </span>
              <div>
                <h3>
                  {v(`processo.${n}.titulo`)} <small>{String(n).padStart(2, "0")}</small>
                </h3>
                <p>{v(`processo.${n}.texto`)}</p>
                {v(`processo.${n}.tempo`) && <span className="tempo">{v(`processo.${n}.tempo`)}</span>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Imprensa({ v }: P) {
  return (
    <section data-section="imprensa" id="imprensa" aria-labelledby="imp-t">
      <div className="wrap">
        <SecHead v={v} id="imp-t" prefix="imprensa" />
        <ul className="c-eventos">
          {range(3).map((n) => (
            <li className="rv" key={n}>
              <span className="c-ev-tag">{v(`imprensa.${n}.tag`)}</span>
              <h3>{v(`imprensa.${n}.titulo`)}</h3>
              <p>{v(`imprensa.${n}.texto`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Cta({ v }: P) {
  return (
    <section data-section="cta" id="encomenda" className="pt0" aria-labelledby="cta-t">
      <div className="wrap">
        <div className="cta rv">
          <span className="k brush" aria-hidden="true" style={{ "--s": 0.16 } as CSSProperties} />
          <div>
            <p className="eyebrow">{v("cta.sobretitulo")}</p>
            <h2 id="cta-t">{v("cta.titulo")}</h2>
            <p>
              <TextLines text={v("cta.texto")} />
            </p>
          </div>
          <div style={{ display: "grid", gap: 20, position: "relative" }}>
            <Link className="btn" href="/orcamento">
              {v("cta.botao")}{" "}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </Link>
            <Link className="btn ghost" href="/catalogo">
              {v("cta.botao2")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
