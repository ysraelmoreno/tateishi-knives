import Link from "@/components/admin/Pending";
import q from "@/components/admin/quotes/quotes.module.css";
import { quando } from "@/components/admin/quotes/labels";
import { brl } from "@/lib/proposals/money";
import type { ProposalListItem } from "@/lib/proposals/repo";
import { numeroTxt, PROPOSAL_FILTERS, type ProposalShownStatus, shownStatus, todaySP } from "@/lib/proposals/schema";
import { PSTATUS_LABEL } from "./labels";
import s from "./proposals.module.css";

export const proposalsHref = (f: string, pagina = 1) => {
  const p = new URLSearchParams();
  if (f) p.set("f", f);
  if (pagina > 1) p.set("p", String(pagina));
  const qs = p.toString();
  return `/admin/propostas${qs ? `?${qs}` : ""}`;
};

/** Pílula de status (rascunho/enviada/aceita/recusada/expirada). */
export function ProposalPill({ st }: { st: ProposalShownStatus }) {
  return <span className={`${q.pill} ${s[st]}`}>{PSTATUS_LABEL[st]}</span>;
}

/** Abas por status com contagem + lista (mais nova primeiro). */
export function ProposalList({
  items,
  counts,
  filtro,
  pagina,
  paginas,
}: {
  items: ProposalListItem[];
  counts: Record<ProposalShownStatus, number>;
  filtro: ProposalShownStatus | "";
  pagina: number;
  paginas: number;
}) {
  const hoje = todaySP();
  const total = PROPOSAL_FILTERS.reduce((a, st) => a + counts[st], 0);
  const tabs: [ProposalShownStatus | "", string, number][] = [
    ["", "Todas", total],
    ...PROPOSAL_FILTERS.map((st) => [st, PSTATUS_LABEL[st], counts[st]] as [ProposalShownStatus, string, number]),
  ];
  return (
    <div>
      <nav className={q.tabs} aria-label="Filtrar propostas">
        {tabs.map(([v, l, n]) => (
          <Link key={v || "todas"} href={proposalsHref(v)} aria-current={filtro === v ? "page" : undefined}>
            {l}
            <i>{n}</i>
          </Link>
        ))}
      </nav>
      <ul className={q.qlist}>
        {items.length ? (
          items.map((p) => (
            <li key={p.id}>
              <Link className={q.qrow} href={`/admin/propostas/${p.id}`}>
                <b>
                  {numeroTxt(p.numero)} · {p.nome}
                </b>
                <time dateTime={p.created_at}>{quando(p.created_at)}</time>
                <span className={q.what}>{brl(p.total)}</span>
                <span className={q.rowpill}>
                  <ProposalPill st={shownStatus(p, hoje)} />
                </span>
              </Link>
            </li>
          ))
        ) : (
          <li className={q.empty}>Nenhuma proposta por aqui.</li>
        )}
      </ul>
      {paginas > 1 && (
        <nav className={q.pager} aria-label="Páginas">
          {pagina > 1 ? <Link href={proposalsHref(filtro, pagina - 1)}>← Mais novas</Link> : <span />}
          <span>
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas ? <Link href={proposalsHref(filtro, pagina + 1)}>Mais antigas →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
