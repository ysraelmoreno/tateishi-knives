import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "@/components/admin/Pending";
import { ProposalForm } from "@/components/admin/proposals/ProposalForm";
import { ProposalPill } from "@/components/admin/proposals/ProposalList";
import { SentActions } from "@/components/admin/proposals/SentActions";
import s from "@/components/admin/proposals/proposals.module.css";
import q from "@/components/admin/quotes/quotes.module.css";
import { quando } from "@/components/admin/quotes/labels";
import { listCategorias } from "@/lib/catalog/categorias";
import { getDb } from "@/lib/env";
import { fromProposal } from "@/lib/proposals/form";
import { brl, calcTotais } from "@/lib/proposals/money";
import { getProposal } from "@/lib/proposals/repo";
import { dataBR, shownStatus } from "@/lib/proposals/schema";
import { proposalPath, proposalWaLink, publicBase } from "@/lib/proposals/share";
import { quotesKey } from "@/lib/quotes/key";

const SPECS = [
  ["tipo", "Tipo"],
  ["aco", "Aço"],
  ["comprimento", "Comprimento"],
  ["cabo", "Cabo"],
  ["saya", "Saya"],
  ["gravacao", "Gravação"],
] as const;

async function origin() {
  const h = await headers();
  const host = h.get("host");
  if (!host) return null;
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

export default async function PropostaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const key = await quotesKey();
  const p = await getProposal(db, key, id);
  if (!p) notFound();
  const shown = shownStatus(p);
  const voltar = (
    <Link className={q.qback} href={p.quote_id ? `/admin/orcamentos?id=${p.quote_id}` : "/admin/propostas"}>
      ← {p.quote_id ? "Voltar ao orçamento" : "Todas as propostas"}
    </Link>
  );
  const head = (
    <div className={s.head}>
      <div>
        <h2>
          Proposta {String(p.numero).padStart(4, "0")} · {p.nome}
        </h2>
        <p>
          Criada {quando(p.created_at)}
          {p.enviada_em && <> · enviada {quando(p.enviada_em)}</>} · vale até {dataBR(p.validade)}
          {p.quote_id && (
            <>
              {" · "}
              <Link href={`/admin/orcamentos?id=${p.quote_id}`}>ver orçamento</Link>
            </>
          )}
        </p>
      </div>
      <ProposalPill st={shown} />
    </div>
  );

  if (p.locked)
    return (
      <>
        {voltar}
        {head}
        <p className={q.empty} role="alert">
          Não deu para abrir os dados dessa proposta (chave QUOTES_KEY ausente ou trocada).
        </p>
      </>
    );

  if (p.status === "rascunho") {
    const cats = await listCategorias(db);
    return (
      <>
        {voltar}
        {head}
        <ProposalForm key={p.updated_at} id={p.id} numero={p.numero} quoteId={p.quote_id} inicial={fromProposal(p)} tipos={cats.map((c) => c.nome)} />
      </>
    );
  }

  const link = publicBase(await origin()) + proposalPath(p.token);
  const t = calcTotais(p);
  return (
    <>
      {voltar}
      {head}
      <div className={s.form}>
        <SentActions
          id={p.id}
          status={p.status}
          shown={shown}
          link={link}
          wa={proposalWaLink(p, link)}
          temWhatsapp={!!p.whatsapp.trim()}
        />
        <section className={s.card}>
          <h2>O que foi enviado</h2>
          <ul className={s.items}>
            {p.itens.map((it, i) => (
              <li key={i}>
                <b>{it.descricao}</b>
                <strong>{brl(it.valor)}</strong>
                <span>
                  {SPECS.filter(([k]) => it[k])
                    .map(([k, l]) => `${l}: ${it[k]}`)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
          <dl className={s.resumo}>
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
              <div>
                <dt>Sinal{p.sinal_tipo === "pct" ? ` (${p.sinal}%)` : ""}</dt>
                <dd>{brl(t.sinal)}</dd>
              </div>
            )}
          </dl>
          <dl className={q.fields}>
            {(
              [
                ["WhatsApp", p.whatsapp],
                ["E-mail", p.email],
                ["Cidade", [p.cidade, p.uf].filter(Boolean).join("/")],
                ["Prazo", p.prazo],
                ["Pagamento", p.pagamento],
                ["Observações", p.observacoes],
              ] as const
            ).map(([l, v]) => (
              <div key={l} className={l === "Observações" || l === "Pagamento" ? q.wide : undefined}>
                <dt>{l}</dt>
                <dd>{v || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
