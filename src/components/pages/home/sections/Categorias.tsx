import type { SectionProps } from "@/lib/pages/definition";

// Links das categorias: landing do tipo (SEO.md §2.2); "Japonesas" vai ao catálogo inteiro.
const CATS = [
  { href: "/catalogo", k: "和" },
  { href: "/catalogo/santoku", k: "三" },
  { href: "/catalogo/gyuto", k: "牛" },
  { href: "/catalogo/churrasco", k: "炎" },
  { href: "/orcamento", k: "注" },
];

export function Categorias({ v }: SectionProps) {
  return (
    <section id="categorias" className="ruled" data-section="categorias" aria-labelledby="cat-t">
      <div className="wrap">
        <div className="sec-head rv">
          <span className="sec-num">壱 — 01</span>
          <h2 id="cat-t">{v("categorias.titulo")}</h2>
          <p>{v("categorias.texto")}</p>
        </div>
        <div className="cats rv">
          {CATS.map((c, i) => (
            <a key={i} className="cat" href={c.href}>
              <span className="i">0{i + 1}</span>
              <span className="k" aria-hidden="true" lang="ja">
                {c.k}
              </span>
              <div>
                <h3>{v(`categorias.cat${i + 1}.nome`)}</h3>
                <p>{v(`categorias.cat${i + 1}.texto`)}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
