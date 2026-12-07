import type { CSSProperties, ReactNode } from "react";
import { safeImg } from "@/components/catalog/format";
import { TextLines } from "@/components/pages/PageRenderer";
import type { HomeBlock, HomeListItem } from "@/lib/home/types";
import { blockValue, spacerHeight } from "@/lib/pages/blocks";
import { PROPORCOES } from "@/lib/pages/layout";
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

/** Onde o bloco é desenhado: blocos da página (para os filhos de layout), ocultos e se está dentro de outro. */
export type BlockCtx = {
  blocos: ReadonlyMap<string, HomeBlock>;
  ocultas: ReadonlySet<string>;
  nested?: boolean;
};

function Root({
  b,
  children,
  className = "",
  nested = false,
}: {
  b: HomeBlock;
  children: ReactNode;
  className?: string;
  nested?: boolean;
}) {
  const cls = `blk blk-${b.tipo} ${className}`.trim();
  // Dentro de seção/coluna: <div> sem .wrap (a largura é a do pai).
  if (nested)
    return (
      <div data-section={b.id} data-bloco={b.tipo} className={cls}>
        {children}
      </div>
    );
  return (
    <section data-section={b.id} data-bloco={b.tipo} className={cls}>
      <div className="wrap">{children}</div>
    </section>
  );
}

/** Filhos de um bloco de layout (ocultos e ids que não existem ficam de fora). */
function Kids({ b, ctx }: { b: HomeBlock; ctx: BlockCtx }) {
  return (b.filhos ?? []).map((id) => {
    const filho = ctx.blocos.get(id);
    if (!filho || ctx.ocultas.has(id)) return null;
    return <Block key={id} b={filho} ctx={{ ...ctx, nested: true }} />;
  });
}

/** Opções do layout viram data-atributos com valor da lista do tipo (blocks.css desenha; nada de CSS livre). */
const opt = (b: HomeBlock, k: string) => {
  const v = blockValue(b, k);
  return typeof v === "string" ? v : "";
};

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

const VAZIO: BlockCtx = { blocos: new Map(), ocultas: new Set() };

export function Block({ b, ctx = VAZIO }: { b: HomeBlock; ctx?: BlockCtx }) {
  const s = (k: string) => str(b, k);
  const nested = !!ctx.nested;
  switch (b.tipo) {
    case "secao":
      return (
        <section
          data-section={b.id}
          data-bloco="secao"
          className="blk blk-secao"
          data-fundo={opt(b, "fundo")}
          data-esp={opt(b, "espacamento")}
          data-alinhar={opt(b, "alinhar")}
        >
          <div className="wrap blk-stack">
            <Kids b={b} ctx={ctx} />
          </div>
        </section>
      );
    case "linha":
    case "colunas": {
      const grid =
        b.tipo === "colunas"
          ? (PROPORCOES[opt(b, "proporcao")] ?? PROPORCOES["1:1"]).map((n) => `${n}fr`).join(" ")
          : undefined;
      const inner = (
        <div
          className={`blk-${b.tipo}`}
          data-alinhar={opt(b, "alinhar")}
          data-distribuir={b.tipo === "linha" ? opt(b, "distribuir") : undefined}
          data-espaco={opt(b, "espaco")}
          // Só frações de PROPORCOES (lista fechada), nunca texto salvo.
          style={grid ? ({ "--cols": grid } as CSSProperties) : undefined}
        >
          <Kids b={b} ctx={ctx} />
        </div>
      );
      if (nested)
        return (
          <div data-section={b.id} data-bloco={b.tipo} className="blk-box">
            {inner}
          </div>
        );
      return (
        <section data-section={b.id} data-bloco={b.tipo} className={`blk blk-${b.tipo}-sec`}>
          <div className="wrap">{inner}</div>
        </section>
      );
    }
    case "coluna":
      return (
        <div data-section={b.id} data-bloco="coluna" className="blk-col" data-fundo={opt(b, "fundo")}>
          <Kids b={b} ctx={ctx} />
        </div>
      );
    case "texto":
      return (
        <Root b={b} nested={nested}>
          <Title text={s("titulo")} />
          <p className="blk-p">
            <TextLines text={s("texto")} />
          </p>
        </Root>
      );
    case "texto-imagem":
      return (
        <Root b={b} nested={nested} className={s("lado") === "direita" ? "dir" : ""}>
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
        <Root b={b} nested={nested}>
          <Foto src={s("imagem")} alt={s("alt")} legenda={s("legenda")} />
        </Root>
      );
    case "galeria":
      return (
        <Root b={b} nested={nested}>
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
        <Root b={b} nested={nested}>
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
        <Root b={b} nested={nested}>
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
        <Root b={b} nested={nested}>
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
        <Root b={b} nested={nested}>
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
        <div data-section={b.id} data-bloco={b.tipo} className={nested ? undefined : "wrap"}>
          <hr className="blk-hr" />
        </div>
      );
    default:
      return null;
  }
}
