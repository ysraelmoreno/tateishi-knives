// Cookie de sessão do painel: `<exp>.<HMAC-SHA256 em base64url>`. Sem estado no servidor:
// trocar SESSION_SECRET derruba todas as sessões.

export const SESSION_COOKIE = "rt_session";
export const SESSION_TTL_SEC = 7 * 24 * 60 * 60;
/** Segredo curto demais = sessão desligada (falha fechada). */
export const MIN_SECRET_LENGTH = 32;

const enc = new TextEncoder();

function b64url(buf: ArrayBuffer): string {
  const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
  return b64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function fromB64url(s: string): Uint8Array {
  return Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
}

function hmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

const payload = (exp: number) => enc.encode(`rt-admin.${exp}`);

export async function createSession(secret: string, nowMs: number = Date.now()): Promise<string> {
  if (secret.length < MIN_SECRET_LENGTH) throw new Error("SESSION_SECRET ausente ou curto demais");
  const exp = Math.floor(nowMs / 1000) + SESSION_TTL_SEC;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), payload(exp));
  return `${exp}.${b64url(sig)}`;
}

/** true só para cookie assinado com este segredo e ainda não expirado. */
export async function verifySession(
  secret: string | undefined,
  value: string | undefined,
  nowMs: number = Date.now(),
): Promise<boolean> {
  if (!secret || secret.length < MIN_SECRET_LENGTH || !value) return false;
  const m = /^(\d{1,12})\.([\w-]{43})$/.exec(value);
  if (!m) return false;
  const exp = Number(m[1]);
  if (exp <= Math.floor(nowMs / 1000)) return false;
  try {
    // subtle.verify compara a assinatura em tempo constante.
    const sig = fromB64url(m[2]) as BufferSource;
    return await crypto.subtle.verify("HMAC", await hmacKey(secret), sig, payload(exp));
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SEC,
};
