import { CatalogList } from "@/components/admin/catalog/CatalogList";
import { CatalogTabs } from "@/components/admin/catalog/CatalogTabs";
import { listAdminKnives } from "@/lib/catalog/admin-repo";
import { getDb } from "@/lib/env";

export default async function CatalogoPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const [knives, { f }] = await Promise.all([listAdminKnives(getDb()), searchParams]);
  return (
    <>
      <CatalogTabs atual="facas" />
      <CatalogList knives={knives} initialStatus={f === "rascunho" ? "rascunho" : ""} />
    </>
  );
}
