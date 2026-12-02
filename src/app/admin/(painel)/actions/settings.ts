"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { getDb } from "@/lib/env";
import { saveWhatsapp } from "@/lib/settings";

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
