import { describe, expect, it } from "vitest";
import { applyStyle, insertBlock, styleControls } from "@/components/admin/builder/advanced/options";
import { BLOCK_ID_RE, EMPTY_HOME, type HomeContent } from "@/lib/home/types";
import { sanitizePage } from "@/lib/pages/schema";
import { cssValue, STYLE_PROPS } from "@/lib/pages/styles";

const base = (): HomeContent => ({ ...structuredClone(EMPTY_HOME), ordem: ["hero", "cta"] });

describe("T21 painel avançado", () => {
  it("só oferece propriedades e opções da lista branca", () => {
    const ctrls = styleControls();
    expect(ctrls.length).toBeGreaterThan(5);
    for (const c of ctrls) {
      expect(STYLE_PROPS, c.prop).toContain(c.prop);
      for (const v of c.opcoes ?? []) expect(cssValue(c.prop, v), `${c.prop}: ${v}`).not.toBeNull();
    }
  });
  it("valor fora da lista branca não é salvo", () => {
    const c = applyStyle(base(), "hero", "desktop", "color", "expression(alert(1))");
    expect(c.estilos.hero?.desktop?.color).toBeUndefined();
    const d = applyStyle(base(), "hero", "desktop", "position", "fixed");
    expect(JSON.stringify(d.estilos)).not.toContain("fixed");
  });
  it("estilo celular não afeta desktop", () => {
    let c = applyStyle(base(), "hero", "desktop", "color", "#111111");
    c = applyStyle(c, "hero", "celular", "color", "#ff0000");
    expect(c.estilos.hero).toEqual({ desktop: { color: "#111111" }, celular: { color: "#ff0000" } });
  });
  it("inserir bloco cria id válido, entra na ordem e sobrevive ao sanitizePage", () => {
    const c = insertBlock(base(), "faq", "hero");
    const b = c.blocos[0];
    expect(b.tipo).toBe("faq");
    expect(b.id).toMatch(BLOCK_ID_RE);
    expect(c.ordem).toEqual(["hero", b.id, "cta"]);
    const { content, descartados } = sanitizePage(c);
    expect(descartados).toEqual([]);
    expect(content.blocos.map((x) => x.id)).toEqual([b.id]);
  });
});
