import { describe, expect, it } from "vitest";
import { slugify, typeContent, typeRedirects, typeSlug, TYPE_SLUGS } from "./types";

describe("tipos (T25 + categorias)", () => {
  it("slug do tipo é slugify do nome (os 10 de antes batem)", () => {
    for (const [slug, tipo] of Object.entries(TYPE_SLUGS)) expect(typeSlug(tipo)).toBe(slug);
    expect(typeSlug("Faca de Pão")).toBe("faca-de-pao");
    expect(typeSlug("Sob encomenda")).toBeNull();
    expect(slugify("  Kiritsuke K-tip!! ")).toBe("kiritsuke-k-tip");
  });
  it("textos: os da categoria, senão fábrica do slug, senão genérico", () => {
    const vazio = { titulo: "", descricao: "", intro: "" };
    expect(typeContent({ slug: "gyuto", nome: "Gyuto", ...vazio }).titulo).toBe("Faca Gyuto artesanal");
    expect(typeContent({ slug: "gyuto", nome: "Gyuto", ...vazio, titulo: "Meu título" }).titulo).toBe("Meu título");
    const novo = typeContent({ slug: "pao", nome: "Pão", ...vazio });
    expect(novo.titulo).toBe("Faca Pão artesanal");
    expect(novo.intro.length).toBeGreaterThan(100);
  });
  it("uma regra 308 por tipo de antes", () => {
    expect(typeRedirects()).toHaveLength(10);
    expect(typeRedirects().every((r) => r.permanent && r.source === "/catalogo")).toBe(true);
  });
});
