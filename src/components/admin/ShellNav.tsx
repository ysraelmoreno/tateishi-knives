"use client";

import Link from "@/components/admin/Pending";
import { usePathname } from "next/navigation";
import s from "./Shell.module.css";

const ICONS = {
  inicio: "M3 11 12 4l9 7v9h-6v-6H9v6H3z",
  catalogo: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  orcamentos: "M3 13h5l1 3h6l1-3h5M3 13l3-8h12l3 8v6H3z",
  propostas: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
  pagina: "M3 4h18v16H3zM3 9h18M9 9v11",
};

export const NAV = [
  { href: "/admin", label: "Início", icon: ICONS.inicio },
  { href: "/admin/catalogo", label: "Catálogo", icon: ICONS.catalogo },
  { href: "/admin/orcamentos", label: "Orçamentos", icon: ICONS.orcamentos },
  { href: "/admin/propostas", label: "Propostas", icon: ICONS.propostas },
  { href: "/admin/pagina", label: "Página", icon: ICONS.pagina },
] as const;

const current = (path: string) =>
  NAV.find((n) => (n.href === "/admin" ? path === "/admin" : path.startsWith(n.href)));

function Links({ badge }: { badge: number }) {
  const path = usePathname();
  const cur = current(path);
  return NAV.map((n) => (
    <Link key={n.href} href={n.href} aria-current={cur === n ? "page" : undefined}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d={n.icon} />
      </svg>
      {n.label}
      {n.href === "/admin/orcamentos" && badge > 0 && (
        <span className={s.badge} aria-label={`${badge} novos`}>
          {badge}
        </span>
      )}
    </Link>
  ));
}

/** Menu lateral (desktop) ou barra de baixo (celular). */
export function ShellNav({ variant, badge }: { variant: "side" | "bottom"; badge: number }) {
  return (
    <nav aria-label="Principal" className={variant === "bottom" ? s.bnav : s.sideNav}>
      <Links badge={badge} />
    </nav>
  );
}

/** Título do topo a partir da rota. */
export function ShellTitle() {
  const path = usePathname();
  return (
    <h1 className={s.title} id="topTitle">
      {current(path)?.label ?? "Painel"}
    </h1>
  );
}
