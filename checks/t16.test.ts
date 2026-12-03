import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first, run } from "@/lib/db";
import { countQuotesByStatus, encryptLegacyQuotes, getQuote, listQuotes, setQuoteNote, setQuoteStatus } from "@/lib/quotes/admin-repo";
import { testQuotesKey } from "@/test/quotes-key";
import { openTestEnv } from "@/test/d1";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
  await run(t.db, "DELETE FROM quotes");
  await run(
    t.db,
    `INSERT INTO quotes (id, nome, whatsapp, status, created_at) VALUES
     ('old','Velho','(11) 91234-5678','respondido','2026-01-01T00:00:00.000Z'),
     ('mid','<b>Meio</b>','(11) 91234-5678','fechado','2026-06-01T00:00:00.000Z'),
     ('new','Novo','(11) 91234-5678','novo','2026-11-30T00:00:00.000Z')`,
  );
});
afterAll(async () => {
  await t?.dispose();
});

describe("T16 quotes admin-repo", () => {
  it("lista do mais novo para o mais antigo, com filtro por status", async () => {
    expect((await listQuotes(t.db, null)).map((q) => q.id)).toEqual(["new", "mid", "old"]);
    expect((await listQuotes(t.db, null, "novo")).map((q) => q.id)).toEqual(["new"]);
  });
  it("contagens por status", async () => {
    expect(await countQuotesByStatus(t.db)).toEqual({ novo: 1, respondido: 1, fechado: 1, perdido: 0 });
  });
  it("troca de status persiste; status inválido recusado", async () => {
    await setQuoteStatus(t.db, "new", "respondido");
    expect((await getQuote(t.db, null, "new"))?.status).toBe("respondido");
    await expect(Promise.resolve().then(() => setQuoteStatus(t.db, "new", "hackeado"))).rejects.toThrow();
    expect((await first<{ status: string }>(t.db, "SELECT status FROM quotes WHERE id='new'"))?.status).toBe("respondido");
  });
  it("nota interna persiste", async () => {
    const key = await testQuotesKey();
    await setQuoteNote(t.db, key, "mid", "ligar sexta");
    expect((await first<{ nota: string }>(t.db, "SELECT nota FROM quotes WHERE id='mid'"))?.nota).toMatch(/^enc:v1:/);
    expect((await getQuote(t.db, key, "mid"))?.nota).toBe("ligar sexta");
    expect(await getQuote(t.db, key, "nao-existe")).toBeNull();
    // Legado em texto puro: cifrado uma vez, continua legível com a chave.
    expect(await encryptLegacyQuotes(t.db, key)).toBeGreaterThan(0);
    expect(await encryptLegacyQuotes(t.db, key)).toBe(0);
    expect((await first<{ nome: string }>(t.db, "SELECT nome FROM quotes WHERE id='old'"))?.nome).toMatch(/^enc:v1:/);
    expect((await getQuote(t.db, key, "mid"))?.nota).toBe("ligar sexta");
  });
});
