import { describe, expect, it } from "vitest";
import { breadcrumbs, organization, product } from "./jsonld";
import { knife } from "./test-fixtures";

describe("product", () => {
  it("null sem preço", () => {
    expect(product(knife({ preco: null }), [])).toBeNull();
  });
  it.each([
    ["disponivel", "https://schema.org/InStock"],
    ["encomenda", "https://schema.org/MadeToOrder"],
    ["vendida", "https://schema.org/SoldOut"],
  ] as const)("%s → %s", (status, availability) => {
    const p = product(knife({ status }), ["/fotos/gyuto.jpg"]) as {
      offers: { availability: string; price: number; priceCurrency: string };
      image: string[];
    };
    expect(p.offers).toMatchObject({ availability, price: 1480, priceCurrency: "BRL" });
    expect(p.image).toEqual(["https://tateishiknives.com/fotos/gyuto.jpg"]);
  });
});

describe("breadcrumbs/organization", () => {
  it("URLs absolutas e posições", () => {
    expect(breadcrumbs([{ name: "Início", path: "/" }, { name: "Catálogo", path: "/catalogo" }])).toMatchObject({
      itemListElement: [
        { position: 1, item: "https://tateishiknives.com/" },
        { position: 2, item: "https://tateishiknives.com/catalogo" },
      ],
    });
  });
  it("telefone com + e sem contato quando vazio", () => {
    expect(JSON.stringify(organization({ whatsapp: "5531999999999" }))).toContain('"+5531999999999"');
    expect(organization({ whatsapp: "" })).not.toHaveProperty("contactPoint");
  });
  it("endereço em Sorocaba/SP sem rua, areaServed e sameAs", () => {
    const o = organization({ whatsapp: "" });
    expect(o).toMatchObject({
      address: { addressLocality: "Sorocaba", addressRegion: "SP", addressCountry: "BR" },
      areaServed: { "@type": "Country", name: "Brasil" },
      sameAs: ["https://www.instagram.com/tateishi_knives/"],
    });
    expect(o).not.toHaveProperty("address.streetAddress");
  });
});
