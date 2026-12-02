import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getEnv } from "@/lib/env";
import { SESSION_COOKIE, verifySession } from "./session";

/** Segredos do painel (secrets do Worker / .dev.vars). Opcionais no tipo: ausente = falha fechada. */
export type AuthEnv = {
  SESSION_SECRET?: string;
  ADMIN_PASSWORD_HASH?: string;
  RATE_LIMIT_SALT?: string;
};
export const authEnv = (): AuthEnv => getEnv() as unknown as AuthEnv;

export async function isAdmin(): Promise<boolean> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySession(authEnv().SESSION_SECRET, value);
}

/**
 * Guarda do painel: 1ª linha do layout `admin/(painel)` e de TODA Server Action de admin
 * (o layout sozinho não protege actions). Sem sessão → /admin/login.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** Guarda para route handlers: devolve a resposta 401, ou null se a sessão vale. */
export async function requireAdminApi(): Promise<Response | null> {
  if (await isAdmin()) return null;
  return Response.json({ error: "Sessão expirada. Entre de novo." }, { status: 401 });
}

/** IP do cliente (a Cloudflare põe em cf-connecting-ip). Só entra em hash, nunca é gravado. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconhecido"
  );
}
