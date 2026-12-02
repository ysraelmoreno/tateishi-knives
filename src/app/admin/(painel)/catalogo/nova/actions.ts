"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { affectedPaths, getAdminKnife } from "@/lib/catalog/admin-repo";
import { upsertKnife, type UpsertResult } from "@/lib/catalog/upsert";
import { getDb } from "@/lib/env";

/**
 * Wizard Nova/Editar faca (T15). Sem `originalId` cria; com ele edita. Revalida como a T14 (affectedPaths + layout
 * do painel) a faca salva e, se o id ou o tipo mudou, também a antiga.
 */
export async function saveKnife(raw: unknown, originalId?: string): Promise<UpsertResult> {
  await requireAdmin();
  const db = getDb();
  const before =
    typeof originalId === "string" && originalId.length <= 120 ? await getAdminKnife(db, originalId) : null;
  if (originalId !== undefined && !before) {
    return { ok: false, campos: { id: "Essa faca não existe mais. Recarregue a página." } };
  }
  const r = await upsertKnife(db, raw, { originalId: before?.id });
  if (!r.ok) return r;
  const tipo = (raw as { tipo: string }).tipo;
  const paths = new Set(affectedPaths({ id: r.id, tipo }));
  if (before) for (const p of affectedPaths(before)) paths.add(p);
  for (const p of paths) revalidatePath(p);
  revalidatePath("/admin", "layout");
  return r;
}
