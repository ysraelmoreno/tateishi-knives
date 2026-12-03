import { getCloudflareContext } from "@opennextjs/cloudflare";
import { photoUrl } from "@/components/catalog/format";
import { listCategorias, tipoEfetivo } from "@/lib/catalog/categorias";
import { pageMetadata } from "@/lib/seo/meta";
import { OrderGrid } from "./OrderGrid";
import "./orcamento.css";

// Canonical sempre "/orcamento" (?faca= é lido no cliente; a página continua estática). SEO.md §4.2.
export const metadata = pageMetadata({
  title: "Faca artesanal sob encomenda: peça um orçamento",
  description:
    "Escolha perfil, aço, comprimento, cabo e gravação. Conversa inicial e esboço sem custo, prazo médio de 30 a 60 dias. Peça um orçamento.",
  path: "/orcamento",
});

const HOW = [
  [
    "一",
    "Você conta a ideia",
    "Tipo, uso, aço, cabo. O que souber — o resto a gente decide junto.",
  ],
  ["二", "Resposta em até 48h", "Rafael envia proposta com valor, esboço e prazo."],
  ["三", "Sinal e produção", "Com o sinal, a faca entra na forja. Você acompanha por fotos."],
  ["四", "Entrega", "Afiada, embalada e enviada para todo o Brasil."],
] as const;

const FAQ = [
  [
    "Quanto tempo leva para ficar pronta?",
    "O prazo médio de produção é de 30 a 60 dias após o sinal, conforme a fila da oficina e a complexidade da peça (damasco e gravações levam mais). O prazo exato vem na proposta.",
  ],
  [
    "Como funciona o sinal?",
    "Aprovada a proposta, você paga um sinal para reservar a produção e o restante na entrega. Se algo mudar no meio do caminho, a gente conversa antes de seguir.",
  ],
  [
    "E a afiação e a manutenção?",
    "A faca chega afiada e com instruções de cuidado. Aço carbono pede secar logo após o uso e um pouco de óleo de vez em quando.",
  ],
  [
    "Vocês enviam para todo o Brasil?",
    "Sim. Envio com seguro e embalagem protegida para todo o país; o frete é calculado na proposta conforme a sua cidade.",
  ],
] as const;

export default async function OrcamentoPage() {
  const { env } = await getCloudflareContext({ async: true });
  const cats = (await listCategorias(env.DB)).filter((c) => c.orcamento);
  const tipos = cats.map(({ nome, kanji, resumo, variacoes }) => ({ nome, kanji, resumo, variacoes }));
  // Foto da lateral por valor de tipo: a da variação, senão a da categoria.
  const fotos: Record<string, string> = {};
  for (const c of cats) {
    if (c.foto) fotos[c.nome] = photoUrl(c.foto);
    for (const v of c.variacoes) {
      const f = v.foto ?? c.foto;
      if (f) fotos[tipoEfetivo(c.nome, v.nome)] = photoUrl(f);
    }
  }
  return (
    <div className="orc">
      <section className="intro" aria-labelledby="intro-t">
        <div className="wrap">
          <div className="intro-grid">
            <div>
              <p className="eyebrow">
                Sob encomenda · <span lang="ja">注文</span>
              </p>
              <h1 id="intro-t">
                Conte a faca que <em>você imagina</em>.
              </h1>
              <p className="lede">
                Três passos rápidos, sem compromisso. Rafael lê cada pedido pessoalmente e responde
                com proposta, valor e prazo. Prazo médio de produção: <strong>30 a 60 dias</strong>.
              </p>
            </div>
            <figure className="intro-img">
              {/* eslint-disable-next-line @next/next/no-img-element -- foto estática de /public, fora do loader do R2 */}
              <img
                src="/fotos/yanagiba-conjunto-nas-sayas.jpg"
                alt="Yanagibas R. Tateishi nas sayas de madeira"
                width={1200}
                height={900}
                fetchPriority="high"
              />
            </figure>
          </div>
          <ol className="how" aria-label="Como funciona a encomenda">
            {HOW.map(([k, b, d]) => (
              <li key={k}>
                <span className="k" aria-hidden="true">
                  {k}
                </span>
                <div>
                  <b>{b}</b>
                  <span className="d">{d}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="order" id="pedido" aria-labelledby="form-t">
        <OrderGrid tipos={tipos} fotos={fotos} />
      </section>

      <section className="faq-sec" aria-labelledby="faq-t">
        <div className="wrap">
          <div className="faq-head">
            <span className="sec-num">問 — FAQ</span>
            <h2 id="faq-t">Dúvidas frequentes</h2>
          </div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
