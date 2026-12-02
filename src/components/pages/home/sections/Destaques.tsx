import Link from "next/link";
import { KnifeCard } from "@/components/site/KnifeCard";
import type { SectionProps } from "@/lib/pages/definition";
import type { HomeData } from "@/lib/pages/home/definition";
import { interestHref } from "@/lib/whatsapp";

/** Cards vêm do catálogo (`data.featured`); só o cabeçalho é editável. */
export function Destaques({ v, data }: SectionProps<HomeData>) {
  return (
    <section id="facas" className="pt0" data-section="destaques" aria-labelledby="prod-t">
      <div className="wrap">
        <div className="sec-head rv">
          <span className="sec-num">弐 — 02</span>
          <h2 id="prod-t">{v("destaques.titulo")}</h2>
          <p>{v("destaques.texto")}</p>
        </div>
        <div className="products" id="products">
          {data.featured.length ? (
            data.featured.map((k, i) => (
              <KnifeCard
                key={k.id}
                knife={k}
                interestHref={interestHref(k, "home")}
                highlight={i === 0}
              />
            ))
          ) : (
            <p className="empty">Nenhuma faca em destaque agora. Veja todas no catálogo.</p>
          )}
        </div>
        <p className="more-row rv">
          <Link className="btn ghost" href="/catalogo">
            Ver catálogo completo <span className="arr" aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
