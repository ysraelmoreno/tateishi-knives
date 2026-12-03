import Link from "@/components/admin/Pending";
import type { QuoteListItem } from "@/lib/quotes/admin-repo";
import { QUOTE_STATUS, type QuoteStatus } from "@/lib/quotes/schema";
import { quando, STATUS_LABEL } from "./labels";
import s from "./quotes.module.css";

const href = (f: string, id?: string, pagina = 1) => {
  const p = new URLSearchParams();
  if (f) p.set("f", f);
  if (pagina > 1) p.set("p", String(pagina));
  if (id) p.set("id", id);
  const q = p.toString();
  return `/admin/orcamentos${q ? `?${q}` : ""}`;
};

/** Abas Todos/Novo/Respondido/Fechado/Perdido com contagens + lista (mais novo primeiro). */
export function QuoteList({
  quotes,
  counts,
  filtro,
  sel,
  pagina,
  paginas,
}: {
  quotes: QuoteListItem[];
  counts: Record<QuoteStatus, number>;
  filtro: QuoteStatus | "";
  sel?: string;
  pagina: number;
  paginas: number;
}) {
  const total = QUOTE_STATUS.reduce((a, st) => a + counts[st], 0);
  const tabs: [QuoteStatus | "", string, number][] = [
    ["", "Todos", total],
    ...QUOTE_STATUS.map((st) => [st, STATUS_LABEL[st], counts[st]] as [QuoteStatus, string, number]),
  ];
  return (
    <div className={s.qside}>
      <nav className={s.tabs} aria-label="Filtrar orçamentos">
        {tabs.map(([v, l, n]) => (
          <Link key={v || "todos"} href={href(v)} aria-current={filtro === v ? "page" : undefined}>
            {l}
            <i>{n}</i>
          </Link>
        ))}
      </nav>
      <ul className={s.qlist}>
        {quotes.length ? (
          quotes.map((q) => (
            <li key={q.id}>
              <Link
                className={`${s.qrow} ${q.status === "novo" ? s.isNovo : ""}`}
                href={href(filtro, q.id, pagina)}
                aria-current={sel === q.id ? "true" : undefined}
              >
                <b>{q.nome}</b>
                <time dateTime={q.created_at}>{quando(q.created_at)}</time>
                <span className={s.what}>{[q.tipo, q.comprimento, q.cidade && `${q.cidade}/${q.uf}`].filter(Boolean).join(" · ")}</span>
                {q.status !== "novo" && <span className={`${s.pill} ${s[q.status]} ${s.rowpill}`}>{STATUS_LABEL[q.status]}</span>}
              </Link>
            </li>
          ))
        ) : (
          <li className={s.empty}>Nada por aqui.</li>
        )}
      </ul>
      {paginas > 1 && (
        <nav className={s.pager} aria-label="Páginas">
          {pagina > 1 ? <Link href={href(filtro, undefined, pagina - 1)}>← Mais novos</Link> : <span />}
          <span>
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas ? <Link href={href(filtro, undefined, pagina + 1)}>Mais antigos →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}

export { href as quotesHref };
