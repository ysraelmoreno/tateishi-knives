import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first, run } from "@/lib/db";
import { slugify, upsertKnife } from "@/lib/catalog/upsert";
import { openTestEnv } from "@/test/d1";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

const knife = (over: Record<string, unknown> = {}) => ({
  id: "nakiri-teste-165",
  nome: "Nakiri Teste 165mm",
  tipo: "Petty", // Nakiri saiu das categorias (0006)
  aco: "Aço de mola reciclado", // fora da lista: aceito como texto livre
  comprimento_mm: 165,
  hrc: 60,
  cabo: "Ipê",
  preco: null,
  status: "disponivel",
  publicado: false,
  destaque: false,
  portfolio: false,
  descricao: "Faca de legumes.",
  historia: "",
  ano: 2026,
  fotos: [] as string[],
  posicao: null,
  peso_g: null,
  espessura_mm: null,
  chanfro: "",
  saya: false,
  ordem: 0,
  ...over,
});

describe("T15 slugify", () => {
  it("gera slug do nome", () => {
    expect(slugify("Gyuto Kiri 210mm")).toBe("gyuto-kiri-210mm");
    expect(slugify("  Faca de Churrasco Açaí!  ")).toBe("faca-de-churrasco-acai");
  });
});

describe("T15 upsertKnife", () => {
  it("cria com preço vazio (Sob consulta)", async () => {
    const r = await upsertKnife(t.db, knife());
    expect(r).toEqual({ ok: true, id: "nakiri-teste-165" });
    const row = await first<{ preco: number | null; aco: string }>(t.db, "SELECT preco, aco FROM knives WHERE id = 'nakiri-teste-165'");
    expect(row).toEqual({ preco: null, aco: "Aço de mola reciclado" });
  });
  it("slug repetido é recusado com mensagem", async () => {
    const r = await upsertKnife(t.db, knife({ id: "gyuto-kiri-210" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.campos.id).toBeTruthy();
  });
  it("editar mantém a linha; slug muda antes de publicar", async () => {
    const r = await upsertKnife(t.db, knife({ id: "nakiri-novo", nome: "Nakiri Novo" }), { originalId: "nakiri-teste-165" });
    expect(r).toEqual({ ok: true, id: "nakiri-novo" });
    expect(await first(t.db, "SELECT id FROM knives WHERE id = 'nakiri-teste-165'")).toBeNull();
  });
  it("depois de publicada o slug trava", async () => {
    await run(t.db, "UPDATE knives SET publicado = 1 WHERE id = 'nakiri-novo'");
    const r = await upsertKnife(t.db, knife({ id: "nakiri-outro", publicado: true }), { originalId: "nakiri-novo" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.campos.id).toBeTruthy();
    expect(await first(t.db, "SELECT id FROM knives WHERE id = 'nakiri-novo'")).not.toBeNull();
  });
  it("URL de foto quebrada/estranha não é salva", async () => {
    const r = await upsertKnife(t.db, knife({ id: "nakiri-fotos", fotos: ["javascript:alert(1)"] }));
    expect(r.ok).toBe(false);
    expect(await first(t.db, "SELECT id FROM knives WHERE id = 'nakiri-fotos'")).toBeNull();
  });
});
