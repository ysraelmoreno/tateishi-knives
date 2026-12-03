import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openTestEnv } from "@/test/d1";
import { all, first, run } from "./db";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

describe("D1 local", () => {
  it("tem as 15 facas do seed", async () => {
    const row = await first<{ n: number }>(t.db, "select count(*) n from knives");
    expect(row?.n).toBe(15);
  });

  it("tem o WhatsApp em settings", async () => {
    const row = await first<{ value: string }>(
      t.db,
      "select value from settings where key = ?",
      "whatsapp",
    );
    expect(row?.value).toMatch(/^\d{12,13}$/);
  });

  it("fotos do seed apontam para /fotos/", async () => {
    const rows = await all<{ fotos: string }>(t.db, "select fotos from knives");
    for (const r of rows) {
      const fotos = JSON.parse(r.fotos) as string[];
      expect(fotos.length).toBeGreaterThan(0);
      for (const f of fotos) expect(f).toMatch(/^\/fotos\/[a-z-]+\.jpg$/);
    }
  });

  it("CHECK recusa status inválido", async () => {
    await expect(
      run(
        t.db,
        "insert into knives (id, nome, tipo, status) values (?, ?, ?, ?)",
        "t-x",
        "X",
        "Gyuto",
        "x",
      ),
    ).rejects.toThrow(/CHECK/);
  });

  it("CHECK recusa status fora da lista (o tipo é validado no app, contra categorias)", async () => {
    await expect(
      run(t.db, "insert into knives (id, nome, tipo, status) values (?, ?, ?, ?)", "t-y", "Y", "Gyuto", "roubada"),
    ).rejects.toThrow(/CHECK/);
  });

  it("quotes nasce com status novo", async () => {
    const id = "test-" + crypto.randomUUID();
    await run(
      t.db,
      "insert into quotes (id, nome, whatsapp) values (?, ?, ?)",
      id,
      "Ana",
      "(11) 91234-5678",
    );
    try {
      const row = await first<{ status: string }>(
        t.db,
        "select status from quotes where id = ?",
        id,
      );
      expect(row?.status).toBe("novo");
    } finally {
      await run(t.db, "delete from quotes where id = ?", id);
    }
  });
});
