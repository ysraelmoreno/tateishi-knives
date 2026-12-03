import Link from "@/components/admin/Pending";
import s from "./catalog.module.css";

/** Abas do Catálogo: Facas | Categorias (tipos de faca). Fica no topo das duas telas. */
export function CatalogTabs({ atual }: { atual: "facas" | "categorias" }) {
  return (
    <nav className={s.tabs} aria-label="Catálogo">
      <Link href="/admin/catalogo" aria-current={atual === "facas" ? "page" : undefined}>
        Facas
      </Link>
      <Link href="/admin/catalogo/categorias" aria-current={atual === "categorias" ? "page" : undefined}>
        Categorias
      </Link>
    </nav>
  );
}
