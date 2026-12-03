import { describe, expect, it } from "vitest";
import { typeFromSlug, typeRedirects, typeSlug, TYPE_SLUGS } from "./types";

describe("tipos (T25)", () => {
  it("slug ↔ tipo nos dois sentidos", () => {
    for (const [slug, tipo] of Object.entries(TYPE_SLUGS)) {
      expect(typeFromSlug(slug)).toBe(tipo);
      expect(typeSlug(tipo)).toBe(slug);
    }
    expect(typeFromSlug("constructor")).toBeNull();
    expect(typeSlug("Sob encomenda")).toBeNull();
  });
  it("uma regra 308 por tipo", () => {
    expect(typeRedirects()).toHaveLength(10);
    expect(typeRedirects().every((r) => r.permanent && r.source === "/catalogo")).toBe(true);
  });
});
