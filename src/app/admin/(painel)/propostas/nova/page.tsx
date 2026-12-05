import Link from "@/components/admin/Pending";
import { ProposalForm } from "@/components/admin/proposals/ProposalForm";
import q from "@/components/admin/quotes/quotes.module.css";
import s from "@/components/admin/proposals/proposals.module.css";
import { listCategorias } from "@/lib/catalog/categorias";
import { getDb } from "@/lib/env";
import { blankForm, fromQuote } from "@/lib/proposals/form";
import { getQuote } from "@/lib/quotes/admin-repo";
import { quotesKey } from "@/lib/quotes/key";

// ?orcamento=<id> pré-preenche com o pedido; sem ele, proposta avulsa.
export default async function NovaPropostaPage({ searchParams }: { searchParams: Promise<{ orcamento?: string }> }) {
  const { orcamento } = await searchParams;
  const db = getDb();
  const [key, cats] = await Promise.all([quotesKey(), listCategorias(db)]);
  const quote = typeof orcamento === "string" && orcamento ? await getQuote(db, key, orcamento) : null;
  return (
    <>
      <Link className={q.qback} href={quote ? `/admin/orcamentos?id=${quote.id}` : "/admin/propostas"}>
        ← {quote ? "Voltar ao orçamento" : "Todas as propostas"}
      </Link>
      <div className={s.head}>
        <div>
          <h2>Nova proposta</h2>
          <p>{quote ? `Preenchida com o pedido de ${quote.nome}. Confira e coloque os valores.` : "Proposta avulsa, sem orçamento."}</p>
        </div>
      </div>
      {!key && (
        <p className={q.empty} role="alert">
          Chave dos dados (QUOTES_KEY) não configurada: não dá para salvar propostas.
        </p>
      )}
      <ProposalForm quoteId={quote?.id ?? null} inicial={quote ? fromQuote(quote) : blankForm()} tipos={cats.map((c) => c.nome)} />
    </>
  );
}
