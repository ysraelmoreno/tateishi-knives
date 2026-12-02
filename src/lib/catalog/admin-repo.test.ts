import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first } from "@/lib/db";
import { openTestEnv } from "@/test/d1";
import { affectedPaths, deleteKnife, duplicateKnife, listAdminKnives, markAvailable, markSold } from "./admin-repo";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

const ID = "santoku-mori-170";
const row = (id: string) =>
  first<{ nome: string; status: string; portfolio: number; publicado: number; fotos: string }>(
    t.db,
    "SELECT nome, status, portfolio, publicado, fotos FROM knives WHERE id = ?",
    id,
  );

describe("admin-repo", () => {
  it("lista em ordem, inclusive rascunhos", async () => {
    const list = await listAdminKnives(t.db);
    const ordens = list.map((k) => k.ordem);
    expect(ordens).toEqual([...ordens].sort((a, b) => a - b));
  });

  it("vendida sem portfólio e de volta a disponível", async () => {
    await markSold(t.db, ID, { portfolio: false });
    expect(await row(ID)).toMatchObject({ status: "vendida", portfolio: 0 });
    await markAvailable(t.db, ID);
    expect((await row(ID))?.status).toBe("disponivel");
  });

  it("cópia: nome, sem fotos, ids -copia, -copia-2, -copia-3; reaproveita id livre", async () => {
    const a = await duplicateKnife(t.db, ID);
    expect(await row(a)).toMatchObject({ nome: "Santoku Mori 170mm (cópia)", publicado: 0, fotos: "[]" });
    const b = await duplicateKnife(t.db, ID);
    const c = await duplicateKnife(t.db, ID);
    expect([a, b, c]).toEqual([`${ID}-copia`, `${ID}-copia-2`, `${ID}-copia-3`]);
    await deleteKnife(t.db, b);
    expect(await duplicateKnife(t.db, ID)).toBe(`${ID}-copia-2`);
    await expect(duplicateKnife(t.db, "nao-existe")).rejects.toThrow();
  });

  it("caminhos: tipo sem acento; Sob encomenda sem landing", () => {
    expect(affectedPaths({ id: "x", tipo: "Churrasco" })).toContain("/catalogo/churrasco");
    expect(affectedPaths({ id: "x", tipo: "Sob encomenda" })).toEqual([
      "/",
      "/catalogo",
      "/portfolio",
      "/faca/x",
      "/sitemap.xml",
    ]);
  });
});
