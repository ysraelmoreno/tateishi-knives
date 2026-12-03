import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { priceText } from "@/components/catalog/format";
import { product } from "@/lib/seo/jsonld";
import { knife } from "@/lib/seo/test-fixtures";
import { openTestEnv } from "@/test/d1";
import { listAdminKnives } from "./admin-repo";
import { upsertKnife } from "./upsert";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

const nbsp = (s: string | null) => s?.replace(/\s/g, " ");

describe("faixa de preço", () => {
  it("priceText: único, faixa, sem preço; 'até' menor ou igual é ignorado", () => {
    expect(nbsp(priceText({ preco: 1200 }))).toBe("R$ 1.200");
    expect(nbsp(priceText({ preco: 1200, preco_max: 1800 }))).toBe("R$ 1.200 – R$ 1.800");
    expect(nbsp(priceText({ preco: 1200, preco_max: 1200 }))).toBe("R$ 1.200");
    expect(priceText({ preco: null, preco_max: 1800 })).toBeNull();
  });

  it("JSON-LD: faixa vira AggregateOffer; preço único continua Offer", () => {
    const faixa = product(knife({ preco: 1200, preco_max: 1800 }), []) as { offers: Record<string, unknown> };
    expect(faixa.offers).toMatchObject({ "@type": "AggregateOffer", lowPrice: 1200, highPrice: 1800 });
    const unico = product(knife(), []) as { offers: Record<string, unknown> };
    expect(unico.offers).toMatchObject({ "@type": "Offer", price: 1480 });
  });

  it("salva e lê a faixa; recusa 'até' sem 'de' ou menor que ele", async () => {
    const base = { ...knife({ publicado: false }), id: "faixa-1", nome: "Faixa 1" };
    expect((await upsertKnife(t.db, { ...base, preco: 1200, preco_max: 1800 })).ok).toBe(true);
    expect((await listAdminKnives(t.db)).find((k) => k.id === "faixa-1")?.preco_max).toBe(1800);
    for (const [preco, preco_max] of [[null, 1800], [1800, 1200], [1200, 1200]]) {
      const r = await upsertKnife(t.db, { ...base, preco, preco_max }, { originalId: "faixa-1" });
      expect(r.ok === false && r.campos?.preco_max).toBeTruthy();
    }
  });
});
