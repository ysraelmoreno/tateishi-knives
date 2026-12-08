import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first, run } from "@/lib/db";
import { createQuote } from "@/lib/quotes/submit";
import { openTestEnv } from "@/test/d1";
import { testQuotesKey } from "@/test/quotes-key";
import { deleteCategoria, getCategoria, knifeTipos, listCategorias, quoteTipos, saveCategoria } from "./categorias";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

const nova = {
  nome: "Faca de Pão",
  kanji: "包",
  resumo: "Serrilhada · 230 mm",
  foto: null,
  orcamento: true,
  ordem: 50,
  variacoes: [{ nome: "Longa", resumo: "300 mm", foto: null }],
  titulo: "",
  descricao: "",
  intro: "",
};

describe("categorias", () => {
  it("seed (0005 + 0006): categorias reais em ordem; variações; tipos do orçamento e das facas", async () => {
    const cats = await listCategorias(t.db);
    expect(cats.map((c) => c.slug)).toEqual(["gyuto", "petty", "bunka", "sujihiki", "yanagiba", "churrasco"]);
    expect(cats.find((c) => c.slug === "gyuto")!.variacoes.map((v) => v.nome)).toContain("K-tip");
    const q = quoteTipos(cats);
    expect(q).toEqual(expect.arrayContaining(["Gyuto", "Gyuto K-tip", "Churrasco Picanheira", "Não sei"]));
    expect(q).not.toContain("Santoku"); // removida em 0006
    expect(knifeTipos(cats)).toContain("Yanagiba");
    expect(knifeTipos(cats)).not.toContain("Sob encomenda");
  });

  it("cria com slug do nome; recusa nome repetido e reservado", async () => {
    expect(await saveCategoria(t.db, nova, null)).toEqual({ ok: true, slug: "faca-de-pao" });
    expect((await getCategoria(t.db, "faca-de-pao"))!.variacoes).toHaveLength(1);
    expect((await saveCategoria(t.db, { ...nova, nome: "faca de pão" }, null)).ok).toBe(false);
    expect((await saveCategoria(t.db, { ...nova, nome: "Sob encomenda" }, null)).ok).toBe(false);
    expect((await saveCategoria(t.db, { ...nova, nome: "Outra", foto: "javascript:x" }, null)).ok).toBe(false);
  });

  it("renomear muda o slug e leva junto knives.tipo; apagar recusa se há faca", async () => {
    await run(t.db, "INSERT INTO knives (id, nome, tipo) VALUES ('pao-1', 'Pão 1', 'Faca de Pão')");
    expect(await saveCategoria(t.db, { ...nova, nome: "Pão" }, "faca-de-pao")).toEqual({ ok: true, slug: "pao" });
    expect(await getCategoria(t.db, "faca-de-pao")).toBeNull();
    expect((await first<{ tipo: string }>(t.db, "SELECT tipo FROM knives WHERE id = 'pao-1'"))!.tipo).toBe("Pão");
    expect((await deleteCategoria(t.db, "pao")).ok).toBe(false);
    await run(t.db, "DELETE FROM knives WHERE id = 'pao-1'");
    expect((await deleteCategoria(t.db, "pao")).ok).toBe(true);
  });

  it("orçamento recusa tipo fora das categorias e aceita variação", async () => {
    const raw = {
      uso: "Doméstico",
      faixa: "R$ 800 – 1.200",
      nome: "Ana",
      whatsapp: "(15) 99999-0000",
      cidade: "Sorocaba",
      uf: "SP",
      lgpd: true,
    };
    const ctx = { turnstileOk: true, ip: "10.0.0.9", salt: "s", key: await testQuotesKey() };
    const r = await createQuote(t.db, { ...raw, tipo: "Machado" }, ctx);
    expect(r.ok === false && r.campos?.tipo).toBeTruthy();
    expect((await createQuote(t.db, { ...raw, tipo: "Gyuto K-tip" }, ctx)).ok).toBe(true);
  });
});
