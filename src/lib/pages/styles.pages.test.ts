import { describe, expect, it } from "vitest";
import { buildCss, cssValue, FONT_NAMES, sanitizeStyles, STYLE_PROPS } from "./styles";

const isSection = (a: string) => ["hero", "b-x1"].includes(a);

describe("lista branca de estilos (PROPS do protótipo)", () => {
  it.each([
    ["color", "#b5462e"],
    ["color", "#FFF"],
    ["color", "rgba(10, 20, 30, .5)"],
    ["background-color", "transparent"],
    ["font-size", "2.5rem"],
    ["line-height", "1.4"],
    ["letter-spacing", "-0.02em"],
    ["font-weight", "700"],
    ["text-align", "center"],
    ["padding-top", "0"],
    ["margin-top", "-12px"],
    ["border-style", "dashed"],
    ["opacity", ".8"],
    ["object-fit", "cover"],
    ["aspect-ratio", "16 / 9"],
    ["max-width", "60%"],
    ["min-height", "80vh"],
  ])("aceita %s: %s", (p, v) => {
    expect(cssValue(p, v)).toBe(v);
  });

  it("font-family só com fontes carregadas, mapeada para a pilha", () => {
    expect(FONT_NAMES).toEqual(["Shippori Mincho", "Manrope", "serif", "sans-serif"]);
    expect(cssValue("font-family", '"Manrope"')).toBe('"Manrope",var(--sans)');
    expect(cssValue("font-family", "Comic Sans MS")).toBeNull();
    expect(cssValue("font-family", "x;}body{display:none")).toBeNull();
  });

  it("background-image só com fotos do site", () => {
    expect(cssValue("background-image", "url(/fotos/forja.jpg)")).toBe('url("/fotos/forja.jpg")');
    expect(cssValue("background-image", "url('/img/fotos/9f1c-ab/1600.webp')")).toBe(
      'url("/img/fotos/9f1c-ab/1600.webp")',
    );
  });

  it.each([
    ["color", "expression(alert(1))"],
    ["color", "red"], // só hex/rgb/transparent, como no protótipo
    ["color", "#fff;}body{display:none}"],
    ["color", "#fff}"],
    ["color", "#fff\n}"],
    ["background-color", "rgb(1,2,3) !important;x:y"],
    ["background-image", "url(javascript:alert(1))"],
    ["background-image", "url(data:image/svg+xml;base64,PHN2Zz4=)"],
    ["background-image", "url(data:image/png;base64,AAAA)"],
    ["background-image", "url(/fotos/../admin/x.jpg)"],
    ["background-image", "url(/img/fotos/../../x.webp)"],
    ["background-image", "url(../assets/fotos/forja.jpg)"],
    ["background-image", "url(https://evil.com/x.jpg)"],
    ["background-image", "url(/fotos/x.svg)"],
    ["background-image", "url(\"/fotos/a.jpg')"],
    ["background-image", "url(/fotos/a.jpg) , url(https://evil.com/t)"],
    ["font-size", "calc(100vw)"],
    ["font-size", "10px; position:fixed"],
    ["font-size", "-10px"],
    ["width", "10px"], // propriedade fora da lista
    ["position", "fixed"],
    ["behavior", "url(x.htc)"],
    ["__proto__", "x"],
    ["toString", "x"],
    ["constructor", "x"],
    ["opacity", "2"],
    ["aspect-ratio", "1/1;}"],
  ])("recusa %s: %s", (p, v) => {
    expect(cssValue(p, v)).toBeNull();
  });

  it("recusa valores que não são texto/número", () => {
    expect(cssValue("color", { toString: () => "#fff" })).toBeNull();
    expect(cssValue("color", ["#fff"])).toBeNull();
    expect(cssValue("font-weight", 700)).toBe("700");
  });

  it("propriedades exportadas = as do protótipo", () => {
    expect(STYLE_PROPS).toHaveLength(27);
  });
});

describe("sanitizeStyles", () => {
  it("mantém o válido, descarta e lista o resto", () => {
    const d: string[] = [];
    const out = sanitizeStyles(
      {
        hero: {
          desktop: { color: "#fff", width: "10px", "font-size": "2rem" },
          celular: { color: "expression(1)" },
          tablet: { color: "#000" },
        },
        "a}b": { desktop: { color: "#fff" } },
        "x.__proto__": { desktop: { color: "#fff" } },
        bad: "x",
      },
      d,
    );
    expect(out).toEqual({ hero: { desktop: { color: "#fff", "font-size": "2rem" } } });
    expect(d).toEqual(
      expect.arrayContaining([
        "estilos.hero.desktop.width",
        "estilos.hero.celular.color",
        "estilos.hero.tablet",
        "estilos.a}b",
        "estilos.x.__proto__",
        "estilos.bad",
      ]),
    );
  });
});

describe("buildCss", () => {
  it("seção usa [data-section], campo usa [data-edit]/[data-edit-img], tudo com !important", () => {
    const css = buildCss(
      {
        hero: { desktop: { color: "#fff" } },
        "hero.titulo": { desktop: { "font-size": "3rem", "font-family": "Manrope" } },
      },
      isSection,
    );
    expect(css).toBe(
      '[data-section="hero"]{color:#fff !important}\n' +
        '[data-edit="hero.titulo"],[data-edit-img="hero.titulo"]{font-size:3rem !important;font-family:"Manrope",var(--sans) !important}',
    );
    expect(css).not.toContain("@media");
  });

  it("gera @media (max-width:640px) só quando há celular", () => {
    const css = buildCss({ "b-x1": { celular: { "padding-top": "8px" } } }, isSection);
    expect(css).toBe(
      '\n@media (max-width:640px){\n[data-section="b-x1"]{padding-top:8px !important}\n}',
    );
  });

  it("revalida na saída: nada fora da lista branca chega ao CSS", () => {
    const css = buildCss(
      {
        hero: { desktop: { color: "red;}*{x:y", "background-image": "url(javascript:x)" } },
        'x"]{}*{': { desktop: { color: "#fff" } },
        ...JSON.parse('{"__proto__":{"desktop":{"color":"#fff"}}}'),
      },
      isSection,
    );
    expect(css).toBe("");
    expect(buildCss("lixo", isSection)).toBe("");
    expect(buildCss(null, isSection)).toBe("");
  });
});
