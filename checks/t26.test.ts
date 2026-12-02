import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { all, first } from "@/lib/db";
import { KnifeSchema } from "@/lib/catalog/schema";
import { upsertKnife } from "@/lib/catalog/upsert";
import { scoreAlts, scoreDescription, scoreForbidden, scoreTitle } from "@/lib/seo/score";
import { openTestEnv } from "@/test/d1";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

describe("T26 colunas e schema", () => {
  it("migration 0003 cria seo_title, seo_description, og_image", async () => {
    const cols = (await all<{ name: string }>(t.db, "PRAGMA table_info(knives)")).map((c) => c.name);
    expect(cols).toEqual(expect.arrayContaining(["seo_title", "seo_description", "og_image"]));
  });
  it("KnifeSchema aceita os 3 campos opcionais com limites 60/155", () => {
    const shape = KnifeSchema.shape as Record<string, { safeParse: (v: unknown) => { success: boolean } }>;
    expect(shape.seo_title.safeParse("x".repeat(60)).success).toBe(true);
    expect(shape.seo_title.safeParse("x".repeat(61)).success).toBe(false);
    expect(shape.seo_description.safeParse("x".repeat(155)).success).toBe(true);
    expect(shape.seo_description.safeParse("x".repeat(156)).success).toBe(false);
    expect(shape.seo_title.safeParse(null).success).toBe(true);
    expect(shape.og_image.safeParse("javascript:alert(1)").success).toBe(false);
  });
  it("upsert grava o título de SEO", async () => {
    const k = (await first<Record<string, unknown>>(t.db, "SELECT * FROM knives WHERE id = 'gyuto-kiri-210'"))!;
    const knife = {
      ...k,
      publicado: !!k.publicado, destaque: !!k.destaque, portfolio: !!k.portfolio, saya: !!k.saya,
      fotos: JSON.parse(String(k.fotos)),
      seo_title: "Gyuto artesanal 210 mm em aço 52100",
      seo_description: null,
      og_image: null,
    };
    for (const key of ["created_at", "updated_at"]) delete (knife as Record<string, unknown>)[key];
    const r = await upsertKnife(t.db, knife, { originalId: "gyuto-kiri-210" });
    expect(r.ok).toBe(true);
    const row = await first<{ seo_title: string }>(t.db, "SELECT seo_title FROM knives WHERE id = 'gyuto-kiri-210'");
    expect(row?.seo_title).toBe("Gyuto artesanal 210 mm em aço 52100");
  });
});

describe("T26 medidor (SEO.md §5)", () => {
  it("título", () => {
    expect(scoreTitle("Faca Gyuto artesanal 210 mm | R. Tateishi", "Gyuto").nivel).toBe("verde");
    expect(scoreTitle("Faca artesanal 210 mm | R. Tateishi cutelaria", "Gyuto").nivel).toBe("amarelo");
    expect(scoreTitle("Gyuto", "Gyuto").nivel).toBe("amarelo");
    expect(scoreTitle("Gyuto " + "x".repeat(70), "Gyuto").nivel).toBe("vermelho");
  });
  it("descrição", () => {
    expect(scoreDescription("x".repeat(100)).nivel).toBe("verde");
    expect(scoreDescription("x".repeat(60)).nivel).toBe("amarelo");
    expect(scoreDescription("x".repeat(160)).nivel).toBe("amarelo");
    expect(scoreDescription("x".repeat(30)).nivel).toBe("vermelho");
    expect(scoreDescription("x".repeat(200)).nivel).toBe("vermelho");
  });
  it("alt das fotos", () => {
    expect(scoreAlts(["Gyuto vista lateral", ""], ["p1", "p2"]).nivel).toBe("vermelho");
    expect(scoreAlts(["p1", "p2"], ["p1", "p2"]).nivel).toBe("amarelo");
    expect(scoreAlts(["Gyuto na tábua", "p2"], ["p1", "p2"]).nivel).toBe("verde");
  });
  it("palavra vetada", () => {
    const r = scoreForbidden("Faca tática de combate");
    expect(r.nivel).toBe("vermelho");
    expect(r.frase).toMatch(/combate|tática/);
    expect(scoreForbidden("Faca de churrasco artesanal").nivel).toBe("verde");
  });
  it("toda nota tem frase", () => {
    expect(scoreTitle("", "Gyuto").frase.length).toBeGreaterThan(0);
  });
});
