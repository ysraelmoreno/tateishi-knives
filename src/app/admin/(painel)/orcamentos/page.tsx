import { QuoteDetail } from "@/components/admin/quotes/QuoteDetail";
import { QuoteList, quotesHref } from "@/components/admin/quotes/QuoteList";
import s from "@/components/admin/quotes/quotes.module.css";
import { encryptLegacyQuotes, isQuoteStatus, loadQuotesScreen, QUOTES_PAGE } from "@/lib/quotes/admin-repo";
import { quotesKey } from "@/lib/quotes/key";
import { getDb } from "@/lib/env";
import { listByQuote } from "@/lib/proposals/repo";

// ?f=<status> filtra; ?p=<página> pagina a lista; ?id=<orçamento> abre o detalhe (o Início linka assim).
export default async function OrcamentosPage({
  searchParams,
}: {
  searchParams: Promise<{ f?: string; id?: string; p?: string }>;
}) {
  const { f, id, p } = await searchParams;
  const filtro = isQuoteStatus(f) ? f : "";
  const pedida = Math.max(1, Number.parseInt(String(p ?? "1"), 10) || 1);
  const db = getDb();
  const key = await quotesKey();
  // Pedidos gravados antes da criptografia: cifra na primeira abertura do painel com a chave configurada.
  if (key) await encryptLegacyQuotes(db, key);
  const { quotes, counts, q } = await loadQuotesScreen(db, key, {
    status: filtro || undefined,
    page: pedida,
    id: typeof id === "string" && id ? id : undefined,
  });
  const propostas = q ? await listByQuote(db, q.id) : [];
  const total = filtro ? counts[filtro] : Object.values(counts).reduce((a, n) => a + n, 0);
  const paginas = Math.max(1, Math.ceil(total / QUOTES_PAGE));
  return (
    <>
    {!key && (
      <p className={s.empty} role="alert">
        Chave dos orçamentos (QUOTES_KEY) não configurada: os dados dos clientes aparecem com 🔒 e o site não aceita
        pedidos novos.
      </p>
    )}
    <section className={`${s.qwrap} ${q ? s.hasDetail : ""}`}>
      <QuoteList quotes={quotes} counts={counts} filtro={filtro} sel={q?.id} pagina={Math.min(pedida, paginas)} paginas={paginas} />
      <div className={s.qdetail}>
        {q ? (
          <QuoteDetail q={q} voltar={quotesHref(filtro, undefined, pedida)} propostas={propostas} />
        ) : (
          <p className={s.empty}>Escolha um orçamento para ver os detalhes.</p>
        )}
      </div>
    </section>
    </>
  );
}
