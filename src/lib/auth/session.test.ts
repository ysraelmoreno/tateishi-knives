import { describe, expect, it } from "vitest";
import { createSession, SESSION_TTL_SEC, sessionCookieOptions, verifySession } from "./session";

const SECRET = "s".repeat(32) + "-teste";
const OTHER = "o".repeat(40);
const NOW = Date.UTC(2026, 11, 2, 12);

describe("sessão do painel", () => {
  it("cookie recém-criado vale", async () => {
    const v = await createSession(SECRET, NOW);
    expect(v).toMatch(/^\d+\.[\w-]{43}$/);
    expect(await verifySession(SECRET, v, NOW)).toBe(true);
    expect(await verifySession(SECRET, v, NOW + (SESSION_TTL_SEC - 1) * 1000)).toBe(true);
  });

  it("cookie expirado é recusado", async () => {
    const v = await createSession(SECRET, NOW);
    expect(await verifySession(SECRET, v, NOW + SESSION_TTL_SEC * 1000)).toBe(false);
  });

  it("cookie adulterado é recusado", async () => {
    const v = await createSession(SECRET, NOW);
    const [exp, sig] = v.split(".");
    const flip = (c: string) => (c === "A" ? "B" : "A");
    for (const bad of [
      `${Number(exp) + 3600}.${sig}`, // prazo esticado
      `${exp}.${flip(sig[0])}${sig.slice(1)}`, // assinatura mexida
      `${exp}.${sig}x`,
      `${exp}`,
      `.${sig}`,
      "",
      "9999999999.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    ]) {
      expect(await verifySession(SECRET, bad, NOW)).toBe(false);
    }
  });

  it("outro segredo (trocar SESSION_SECRET) derruba a sessão", async () => {
    const v = await createSession(SECRET, NOW);
    expect(await verifySession(OTHER, v, NOW)).toBe(false);
  });

  it("sem segredo ou com segredo curto: falha fechada", async () => {
    const v = await createSession(SECRET, NOW);
    expect(await verifySession(undefined, v, NOW)).toBe(false);
    expect(await verifySession("curto", v, NOW)).toBe(false);
    await expect(createSession("curto", NOW)).rejects.toThrow();
  });

  it("opções do cookie: HttpOnly, Secure, SameSite=Lax, 7 dias", () => {
    expect(sessionCookieOptions).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 3600,
    });
  });
});
