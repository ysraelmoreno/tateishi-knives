import { describe, expect, it } from "vitest";
import { EMPTY_HOME } from "@/lib/home/types";
import { sanitizePage } from "@/lib/pages/schema";
import { applyStyle, insertBlock, setBlockField } from "./options";

describe("builder-advanced options", () => {
  it('"" remove a declaração e limpa alvo vazio', () => {
    const c = applyStyle(structuredClone(EMPTY_HOME), "hero", "celular", "font-size", "20px");
    expect(applyStyle(c, "hero", "celular", "font-size", "").estilos).toEqual({});
  });
  it("cópia de seção usa a 1ª seção dada e vídeo sem link passa no sanitize", () => {
    let c = insertBlock(structuredClone(EMPTY_HOME), "copia", undefined, ["abertura"]);
    expect(c.blocos[0].campos.origem).toBe("abertura");
    c = insertBlock(c, "video");
    expect(sanitizePage(c, { sections: ["abertura"] }).descartados).toEqual([]);
  });
  it("tipo desconhecido não insere; setBlockField grava só no bloco", () => {
    const c = insertBlock(structuredClone(EMPTY_HOME), "texto");
    expect(insertBlock(c, "script")).toBe(c);
    expect(setBlockField(c, c.blocos[0].id, "titulo", "Oi").blocos[0].campos.titulo).toBe("Oi");
  });
});
