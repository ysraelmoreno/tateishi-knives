import { describe, expect, it } from "vitest";
import { homeDefinition as def } from "@/lib/pages/home/definition";
import { factoryContent, initialEditorContent, moveSection, setValue, toggleHidden } from "./state";

describe("builder-basic state", () => {
  it("fábrica não compartilha arrays com a definição", () => {
    const c = factoryContent(def);
    c.ordem.push("x");
    expect(def.ordemPadrao).not.toContain("x");
  });
  it("seção fixa nunca entra em ocultas; descer na ponta não muda", () => {
    const c = initialEditorContent(def, null);
    const fixa = def.sections.find((s) => s.fixa);
    if (fixa) expect(toggleHidden(c, def, fixa.id).ocultas).not.toContain(fixa.id);
    const last = c.ordem[c.ordem.length - 1];
    expect(moveSection(c, last, 1)).toBe(c);
  });
  it("setValue grava sem mexer no original", () => {
    const c = initialEditorContent(def, null);
    expect(setValue(c, "a.b", "x").valores).toEqual({ "a.b": "x" });
    expect(c.valores).toEqual({});
  });
});
