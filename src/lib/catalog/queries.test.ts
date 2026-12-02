import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openTestEnv } from "@/test/d1";
import { getKnife, listCatalog, listFeatured, listPortfolio } from "./queries";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

describe("queries do catálogo (D1 local com o seed)", () => {
  it("catálogo não tem vendidas", async () => {
    const list = await listCatalog(t.db);
    expect(list).toHaveLength(12);
    expect(list.some((k) => k.status === "vendida")).toBe(false);
    expect(list.some((k) => k.nome.startsWith("Gyuto Ishi"))).toBe(false);
  });

  it("portfólio tem as vendidas, mais recentes primeiro", async () => {
    const list = await listPortfolio(t.db);
    expect(list.map((k) => k.id)).toEqual(["gyuto-ishi-210", "santoku-aki-165", "campo-serra-110"]);
  });

  it("destaques: 4 do seed, na ordem", async () => {
    const list = await listFeatured(t.db);
    expect(list.map((k) => k.id)).toEqual([
      "gyuto-kiri-210",
      "santoku-mori-170",
      "yanagiba-ryu-270",
      "pampa-200",
    ]);
  });

  it("getKnife: existente, inexistente e id malformado", async () => {
    const k = await getKnife(t.db, "gyuto-kiri-210");
    expect(k?.nome).toBe("Gyuto Kiri 210mm");
    expect(k?.fotos[0]).toBe("/fotos/gyuto.jpg");
    expect(k?.saya).toBe(true);
    expect(await getKnife(t.db, "nao-existe")).toBeNull();
    expect(await getKnife(t.db, "' or 1=1 --")).toBeNull();
  });

  it("getKnife não devolve faca despublicada", async () => {
    await t.db.prepare("UPDATE knives SET publicado = 0 WHERE id = 'petty-kumo-120'").run();
    try {
      expect(await getKnife(t.db, "petty-kumo-120")).toBeNull();
    } finally {
      await t.db.prepare("UPDATE knives SET publicado = 1 WHERE id = 'petty-kumo-120'").run();
    }
  });
});
