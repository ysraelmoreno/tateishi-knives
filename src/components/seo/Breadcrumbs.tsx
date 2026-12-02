import Link from "next/link";
import { breadcrumbs } from "@/lib/seo/jsonld";
import { JsonLd } from "./JsonLd";
import "./breadcrumbs.css";

/** Trilha visível + BreadcrumbList. O último item é a página atual (sem link). */
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Você está em">
      <ol>
        {items.map((it, i) => (
          <li key={it.path}>
            {i === items.length - 1 ? (
              <span aria-current="page">{it.name}</span>
            ) : (
              <Link href={it.path}>{it.name}</Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbs(items)} />
    </nav>
  );
}
