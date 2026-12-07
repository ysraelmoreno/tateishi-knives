import { readFileSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EMPTY_HOME, type HomeContent } from "@/lib/home/types";
import type { PageDefinition, SectionProps } from "@/lib/pages/definition";
import { insertTree } from "@/lib/pages/layout-edit";
import { PRONTOS } from "@/lib/pages/prontos";
import { sanitizePage } from "@/lib/pages/schema";
import { PageRenderer } from "../PageRenderer";

afterEach(cleanup);

const def: PageDefinition = {
  page: "home",
  rota: "/",
  label: "Teste",
  sections: [
    {
      id: "a",
      label: "A",
      Component: function A({ v }: SectionProps) {
        return <section data-section="a">{v("a.t")}</section>;
      },
      fields: [{ key: "a.t", label: "T", tipo: "texto", padrao: "seção a" }],
    },
  ],
  ordemPadrao: ["a"],
  seo: { title: "t", description: "d" },
};
const draw = (c: HomeContent) =>
  render(<PageRenderer def={def} content={c} data={null} />).container;
const ids = (el: Element) =>
  [...el.querySelectorAll("[data-section]")].map((s) => s.getAttribute("data-section"));

const colunas = (): HomeContent => ({
  ...structuredClone(EMPTY_HOME),
  ordem: ["a", "b-sec"],
  ocultas: ["b-t3"],
  blocos: [
    { id: "b-sec", tipo: "secao", campos: { fundo: "escuro" }, filhos: ["b-k"] },
    { id: "b-k", tipo: "colunas", campos: { proporcao: "1:2" }, filhos: ["b-c1", "b-c2"] },
    { id: "b-c1", tipo: "coluna", campos: {}, filhos: ["b-t1"] },
    { id: "b-c2", tipo: "coluna", campos: {}, filhos: ["b-t2", "b-t3"] },
    { id: "b-t1", tipo: "texto", campos: { titulo: "Um", texto: "x" } },
    { id: "b-t2", tipo: "texto", campos: { titulo: "Dois", texto: "y" } },
    { id: "b-t3", tipo: "texto", campos: { titulo: "Oculto", texto: "z" } },
  ],
});

describe("render de layout", () => {
  it("colunas desenham os filhos dentro, na proporção, sem repetir no 1º nível", () => {
    const el = draw(colunas());
    expect(ids(el)).toEqual(["a", "b-sec", "b-k", "b-c1", "b-t1", "b-c2", "b-t2"]);
    const grid = el.querySelector<HTMLElement>(".blk-colunas")!;
    expect(grid.style.getPropertyValue("--cols")).toBe("1fr 2fr");
    expect(el.querySelector('[data-section="b-c2"]')?.textContent).toContain("Dois");
    expect(el.textContent).not.toContain("Oculto");
    expect(el.querySelector('[data-section="b-sec"]')?.getAttribute("data-fundo")).toBe("escuro");
    // bloco de dentro é <div> sem .wrap; só a raiz é <section>
    expect(el.querySelector('[data-section="b-t1"]')?.tagName).toBe("DIV");
    expect(el.querySelectorAll('[data-section="b-sec"] .wrap')).toHaveLength(1);
  });

  it("no celular as colunas e a linha empilham (CSS)", () => {
    const css = readFileSync("src/components/pages/blocks/blocks.css", "utf8");
    expect(css).toMatch(/@media\(max-width:640px\)\{\.blk-colunas\{grid-template-columns:1fr\}/);
  });

  it("estilo de bloco de dentro sai pelo buildCss (lista branca)", () => {
    const c = {
      ...colunas(),
      estilos: { "b-c1": { desktop: { "background-color": "#f5f1e8", position: "fixed" } } },
    };
    const el = draw(sanitizePage(c, { sections: ["a"] }).content);
    const css = el.querySelector("#rt-estilos")?.textContent ?? "";
    expect(css).toContain('[data-section="b-c1"]{background-color:#f5f1e8 !important}');
    expect(css).not.toContain("position");
  });

  it("pré-pronto inserido aparece na página com o texto de fábrica", () => {
    const passos = PRONTOS.find((p) => p.id === "passos")!;
    const r = insertTree({ ...structuredClone(EMPTY_HOME), ordem: ["a"] }, passos.molde, {
      depoisDe: "a",
    })!;
    const el = draw(sanitizePage(r.content, { sections: ["a"] }).content);
    expect(ids(el)[1]).toBe(r.id);
    expect(el.querySelectorAll(".blk-col")).toHaveLength(3);
    expect(el.textContent).toContain("1. A conversa");
  });

  it("conteúdo antigo, sem layout, desenha igual", () => {
    const antigo: HomeContent = {
      ...structuredClone(EMPTY_HOME),
      ordem: ["b-x", "a"],
      blocos: [{ id: "b-x", tipo: "texto", campos: { titulo: "Antigo", texto: "t" } }],
    };
    const el = draw(antigo);
    expect(ids(el)).toEqual(["b-x", "a"]);
    expect(el.querySelector('[data-section="b-x"]')?.tagName).toBe("SECTION");
    expect(el.querySelector('[data-section="b-x"] > .wrap > h2')?.textContent).toBe("Antigo");
  });
});
