"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import {
  affectedPaths,
  deleteKnife,
  duplicateKnife,
  getAdminKnife,
  markAvailable,
  markSold,
  setFeatured,
  setPublished,
} from "@/lib/catalog/admin-repo";
import { upsertKnife, type UpsertResult } from "@/lib/catalog/upsert";
import { getDb } from "@/lib/env";

export type CatalogResult = { ok: true; id?: string } | { ok: false; erro: string };

const NOT_FOUND: CatalogResult = { ok: false, erro: "Essa faca não existe mais. Recarregue a página." };

/** Carrega a faca (tipo para revalidar). Id fora do formato nem vai ao banco. */
async function load(id: unknown) {
  if (typeof id !== "string" || id.length > 120) return null;
  return getAdminKnife(getDb(), id);
}

function revalidate(k: { id: string; tipo: string }) {
  for (const p of affectedPaths(k)) revalidatePath(p);
  revalidatePath("/admin", "layout");
}

export async function publishKnife(id: string, publicado: boolean): Promise<CatalogResult> {
  await requireAdmin();
  const k = await load(id);
  if (!k) return NOT_FOUND;
  if (publicado && k.fotos === "[]") return { ok: false, erro: "Faltam fotos para publicar." };
  await setPublished(getDb(), k.id, !!publicado);
  revalidate(k);
  return { ok: true };
}

export async function featureKnife(id: string, destaque: boolean): Promise<CatalogResult> {
  await requireAdmin();
  const k = await load(id);
  if (!k) return NOT_FOUND;
  await setFeatured(getDb(), k.id, !!destaque);
  revalidate(k);
  return { ok: true };
}

export async function sellKnife(id: string, portfolio: boolean): Promise<CatalogResult> {
  await requireAdmin();
  const k = await load(id);
  if (!k) return NOT_FOUND;
  await markSold(getDb(), k.id, { portfolio: !!portfolio });
  revalidate(k);
  return { ok: true };
}

export async function unsellKnife(id: string): Promise<CatalogResult> {
  await requireAdmin();
  const k = await load(id);
  if (!k) return NOT_FOUND;
  await markAvailable(getDb(), k.id);
  revalidate(k);
  return { ok: true };
}

export async function copyKnife(id: string): Promise<CatalogResult> {
  await requireAdmin();
  const k = await load(id);
  if (!k) return NOT_FOUND;
  const novo = await duplicateKnife(getDb(), k.id);
  revalidate({ id: novo, tipo: k.tipo });
  return { ok: true, id: novo };
}

export async function removeKnife(id: string): Promise<CatalogResult> {
  await requireAdmin();
  const k = await load(id);
  if (!k) return NOT_FOUND;
  await deleteKnife(getDb(), k.id);
  revalidate(k);
  return { ok: true };
}

/**
 * Wizard Nova/Editar faca (T15). Sem `originalId` cria; com ele edita. Revalida as páginas da faca nova e, se o id
 * ou o tipo mudou, também as da antiga.
 */
export async function saveKnife(raw: unknown, originalId?: string): Promise<UpsertResult> {
  await requireAdmin();
  const before = originalId === undefined ? null : await load(originalId);
  if (originalId !== undefined && !before) {
    return { ok: false, campos: { id: "Essa faca não existe mais. Recarregue a página." } };
  }
  const r = await upsertKnife(getDb(), raw, { originalId: before?.id });
  if (!r.ok) return r;
  revalidate({ id: r.id, tipo: (raw as { tipo: string }).tipo });
  if (before && (before.id !== r.id || before.tipo !== (raw as { tipo: string }).tipo)) revalidate(before);
  return r;
}
