import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first, run } from "@/lib/db";
import { getDashboard } from "@/lib/admin/dashboard";
import { getWhatsapp, saveWhatsapp } from "@/lib/settings";
import { openTestEnv } from "@/test/d1";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});
const n = async (sql: string) => (await first<{ n: number }>(t.db, sql))!.n;

describe("T13 saveWhatsapp", () => {
  it("aceita DDI + DDD + número (formatado ou não) e grava só dígitos", async () => {
    const r = await saveWhatsapp(t.db, "+55 (15) 99123-4567");
    expect(r.ok).toBe(true);
    expect(await getWhatsapp(t.db)).toBe("5515991234567");
  });
  it("recusa número inválido no servidor e mantém o anterior", async () => {
    for (const bad of ["123", "abc", "15991234567", "55 15 99123-4567 99999", ""]) {
      const r = await saveWhatsapp(t.db, bad);
      expect(r.ok, bad).toBe(false);
    }
    expect(await getWhatsapp(t.db)).toBe("5515991234567");
  });
});

describe("T13 getDashboard", () => {
  it("contagens batem com o D1", async () => {
    await run(t.db, "UPDATE knives SET publicado = 0 WHERE id = (SELECT id FROM knives ORDER BY id LIMIT 1)");
    await run(
      t.db,
      "INSERT INTO quotes (id, nome, whatsapp, status) VALUES ('q-a','A','(11) 91234-5678','novo'), ('q-b','B','(11) 91234-5678','novo'), ('q-c','C','(11) 91234-5678','fechado')",
    );
    const faca = (await first<{ id: string }>(t.db, "SELECT id FROM knives WHERE publicado = 1 LIMIT 1"))!.id;
    await run(
      t.db,
      `INSERT INTO interests (knife_id, origem, created_at) VALUES
       (?1,'faca',strftime('%Y-%m-%dT%H:%M:%fZ','now')),
       (?1,'faca',strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days')),
       (?1,'home',strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days')),
       (?1,'home',strftime('%Y-%m-%dT%H:%M:%fZ','now','-40 days'))`,
      faca,
    );
    const d = await getDashboard(t.db, null); // linhas de teste em texto puro (legado) passam direto
    expect(d.publicadas).toBe(await n("SELECT COUNT(*) AS n FROM knives WHERE publicado = 1"));
    expect(d.rascunhos).toBe(await n("SELECT COUNT(*) AS n FROM knives WHERE publicado = 0"));
    expect(d.rascunhos).toBeGreaterThan(0);
    expect(d.orcamentosNovos).toBe(await n("SELECT COUNT(*) AS n FROM quotes WHERE status = 'novo'"));
    expect(d.interessesPorFaca.find((x) => x.knife_id === faca)?.total).toBe(3);
    expect(d.interessesPorOrigem.find((x) => x.origem === "faca")?.total).toBe(2);
    expect(d.interessesPorOrigem.find((x) => x.origem === "home")?.total).toBe(1);
    expect(d.rascunhosRecentes.length).toBeGreaterThan(0);
    expect(d.ultimosOrcamentos.map((q) => q.id)).toEqual(expect.arrayContaining(["q-a", "q-b", "q-c"]));
  });
});
