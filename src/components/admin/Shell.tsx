import Link from "@/components/admin/Pending";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/login/actions";
import { ShellNav, ShellTitle } from "./ShellNav";
import { ToastProvider } from "./Toast";
import s from "./Shell.module.css";

/** Moldura do painel (protótipo docs/pages/admin): menu lateral, topo com título, barra no celular, toast. */
export function Shell({ children, novos }: { children: ReactNode; novos: number }) {
  return (
    <ToastProvider>
      <div className={s.shell}>
        <a className={s.skip} href="#main">
          Pular para o conteúdo
        </a>
        <aside className={s.side} aria-label="Menu do painel">
          <Link className={s.brand} href="/admin">
            <span className={s.mark} aria-hidden="true" />
            <span>
              <b>R. Tateishi</b>
              <small>Painel da oficina</small>
            </span>
          </Link>
          <ShellNav variant="side" badge={novos} />
          <div className={s.foot}>
            <a href="/" target="_blank" rel="noopener">
              Ver o site ↗
            </a>
            <form action={logout}>
              <button type="submit" className={s.linkBtn}>
                Sair
              </button>
            </form>
          </div>
        </aside>
        <div className={s.col}>
          <header className={s.top}>
            <span className={`${s.mark} ${s.topMark}`} aria-hidden="true" />
            <ShellTitle />
          </header>
          <main id="main" className={s.main}>
            {children}
          </main>
        </div>
        <ShellNav variant="bottom" badge={novos} />
      </div>
    </ToastProvider>
  );
}
