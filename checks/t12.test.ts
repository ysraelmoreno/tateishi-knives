import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { all, first } from "@/lib/db";
import { QUOTE_FAIXAS } from "@/lib/quotes/schema";
import { createQuote } from "@/lib/quotes/submit";
import { verifyTurnstile } from "@/lib/turnstile";
import { openTestEnv } from "@/test/d1";
import { testQuotesKey } from "@/test/quotes-key";
import { decryptField } from "@/lib/quotes/crypto";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});
afterEach(() => vi.unstubAllGlobals());

const valid = {
  tipo: "Gyuto", // categoria do seed (0005_categorias)
  uso: "Doméstico",
  faixa: QUOTE_FAIXAS[0],
  nome: "Ana Souza",
  whatsapp: "(15) 98765-4321",
  cidade: "Sorocaba",
  uf: "SP",
  faca_ref: "gyuto-kiri-210",
  lgpd: true,
};
const count = async () => (await first<{ n: number }>(t.db, "SELECT COUNT(*) AS n FROM quotes"))!.n;
let key: CryptoKey;
beforeAll(async () => {
  key = await testQuotesKey();
});
const ctx = (ip: string, turnstileOk = true) => ({ turnstileOk, ip, salt: "s", key });

describe("T12 verifyTurnstile", () => {
  it("chama o siteverify e devolve success", async () => {
    const fetchMock = vi.fn(async () => Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await verifyTurnstile("tok", "secret", "1.2.3.4")).toBe(true);
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    );
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ success: false })));
    expect(await verifyTurnstile("tok", "secret")).toBe(false);
  });
  it("token vazio → false sem rede; rede falhando → false", async () => {
    const fetchMock = vi.fn(async () => Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await verifyTurnstile("", "secret")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    expect(await verifyTurnstile("tok", "secret")).toBe(false);
  });
});

describe("T12 createQuote", () => {
  it("Turnstile inválido → erro, nada gravado", async () => {
    const antes = await count();
    const r = await createQuote(t.db, valid, ctx("10.0.0.1", false));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erro).toBe("turnstile");
    expect(await count()).toBe(antes);
  });
  it("campos inválidos → mensagem por campo, nada gravado", async () => {
    const antes = await count();
    const r = await createQuote(t.db, { ...valid, whatsapp: "123", nome: "" }, ctx("10.0.0.2"));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erro).toBe("campos");
      expect(r.campos?.whatsapp).toBeTruthy();
      expect(r.campos?.nome).toBeTruthy();
    }
    expect(await count()).toBe(antes);
  });
  it("envio válido grava status novo; 6º envio na hora é recusado", async () => {
    const antes = await count();
    for (let i = 0; i < 5; i++) {
      const r = await createQuote(t.db, valid, ctx("10.0.0.3"));
      expect(r.ok).toBe(true);
    }
    const sexto = await createQuote(t.db, valid, ctx("10.0.0.3"));
    expect(sexto.ok).toBe(false);
    if (!sexto.ok) expect(sexto.erro).toBe("limite");
    expect(await count()).toBe(antes + 5);
    const rows = await all<{ id: string; status: string; faca_ref: string; nome: string; whatsapp: string }>(
      t.db,
      "SELECT id, status, faca_ref, nome, whatsapp FROM quotes WHERE faca_ref = 'gyuto-kiri-210'",
    );
    expect(rows.length).toBeGreaterThanOrEqual(5);
    expect(rows.every((q) => q.status === "novo")).toBe(true);
    // Dados pessoais cifrados no banco (enc:v1:…), legíveis só com a chave e só na linha/campo de origem.
    expect(rows.every((q) => q.nome.startsWith("enc:v1:") && !q.whatsapp.includes("98765"))).toBe(true);
    expect(await decryptField(key, rows[0].id, "nome", rows[0].nome)).toBe("Ana Souza");
    expect(await decryptField(key, rows[1].id, "nome", rows[0].nome)).toMatch(/🔒/);
    expect(await decryptField(key, rows[0].id, "whatsapp", rows[0].nome)).toMatch(/🔒/);
    // Sem chave: recusa em vez de gravar texto puro.
    const semChave = await createQuote(t.db, valid, { ...ctx("10.0.0.5"), key: null });
    expect(semChave.ok === false && semChave.erro).toBe("indisponivel");
    // outro IP continua podendo enviar
    expect((await createQuote(t.db, valid, ctx("10.0.0.4"))).ok).toBe(true);
  });
});
