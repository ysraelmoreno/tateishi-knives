import Link from "next/link";
import "@/components/catalog/catalog.css";

// 404 da faca inexistente ou não publicada (texto do protótipo docs/pages/faca).
export default function KnifeNotFound() {
  return (
    <div className="wrap faca-page">
      <section className="notfound" aria-labelledby="nf-t">
        <span className="k" lang="ja" aria-hidden="true">
          迷
        </span>
        <h1 id="nf-t">Faca não encontrada</h1>
        <p>
          Esta peça pode ter sido vendida ou saído do catálogo. Veja as facas disponíveis ou encomende
          uma parecida.
        </p>
        <div className="pdp-actions">
          <Link className="btn" href="/catalogo">
            Ver o catálogo <span aria-hidden="true">→</span>
          </Link>
          <Link className="btn ghost" href="/orcamento">
            Pedir orçamento
          </Link>
        </div>
      </section>
    </div>
  );
}
