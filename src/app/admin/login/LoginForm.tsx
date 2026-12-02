"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";
import s from "./login.module.css";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className={s.form} noValidate>
      <label className={s.lbl} htmlFor="senha">
        Senha
      </label>
      <input
        className={s.inp}
        id="senha"
        name="senha"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        maxLength={200}
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? "e-senha" : undefined}
      />
      <p className={s.err} id="e-senha" role="alert">
        {state.error}
      </p>
      <button className={s.btn} type="submit" disabled={pending} aria-busy={pending || undefined}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
