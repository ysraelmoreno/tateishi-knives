import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth/guard";
import { LoginForm } from "./LoginForm";
import s from "./login.module.css";

export const metadata: Metadata = {
  title: "Entrar — Painel R. Tateishi",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className={s.page}>
      <div className={s.card}>
        <span className={s.mark} aria-hidden="true" />
        <p className={s.eyebrow}>R. Tateishi · Painel</p>
        <h1 className={s.title}>Entrar</h1>
        <p className={s.hint}>Só o dono da oficina tem acesso.</p>
        <LoginForm />
      </div>
    </main>
  );
}
