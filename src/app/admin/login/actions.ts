"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/env";
import { authEnv, clientIp, requireAdmin } from "@/lib/auth/guard";
import { attemptLogin } from "@/lib/auth/login";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("senha") ?? "").slice(0, 200);
  const result = await attemptLogin(getDb(), authEnv(), await clientIp(), password);
  if (!result.ok) return { error: result.error };
  (await cookies()).set(SESSION_COOKIE, result.session, sessionCookieOptions);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await requireAdmin();
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
