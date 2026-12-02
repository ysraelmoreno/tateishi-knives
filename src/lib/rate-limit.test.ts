import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openTestEnv } from "@/test/d1";
import { hit, ipKey, resetLimit } from "./rate-limit";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

const WINDOW = 15 * 60;
const T0 = Date.UTC(2026, 11, 2, 12, 0, 0); // início exato de uma janela de 15 min

describe("rate limit (D1)", () => {
  it("ipKey não guarda o IP e muda com o sal", async () => {
    const k = await ipKey("login", "203.0.113.7", "sal-1");
    expect(k).toMatch(/^login:[0-9a-f]{64}$/);
    expect(k).not.toContain("203.0.113.7");
    expect(k).toBe(await ipKey("login", "203.0.113.7", "sal-1"));
    expect(k).not.toBe(await ipKey("login", "203.0.113.7", "sal-2"));
    expect(k).not.toBe(await ipKey("login", "203.0.113.8", "sal-1"));
  });

  it("5 passam, a 6ª na mesma janela é bloqueada", async () => {
    const key = "test:seis";
    const results = [];
    for (let i = 0; i < 6; i++) results.push(await hit(t.db, key, 5, WINDOW, T0 + i * 60_000));
    expect(results.map((r) => r.ok)).toEqual([true, true, true, true, true, false]);
    expect(results[5].count).toBe(6);
    expect(results[5].retryAfterSec).toBe(WINDOW - 5 * 60);
  });

  it("a janela vira e libera, apagando a janela velha da mesma chave", async () => {
    const key = "test:vira";
    for (let i = 0; i < 6; i++) await hit(t.db, key, 5, WINDOW, T0);
    expect((await hit(t.db, key, 5, WINDOW, T0 + WINDOW * 1000 - 1)).ok).toBe(false);
    const next = await hit(t.db, key, 5, WINDOW, T0 + WINDOW * 1000);
    expect(next).toMatchObject({ ok: true, count: 1 });
    const rows = await t.db
      .prepare("SELECT count(*) n FROM rate_limits WHERE key = ?")
      .bind(key)
      .first<{ n: number }>();
    expect(rows?.n).toBe(1);
  });

  it("chaves diferentes não se misturam", async () => {
    for (let i = 0; i < 6; i++) await hit(t.db, "test:a", 5, WINDOW, T0);
    expect((await hit(t.db, "test:b", 5, WINDOW, T0)).ok).toBe(true);
  });

  it("linhas de mais de 24 h somem em qualquer hit", async () => {
    await hit(t.db, "test:antiga", 5, WINDOW, T0);
    await hit(t.db, "test:outra", 5, WINDOW, T0 + 25 * 3600 * 1000);
    const old = await t.db
      .prepare("SELECT count(*) n FROM rate_limits WHERE key = 'test:antiga'")
      .first<{ n: number }>();
    expect(old?.n).toBe(0);
  });

  it("resetLimit zera a chave", async () => {
    for (let i = 0; i < 6; i++) await hit(t.db, "test:reset", 5, WINDOW, T0);
    await resetLimit(t.db, "test:reset");
    expect((await hit(t.db, "test:reset", 5, WINDOW, T0)).count).toBe(1);
  });
});
