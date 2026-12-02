import Link from "next/link";
import type { Knife } from "@/lib/catalog/schema";
import { KANJI, STATUS_LABEL } from "@/components/site/KnifeCard";
import { BRL, metaLine, photoUrl } from "./format";

export type CatalogCardData = Pick<
  Knife,
  "id" | "nome" | "tipo" | "aco" | "hrc" | "comprimento_mm" | "preco" | "status" | "fotos" | "posicao"
>;

/** Card do catálogo e de "Outras facas" (protótipo docs/pages/catalogo): sem botão de WhatsApp. */
export function CatalogCard({ knife: k }: { knife: CatalogCardData }) {
  const foto = k.fotos[0];
  return (
    <article className="card cat-card">
      <div className="media">
        {foto ? (
          // T10 troca por next/image com o loader do R2.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl(foto, 960)}
            alt=""
            loading="lazy"
            style={k.posicao ? { objectPosition: k.posicao } : undefined}
          />
        ) : (
          <span className="k" lang="ja" aria-hidden="true">
            {KANJI[k.tipo] ?? "刃"}
          </span>
        )}
        <span className={`tag${k.status === "encomenda" ? " dark" : ""}`}>
          {STATUS_LABEL[k.status]}
        </span>
      </div>
      <div className="body">
        <div className="top">
          <h3>
            <Link href={`/faca/${encodeURIComponent(k.id)}`}>{k.nome}</Link>
          </h3>
          <span className="jp" lang="ja" aria-hidden="true">
            {KANJI[k.tipo] ?? ""}
          </span>
        </div>
        <p className="meta">{metaLine(k)}</p>
        <p className="price">
          {k.preco != null && k.status === "encomenda" && <small>a partir de</small>}
          {k.preco == null ? "Sob consulta" : BRL.format(k.preco)}
        </p>
      </div>
    </article>
  );
}
