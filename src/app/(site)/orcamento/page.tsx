import { getCloudflareContext } from "@opennextjs/cloudflare";
import { photoUrl } from "@/components/catalog/format";
import { listCategorias, tipoEfetivo } from "@/lib/catalog/categorias";
import { pageMetadata } from "@/lib/seo/meta";
import { getPrazo, prazoTexto } from "@/lib/settings";
import { OrderGrid } from "./OrderGrid";
import "./orcamento.css";

// Canonical sempre "/orcamento" (?faca= é lido no cliente; a página continua estática). SEO.md §4.2.
// Prazo médio vem do painel (settings 'prazo'); salvar revalida o site.
export async function generateMetadata() {
  const { env } = await getCloudflareContext({ async: true });
  const prazo = prazoTexto(await getPrazo(env.DB));
  return pageMetadata({
    title: "Faca artesanal sob encomenda: peça um orçamento",
    description: `Me conta a faca que você quer: formato, aço, tamanho, cabo e gravação. O orçamento não custa nada e hoje entrego em ${prazo}.`,
    path: "/orcamento",
  });
}

const HOW = [
  [
    "一",
    "Você me conta a ideia",
    "Tipo, uso, aço, cabo. Preenche o que souber, o resto a gente decide junto.",
  ],
  ["二", "Respondo em até 48h", "Te mando a proposta com valor, desenho e prazo."],
  ["三", "Sinal e produção", "Pagou o sinal, sua faca entra na fila da forja. Vou te mandando foto do andamento."],
  ["四", "Entrega", "Sai daqui afiada e bem embalada, pra qualquer lugar do Brasil."],
] as const;

const FAQ = (prazo: string) => [
  [
    "Quanto tempo leva para ficar pronta?",
    `Em média, ${prazo} depois do sinal. Depende de quantas facas estão na fila e de quanto trabalho a sua dá (damasco e gravação levam mais). O prazo certinho vai na proposta.`,
  ],
  [
    "Como funciona o sinal?",
    "Gostou da proposta, você paga um sinal pra eu reservar a produção e o resto quando a faca fica pronta. Se precisar mudar alguma coisa no meio do caminho, eu te aviso antes de seguir.",
  ],
  [
    "E a afiação e a manutenção?",
    "A faca chega afiada e com as instruções de cuidado. Aço carbono pede pra secar logo depois de usar e uma gota de óleo de vez em quando. Qualquer dúvida depois, é só me chamar.",
  ],
  [
    "Você envia para todo o Brasil?",
    "Envio, sim. Vai com seguro e bem embalada, e o frete eu já coloco na proposta, conforme a sua cidade.",
  ],
];

export default async function OrcamentoPage() {
  const { env } = await getCloudflareContext({ async: true });
  const [todas, prazoCfg] = await Promise.all([listCategorias(env.DB), getPrazo(env.DB)]);
  const cats = todas.filter((c) => c.orcamento);
  const prazo = prazoTexto(prazoCfg);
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
                Me conta a faca que <em>você imagina</em>.
              </h1>
              <p className="lede">
                Preenche o que souber, o resto a gente acerta na conversa. Eu mesmo leio cada
                pedido e te respondo com valor, desenho e prazo. Hoje estou entregando em{" "}
                <strong>{prazo}</strong>.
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
            <h2 id="faq-t">O que mais me perguntam</h2>
          </div>
          <div className="faq">
            {FAQ(prazo).map(([q, a]) => (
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
