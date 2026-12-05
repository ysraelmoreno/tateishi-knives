import Link from "@/components/admin/Pending";
import { ProposalPill } from "@/components/admin/proposals/ProposalList";
import ps from "@/components/admin/proposals/proposals.module.css";
import { brl } from "@/lib/proposals/money";
import type { ProposalListItem } from "@/lib/proposals/repo";
import { numeroTxt, shownStatus } from "@/lib/proposals/schema";
import type { QuoteRow } from "@/lib/quotes/admin-repo";
import { QUOTE_LABELS } from "@/lib/quotes/schema";
import { waLink, withBrDdi } from "@/lib/whatsapp";
import { quando, STATUS_LABEL } from "./labels";
import { QuoteActions } from "./QuoteActions";
import s from "./quotes.module.css";

const WIDE = new Set(["personalizacao", "referencias", "mensagem"]);

function clienteWa(q: QuoteRow) {
  const primeiro = q.nome.split(" ")[0];
  const msg =
    `Olá, ${primeiro}! Aqui é o Rafael, da R. Tateishi Cutelaria. Recebi seu pedido de orçamento de uma ${q.tipo || "faca"}` +
    (q.comprimento ? ` de ${q.comprimento}` : "") +
    (q.aco ? `, aço ${q.aco}` : "") +
    ". Obrigado pelo interesse! Posso te passar os detalhes e o valor por aqui?";
  return waLink(withBrDdi(q.whatsapp), msg);
}

/** Detalhe do orçamento: os 16 campos em 2 colunas (QUOTE_LABELS), WhatsApp, situação e nota interna. */
export function QuoteDetail({
  q,
  voltar,
  propostas = [],
}: {
  q: QuoteRow;
  voltar: string;
  propostas?: Omit<ProposalListItem, "nome">[];
}) {
  const wa = clienteWa(q);
  return (
    <article className={s.qcard}>
      <Link className={s.qback} href={voltar}>
        ← Todos os orçamentos
      </Link>
      <div className={s.qhead}>
        <div>
          <h2>{q.nome}</h2>
          <p>
            {q.cidade}/{q.uf} · recebido {quando(q.created_at)} · prefere {q.contato_pref || "WhatsApp"}
            {q.faca_ref && <> · faca de referência: {q.faca_ref}</>}
          </p>
        </div>
        <span className={`${s.pill} ${s[q.status]}`}>{STATUS_LABEL[q.status]}</span>
      </div>
      <dl className={s.fields}>
        {Object.entries(QUOTE_LABELS).map(([k, label]) => {
          const v = String(q[k as keyof QuoteRow] ?? "");
          return (
            <div key={k} className={WIDE.has(k) ? s.wide : undefined}>
              <dt>{label}</dt>
              <dd>
                {!v ? (
                  "—"
                ) : k === "email" ? (
                  <a href={`mailto:${v}`}>{v}</a>
                ) : k === "whatsapp" ? (
                  <a href={wa} target="_blank" rel="noopener">
                    {v}
                  </a>
                ) : (
                  v
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      {q.fotos > 0 && (
        <section className={s.fotos} aria-label="Fotos de referência">
          <h3>Fotos que o cliente enviou</h3>
          <ul>
            {Array.from({ length: q.fotos }, (_, n) => {
              const src = `/api/admin/orcamentos/${q.id}/foto/${n}`;
              return (
                <li key={n}>
                  <a href={src} target="_blank" rel="noopener">
                    {/* eslint-disable-next-line @next/next/no-img-element -- foto privada, servida decifrada pelo painel */}
                    <img src={src} alt={`Foto ${n + 1} do cliente`} loading="lazy" />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section className={ps.related} aria-label="Propostas deste pedido">
        <h3>Propostas</h3>
        {propostas.length > 0 && (
          <ul>
            {propostas.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/propostas/${p.id}`}>
                  <span>
                    {numeroTxt(p.numero)} · {brl(p.total)}
                  </span>
                  <ProposalPill st={shownStatus(p)} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link className={ps.primary} href={`/admin/propostas/nova?orcamento=${q.id}`}>
          Montar proposta
        </Link>
      </section>
      <QuoteActions key={q.id} id={q.id} status={q.status} nota={q.nota} wa={wa} />
    </article>
  );
}
