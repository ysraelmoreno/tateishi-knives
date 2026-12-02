import { first } from "./db";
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
