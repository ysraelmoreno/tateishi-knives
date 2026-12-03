import { describe, expect, it, vi } from "vitest";
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn() }));
import { scoreAlts, scoreDescription, scoreForbidden, scorePrice, scoreTitle } from "./score";
import { builderSeo } from "./page-meta";

describe("score (SEO.md §5)", () => {
  it("título: faixas e palavra-chave sem caixa nem acento", () => {
    expect(scoreTitle("Faca gyuto artesanal 210 mm | R. Tateishi", "Gyuto").nivel).toBe("verde");
    expect(scoreTitle("Rafael Tateishi, cuteleiro em Sorocaba (SP)", "cuteleiro").nivel).toBe("verde");
    expect(scoreTitle("x".repeat(65) + " Gyuto", "Gyuto").nivel).toBe("amarelo");
    expect(scoreTitle("   ", "Gyuto").nivel).toBe("vermelho");
  });
  it("descrição nas bordas", () => {
    expect(scoreDescription("x".repeat(70)).nivel).toBe("verde");
    expect(scoreDescription("x".repeat(155)).nivel).toBe("verde");
    expect(scoreDescription("x".repeat(50)).nivel).toBe("amarelo");
    expect(scoreDescription("x".repeat(170)).nivel).toBe("amarelo");
    expect(scoreDescription("x".repeat(171)).nivel).toBe("vermelho");
  });
  it("alts e palavra vetada inteira", () => {
    expect(scoreAlts([], []).nivel).toBe("verde");
    expect(scoreForbidden("Facão de mato").frase).toMatch(/facão/);
    expect(scoreForbidden("Faca para armazenar").nivel).toBe("verde");
  });
  it("preço sob consulta só avisa quando não vendida", () => {
    expect(scorePrice(null, "disponivel")?.frase).toMatch(/^Sob consulta: sem preço/);
    expect(scorePrice(null, "vendida")).toBeNull();
    expect(scorePrice(900, "disponivel")).toBeNull();
  });
});

describe("builderSeo", () => {
  const def = { rota: "/catalogo", seo: { title: "Catálogo de facas | R. Tateishi", description: "Padrão." } };
  it("vazio volta ao template", () => {
    const m = builderSeo(def, { "seo.title": "  " });
    expect(m.title).toEqual({ absolute: def.seo.title });
    expect(m.description).toBe("Padrão.");
  });
  it("valor publicado vai para title e og:title; imagem inválida cai no padrão", () => {
    const m = builderSeo(def, { "seo.title": "Facas prontas", "seo.image": "javascript:alert(1)" });
    expect(m.title).toEqual({ absolute: "Facas prontas" });
    expect((m.openGraph as { title: string }).title).toBe("Facas prontas");
    expect(JSON.stringify(m.openGraph)).toContain("og-padrao.jpg");
    expect(JSON.stringify(builderSeo(def, { "seo.image": "/fotos/a.jpg" }).openGraph)).toContain("/fotos/a.jpg");
  });
});
