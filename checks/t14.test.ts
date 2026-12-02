import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first } from "@/lib/db";
import {
  affectedPaths,
  deleteKnife,
  duplicateKnife,
  listAdminKnives,
  markSold,
  setFeatured,
  setPublished,
} from "@/lib/catalog/admin-repo";
import { openTestEnv } from "@/test/d1";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});
const row = (id: string) =>
  first<{ publicado: number; destaque: number; status: string; portfolio: number; nome: string }>(
    t.db,
    "SELECT publicado, destaque, status, portfolio, nome FROM knives WHERE id = ?",
    id,
  );
const ID = "gyuto-kiri-210";

describe("T14 admin-repo", () => {
  it("lista todas as facas, publicadas ou não", async () => {
    const total = (await first<{ n: number }>(t.db, "SELECT COUNT(*) AS n FROM knives"))!.n;
    expect((await listAdminKnives(t.db)).length).toBe(total);
  });
  it("publicar/despublicar e destaque mudam o D1", async () => {
    await setPublished(t.db, ID, false);
    expect((await row(ID))?.publicado).toBe(0);
    await setPublished(t.db, ID, true);
    expect((await row(ID))?.publicado).toBe(1);
    await setFeatured(t.db, ID, false);
    expect((await row(ID))?.destaque).toBe(0);
  });
  it("marcar vendida, com ou sem portfólio", async () => {
    await markSold(t.db, ID, { portfolio: true });
    expect(await row(ID)).toMatchObject({ status: "vendida", portfolio: 1 });
  });
  it("duplicar gera slug único e nasce despublicada", async () => {
    const a = await duplicateKnife(t.db, ID);
    const b = await duplicateKnife(t.db, ID);
    expect(a).toBe(`${ID}-copia`);
    expect(b).toBe(`${ID}-copia-2`);
    expect(await row(a)).toMatchObject({ publicado: 0, destaque: 0 });
  });
  it("excluir remove a linha", async () => {
    await deleteKnife(t.db, `${ID}-copia-2`);
    expect(await row(`${ID}-copia-2`)).toBeNull();
  });
  it("caminhos a revalidar", () => {
    expect(affectedPaths({ id: ID, tipo: "Gyuto" })).toEqual(
      expect.arrayContaining(["/", "/catalogo", "/catalogo/gyuto", "/portfolio", `/faca/${ID}`, "/sitemap.xml"]),
    );
  });
});
