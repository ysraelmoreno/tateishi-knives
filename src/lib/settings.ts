import { first, run } from "./db";
import { getDb } from "./env";

/** Placeholder dos protótipos, usado só se o settings estiver vazio ou inválido. */
export const WHATSAPP_FALLBACK = "5500000000000";
export const WHATSAPP_RE = /^\d{12,13}$/; // DDI 55 + DDD + 8/9 dígitos

/** Número do WhatsApp (com DDI, só dígitos): fonte única para todos os links wa.me. */
export async function getWhatsapp(db: D1Database = getDb()): Promise<string> {
  const row = await first<{ value: string }>(
    db,
    "SELECT value FROM settings WHERE key = 'whatsapp'",
  );
  return row && WHATSAPP_RE.test(row.value) ? row.value : WHATSAPP_FALLBACK;
}

export type SaveWhatsappResult = { ok: true; numero: string } | { ok: false; erro: string };

/** Valida (DDI 55 + DDD + 8/9 dígitos, aceita formatação) e grava. Inválido não muda o salvo. */
export async function saveWhatsapp(db: D1Database, raw: string): Promise<SaveWhatsappResult> {
  const numero = String(raw ?? "").replace(/\D/g, "");
  if (!/^55\d{10,11}$/.test(numero))
    return { ok: false, erro: "Use DDI 55 + DDD + número, ex.: +55 (15) 99123-4567." };
  await run(
    db,
    "INSERT INTO settings (key, value) VALUES ('whatsapp', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    numero,
  );
  return { ok: true, numero };
}
