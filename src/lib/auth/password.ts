// Senha do painel: PBKDF2-SHA256 com WebCrypto (roda igual no Worker e no Node).
// Formato: pbkdf2-sha256$<iterações>$<sal base64>$<hash base64>. As iterações vêm do próprio hash,
// então dá para trocar o padrão sem invalidar a senha atual.

/**
 * 100 mil, não 210 mil: no workerd local 210 mil levam ~26 ms e 100 mil ~13 ms (plano grátis = 10 ms de CPU).
 * Decisão registrada em docs/plano/PLANO.md (Medições, T08). O limite de 5 tentativas / 15 min compensa.
 */
export const PBKDF2_ITERATIONS = 100_000;
const MAX_ITERATIONS = 1_000_000;
const PREFIX = "pbkdf2-sha256";
const enc = new TextEncoder();

export const toB64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
export const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    key,
    256,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(
  password: string,
  iterations = PBKDF2_ITERATIONS,
): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, iterations);
  return `${PREFIX}$${iterations}$${toB64(salt)}$${toB64(hash)}`;
}

/** Comparação em tempo constante (não para no primeiro byte diferente). */
export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/** false para senha errada e para hash malformado (nunca lança). */
export async function verifyPassword(
  password: string,
  stored: string | undefined,
): Promise<boolean> {
  const parts = (stored ?? "").trim().split("$");
  if (parts.length !== 4 || parts[0] !== PREFIX) return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 1 || iterations > MAX_ITERATIONS) return false;
  try {
    const salt = fromB64(parts[2]);
    const expected = fromB64(parts[3]);
    if (salt.length < 8 || expected.length !== 32) return false;
    return timingSafeEqual(await derive(password, salt, iterations), expected);
  } catch {
    return false;
  }
}
