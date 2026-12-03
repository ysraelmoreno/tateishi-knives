import Link from "next/link";
import { CatalogList } from "@/components/admin/catalog/CatalogList";
import { listAdminKnives } from "@/lib/catalog/admin-repo";
import { getDb } from "@/lib/env";

export default async function CatalogoPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const [knives, { f }] = await Promise.all([listAdminKnives(getDb()), searchParams]);
  return (
    <>
      <CatalogList knives={knives} initialStatus={f === "rascunho" ? "rascunho" : ""} />
      <p>
        <Link href="/admin/catalogo/tipos">Textos dos tipos</Link> (páginas /catalogo/gyuto e outras)
      </p>
    </>
  );
}
