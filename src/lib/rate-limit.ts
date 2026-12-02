import { first, run } from "./db";

/** Maior janela usada no site (orçamento: 1 h). Linhas mais velhas que isso são apagadas em qualquer hit(). */
const MAX_WINDOW_SEC = 24 * 60 * 60;

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Chave de limite sem o IP em claro: `<prefixo>:<sha256(ip + sal)>`. */
export async function ipKey(prefix: string, ip: string, salt: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + salt));
  return `${prefix}:${hex(digest)}`;
}

export type HitResult = { ok: boolean; count: number; retryAfterSec: number };

/**
 * Conta uma tentativa na janela fixa atual de `windowSec` segundos. `ok` = ainda dentro do `limit`.
 * A tentativa bloqueada também conta (quem insiste não ganha janela nova).
 * ponytail: janela fixa (pode passar ~2x o limite na virada); janela deslizante se isso incomodar.
 */
export async function hit(
  db: D1Database,
  key: string,
  limit: number,
  windowSec: number,
  nowMs: number = Date.now(),
): Promise<HitResult> {
  const now = Math.floor(nowMs / 1000);
  const windowStart = now - (now % windowSec);
  await db.batch([
    db.prepare("DELETE FROM rate_limits WHERE window_start < ?").bind(now - MAX_WINDOW_SEC),
    db.prepare("DELETE FROM rate_limits WHERE key = ? AND window_start < ?").bind(key, windowStart),
  ]);
  const row = await first<{ count: number }>(
    db,
    `INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1)
     ON CONFLICT (key, window_start) DO UPDATE SET count = count + 1
     RETURNING count`,
    key,
    windowStart,
  );
  const count = row?.count ?? 1;
  return { ok: count <= limit, count, retryAfterSec: windowStart + windowSec - now };
}

/** Apaga o contador de uma chave (ex.: depois de um login certo). */
export async function resetLimit(db: D1Database, key: string): Promise<void> {
  await run(db, "DELETE FROM rate_limits WHERE key = ?", key);
}
