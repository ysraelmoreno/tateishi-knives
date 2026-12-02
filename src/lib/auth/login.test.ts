import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openTestEnv } from "@/test/d1";
import { attemptLogin, LOGIN_MESSAGES as M, LOGIN_WINDOW_SEC } from "./login";
import { hashPassword } from "./password";
import { verifySession } from "./session";

let t: Awaited<ReturnType<typeof openTestEnv>>;
let env: { SESSION_SECRET: string; ADMIN_PASSWORD_HASH: string; RATE_LIMIT_SALT: string };
beforeAll(async () => {
  t = await openTestEnv();
  env = {
    SESSION_SECRET: "k".repeat(48),
    ADMIN_PASSWORD_HASH: await hashPassword("senha-certa-123", 1000),
    RATE_LIMIT_SALT: "sal-de-teste",
  };
});
afterAll(async () => {
  await t?.dispose();
});

const T0 = Date.UTC(2026, 11, 2, 15, 0, 0);

describe("attemptLogin (auth + D1)", () => {
  it("senha certa devolve sessão válida", async () => {
    const r = await attemptLogin(t.db, env, "198.51.100.1", "senha-certa-123", T0);
    expect(r.ok).toBe(true);
    if (r.ok) expect(await verifySession(env.SESSION_SECRET, r.session, T0)).toBe(true);
  });

  it("senha errada: mensagem genérica", async () => {
    expect(await attemptLogin(t.db, env, "198.51.100.2", "errada", T0)).toEqual({
      ok: false,
      error: M.wrong,
    });
    expect(await attemptLogin(t.db, env, "198.51.100.2", "", T0)).toEqual({
      ok: false,
      error: M.empty,
    });
  });

  it("6ª tentativa em 15 min é bloqueada mesmo com a senha certa; a janela vira e libera", async () => {
    const ip = "198.51.100.3";
    for (let i = 0; i < 5; i++) {
      expect((await attemptLogin(t.db, env, ip, "errada", T0 + i * 1000)).ok).toBe(false);
    }
    expect(await attemptLogin(t.db, env, ip, "senha-certa-123", T0 + 6000)).toEqual({
      ok: false,
      error: M.blocked,
    });
    // Outro IP não é afetado.
    expect((await attemptLogin(t.db, env, "198.51.100.4", "senha-certa-123", T0 + 6000)).ok).toBe(
      true,
    );
    // Próxima janela.
    expect(
      (await attemptLogin(t.db, env, ip, "senha-certa-123", T0 + LOGIN_WINDOW_SEC * 1000)).ok,
    ).toBe(true);
  });

  it("login certo zera o contador do IP", async () => {
    const ip = "198.51.100.5";
    for (let i = 0; i < 4; i++) await attemptLogin(t.db, env, ip, "errada", T0);
    expect((await attemptLogin(t.db, env, ip, "senha-certa-123", T0)).ok).toBe(true);
    for (let i = 0; i < 5; i++)
      expect(await attemptLogin(t.db, env, ip, "errada", T0)).toEqual({ ok: false, error: M.wrong });
  });

  it("sem segredos configurados: recusa (falha fechada)", async () => {
    for (const missing of ["SESSION_SECRET", "ADMIN_PASSWORD_HASH", "RATE_LIMIT_SALT"] as const) {
      const r = await attemptLogin(
        t.db,
        { ...env, [missing]: undefined },
        "198.51.100.6",
        "senha-certa-123",
        T0,
      );
      expect(r).toEqual({ ok: false, error: M.config });
    }
    const short = await attemptLogin(
      t.db,
      { ...env, SESSION_SECRET: "curto" },
      "198.51.100.6",
      "senha-certa-123",
      T0,
    );
    expect(short.ok).toBe(false);
  });
});
