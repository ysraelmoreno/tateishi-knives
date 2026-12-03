import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first, run } from "./db";
import { openTestEnv } from "@/test/d1";
import { isBot, normalizeOrigem, registerInterest } from "./interests";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
}, 60_000); // workerd demora a subir com a máquina carregada
afterAll(async () => {
  await t?.dispose();
});

const count = async (id: string) =>
  (await first<{ n: number }>(t.db, "SELECT count(*) n FROM interests WHERE knife_id = ?", id))?.n;
const SITE = "https://tateishiknives.com";

describe("interesse no WhatsApp", () => {
  it("isBot: buscadores, prévias de link e scripts são robôs; navegador não", () => {
    for (const ua of [null, "", "Mozilla/5.0 (compatible; Googlebot/2.1)", "WhatsApp/2.23.20.0", "facebookexternalhit/1.1", "curl/8.4.0", "Mozilla/5.0 HeadlessChrome/120"])
      expect(isBot(ua)).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1")).toBe(false);
  });

  it("gravar=false (robô) leva ao WhatsApp sem gravar linha", async () => {
    const antes = (await first<{ n: number }>(t.db, "SELECT count(*) n FROM interests"))!.n;
    expect(await registerInterest(t.db, "geral", "home", SITE, false)).toMatch(/^https:\/\/wa\.me\//);
    expect((await first<{ n: number }>(t.db, "SELECT count(*) n FROM interests"))!.n).toBe(antes);
  });

  it("normalizeOrigem: fora da lista vira outro", () => {
    expect(normalizeOrigem("home")).toBe("home");
    expect(normalizeOrigem("catalogo")).toBe("catalogo");
    for (const o of ["faca", "tipo", "portfolio", "cuteleiro", "flutuante", "rodape"])
      expect(normalizeOrigem(o)).toBe(o);
    for (const v of [null, undefined, "", "x", "HOME", "__proto__", "<script>"])
      expect(normalizeOrigem(v)).toBe("outro");
  });

  it("cada chamada grava 1 linha e devolve o wa.me com o número do settings e o nome codificado", async () => {
    const numero = (await first<{ value: string }>(
      t.db,
      "SELECT value FROM settings WHERE key = 'whatsapp'",
    ))!.value;
    const antes = await count("gyuto-kiri-210");
    const url = await registerInterest(t.db, "gyuto-kiri-210", "catalogo", SITE);
    await registerInterest(t.db, "gyuto-kiri-210", "nao-existe", SITE);
    expect(await count("gyuto-kiri-210")).toBe(antes! + 2);
    expect(url.startsWith(`https://wa.me/${numero}?text=`)).toBe(true);
    expect(url).toContain(encodeURIComponent("Gyuto Kiri 210mm"));
    expect(new URL(url).searchParams.get("text")).toBe(
      `Olá! Tenho interesse na faca Gyuto Kiri 210mm. ${SITE}/faca/gyuto-kiri-210`,
    );
    const rows = await first<{ origens: string }>(
      t.db,
      "SELECT group_concat(origem) origens FROM (SELECT origem FROM interests WHERE knife_id = ? ORDER BY id DESC LIMIT 2)",
      "gyuto-kiri-210",
    );
    expect(rows?.origens.split(",").sort()).toEqual(["catalogo", "outro"]);
  });

  it("id geral → mensagem genérica com 1 linha (botão flutuante, rodapé)", async () => {
    const antes = await count("geral");
    const url = await registerInterest(t.db, "geral", "flutuante", SITE);
    expect(new URL(url).searchParams.get("text")).toBe("Olá! Vim pelo site.");
    expect(url).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(await count("geral")).toBe(antes! + 1);
    const row = await first<{ origem: string }>(
      t.db,
      "SELECT origem FROM interests WHERE knife_id = 'geral' ORDER BY id DESC LIMIT 1",
    );
    expect(row?.origem).toBe("flutuante");
  });

  it("faca inexistente ou id malicioso → WhatsApp genérico, sem linha", async () => {
    const total = async () =>
      (await first<{ n: number }>(t.db, "SELECT count(*) n FROM interests"))?.n;
    const antes = await total();
    for (const id of ["nao-existe", "../admin", "x' OR 1=1 --", ""]) {
      const url = await registerInterest(t.db, id, "home", SITE);
      expect(url).toMatch(/^https:\/\/wa\.me\/\d+$/);
    }
    expect(await total()).toBe(antes);
  });

  it("faca não publicada → genérico", async () => {
    await run(t.db, "UPDATE knives SET publicado = 0 WHERE id = 'petty-kumo-120'");
    expect(await registerInterest(t.db, "petty-kumo-120", "home", SITE)).toMatch(
      /^https:\/\/wa\.me\/\d+$/,
    );
    expect(await count("petty-kumo-120")).toBe(0);
  });

  it("erro no banco → genérico, nunca exceção", async () => {
    const quebrado = {
      prepare: () => {
        throw new Error("D1 fora");
      },
    } as unknown as D1Database;
    const err = console.error;
    console.error = () => {};
    try {
      expect(await registerInterest(quebrado, "gyuto-kiri-210", "home", SITE)).toMatch(
        /^https:\/\/wa\.me\/\d+$/,
      );
    } finally {
      console.error = err;
    }
  });
});
