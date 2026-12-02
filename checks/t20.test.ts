import { describe, expect, it } from "vitest";
import { applyAction, availableActions } from "@/components/pages/edit-mode/rules";
import { BLOCK_ID_RE, type HomeContent } from "@/lib/home/types";
import { cuteleiroDefinition as def } from "@/lib/pages/cuteleiro/definition";

const base = (): HomeContent => ({
  versao: 2,
  ordem: [...def.ordemPadrao, "b-um"],
  ocultas: [],
  valores: { "historia.titulo": "História atual" },
  estilos: {},
  blocos: [{ id: "b-um", tipo: "texto", campos: { titulo: "Um" } }],
});

describe("T20 regras do modo de edição", () => {
  it("seção fixa só move", () => {
    expect(availableActions(def, base(), "abertura").sort()).toEqual(["descer", "subir"]);
    expect(availableActions(def, base(), "historia")).toEqual(expect.arrayContaining(["duplicar", "ocultar", "excluir"]));
  });
  it("excluir seção original só oculta", () => {
    const c = applyAction(base(), def, { acao: "excluir", alvo: "historia" });
    expect(c.ocultas).toContain("historia");
    expect(c.ordem).toContain("historia");
  });
  it("excluir bloco remove", () => {
    const c = applyAction(base(), def, { acao: "excluir", alvo: "b-um" });
    expect(c.blocos.find((b) => b.id === "b-um")).toBeUndefined();
    expect(c.ordem).not.toContain("b-um");
  });
  it("duplicar seção cria bloco copia logo depois", () => {
    const c = applyAction(base(), def, { acao: "duplicar", alvo: "historia" });
    const novo = c.blocos.find((b) => b.tipo === "copia")!;
    expect(novo.id).toMatch(BLOCK_ID_RE);
    expect(novo.campos.origem).toBe("historia");
    expect(c.ordem[c.ordem.indexOf("historia") + 1]).toBe(novo.id);
  });
  it("duplicar bloco copia o conteúdo atual com id novo", () => {
    const c = applyAction(base(), def, { acao: "duplicar", alvo: "b-um" });
    const copias = c.blocos.filter((b) => b.tipo === "texto");
    expect(copias.length).toBe(2);
    expect(copias[1].id).not.toBe("b-um");
    expect(copias[1].id).toMatch(BLOCK_ID_RE);
    expect(copias[1].campos).toEqual({ titulo: "Um" });
  });
  it("fixa ignora ocultar/excluir/duplicar", () => {
    for (const acao of ["ocultar", "excluir", "duplicar"] as const)
      expect(applyAction(base(), def, { acao, alvo: "abertura" })).toEqual(base());
  });
});
