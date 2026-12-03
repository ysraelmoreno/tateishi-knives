import Link from "next/link";
import { getTypeContent, TYPE_SLUGS } from "@/lib/catalog/types";
import { getDb } from "@/lib/env";
import s from "@/components/admin/builder/basic/basic.module.css";
import { TypeTextsForm } from "./TypeTextsForm";

// "Textos dos tipos" (T26, SEO.md §5): título, descrição e introdução de cada landing /catalogo/<tipo>.
export default async function TiposPage() {
  const db = getDb();
  const tipos = await Promise.all(
    Object.entries(TYPE_SLUGS).map(async ([slug, tipo]) => ({ slug, tipo, atual: (await getTypeContent(db, slug))! })),
  );
  return (
    <section className={s.wrap}>
      <p>
        <Link href="/admin/catalogo">← Catálogo</Link>
      </p>
      <h1>Textos dos tipos</h1>
      <p>Aparecem nas páginas de cada tipo (ex.: /catalogo/gyuto) e no Google.</p>
      <ol className={s.secs}>
        {tipos.map((t) => (
          <TypeTextsForm key={t.slug} {...t} />
        ))}
      </ol>
    </section>
  );
}
