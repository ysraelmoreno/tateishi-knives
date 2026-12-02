"use client";

import { useState, useTransition } from "react";
import { changeQuoteStatus, saveQuoteNote } from "@/app/admin/(painel)/orcamentos/actions";
import { useToast } from "@/components/admin/Toast";
import { QUOTE_STATUS, type QuoteStatus } from "@/lib/quotes/schema";
import { STATUS_LABEL } from "./labels";
import s from "./quotes.module.css";

const NOTA_MAX = 2000;

export function QuoteActions({ id, status, nota, wa }: { id: string; status: QuoteStatus; nota: string; wa: string }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [texto, setTexto] = useState(nota);

  const mudar = (st: QuoteStatus) =>
    start(async () => {
      const r = await changeQuoteStatus(id, st);
      toast(r.ok ? `Marcado como ${STATUS_LABEL[st]}` : r.erro);
    });

  return (
    <div className={s.qacts} aria-busy={pending || undefined}>
      <a
        className={s.waBtn}
        href={wa}
        target="_blank"
        rel="noopener"
        // Como no protótipo: responder um Novo já o marca como Respondido.
        onClick={() => status === "novo" && mudar("respondido")}
      >
        Responder no WhatsApp
      </a>
      <div>
        <span className={s.flabel} id="qsL">
          Situação do pedido
        </span>
        <div className={s.seg} role="group" aria-labelledby="qsL">
          {QUOTE_STATUS.map((st) => (
            <button key={st} type="button" aria-pressed={status === st} disabled={pending} onClick={() => mudar(st)}>
              {STATUS_LABEL[st]}
            </button>
          ))}
        </div>
      </div>
      <form
        className={s.nota}
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await saveQuoteNote(id, texto);
            toast(r.ok ? "Nota salva." : r.erro);
          });
        }}
      >
        <label className={s.flabel} htmlFor="qnota">
          Nota interna <span>(só você vê)</span>
        </label>
        <textarea
          id="qnota"
          rows={4}
          maxLength={NOTA_MAX}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Ex.: mandei proposta de R$ 1.400, ligar sexta."
        />
        <button className={s.btn} type="submit" disabled={pending || texto === nota}>
          {pending ? "Salvando…" : "Salvar nota"}
        </button>
      </form>
    </div>
  );
}
