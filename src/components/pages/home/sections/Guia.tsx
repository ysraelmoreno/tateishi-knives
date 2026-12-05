import { TextLines } from "@/components/pages/PageRenderer";
import type { SectionProps } from "@/lib/pages/definition";

// Cada item linka para a landing do tipo (SEO.md §2.2).
const ITENS = [
  { slug: "gyuto", jp: "牛刀" },
  { slug: "bunka", jp: "文化" },
  { slug: "petty", jp: "ペティ" },
  { slug: "sujihiki", jp: "筋引" },
  { slug: "churrasco", jp: "炎" },
];

export function Guia({ v }: SectionProps) {
  return (
    <section id="guia" className="pt0" data-section="guia" aria-labelledby="guia-t">
      <div className="wrap">
        <div className="sec-head rv">
          <span className="sec-num">陸 — 06</span>
          <h2 id="guia-t">{v("guia.titulo")}</h2>
          <p>{v("guia.texto")}</p>
        </div>
        <div className="guide">
          {ITENS.map((it, i) => {
            const k = `guia.item${i + 1}`;
            return (
              <a key={it.slug} className="g-row rv" href={`/catalogo/${it.slug}`}>
                <span className="q">{v(`${k}.pergunta`)}</span>
                <h3>
                  <span>{v(`${k}.faca`)}</span>{" "}
                  <span className="jp" lang="ja">
                    {it.jp}
                  </span>
                </h3>
                <p>
                  <TextLines text={v(`${k}.texto`)} />
                </p>
                <span className="len">{v(`${k}.medida`)}</span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
