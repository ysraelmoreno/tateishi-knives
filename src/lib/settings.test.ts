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

describe("prazo médio", () => {
  it("valida, grava e lê; inválido não muda o salvo", async () => {
    const { getPrazo, savePrazo, PRAZO_PADRAO, prazoTexto, prazoCurto } = await import("./settings");
    const fake = (row: unknown) =>
      ({ prepare: () => ({ bind: () => ({ first: async () => row }) }) }) as unknown as D1Database;
    expect(await getPrazo(fake(null))).toEqual(PRAZO_PADRAO);
    expect(await getPrazo(fake({ value: "lixo" }))).toEqual(PRAZO_PADRAO);
    expect(await getPrazo(fake({ value: "60-30" }))).toEqual(PRAZO_PADRAO);
    for (const [a, b] of [["0", "10"], ["50", "20"], ["10", "400"], ["1.5", "9"], ["", ""]])
      expect((await savePrazo(fake(null), a, b)).ok).toBe(false);
    expect(prazoTexto({ min: 30, max: 60 })).toBe("30 a 60 dias");
    expect(prazoTexto({ min: 45, max: 45 })).toBe("45 dias");
    expect(prazoCurto({ min: 20, max: 40 })).toBe("20–40");
  });
});
