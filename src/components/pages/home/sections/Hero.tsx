import Image from "next/image";
import { TextLines } from "@/components/pages/PageRenderer";
import type { SectionProps } from "@/lib/pages/definition";
import type { HomeData } from "@/lib/pages/home/definition";
import { PRAZO_PADRAO, prazoCurto } from "@/lib/prazo";

export function Hero({ v, data }: SectionProps<HomeData>) {
  const prazo = data?.prazo ?? prazoCurto(PRAZO_PADRAO);
  return (
    <section className="hero" data-section="hero" aria-labelledby="hero-t">
      <span className="brush" aria-hidden="true" />
      <span className="vert" aria-hidden="true" lang="ja">
        立石・鍛造・研ぎ
      </span>
      <div className="wrap hero-grid">
        <div>
          <p className="eyebrow">{v("hero.sobretitulo")}</p>
          <h1 id="hero-t" style={{ marginTop: 28 }}>
            <span className="line">
              <span>{v("hero.titulo")}</span>
            </span>
            <span className="line">
              <span>
                {v("hero.titulo2")} <em>{v("hero.destaque")}</em>.
              </span>
            </span>
          </h1>
          <p className="lede">
            <TextLines text={v("hero.texto")} />
          </p>
          <div className="actions">
            <a className="btn" href={v("hero.botao1.link")}>
              {v("hero.botao1.texto")} <span className="arr" aria-hidden="true">→</span>
            </a>
            <a className="btn ghost" href={v("hero.botao2.link")}>
              {v("hero.botao2.texto")}
            </a>
          </div>
          <div className="hero-meta">
            {[1, 2, 3].map((n) => (
              <div key={n}>
                <b>{v(`hero.numero${n}`).replaceAll("{prazo}", prazo)}</b>
                <span>{v(`hero.numero${n}.legenda`)}</span>
              </div>
            ))}
          </div>
        </div>
        <figure className="hero-img rv" style={{ margin: 0 }}>
          {/* Imagem LCP: preload + dimensões fixas (SEO.md §6). T10 liga o loader do R2. */}
          <Image
            src={v("hero.foto")}
            alt={v("hero.foto.alt")}
            width={1600}
            height={2400}
            sizes="(min-width:960px) 40vw, 100vw"
            preload
            unoptimized
          />
        </figure>
      </div>
    </section>
  );
}
