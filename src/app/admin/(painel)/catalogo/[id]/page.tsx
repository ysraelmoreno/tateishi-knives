import { notFound } from "next/navigation";
import { KnifeWizard } from "@/components/admin/KnifeWizard/KnifeWizard";
import { first } from "@/lib/db";
import { COLS } from "@/lib/catalog/queries";
import { rowToKnife, type KnifeRow } from "@/lib/catalog/schema";
import { wizardTipos } from "@/lib/catalog/categorias";
import { getDb } from "@/lib/env";

export default async function EditarFacaPage({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent((await params).id);
  const row = id.length <= 120 ? await first<KnifeRow>(getDb(), `SELECT ${COLS} FROM knives WHERE id = ?`, id) : null;
  if (!row) notFound();
  return <KnifeWizard knife={rowToKnife(row)} tipos={await wizardTipos(getDb())} />;
}
