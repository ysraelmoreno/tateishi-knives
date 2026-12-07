import { describe, expect, it } from "vitest";
import { EMPTY_HOME, type HomeBlock, type HomeContent } from "@/lib/home/types";
import { applyAction } from "@/components/pages/edit-mode/rules";
import { insertBlock, setBlockField } from "@/components/admin/builder/advanced/options";
import { childIds, MAX_DEPTH, treeErrors } from "./layout";
import { duplicateTree, flattenTree, insertTree, removeTree } from "./layout-edit";
import { buscarProntos, PRONTOS } from "./prontos";
import { PageContentSchema, sanitizePage } from "./schema";

const opts = { sections: ["hero", "cta"] };
const blk = (id: string, tipo: string, filhos?: string[], campos = {}): HomeBlock => ({
  id,
  tipo,
  campos,
  ...(filhos && { filhos }),
});
const page = (blocos: HomeBlock[], ordem = blocos.map((b) => b.id)): HomeContent => ({
  ...structuredClone(EMPTY_HOME),
  ordem,
  blocos,
});
const valid = (c: unknown) => PageContentSchema.safeParse(c).success;

// seção > colunas > coluna ×2 > texto
const arvore = () =>
  page(
    [
      blk("b-sec", "secao", ["b-cols"]),
      blk("b-cols", "colunas", ["b-c1", "b-c2"], { proporcao: "1:2" }),
      blk("b-c1", "coluna", ["b-t1"]),
      blk("b-c2", "coluna", []),
      blk("b-t1", "texto", undefined, { titulo: "Oi" }),
    ],
    ["hero", "b-sec"],
  );

describe("schema: aninhamento", () => {
  it("aceita seção > colunas > coluna > bloco e o sanitize não descarta nada", () => {
    const c = arvore();
    expect(valid(c)).toBe(true);
    const r = sanitizePage(c, opts);
    expect(r.descartados).toEqual([]);
    expect(r.content.blocos.find((b) => b.id === "b-cols")?.filhos).toEqual(["b-c1", "b-c2"]);
    expect(valid(r.content)).toBe(true);
  });

  it("recusa profundidade além do limite (seção > colunas > coluna > linha > bloco)", () => {
    const c = page(
      [
        blk("b-s", "secao", ["b-k"]),
        blk("b-k", "colunas", ["b-c"]),
        blk("b-c", "coluna", ["b-l"]),
        blk("b-l", "linha", ["b-t"]),
        blk("b-t", "texto"),
      ],
      ["b-s"],
    );
    expect(valid(c)).toBe(false);
    expect(treeErrors(c.blocos).join()).toMatch(/não aceita linha/);
    const r = sanitizePage(c, opts);
    expect(r.descartados).toContain("blocos[2].filhos[0]");
    expect(valid(r.content)).toBe(true);
    expect(MAX_DEPTH).toBe(4);
  });

  it("recusa tipo desconhecido, filho inexistente, dois pais e ciclo", () => {
    expect(valid(page([blk("b-s", "secao", ["b-x"]), blk("b-x", "script")]))).toBe(false);
    expect(valid(page([blk("b-s", "secao", ["b-nada"])]))).toBe(false);
    expect(
      valid(
        page(
          [blk("b-a", "secao", ["b-t"]), blk("b-b", "secao", ["b-t"]), blk("b-t", "texto")],
          ["b-a", "b-b"],
        ),
      ),
    ).toBe(false);
    expect(valid(page([blk("b-a", "linha", ["b-a"])]))).toBe(false);
    // sanitize: tipo desconhecido some; referência a ele também
    const r = sanitizePage(
      page(
        [blk("b-s", "secao", ["b-x", "b-t"]), blk("b-x", "script"), blk("b-t", "texto")],
        ["b-s"],
      ),
      opts,
    );
    expect(r.content.blocos.map((b) => b.id)).toEqual(["b-s", "b-t"]);
    expect(r.content.blocos[0].filhos).toEqual(["b-t"]);
  });

  it("recusa coluna solta, colunas com coluna a mais, filhos em bloco comum e filho na ordem", () => {
    expect(valid(page([blk("b-c", "coluna", [])]))).toBe(false);
    const tres = page(
      [
        blk("b-k", "colunas", ["b-1", "b-2", "b-3"], { proporcao: "1:1" }),
        ...["b-1", "b-2", "b-3"].map((id) => blk(id, "coluna", [])),
      ],
      ["b-k"],
    );
    expect(valid(tres)).toBe(false);
    expect(sanitizePage(tres, opts).content.blocos.map((b) => b.id)).toEqual(["b-k", "b-1", "b-2"]);
    expect(valid(page([blk("b-t", "texto", ["b-u"]), blk("b-u", "texto")]))).toBe(false);
    const c = arvore();
    c.ordem.push("b-t1");
    expect(valid(c)).toBe(false);
    expect(sanitizePage(c, opts).content.ordem).toEqual(["hero", "b-sec"]);
  });

  it("cópia de seção não entra em contêiner; filhos fora do formato são descartados", () => {
    expect(
      valid(
        page(
          [blk("b-s", "secao", ["b-c"]), blk("b-c", "copia", undefined, { origem: "cta" })],
          ["b-s"],
        ),
      ),
    ).toBe(false);
    const r = sanitizePage(
      {
        ...page([blk("b-s", "secao")]),
        blocos: [{ id: "b-s", tipo: "secao", campos: {}, filhos: "b-t" }],
      },
      opts,
    );
    expect(r.descartados).toContain("blocos[0].filhos");
    const r2 = sanitizePage(
      {
        ...page([]),
        blocos: [{ id: "b-s", tipo: "secao", campos: {}, filhos: ["<x>", 3] }],
        ordem: ["b-s"],
      },
      opts,
    );
    expect(r2.content.blocos[0].filhos).toEqual([]);
  });

  it("opção de layout fora da lista e estilo fora da lista branca são recusados", () => {
    const c = arvore();
    c.blocos[1].campos.proporcao = "1:9";
    c.blocos[0].campos.fundo = "url(javascript:x)";
    const r = sanitizePage(c, opts);
    expect(r.descartados).toEqual(
      expect.arrayContaining(["blocos[1].campos.proporcao", "blocos[0].campos.fundo"]),
    );
    const estilo = { ...arvore(), estilos: { "b-c1": { desktop: { position: "fixed" } } } };
    expect(valid(estilo)).toBe(false);
    expect(sanitizePage(estilo, opts).content.estilos).toEqual({});
    const ok = { ...arvore(), estilos: { "b-c1": { desktop: { "background-color": "#f5f1e8" } } } };
    expect(valid(ok)).toBe(true);
  });

  it("conteúdo salvo antigo (sem filhos) passa igual", () => {
    const antigo = {
      versao: 2,
      ordem: ["hero", "b-old", "cta"],
      ocultas: [],
      valores: { "hero.titulo": "Forjo" },
      estilos: { hero: { celular: { "font-size": "20px" } } },
      blocos: [{ id: "b-old", tipo: "texto", campos: { titulo: "Antigo", texto: "Oi" } }],
    };
    const r = sanitizePage(antigo, opts);
    expect(r.descartados).toEqual([]);
    expect(r.content).toEqual(antigo);
    expect(valid(antigo)).toBe(true);
  });
});

describe("editor: árvore", () => {
  it("Colunas nascem com uma Coluna por fração; inserir dentro da coluna", () => {
    let c = insertBlock(structuredClone(EMPTY_HOME), "colunas");
    const cols = c.blocos.find((b) => b.tipo === "colunas")!;
    expect(cols.filhos).toHaveLength(2);
    expect(c.ordem).toEqual([cols.id]);
    c = insertBlock(c, "texto", undefined, undefined, cols.filhos![1]);
    const col2 = c.blocos.find((b) => b.id === cols.filhos![1])!;
    expect(col2.filhos).toHaveLength(1);
    expect(c.ordem).toEqual([cols.id]); // filho não vai para a ordem
    expect(valid(sanitizePage(c, opts).content)).toBe(true);
  });

  it("trocar a proporção cria/remove colunas sem perder blocos", () => {
    let c = insertBlock(structuredClone(EMPTY_HOME), "colunas");
    const id = c.blocos.find((b) => b.tipo === "colunas")!.id;
    c = setBlockField(c, id, "proporcao", "1:1:1:1");
    expect(c.blocos.find((b) => b.id === id)!.filhos).toHaveLength(4);
    const quarta = c.blocos.find((b) => b.id === id)!.filhos![3];
    c = insertBlock(c, "imagem", undefined, undefined, quarta);
    c = setBlockField(c, id, "proporcao", "2:1");
    const k = c.blocos.find((b) => b.id === id)!;
    expect(k.filhos).toHaveLength(2);
    expect(c.blocos.find((b) => b.id === k.filhos![1])!.filhos).toHaveLength(1); // imagem mudou de coluna
    expect(c.blocos.filter((b) => b.tipo === "coluna")).toHaveLength(2);
    expect(treeErrors(c.blocos)).toEqual([]);
  });

  it("depois de um bloco dentro da coluna, o novo fica na mesma coluna; colunas dentro de coluna sobem de nível", () => {
    const c = arvore();
    const r = insertTree(c, { tipo: "imagem" }, { depoisDe: "b-t1" })!;
    expect(c.blocos.length + 1).toBe(r.content.blocos.length);
    expect(r.content.blocos.find((b) => b.id === "b-c1")!.filhos).toEqual(["b-t1", r.id]);
    const r2 = insertTree(c, { tipo: "colunas" }, { dentro: "b-c1" })!;
    expect(r2.content.blocos.find((b) => b.id === "b-sec")!.filhos).toEqual(["b-cols", r2.id]);
    expect(insertTree(c, { tipo: "coluna" })).toBeNull();
  });

  it("subir/descer entre irmãos, duplicar e excluir levam tudo de dentro", () => {
    let c = arvore();
    c = applyAction(c, { sections: [] }, { acao: "descer", alvo: "b-c1" });
    expect(c.blocos.find((b) => b.id === "b-cols")!.filhos).toEqual(["b-c2", "b-c1"]);
    expect(applyAction(c, { sections: [] }, { acao: "duplicar", alvo: "b-c1" })).toBe(c); // coluna só move
    const d = duplicateTree(c, "b-sec");
    expect(d.blocos).toHaveLength(10);
    expect(d.ordem).toHaveLength(3);
    expect(treeErrors(d.blocos)).toEqual([]);
    const e = removeTree(d, "b-sec");
    expect(e.blocos).toHaveLength(5);
    expect(e.blocos.some((b) => b.id.startsWith("b-sec") || b.id === "b-t1")).toBe(false);
    expect(flattenTree(arvore()).map((x) => x.nivel)).toEqual([1, 1, 2, 3, 4, 3]);
  });
});

describe("componentes prontos", () => {
  it.each(PRONTOS.map((p) => [p.label, p] as const))(
    "%s: insere com 1 clique e passa no sanitize",
    (_, p) => {
      const r = insertTree(structuredClone(EMPTY_HOME), p.molde)!;
      expect(r).not.toBeNull();
      expect(r.content.ordem).toEqual([r.id]);
      const s = sanitizePage(r.content, opts);
      expect(s.descartados).toEqual([]);
      expect(valid(s.content)).toBe(true);
      expect(childIds(s.content.blocos).size).toBe(s.content.blocos.length - 1);
    },
  );

  it("dentro de uma coluna, um pronto que não cabe vai para o nível que aceita", () => {
    const numeros = PRONTOS.find((p) => p.id === "numeros")!;
    const r = insertTree(arvore(), numeros.molde, { dentro: "b-c2" })!;
    expect(r.content.ordem).toEqual(["hero", "b-sec", r.id]);
  });

  it("busca sem acento e por palavra extra", () => {
    expect(buscarProntos("numeros").map((p) => p.id)).toEqual(["numeros"]);
    expect(buscarProntos("whats").map((p) => p.id)).toEqual(["whatsapp"]);
    expect(buscarProntos("")).toHaveLength(PRONTOS.length);
  });

  it("nenhum texto de fábrica com marca de rascunho ou exclamação", () => {
    const tudo = JSON.stringify(PRONTOS);
    expect(tudo).not.toMatch(/CONFIRMAR|!|100%/);
  });
});
