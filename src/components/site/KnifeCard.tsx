import Link from "next/link";
import { isRange, priceText } from "@/components/catalog/format";
import { WhatsAppIcon } from "./FloatWhatsApp";

/** Campos do card. O `Knife` completo (lib/catalog/schema.ts) é compatível. */
export type KnifeCardData = {
  id: string;
  nome: string;
  tipo: string;
  aco: string;
  hrc: number | null;
  comprimento_mm: number | null;
  preco: number | null;
  preco_max?: number | null;
  status: "disponivel" | "vendida" | "encomenda";
  fotos: string[];
  posicao?: string | null;
  kanji?: string | null;
};

/** Kanji do tipo: o da categoria (painel, vem nas queries públicas) ou o padrão dos tipos de antes. */
export const kanjiOf = (k: { tipo: string; kanji?: string | null }) => k.kanji || KANJI[k.tipo] || "";

export const KANJI: Record<string, string> = {
  Gyuto: "牛刀",
  Santoku: "三徳",
  Nakiri: "菜切",
  Petty: "ペティ",
  Bunka: "文化",
  Kiritsuke: "切付",
  Yanagiba: "柳刃",
  Sujihiki: "筋引",
  Churrasco: "炎",
  Campo: "鋼",
  "Sob encomenda": "注",
};

export const STATUS_LABEL = {
  disponivel: "Disponível",
  encomenda: "Sob encomenda",
  vendida: "Vendida",
} as const;

const FALLBACK_FOTO = "/fotos/oficina.jpg";

/**
 * Card de faca da home (protótipo opcao-2-washi). Não lê o banco: o link de interesse chega por prop
 * (`interestHref`, ex. /api/interesse/<id>?origem=home) e é um <a> simples, sem prefetch.
 */
export function KnifeCard({
  knife,
  interestHref,
  highlight = false,
}: {
  knife: KnifeCardData;
  interestHref: string;
  highlight?: boolean;
}) {
  const href = `/faca/${encodeURIComponent(knife.id)}`;
  const foto = knife.fotos[0] || FALLBACK_FOTO;
  return (
    <article className="card rv">
      <Link className="media" href={href} tabIndex={-1} aria-hidden="true">
        {/* T10 troca por next/image com o loader do R2. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={foto}
          alt=""
          loading="lazy"
          style={knife.posicao ? { objectPosition: knife.posicao } : undefined}
        />
        <span className={`tag${highlight ? " red" : ""}`}>{STATUS_LABEL[knife.status]}</span>
      </Link>
      <div className="body">
        <div className="top">
          <h3>
            <Link href={href}>{knife.nome}</Link>
          </h3>
          <span className="jp" lang="ja">
            {kanjiOf(knife)}
          </span>
        </div>
        <dl className="specs">
          <div>
            <dt>Aço</dt>
            <dd>{knife.aco}</dd>
          </div>
          <div>
            <dt>Dureza</dt>
            <dd>{knife.hrc ?? "—"} HRC</dd>
          </div>
          <div>
            <dt>Lâmina</dt>
            <dd>{knife.comprimento_mm ?? "—"} mm</dd>
          </div>
        </dl>
        <div className="buy">
          <p className="price">
            {knife.preco == null ? (
              <>
                <small>valor</small>Sob consulta
              </>
            ) : (
              <>
                <small>{isRange(knife) ? "valor" : "a partir de"}</small>
                {priceText(knife)}
              </>
            )}
          </p>
          {/* cart: fase 2 troca o link de interesse por "Comprar" (checkout de terceiros) */}
          <a
            className="wa"
            href={interestHref}
            target="_blank"
            rel="noopener nofollow"
            aria-label={`Consultar ${knife.nome} no WhatsApp`}
          >
            <WhatsAppIcon />
            Consultar no WhatsApp
          </a>
        </div>
        <Link className="similar" href={`/orcamento?faca=${encodeURIComponent(knife.nome)}`}>
          Encomendar parecida <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
