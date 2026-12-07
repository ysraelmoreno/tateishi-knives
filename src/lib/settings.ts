import { first, run } from "./db";
import { getDb } from "./env";
import { PRAZO_MAX_DIAS, PRAZO_PADRAO, parsePrazo, type Prazo } from "./prazo";

export { PRAZO_PADRAO, prazoCurto, prazoTexto, type Prazo } from "./prazo";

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

export async function getPrazo(db: D1Database = getDb()): Promise<Prazo> {
  const row = await first<{ value: string }>(db, "SELECT value FROM settings WHERE key = 'prazo'");
  const [min, max] = (row?.value ?? "").split("-");
  return parsePrazo(min, max) ?? PRAZO_PADRAO;
}

export type SavePrazoResult = { ok: true; prazo: Prazo } | { ok: false; erro: string };

export async function savePrazo(
  db: D1Database,
  minRaw: unknown,
  maxRaw: unknown,
): Promise<SavePrazoResult> {
  const prazo = parsePrazo(minRaw, maxRaw);
  if (!prazo)
    return {
      ok: false,
      erro: `Use dias inteiros, de 1 a ${PRAZO_MAX_DIAS}, com o mínimo menor ou igual ao máximo.`,
    };
  await run(
    db,
    "INSERT INTO settings (key, value) VALUES ('prazo', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    `${prazo.min}-${prazo.max}`,
  );
  return { ok: true, prazo };
}
