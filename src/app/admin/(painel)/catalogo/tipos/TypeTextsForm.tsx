"use client";

import { useActionState, useEffect } from "react";
import { useToast } from "@/components/admin/Toast";
import type { TypeContent } from "@/lib/catalog/types";
import { saveTypeTexts, type TypeTextsState } from "./actions";
import s from "@/components/admin/builder/basic/basic.module.css";

export function TypeTextsForm({ slug, tipo, atual }: { slug: string; tipo: string; atual: TypeContent }) {
  const [state, action, pending] = useActionState<TypeTextsState, FormData>(saveTypeTexts, {});
  const toast = useToast();
  useEffect(() => {
    if (state.at) toast(state.ok ? `Textos de ${tipo} salvos.` : (state.erro ?? "Não salvo."));
  }, [state, toast, tipo]);
  return (
    <li className={s.sec}>
      <details>
        <summary>{tipo}</summary>
        <form action={action} className={s.fields}>
          <input type="hidden" name="slug" value={slug} />
          <label className={s.field}>
            <span>Título (até 60)</span>
            <input name="titulo" type="text" maxLength={60} required defaultValue={atual.titulo} />
          </label>
          <label className={s.field}>
            <span>Descrição (até 155)</span>
            <textarea name="descricao" rows={2} maxLength={155} required defaultValue={atual.descricao} />
          </label>
          <label className={s.field}>
            <span>Introdução (2 ou 3 parágrafos, separados por linha em branco; até 1500)</span>
            <textarea name="intro" rows={8} maxLength={1500} required defaultValue={atual.intro} />
          </label>
          <p role="alert">{state.erro}</p>
          <button type="submit" className={`${s.btn} ${s.red}`} disabled={pending}>
            {pending ? "Salvando…" : "Salvar"}
          </button>
        </form>
      </details>
    </li>
  );
}
