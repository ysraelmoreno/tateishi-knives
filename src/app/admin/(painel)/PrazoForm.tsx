"use client";

import { useActionState, useEffect } from "react";
import { useToast } from "@/components/admin/Toast";
import { savePrazoAction, type PrazoState } from "./actions/settings";
import s from "./inicio.module.css";

/** Prazo médio das encomendas (dias): o site mostra "30 a 60 dias" no Início, no orçamento e nas facas. */
export function PrazoForm({ min, max }: { min: number; max: number }) {
  const [state, action, pending] = useActionState<PrazoState, FormData>(savePrazoAction, {});
  const toast = useToast();
  useEffect(() => {
    if (state.at)
      toast(
        state.ok
          ? "Prazo salvo. O site já mostra o novo prazo."
          : "Prazo não salvo: confira os dias.",
      );
  }, [state, toast]);
  const inv = state.erro ? { "aria-invalid": true as const, "aria-describedby": "e-prazo" } : {};
  return (
    <form action={action} className={s.box} noValidate>
      <span className={s.lbl} id="prazoL">
        Prazo médio de uma encomenda (dias)
      </span>
      <div className={s.prazo} role="group" aria-labelledby="prazoL">
        <label>
          de
          <input
            className={s.inp}
            name="min"
            type="number"
            inputMode="numeric"
            min={1}
            max={365}
            required
            defaultValue={state.min ?? min}
            aria-label="Mínimo de dias"
            {...inv}
          />
        </label>
        <label>
          a
          <input
            className={s.inp}
            name="max"
            type="number"
            inputMode="numeric"
            min={1}
            max={365}
            required
            defaultValue={state.max ?? max}
            aria-label="Máximo de dias"
            {...inv}
          />
        </label>
      </div>
      <p className={s.err} id="e-prazo" role="alert">
        {state.erro}
      </p>
      <button className={s.btn} type="submit" disabled={pending} aria-busy={pending || undefined}>
        {pending ? "Salvando…" : "Salvar"}
      </button>
    </form>
  );
}
