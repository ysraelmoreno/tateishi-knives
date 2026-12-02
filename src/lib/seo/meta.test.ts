import { describe, expect, it } from "vitest";
import { fitDescription, fitTitle, knifeDescription, knifeTitle, pageMetadata } from "./meta";
import { knife } from "./test-fixtures";


describe("fitTitle", () => {
  it("mantém título curto", () => {
    expect(fitTitle("Catálogo | R. Tateishi")).toBe("Catálogo | R. Tateishi");
  });
  it("tira o sufixo antes de cortar", () => {
    const t = `${"a".repeat(50)} | R. Tateishi`;
    expect(fitTitle(t)).toBe("a".repeat(50));
  });
  it("corta em 60 com reticências", () => {
    const t = fitTitle("x".repeat(80) + " | R. Tateishi");
    expect(t).toHaveLength(60);
    expect(t.endsWith("…")).toBe(true);
  });
});

describe("fitDescription", () => {
  it("corta em ≤155 na última palavra inteira", () => {
    const d = fitDescription("palavra ".repeat(40));
    expect(d.length).toBeLessThanOrEqual(155);
    expect(d).toMatch(/palavra…$/);
  });
  it("mantém descrição curta", () => {
    expect(fitDescription("Curta.")).toBe("Curta.");
  });
});

describe("pageMetadata", () => {
  it("canonical sem query, title absoluto, og padrão", () => {
    const m = pageMetadata({ title: "T", description: "D", path: "/orcamento?faca=x" });
    expect(m.alternates?.canonical).toBe("/orcamento");
    expect(m.title).toEqual({ absolute: "T" });
    expect(JSON.stringify(m.openGraph)).toContain("/og-padrao.jpg");
    expect(m.robots).toBeUndefined();
  });
  it("noindex", () => {
    expect(pageMetadata({ title: "T", description: "D", path: "/", noindex: true }).robots).toEqual({
      index: false,
      follow: true,
    });
  });
});

describe("knifeTitle/knifeDescription", () => {
  it("template completo", () => {
    expect(knifeTitle(knife())).toBe("Gyuto Kiri: faca gyuto artesanal em 52100");
    expect(knifeDescription(knife())).toBe(
      "Gyuto artesanal, aço 52100, 210 mm, 61 HRC, cabo Ébano. R$ 1.480.",
    );
  });
  it("encurta título longo", () => {
    const k = knife({ nome: "Gyuto Kiri Edição Especial Damasco", aco: "Damasco 1095/15N20" });
    expect(knifeTitle(k)).toBe("Gyuto Kiri Edição Especial Damasco em Damasco 1095/15N20");
    expect(knifeTitle(k).length).toBeLessThanOrEqual(60);
  });
  it("sem preço e vendida", () => {
    expect(knifeDescription(knife({ preco: null }))).toMatch(/Preço sob consulta\.$/);
    expect(knifeDescription(knife({ status: "vendida" }))).toMatch(/encomende uma parecida\.$/);
  });
});
