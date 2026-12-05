import Link from "@/components/admin/Pending";
import { ProposalList } from "@/components/admin/proposals/ProposalList";
import s from "@/components/admin/proposals/proposals.module.css";
import { getDb } from "@/lib/env";
import { countProposals, isProposalFilter, listProposals, PROPOSALS_PAGE } from "@/lib/proposals/repo";
import { PROPOSAL_FILTERS, todaySP } from "@/lib/proposals/schema";
import { quotesKey } from "@/lib/quotes/key";

// ?f=<status> filtra (expirada = enviada vencida); ?p=<página>.
export default async function PropostasPage({ searchParams }: { searchParams: Promise<{ f?: string; p?: string }> }) {
  const { f, p } = await searchParams;
  const filtro = isProposalFilter(f) ? f : "";
  const pedida = Math.max(1, Number.parseInt(String(p ?? "1"), 10) || 1);
  const db = getDb();
  const hoje = todaySP();
  const [key, counts] = await Promise.all([quotesKey(), countProposals(db, hoje)]);
  const items = await listProposals(db, key, { filtro: filtro || undefined, page: pedida, hoje });
  const total = filtro ? counts[filtro] : PROPOSAL_FILTERS.reduce((a, st) => a + counts[st], 0);
  const paginas = Math.max(1, Math.ceil(total / PROPOSALS_PAGE));
  return (
    <>
      <div className={s.head}>
        <div>
          <h2>Propostas</h2>
          <p>Para montar a partir de um pedido, abra o orçamento e toque em “Montar proposta”.</p>
        </div>
        <Link className={s.primary} href="/admin/propostas/nova">
          + Nova proposta
        </Link>
      </div>
      <ProposalList items={items} counts={counts} filtro={filtro} pagina={Math.min(pedida, paginas)} paginas={paginas} />
    </>
  );
}
