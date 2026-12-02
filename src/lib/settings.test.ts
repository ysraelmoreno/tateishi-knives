import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openTestEnv } from "@/test/d1";
import { getWhatsapp, WHATSAPP_FALLBACK } from "./settings";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

describe("getWhatsapp", () => {
  it("lê o número do seed", async () => {
    expect(await getWhatsapp(t.db)).toBe("5500000000000");
  });

  it("valor inválido ou ausente cai no fallback", async () => {
    // D1 falso: não mexe no banco compartilhado com os outros arquivos de teste (rodam em paralelo).
    const fake = (row: unknown) =>
      ({ prepare: () => ({ bind: () => ({ first: async () => row }) }) }) as unknown as D1Database;
    expect(await getWhatsapp(fake({ value: "abc" }))).toBe(WHATSAPP_FALLBACK);
    expect(await getWhatsapp(fake(null))).toBe(WHATSAPP_FALLBACK);
    expect(await getWhatsapp(fake({ value: "5511999999999" }))).toBe("5511999999999");
  });
});
