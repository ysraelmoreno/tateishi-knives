import { describe, expect, it } from "vitest";
import { BLOCK_ID_RE, KEY_RE } from "./types";

describe("regex do RT_HOME v2", () => {
  it("KEY_RE: só letras, números, _ . - (até 120)", () => {
    for (const ok of ["hero.titulo", "processo.passo1.texto", "b-x1_2", "rodape.email.link"])
      expect(KEY_RE.test(ok)).toBe(true);
    for (const bad of ["", "a b", "a}b", "a;b", "x".repeat(121), "<script>", "a\nb"])
      expect(KEY_RE.test(bad)).toBe(false);
  });

  it("BLOCK_ID_RE: b-<id>", () => {
    expect(BLOCK_ID_RE.test("b-abc_1-2")).toBe(true);
    for (const bad of ["abc", "b-", "b-a.b", "b-" + "x".repeat(41), "hero"])
      expect(BLOCK_ID_RE.test(bad)).toBe(false);
  });
});
