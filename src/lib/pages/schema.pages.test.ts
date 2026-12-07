import { describe, expect, it } from "vitest";
import { EMPTY_HOME } from "@/lib/home/types";
import { blockValue, spacerHeight, tiposDeBloco, TIPOS, videoEmbed } from "./blocks";
import {
  MAX_PAGE_BYTES,
  PageContentSchema,
  PageIdSchema,
  parsePageJson,
  safeHref,
  safeImageSrc,
  sanitizePage,
} from "./schema";

const opts = {
  sections: ["hero", "categorias", "cta"],
  fieldTypes: { "hero.foto": "imagem", "hero.cta.link": "link" } as const,
};
const clean = (input: unknown) => {
  const r = sanitizePage(input, opts);
  PageContentSchema.parse(r.content); // a saída sempre cumpre o formato limpo
  return r;
};

describe("PageIdSchema", () => {
  it("só as 4 páginas do builder", () => {
    for (const p of ["home", "catalogo", "portfolio", "cuteleiro"])
      expect(PageIdSchema.parse(p)).toBe(p);
    for (const p of ["x", "admin", "", "__proto__", "Home"])
      expect(PageIdSchema.safeParse(p).success).toBe(false);
  });
});

describe("URLs", () => {
  it.each([
    "https://wa.me/5511999999999?text=Ol%C3%A1",
    "http://exemplo.com",
    "mailto:contato@tateishiknives.com",
    "tel:+5511999999999",
    "#orcamento",
    "/orcamento?faca=gyuto",
    "/catalogo",
  ])("href aceita %s", (v) => expect(safeHref(v)).toBe(v));

  it.each([
    "javascript:alert(1)",
    " JavaScript:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,<script>",
    "vbscript:x",
    "//evil.com",
    "/\\evil.com",
    "https:/\\evil.com",
    "https:evil.com",
    "../orcamento/index.html",
    "",
  ])("href recusa %j", (v) => expect(safeHref(v)).toBeNull());

  it.each([
    "/fotos/forja.jpg",
    "/img/fotos/3f2a-91bc",
    "/img/fotos/3f2a-91bc/960.webp",
    "https://cdn.x.com/a.jpg",
  ])("imagem aceita %s", (v) => expect(safeImageSrc(v)).toBe(v));

  it.each([
    "data:image/png;base64,AAAA",
    "data:image/svg+xml;base64,PHN2Zz4=",
    "javascript:alert(1)",
    "/fotos/../admin.jpg",
    "/img/fotos/../../etc/passwd",
    "/img/fotos/a/b/c.webp",
    "../assets/fotos/forja.jpg",
    "http://inseguro.com/a.jpg",
    '/fotos/a.jpg" onerror="x',
    "https://x.com/a.jpg) url(y",
    "//evil.com/a.jpg",
  ])("imagem recusa %j", (v) => expect(safeImageSrc(v)).toBeNull());
});

describe("blocks", () => {
  it("videoEmbed: só YouTube/Vimeo, em domínio sem cookie", () => {
    expect(videoEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(videoEmbed("https://youtu.be/dQw4w9WgXcQ?t=3")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(videoEmbed("https://vimeo.com/123456")).toBe("https://player.vimeo.com/video/123456");
    for (const bad of [
      "https://evil.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ",
      "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "javascript:alert(1)//youtu.be/dQw4w9WgXcQ",
      "https://vimeo.com/abc",
    ])
      expect(videoEmbed(bad)).toBeNull();
  });

  it("tipos do protótipo, cópia com as seções da página", () => {
    expect(Object.keys(TIPOS)).toEqual([
      "texto",
      "texto-imagem",
      "imagem",
      "galeria",
      "citacao",
      "cta",
      "faq",
      "video",
      "espaco",
      "divisor",
      "secao",
      "linha",
      "colunas",
      "coluna",
      "copia",
    ]);
    const copia = tiposDeBloco(["hero", "cta"]).find((t) => t.tipo === "copia");
    expect(copia?.campos[0].opcoes).toEqual(["hero", "cta"]);
    expect(TIPOS.copia.campos[0].opcoes).toEqual([]); // não muta a definição
  });

  it("fotos de fábrica dos blocos passam na regra de imagem do servidor", () => {
    const imgs = Object.values(TIPOS).flatMap((t) =>
      t.campos.flatMap((c) =>
        c.tipo === "imagem"
          ? [c.padrao]
          : c.tipo === "lista" && Array.isArray(c.padrao)
            ? c.padrao.map((i) => i.imagem).filter(Boolean)
            : [],
      ),
    );
    expect(imgs.length).toBeGreaterThan(0);
    for (const src of imgs) expect(safeImageSrc(src)).toBe(src);
  });

  it("blockValue e spacerHeight", () => {
    expect(blockValue({ id: "b-1", tipo: "cta", campos: {} }, "botao")).toBe("Pedir orçamento");
    expect(blockValue({ id: "b-1", tipo: "cta", campos: { botao: "Ir" } }, "botao")).toBe("Ir");
    expect(spacerHeight("9999")).toBe(400);
    expect(spacerHeight("-5")).toBe(0);
    expect(spacerHeight("abc")).toBe(0);
  });
});

describe("sanitizePage: casos válidos do protótipo", () => {
  it("v1 (ordem, ocultas, valores) vira v2 completo", () => {
    const { content, descartados } = clean({
      ordem: ["cta", "hero"],
      ocultas: ["categorias"],
      valores: { "hero.titulo": "Facas\nfeitas à mão", "hero.foto": "/fotos/hero.jpg" },
    });
    expect(descartados).toEqual([]);
    expect(content).toEqual({
      versao: 2,
      ordem: ["cta", "hero"],
      ocultas: ["categorias"],
      valores: { "hero.titulo": "Facas\nfeitas à mão", "hero.foto": "/fotos/hero.jpg" },
      estilos: {},
      blocos: [],
    });
  });

  it("v2 completo com todos os blocos se mantém", () => {
    const input = {
      versao: 2,
      ordem: ["hero", "b-texto", "b-gal", "b-copia", "cta"],
      ocultas: [],
      valores: { "b-copia.cta.titulo": "Cópia editada", "hero.cta.link": "/orcamento" },
      estilos: {
        hero: { desktop: { "padding-top": "120px" }, celular: { "padding-top": "48px" } },
        "b-texto": { desktop: { "text-align": "center" } },
      },
      blocos: [
        { id: "b-texto", tipo: "texto", campos: { titulo: "Oi", texto: "Parágrafo\nlinha 2" } },
        {
          id: "b-ti",
          tipo: "texto-imagem",
          campos: { imagem: "/img/fotos/abc-123/960.webp", alt: "Faca", lado: "direita" },
        },
        { id: "b-img", tipo: "imagem", campos: { imagem: "/fotos/forja.jpg", legenda: "Forja" } },
        {
          id: "b-gal",
          tipo: "galeria",
          campos: { fotos: [{ imagem: "/fotos/bigorna.jpg", alt: "Bigorna", legenda: "" }] },
        },
        { id: "b-cit", tipo: "citacao", campos: { texto: "Ótima", autor: "Ana", papel: "Chef" } },
        { id: "b-cta", tipo: "cta", campos: { link: "https://wa.me/5511999999999" } },
        { id: "b-faq", tipo: "faq", campos: { itens: [{ pergunta: "P?", resposta: "R." }] } },
        { id: "b-vid", tipo: "video", campos: { url: "https://youtu.be/dQw4w9WgXcQ" } },
        { id: "b-esp", tipo: "espaco", campos: { altura: "32" } },
        { id: "b-div", tipo: "divisor", campos: {} },
        { id: "b-copia", tipo: "copia", campos: { origem: "cta" } },
      ],
    };
    const { content, descartados } = clean(input);
    expect(descartados).toEqual([]);
    expect(content).toEqual(input);
  });

  it("valores `<bloco>.<campo>` entram no bloco (como o aplicar do protótipo)", () => {
    const { content } = clean({
      blocos: [{ id: "b-g", tipo: "galeria", campos: {} }],
      valores: { "b-g.titulo": "Fotos", "b-g.fotos.1.legenda": "Oficina nova" },
    });
    expect(content.valores).toEqual({});
    expect(content.blocos[0].campos.titulo).toBe("Fotos");
    const fotos = content.blocos[0].campos.fotos as Record<string, string>[];
    expect(fotos).toHaveLength(3); // parte da cópia do padrão
    expect(fotos[1]).toEqual({
      imagem: "/fotos/oficina.jpg",
      alt: "Oficina",
      legenda: "Oficina nova",
    });
  });
});

describe("sanitizePage: casos maliciosos são descartados", () => {
  const malicioso: [string, unknown, (r: ReturnType<typeof clean>) => void][] = [
    [
      "expression() em estilo",
      { estilos: { hero: { desktop: { color: "expression(alert(1))" } } } },
      (r) => expect(r.content.estilos).toEqual({}),
    ],
    [
      "url(javascript:) em background-image",
      { estilos: { hero: { desktop: { "background-image": "url(javascript:alert(1))" } } } },
      (r) => expect(r.content.estilos).toEqual({}),
    ],
    [
      "} para fugir do seletor (valor e alvo)",
      {
        estilos: {
          hero: { desktop: { color: "#fff}body{display:none" } },
          'hero"]{}body{x:y}[x="': { desktop: { color: "#fff" } },
        },
      },
      (r) => expect(r.content.estilos).toEqual({}),
    ],
    [
      "data:image/svg+xml em background e em imagem",
      {
        estilos: {
          hero: { desktop: { "background-image": "url(data:image/svg+xml;base64,PHN2Zz4=)" } },
        },
        valores: { "hero.foto": "data:image/svg+xml;base64,PHN2Zz4=" },
        blocos: [{ id: "b-i", tipo: "imagem", campos: { imagem: "data:image/png;base64,AAAA" } }],
      },
      (r) => {
        expect(r.content.estilos).toEqual({});
        expect(r.content.valores).toEqual({});
        expect(r.content.blocos[0].campos).toEqual({});
      },
    ],
    [
      "../ em url",
      {
        estilos: { hero: { desktop: { "background-image": "url(/fotos/../../segredo.jpg)" } } },
        valores: { "hero.foto": "/fotos/../x.jpg" },
      },
      (r) => {
        expect(r.content.estilos).toEqual({});
        expect(r.content.valores).toEqual({});
      },
    ],
    [
      "__proto__ / constructor em keys",
      JSON.parse(
        '{"valores":{"__proto__":{"admin":"1"},"a.__proto__.x":"1","constructor":"x","b.prototype":"y"},' +
          '"estilos":{"__proto__":{"desktop":{"color":"#fff"}}},"ordem":["__proto__","hero"],' +
          '"blocos":[{"id":"b-p","tipo":"galeria","campos":{"__proto__":{"x":1}}}]}',
      ),
      (r) => {
        expect(r.content.valores).toEqual({});
        expect(r.content.estilos).toEqual({});
        expect(r.content.ordem).toEqual(["hero"]);
        expect(r.content.blocos[0].campos).toEqual({});
        expect(({} as Record<string, unknown>).admin).toBeUndefined();
        expect(Object.getPrototypeOf(r.content.valores)).toBe(Object.prototype);
      },
    ],
    [
      "__proto__ via caminho de bloco",
      {
        blocos: [{ id: "b-g", tipo: "galeria", campos: {} }],
        valores: {
          "b-g.__proto__.x": "1",
          "b-g.fotos.__proto__.x": "1",
          "b-g.fotos.length": "100000000",
          "b-g.fotos.999999999.imagem": "/fotos/forja.jpg",
          "b-g.titulo.x": "1",
        },
      },
      (r) => {
        const fotos = r.content.blocos[0].campos.fotos as unknown[];
        expect(fotos.length).toBeLessThanOrEqual(8);
        expect(({} as Record<string, unknown>).x).toBeUndefined();
        expect(r.descartados).toEqual(
          expect.arrayContaining([
            "valores.b-g.__proto__.x",
            "valores.b-g.fotos.length",
            "valores.b-g.fotos.999999999.imagem",
          ]),
        );
      },
    ],
    [
      "bloco de tipo desconhecido, id inválido ou repetido",
      {
        blocos: [
          { id: "b-1", tipo: "script", campos: { html: "<script>alert(1)</script>" } },
          { id: "b-2", tipo: "__proto__", campos: {} },
          { id: "b-3", tipo: "toString", campos: {} },
          { id: "hero", tipo: "texto", campos: {} },
          { id: "b-a.b", tipo: "texto", campos: {} },
          { id: "b-ok", tipo: "texto", campos: {} },
          { id: "b-ok", tipo: "cta", campos: {} },
          "b-str",
        ],
      },
      (r) => expect(r.content.blocos).toEqual([{ id: "b-ok", tipo: "texto", campos: {} }]),
    ],
    [
      "campo desconhecido em bloco",
      { blocos: [{ id: "b-t", tipo: "texto", campos: { titulo: "ok", onclick: "alert(1)" } }] },
      (r) => expect(r.content.blocos[0].campos).toEqual({ titulo: "ok" }),
    ],
    [
      "vídeo de outro domínio",
      {
        blocos: [
          { id: "b-v", tipo: "video", campos: { url: "https://evil.com/watch?v=dQw4w9WgXcQ" } },
          { id: "b-w", tipo: "video", campos: { url: "javascript:alert(1)" } },
        ],
      },
      (r) => {
        expect(r.content.blocos[0].campos).toEqual({});
        expect(r.content.blocos[1].campos).toEqual({});
      },
    ],
    [
      "link javascript: no CTA e em campo de link",
      {
        valores: {
          "hero.cta.link": "javascript:alert(1)",
          "hero.cta.texto": "javascript:alert(1)",
        },
        blocos: [{ id: "b-c", tipo: "cta", campos: { link: "javascript:alert(document.cookie)" } }],
      },
      (r) => {
        expect(r.content.valores).toEqual({});
        expect(r.content.blocos[0].campos).toEqual({});
      },
    ],
    [
      "opção fora da lista e cópia de seção inexistente / de bloco",
      {
        blocos: [
          { id: "b-ti", tipo: "texto-imagem", campos: { lado: "cima" } },
          { id: "b-c1", tipo: "copia", campos: { origem: "nao-existe" } },
          { id: "b-c2", tipo: "copia", campos: { origem: "b-ti" } },
          { id: "b-c3", tipo: "copia", campos: {} },
        ],
      },
      (r) => {
        expect(r.content.blocos).toEqual([{ id: "b-ti", tipo: "texto-imagem", campos: {} }]);
      },
    ],
    [
      "listas cortadas no máximo do tipo",
      {
        blocos: [
          {
            id: "b-g",
            tipo: "galeria",
            campos: {
              fotos: Array.from({ length: 30 }, () => ({
                imagem: "/fotos/forja.jpg",
                alt: "x",
                extra: "y",
              })),
            },
          },
          {
            id: "b-f",
            tipo: "faq",
            campos: { itens: Array.from({ length: 50 }, () => ({ pergunta: "p" })) },
          },
        ],
      },
      (r) => {
        const fotos = r.content.blocos[0].campos.fotos as Record<string, string>[];
        expect(fotos).toHaveLength(8);
        expect(fotos[0]).toEqual({ imagem: "/fotos/forja.jpg", alt: "x" });
        expect(r.content.blocos[1].campos.itens).toHaveLength(20);
      },
    ],
    [
      "tipos errados (números, objetos, null) em valores e listas",
      {
        valores: { "a.b": 1, "a.c": { x: 1 }, "a.d": null, "a.e": [1, "x", { k: 2, ok: "s" }] },
        ordem: "hero",
        ocultas: [1, null, "cta", "cta"],
        estilos: [],
        blocos: {},
      },
      (r) => {
        expect(r.content.valores).toEqual({ "a.e": [{ ok: "s" }] });
        expect(r.content.ordem).toEqual([]);
        expect(r.content.ocultas).toEqual(["cta"]);
        expect(r.content.estilos).toEqual({});
        expect(r.content.blocos).toEqual([]);
      },
    ],
    [
      "key fora do KEY_RE",
      { valores: { "a b": "x", "<script>": "x", ["x".repeat(121)]: "x" } },
      (r) => expect(r.content.valores).toEqual({}),
    ],
    [
      `payload > ${MAX_PAGE_BYTES / 1024} KB`,
      { valores: { "hero.titulo": "x".repeat(MAX_PAGE_BYTES) } },
      (r) => {
        expect(r.content).toEqual(EMPTY_HOME);
        expect(r.descartados[0]).toMatch(/KB/);
      },
    ],
  ];

  it.each(malicioso)("%s", (_nome, input, check) => {
    const r = clean(input);
    expect(r.descartados.length).toBeGreaterThan(0);
    check(r);
  });

  it("entrada que não é objeto → fábrica", () => {
    for (const bad of [null, "x", 1, [], undefined]) expect(clean(bad).content).toEqual(EMPTY_HOME);
  });

  it("parsePageJson: JSON inválido ou grande demais → fábrica", () => {
    expect(parsePageJson("{nope").content).toEqual(EMPTY_HOME);
    expect(parsePageJson(" ".repeat(MAX_PAGE_BYTES + 1) + "{}").content).toEqual(EMPTY_HOME);
    expect(parsePageJson('{"ordem":["hero"]}').content.ordem).toEqual(["hero"]);
  });

  it("não muta a entrada", () => {
    const input = {
      blocos: [{ id: "b-g", tipo: "galeria", campos: {} }],
      valores: { "b-g.titulo": "T" },
    };
    const copia = structuredClone(input);
    clean(input);
    expect(input).toEqual(copia);
  });
});
