import { describe, expect, it } from "vitest";
import { factoryContent, initialEditorContent, moveSection, toggleHidden } from "@/components/admin/builder/basic/state";
import { EMPTY_HOME, type HomeContent } from "@/lib/home/types";
import { cuteleiroDefinition as def } from "@/lib/pages/cuteleiro/definition";

describe("T18 estado do editor Básico", () => {
  it("sem conteúdo salvo parte de ordemPadrao + ocultasPadrao (Imprensa oculta)", () => {
    const c = initialEditorContent(def, null);
    expect(c.ordem).toEqual(def.ordemPadrao);
    expect(c.ocultas).toEqual(["imprensa"]);
    expect(c.versao).toBe(2);
  });
  it("restaurar fábrica reaplica ocultasPadrao", () => {
    expect(factoryContent(def).ocultas).toEqual(["imprensa"]);
    expect(factoryContent(def).valores).toEqual({});
  });
  it("conteúdo salvo é respeitado", () => {
    const salvo: HomeContent = { ...EMPTY_HOME, ordem: ["historia"], ocultas: [] };
    expect(initialEditorContent(def, salvo).ocultas).toEqual([]);
  });
  it("seção fixa não oculta; outras alternam", () => {
    const c = initialEditorContent(def, null);
    expect(toggleHidden(c, def, "abertura").ocultas).not.toContain("abertura");
    expect(toggleHidden(c, def, "imprensa").ocultas).not.toContain("imprensa");
    expect(toggleHidden(c, def, "historia").ocultas).toContain("historia");
  });
  it("subir/descer troca vizinhos sem perder seções", () => {
    const c = initialEditorContent(def, null);
    const [a, b] = c.ordem;
    const m = moveSection(c, b, -1);
    expect(m.ordem.slice(0, 2)).toEqual([b, a]);
    expect([...m.ordem].sort()).toEqual([...c.ordem].sort());
    expect(moveSection(c, a, -1).ordem).toEqual(c.ordem);
  });
});
