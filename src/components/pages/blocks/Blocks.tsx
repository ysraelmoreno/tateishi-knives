import type { ReactNode } from "react";
import { safeImg } from "@/components/catalog/format";
import { TextLines } from "@/components/pages/PageRenderer";
import type { HomeBlock, HomeListItem } from "@/lib/home/types";
import { blockValue, spacerHeight } from "@/lib/pages/blocks";
import { VideoFacade } from "./VideoFacade";
import "./blocks.css";

// Blocos v2 do page builder (TIPOS em lib/pages/blocks.ts). Raiz com data-section=<id> e data-bloco=<tipo>;
// títulos em <h2>/<h3> (nunca <h1>); texto sempre como texto. "copia" é desenhada pelo PageRenderer.

const str = (b: HomeBlock, k: string) => {
  const v = blockValue(b, k);
  return typeof v === "string" ? v : "";
};
const list = (b: HomeBlock, k: string): HomeListItem[] => {
  const v = blockValue(b, k);
  return Array.isArray(v) ? v : [];
};

function Root({ b, children, className = "" }: { b: HomeBlock; children: ReactNode; className?: string }) {
  return (
    <section data-section={b.id} data-bloco={b.tipo} className={`blk blk-${b.tipo} ${className}`.trim()}>
      <div className="wrap">{children}</div>
    </section>
  );
}

const Title = ({ text }: { text: string }) => (text ? <h2 className="blk-t">{text}</h2> : null);

/** Imagem de bloco: alt vazio = decorativa (alt=""). */
function Foto({ src, alt, legenda }: { src: string; alt: string; legenda?: string }) {
  const url = safeImg(src);
  if (!url) return null;
  return (
    <figure className="blk-fig">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} loading="lazy" />
      {legenda && <figcaption>{legenda}</figcaption>}
    </figure>
  );
}

export function Block({ b }: { b: HomeBlock }) {
  const s = (k: string) => str(b, k);
  switch (b.tipo) {
    case "texto":
      return (
        <Root b={b}>
          <Title text={s("titulo")} />
          <p className="blk-p">
            <TextLines text={s("texto")} />
          </p>
        </Root>
      );
    case "texto-imagem":
      return (
        <Root b={b} className={s("lado") === "direita" ? "dir" : ""}>
          <div className="blk-split">
            <Foto src={s("imagem")} alt={s("alt")} />
            <div>
              <Title text={s("titulo")} />
              <p className="blk-p">
                <TextLines text={s("texto")} />
              </p>
            </div>
          </div>
        </Root>
      );
    case "imagem":
      return (
        <Root b={b}>
          <Foto src={s("imagem")} alt={s("alt")} legenda={s("legenda")} />
        </Root>
      );
    case "galeria":
      return (
        <Root b={b}>
          <Title text={s("titulo")} />
          <div className="blk-grid">
            {list(b, "fotos").map((f, i) => (
              <Foto key={i} src={f.imagem ?? ""} alt={f.alt ?? ""} legenda={f.legenda} />
            ))}
          </div>
        </Root>
      );
    case "citacao":
      return (
        <Root b={b}>
          <figure className="blk-quote">
            <blockquote>
              <p>
                <TextLines text={s("texto")} />
              </p>
            </blockquote>
            {(s("autor") || s("papel")) && (
              <figcaption>
                {s("autor")}
                {s("papel") && <span> · {s("papel")}</span>}
              </figcaption>
            )}
          </figure>
        </Root>
      );
    case "cta":
      return (
        <Root b={b}>
          <div className="blk-cta">
            <Title text={s("titulo")} />
            <p className="blk-p">
              <TextLines text={s("texto")} />
            </p>
            {s("botao") && (
              <a className="btn" href={s("link") || "/orcamento"}>
                {s("botao")}{" "}
                <span className="arr" aria-hidden="true">
                  →
                </span>
              </a>
            )}
          </div>
        </Root>
      );
    case "faq":
      // Sem JSON-LD FAQPage (SEO.md): só <details>/<summary>.
      return (
        <Root b={b}>
          <Title text={s("titulo")} />
          <div className="blk-faq">
            {list(b, "itens").map((it, i) => (
              <details key={i}>
                <summary>
                  <h3>{it.pergunta ?? ""}</h3>
                </summary>
                <p>
                  <TextLines text={it.resposta ?? ""} />
                </p>
              </details>
            ))}
          </div>
        </Root>
      );
    case "video":
      return (
        <Root b={b}>
          <Title text={s("titulo")} />
          <VideoFacade url={s("url")} titulo={s("titulo")} />
          {s("legenda") && <p className="blk-leg">{s("legenda")}</p>}
        </Root>
      );
    case "espaco":
      return (
        <div
          data-section={b.id}
          data-bloco={b.tipo}
          aria-hidden="true"
          style={{ height: spacerHeight(blockValue(b, "altura")) }}
        />
      );
    case "divisor":
      return (
        <div data-section={b.id} data-bloco={b.tipo} className="wrap">
          <hr className="blk-hr" />
        </div>
      );
    default:
      return null;
  }
}
