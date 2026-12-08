"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV = [
  { href: "/", label: "Início" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/portfolio", label: "Portfólio" },
  { href: "/cuteleiro", label: "O cuteleiro" },
  { href: "/orcamento", label: "Orçamento" },
] as const;

/** Item do menu da página atual. A página de uma faca pertence ao Catálogo. */
export function currentHref(pathname: string): string | null {
  if (pathname === "/") return "/";
  if (pathname.startsWith("/faca/")) return "/catalogo";
  const item = NAV.find(
    (n) => n.href !== "/" && (pathname === n.href || pathname.startsWith(n.href + "/")),
  );
  return item?.href ?? null;
}

export function Header() {
  const pathname = usePathname() ?? "/";
  const current = currentHref(pathname);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Fecha o menu ao trocar de página (ajuste de estado durante o render, sem efeito).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Revelação (.rv → .rv.in) ao entrar na tela; refeita a cada página.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  const aria = (href: string) => (href === current ? ("page" as const) : undefined);

  return (
    <header id="top" className={`site-header${scrolled ? " scrolled" : ""}`}>
      <nav className="wrap nav" aria-label="Principal">
        <Link href="/" className="logo" aria-label="R. Tateishi Cutelaria Artesanal — início">
          <span className="mark" aria-hidden="true" />
          <span className="name">
            R. Tateishi<small>Cutelaria Artesanal</small>
          </span>
        </Link>
        <ul className="menu">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={aria(n.href)}>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link className="btn nav-cta" href="/orcamento">
          Encomendar
        </Link>
        <button
          type="button"
          className="burger"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="drawer"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? (
            // Santoku: lâmina de ponta "pé de ovelha" (lombo desce até o fio) + cabo.
            <svg className="santoku" viewBox="0 0 34 14" aria-hidden="true">
              <path d="M12 3.2H24Q31 3.4 33.2 9.4Q30 10.8 26 10.8H12Z" fill="none" stroke="currentColor" />
              <path d="M1.5 5.6H11.5V9.2H1.5Q1 7.4 1.5 5.6Z" fill="currentColor" />
            </svg>
          ) : (
            <span />
          )}
        </button>
      </nav>
      <div className={`drawer${open ? " open" : ""}`} id="drawer">
        <ul>
          {NAV.map((n, i) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={aria(n.href)} onClick={() => setOpen(false)}>
                {n.label} <small>{String(i + 1).padStart(2, "0")}</small>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
