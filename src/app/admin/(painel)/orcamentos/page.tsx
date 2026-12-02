import { QuoteDetail } from "@/components/admin/quotes/QuoteDetail";
import { QuoteList, quotesHref } from "@/components/admin/quotes/QuoteList";
import s from "@/components/admin/quotes/quotes.module.css";
import { countQuotesByStatus, getQuote, isQuoteStatus, listQuotes } from "@/lib/quotes/admin-repo";
import { getDb } from "@/lib/env";

// ?f=<status> filtra; ?id=<orçamento> abre o detalhe (o Início linka assim).
export default async function OrcamentosPage({ searchParams }: { searchParams: Promise<{ f?: string; id?: string }> }) {
  const { f, id } = await searchParams;
  const filtro = isQuoteStatus(f) ? f : "";
  const db = getDb();
  const [quotes, counts, q] = await Promise.all([
    listQuotes(db, filtro || undefined),
    countQuotesByStatus(db),
    typeof id === "string" && id ? getQuote(db, id) : null,
  ]);
  return (
    <section className={`${s.qwrap} ${q ? s.hasDetail : ""}`}>
      <QuoteList quotes={quotes} counts={counts} filtro={filtro} sel={q?.id} />
      <div className={s.qdetail}>
        {q ? (
          <QuoteDetail q={q} voltar={quotesHref(filtro)} />
        ) : (
          <p className={s.empty}>Escolha um orçamento para ver os detalhes.</p>
        )}
      </div>
    </section>
  );
}
