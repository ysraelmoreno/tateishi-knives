"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { getDb } from "@/lib/env";
import type { PageDefinition } from "@/lib/pages/definition";
import { isPageId, PAGES } from "@/lib/pages/registry";
import { publish, restoreFactory, saveDraft } from "@/lib/pages/repo";
import { MAX_PAGE_BYTES, type SanitizeOptions } from "@/lib/pages/schema";

export type SaveDraftResult = { ok: true; descartados: string[] } | { ok: false; erro: string };

const UNKNOWN = "Página desconhecida.";

/** Seções e tipos de campo da definição: o sanitize valida cópias de seção e URLs de imagem/link. */
function sanitizeOptions(def: PageDefinition<unknown>): SanitizeOptions {
  return {
    sections: def.sections.map((s) => s.id),
    fieldTypes: Object.fromEntries(def.sections.flatMap((s) => s.fields.map((f) => [f.key, f.tipo]))),
  };
}

export async function savePageDraft(page: string, json: string): Promise<SaveDraftResult> {
  await requireAdmin();
  if (!isPageId(page)) return { ok: false, erro: UNKNOWN };
  if (typeof json !== "string" || new TextEncoder().encode(json).length > MAX_PAGE_BYTES)
    return { ok: false, erro: `Conteúdo acima de ${MAX_PAGE_BYTES / 1024} KB.` };
  let input: unknown;
  try {
    input = JSON.parse(json);
  } catch {
    return { ok: false, erro: "Conteúdo inválido." };
  }
  try {
    const r = await saveDraft(getDb(), page, input, sanitizeOptions(PAGES[page].def));
    return { ok: true, descartados: r.descartados };
  } catch {
    return { ok: false, erro: "Não foi possível salvar o rascunho." };
  }
}

export async function publishPage(page: string): Promise<{ ok: boolean; erro?: string }> {
  await requireAdmin();
  if (!isPageId(page)) return { ok: false, erro: UNKNOWN };
  if (!(await publish(getDb(), page))) return { ok: false, erro: "Não há rascunho para publicar." };
  revalidatePath(PAGES[page].rota);
  return { ok: true };
}

export async function restorePageFactory(page: string): Promise<{ ok: boolean }> {
  await requireAdmin();
  if (!isPageId(page)) return { ok: false };
  await restoreFactory(getDb(), page);
  revalidatePath(PAGES[page].rota);
  return { ok: true };
}
