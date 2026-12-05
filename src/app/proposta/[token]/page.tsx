import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/env";
import { brl, calcTotais } from "@/lib/proposals/money";
import { getProposalByToken } from "@/lib/proposals/repo";
import { dataBR, numeroTxt, shownStatus } from "@/lib/proposals/schema";
import { quotesKey } from "@/lib/quotes/key";
import { getWhatsapp, WHATSAPP_FALLBACK } from "@/lib/settings";
import { waLink } from "@/lib/whatsapp";
import s from "./proposta.module.css";

// Link que o cliente recebe pelo WhatsApp: a proposta em HTML (lê bem no celular) e o PDF para baixar.
// Fora do (site): sem menu nem rodapé. Sem índice (X-Robots-Tag em next.config.ts e meta robots), sem cache,
// sem Referer (o token não vaza ao clicar num link). Token inválido, desconhecido ou de rascunho → 404.

export const metadata: Metadata = {
  title: { absolute: "Proposta — R. Tateishi" },
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

const SPECS = [
  ["tipo", "Tipo"],
  ["aco", "Aço"],
  ["comprimento", "Comprimento"],
  ["cabo", "Cabo"],
  ["saya", "Saya"],
  ["gravacao", "Gravação"],
] as const;

export default async function PropostaPublica({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = getDb();
  const key = await quotesKey();
  const p = key ? await getProposalByToken(db, key, token) : null;
  if (!p || p.locked) notFound();
  const st = shownStatus(p);
  const t = calcTotais(p);
  const primeiro = p.nome.trim().split(/\s+/)[0];
  const numero = await getWhatsapp(db);
  const wa = numero === WHATSAPP_FALLBACK ? null : waLink(numero, `Olá, Rafael! Vi a proposta ${numeroTxt(p.numero)}.`);
  const oque = p.itens.length > 1 ? "as suas facas" : "a sua faca";

  return (
    <div className={s.page}>
      <main className={s.sheet}>
        <header className={s.top}>
          {/* eslint-disable-next-line @next/next/no-img-element -- logo estático em public/ (o loader de imagens do site é do R2) */}
          <img className={s.logo} src="/logo-tinta.png" alt="R. Tateishi — Cutelaria Artesanal" width={1116} height={1200} />
          <div className={s.num}>
            <span className={s.eyebrow}>Proposta nº</span>
            <b>{String(p.numero).padStart(4, "0")}</b>
            <small>Válida até {dataBR(p.validade)}</small>
          </div>
        </header>

        {st === "expirada" && (
          <p className={s.aviso} role="status">
            Esta proposta venceu em {dataBR(p.validade)}. Se ainda tiver interesse, me chama no WhatsApp que eu atualizo para
            você.
          </p>
        )}
        {st === "aceita" && (
          <p className={s.ok} role="status">
            Proposta aceita. Obrigado pela confiança.
          </p>
        )}
        {st === "recusada" && (
          <p className={s.aviso} role="status">
            Esta proposta foi encerrada. Se quiser conversar de novo, é só me chamar.
          </p>
        )}

        <section className={s.intro}>
          <h1>Olá, {primeiro}.</h1>
          <p>
            Segue a proposta que preparei para {oque}. Cada faca é feita à mão, uma de cada vez, na minha oficina em
            Sorocaba (SP). Se estiver tudo certo, me avise pelo WhatsApp e a gente combina o sinal para eu começar.
          </p>
        </section>

        <section>
          <h2 className={s.eyebrow}>{p.itens.length > 1 ? "As facas" : "A faca"}</h2>
          <ol className={s.items}>
            {p.itens.map((it, i) => (
              <li key={i}>
                <span className={s.n}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{it.descricao}</h3>
                  <dl>
                    {SPECS.filter(([k]) => it[k]).map(([k, l]) => (
                      <div key={k}>
                        <dt>{l}</dt>
                        <dd>{it[k]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <strong>{brl(it.valor)}</strong>
              </li>
            ))}
          </ol>
          <dl className={s.totais}>
            <div>
              <dt>Facas</dt>
              <dd>{brl(t.subtotal)}</dd>
            </div>
            {t.frete > 0 && (
              <div>
                <dt>Frete</dt>
                <dd>{brl(t.frete)}</dd>
              </div>
            )}
            {t.desconto > 0 && (
              <div>
                <dt>Desconto</dt>
                <dd>− {brl(t.desconto)}</dd>
              </div>
            )}
            <div className={s.total}>
              <dt>Total</dt>
              <dd>{brl(t.total)}</dd>
            </div>
            {t.sinal > 0 && (
              <>
                <div className={s.sinal}>
                  <dt>Sinal para começar{p.sinal_tipo === "pct" ? ` (${p.sinal}%)` : ""}</dt>
                  <dd>{brl(t.sinal)}</dd>
                </div>
                <div>
                  <dt>Restante</dt>
                  <dd>{brl(t.restante)}</dd>
                </div>
              </>
            )}
          </dl>
        </section>

        <section>
          <h2 className={s.eyebrow}>Condições</h2>
          <dl className={s.cond}>
            {p.prazo && (
              <div>
                <dt>Prazo de produção</dt>
                <dd>{p.prazo}</dd>
              </div>
            )}
            {p.pagamento && (
              <div>
                <dt>Forma de pagamento</dt>
                <dd>{p.pagamento}</dd>
              </div>
            )}
            <div>
              <dt>Validade</dt>
              <dd>Esta proposta vale até {dataBR(p.validade)}.</dd>
            </div>
            {p.observacoes && (
              <div>
                <dt>Observações</dt>
                <dd>{p.observacoes}</dd>
              </div>
            )}
          </dl>
        </section>

        <div className={s.acts}>
          {wa && (
            <a className={s.wa} href={wa} target="_blank" rel="noopener noreferrer">
              Responder no WhatsApp
            </a>
          )}
          <a className={s.btn} href={`/proposta/${token}/pdf`}>
            Baixar PDF
          </a>
        </div>

        <footer className={s.sign}>
          <p>Qualquer dúvida, é só me chamar.</p>
          <b>Rafael Tateishi</b>
          <small>R. Tateishi — Cutelaria Artesanal · Sorocaba (SP) · envio para todo o Brasil</small>
        </footer>
      </main>
    </div>
  );
}
