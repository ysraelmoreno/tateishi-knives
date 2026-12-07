import Link from "@/components/admin/Pending";
import { getDashboard } from "@/lib/admin/dashboard";
import { quotesKey } from "@/lib/quotes/key";
import { getDb } from "@/lib/env";
import { getPrazo, getWhatsapp, WHATSAPP_FALLBACK } from "@/lib/settings";
import { PrazoForm } from "./PrazoForm";
import { WhatsappForm } from "./WhatsappForm";
import s from "./inicio.module.css";

const TZ = "America/Sao_Paulo";
const STATUS: Record<string, string> = {
  novo: "Novo",
  respondido: "Respondido",
  fechado: "Fechado",
  perdido: "Perdido",
};

function saudacao(now: Date) {
  const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: TZ }).format(now));
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}
const quando = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(
    new Date(iso),
  );

export default async function InicioPage() {
  const db = getDb();
  const [d, whatsapp, prazo] = await Promise.all([getDashboard(db, await quotesKey()), getWhatsapp(db), getPrazo(db)]);
  const now = new Date();
  const totalInteresses = d.interessesPorOrigem.reduce((a, o) => a + o.total, 0);
  return (
    <>
      <div className={s.hello}>
        <h2 className={s.h1}>{saudacao(now)}, Rafael</h2>
        <p className={s.date}>
          {new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(now)}
        </p>
      </div>

      <div className={s.stats}>
        <Link className={s.stat} href="/admin/catalogo">
          <b>{d.publicadas}</b>
          <span>facas publicadas</span>
        </Link>
        <Link className={s.stat} href="/admin/catalogo?f=rascunho">
          <b>{d.rascunhos}</b>
          <span>rascunhos</span>
        </Link>
        <Link className={`${s.stat} ${d.orcamentosNovos ? s.hot : ""}`} href="/admin/orcamentos">
          <b>{d.orcamentosNovos}</b>
          <span>orçamentos novos</span>
        </Link>
      </div>

      <div className={s.cols}>
        <section>
          <div className={s.sechead}>
            <h2 className={s.h2}>Últimos orçamentos</h2>
            <Link href="/admin/orcamentos">Ver todos</Link>
          </div>
          {d.ultimosOrcamentos.length ? (
            <ul className={s.list}>
              {d.ultimosOrcamentos.map((q) => (
                <li key={q.id}>
                  <Link className={s.row} href={`/admin/orcamentos?id=${encodeURIComponent(q.id)}`}>
                    <b>{q.nome}</b>
                    <time dateTime={q.created_at}>{quando(q.created_at)}</time>
                    <span className={`${s.pill} ${q.status === "novo" ? s.novo : ""}`}>{STATUS[q.status] ?? q.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.empty}>Nenhum orçamento ainda.</p>
          )}
        </section>

        <div className={s.stack}>
          {d.rascunhosRecentes.length > 0 && (
            <section>
              <div className={s.sechead}>
                <h2 className={s.h2}>Rascunhos para terminar</h2>
              </div>
              <ul className={s.list}>
                {d.rascunhosRecentes.map((k) => (
                  <li key={k.id}>
                    <Link className={s.row} href={`/admin/catalogo/${encodeURIComponent(k.id)}`}>
                      <b>{k.nome || "Sem nome"}</b>
                      <span className={s.muted}>toque para terminar</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <div className={s.sechead}>
              <h2 className={s.h2}>Interesses no WhatsApp</h2>
              <span className={s.muted}>últimos 30 dias · {totalInteresses}</span>
            </div>
            {totalInteresses ? (
              <div className={s.box}>
                <h3 className={s.h3}>Por faca</h3>
                <ul className={s.bars}>
                  {d.interessesPorFaca.map((i) => (
                    <li key={i.knife_id}>
                      <span>{i.nome ?? (i.knife_id === "geral" ? "Sem faca (geral)" : i.knife_id)}</span>
                      <b>{i.total}</b>
                    </li>
                  ))}
                </ul>
                <h3 className={s.h3}>Por origem</h3>
                <ul className={s.bars}>
                  {d.interessesPorOrigem.map((o) => (
                    <li key={o.origem}>
                      <span>{o.origem}</span>
                      <b>{o.total}</b>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className={s.empty}>Nenhum clique no WhatsApp nos últimos 30 dias.</p>
            )}
          </section>

          <section>
            <div className={s.sechead}>
              <h2 className={s.h2}>WhatsApp da oficina</h2>
            </div>
            <WhatsappForm atual={whatsapp === WHATSAPP_FALLBACK ? "" : whatsapp} />
          </section>

          <section>
            <div className={s.sechead}>
              <h2 className={s.h2}>Prazo das encomendas</h2>
            </div>
            <PrazoForm min={prazo.min} max={prazo.max} />
          </section>
        </div>
      </div>
    </>
  );
}
