"use client";

import { useActionState, useEffect } from "react";
import { useToast } from "@/components/admin/Toast";
import { saveSettings, type SettingsState } from "./actions/settings";
import s from "./inicio.module.css";

export function WhatsappForm({ atual }: { atual: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  const toast = useToast();
  useEffect(() => {
    if (state.at) toast(state.ok ? "WhatsApp salvo." : "Número não salvo: confira o formato.");
  }, [state, toast]);
  return (
    <form action={action} className={s.box} noValidate>
      <label className={s.lbl} htmlFor="whatsapp">
        Número que recebe os clientes
      </label>
      <input
        className={s.inp}
        id="whatsapp"
        name="whatsapp"
        type="tel"
        inputMode="tel"
        autoComplete="off"
        placeholder="+55 (15) 99123-4567"
        defaultValue={state.numero ?? atual}
        maxLength={40}
        aria-invalid={state.erro ? true : undefined}
        aria-describedby="e-whatsapp"
      />
      <p className={s.err} id="e-whatsapp" role="alert">
        {state.erro}
      </p>
      <button className={s.btn} type="submit" disabled={pending} aria-busy={pending || undefined}>
        {pending ? "Salvando…" : "Salvar"}
      </button>
    </form>
  );
}
