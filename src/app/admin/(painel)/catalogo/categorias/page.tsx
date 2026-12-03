import { CatalogTabs } from "@/components/admin/catalog/CatalogTabs";
import { all } from "@/lib/db";
import { listCategorias } from "@/lib/catalog/categorias";
import { typeContent } from "@/lib/catalog/types";
import { getDb } from "@/lib/env";
import s from "@/components/admin/builder/basic/basic.module.css";
import { CategoriaForm } from "./CategoriaForm";

// Categorias (tipos de faca): cards do orçamento e variações, tipos do wizard, filtro do catálogo e as páginas
// /catalogo/<slug> (textos que também vão ao Google).
export default async function CategoriasPage() {
  const db = getDb();
  const [cats, usos] = await Promise.all([
    listCategorias(db),
    all<{ tipo: string; n: number }>(db, "SELECT tipo, count(*) AS n FROM knives GROUP BY tipo"),
  ]);
  const n = Object.fromEntries(usos.map((u) => [u.tipo, u.n]));
  return (
    <section className={s.wrap}>
      <CatalogTabs atual="categorias" />
      <p>
        Os tipos de faca do site (Gyuto, Petty…). Aparecem no orçamento, no cadastro das facas e no filtro do catálogo,
        e cada um tem a sua página no site. Toque numa categoria para editar, ou em “+ Nova categoria” para criar.
      </p>
      <ol className={s.secs}>
        <CategoriaForm ordem={(cats.at(-1)?.ordem ?? 0) + 1} />
        {cats.map((c) => (
          <CategoriaForm key={c.slug} categoria={c} padrao={typeContent({ ...c, titulo: "", descricao: "", intro: "" })} facas={n[c.nome] ?? 0} />
        ))}
      </ol>
    </section>
  );
}
