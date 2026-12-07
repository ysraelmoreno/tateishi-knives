"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { getDb } from "@/lib/env";
import { savePrazo, saveWhatsapp } from "@/lib/settings";

export type SettingsState = { ok?: boolean; erro?: string; numero?: string; at?: number };

/** Configuração do WhatsApp do Início. Validação no servidor (`saveWhatsapp`); inválido não grava. */
export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  await requireAdmin();
  const r = await saveWhatsapp(getDb(), String(formData.get("whatsapp") ?? "").slice(0, 40));
  if (!r.ok) return { ok: false, erro: r.erro, at: Date.now() };
  // Os links wa.me das páginas públicas leem o número no build/ISR: revalida o site todo.
  revalidatePath("/", "layout");
  return { ok: true, numero: r.numero, at: Date.now() };
}

export type PrazoState = { ok?: boolean; erro?: string; min?: number; max?: number; at?: number };

/** Prazo médio das encomendas: aparece no Início, no orçamento e nas facas sob encomenda. */
export async function savePrazoAction(_prev: PrazoState, formData: FormData): Promise<PrazoState> {
  await requireAdmin();
  const r = await savePrazo(getDb(), formData.get("min"), formData.get("max"));
  if (!r.ok) return { ok: false, erro: r.erro, at: Date.now() };
  revalidatePath("/", "layout");
  return { ok: true, ...r.prazo, at: Date.now() };
}
