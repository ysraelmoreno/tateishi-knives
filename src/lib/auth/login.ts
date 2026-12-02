import { hit, ipKey, resetLimit } from "@/lib/rate-limit";
import { verifyPassword } from "./password";
import { createSession, MIN_SECRET_LENGTH } from "./session";

export const LOGIN_LIMIT = 5;
export const LOGIN_WINDOW_SEC = 15 * 60;

export const LOGIN_MESSAGES = {
  wrong: "Senha incorreta.",
  blocked: "Muitas tentativas. Espere alguns minutos e tente de novo.",
  config: "O painel ainda não foi configurado. Fale com o desenvolvedor.",
  empty: "Digite a senha.",
} as const;

export type LoginResult = { ok: true; session: string } | { ok: false; error: string };

type LoginEnv = { SESSION_SECRET?: string; ADMIN_PASSWORD_HASH?: string; RATE_LIMIT_SALT?: string };

/**
 * Login do dono: limite por IP (5 / 15 min, contado antes de testar a senha) → PBKDF2 → cookie assinado.
 * Faltando segredo, recusa (falha fechada) sem dizer qual.
 */
export async function attemptLogin(
  db: D1Database,
  env: LoginEnv,
  ip: string,
  password: string,
  nowMs: number = Date.now(),
): Promise<LoginResult> {
  const { SESSION_SECRET, ADMIN_PASSWORD_HASH, RATE_LIMIT_SALT } = env;
  if (
    !SESSION_SECRET ||
    SESSION_SECRET.length < MIN_SECRET_LENGTH ||
    !ADMIN_PASSWORD_HASH ||
    !RATE_LIMIT_SALT
  ) {
    return { ok: false, error: LOGIN_MESSAGES.config };
  }
  const key = await ipKey("login", ip, RATE_LIMIT_SALT);
  const limit = await hit(db, key, LOGIN_LIMIT, LOGIN_WINDOW_SEC, nowMs);
  if (!limit.ok) return { ok: false, error: LOGIN_MESSAGES.blocked };
  if (!password) return { ok: false, error: LOGIN_MESSAGES.empty };
  if (!(await verifyPassword(password, ADMIN_PASSWORD_HASH))) {
    return { ok: false, error: LOGIN_MESSAGES.wrong };
  }
  await resetLimit(db, key);
  return { ok: true, session: await createSession(SESSION_SECRET, nowMs) };
}
