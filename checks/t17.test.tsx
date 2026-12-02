// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PageRenderer } from "@/components/pages/PageRenderer";
import { parsePreviewMessage } from "@/components/pages/PreviewBridge";
import type { HomeContent } from "@/lib/home/types";
import { cuteleiroDefinition as def } from "@/lib/pages/cuteleiro/definition";

afterEach(cleanup);

const blocos: HomeContent["blocos"] = [
  { id: "b-texto", tipo: "texto", campos: { titulo: "Bloco título", texto: "<b>negrito</b> texto" } },
  { id: "b-ti", tipo: "texto-imagem", campos: {} },
  { id: "b-img", tipo: "imagem", campos: { imagem: "/fotos/oficina.jpg", alt: "Oficina" } },
  { id: "b-gal", tipo: "galeria", campos: {} },
  { id: "b-cit", tipo: "citacao", campos: {} },
  { id: "b-cta", tipo: "cta", campos: {} },
  { id: "b-faq", tipo: "faq", campos: {} },
  { id: "b-vid", tipo: "video", campos: { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" } },
  { id: "b-esp", tipo: "espaco", campos: { altura: "40" } },
  { id: "b-div", tipo: "divisor", campos: {} },
  { id: "b-cop", tipo: "copia", campos: { origem: "cta" } },
];
const content: HomeContent = {
  versao: 2,
  ordem: [...def.ordemPadrao, ...blocos.map((b) => b.id)],
  ocultas: [],
  valores: {},
  estilos: {
    abertura: { desktop: { "font-size": "2rem" }, celular: { color: "#ff0000" } },
    "b-texto": { desktop: { color: "#00ff00" } },
  },
  blocos,
};

describe("T17 PageRenderer v2", () => {
  it("aplica estilos com o celular só no @media", () => {
    const { container } = render(<PageRenderer def={def} content={content} data={null} />);
    const css = [...container.querySelectorAll("style")].map((s) => s.textContent).join("\n");
    expect(css).toContain('[data-section="abertura"]');
    const media = css.indexOf("@media (max-width:640px)");
    expect(media).toBeGreaterThan(-1);
    expect(css.indexOf("#ff0000")).toBeGreaterThan(media);
    expect(css).toContain('[data-section="b-texto"]');
  });
  it("renderiza todos os blocos, sem <h1> neles, texto sempre como texto", () => {
    const { container } = render(<PageRenderer def={def} content={content} data={null} />);
    for (const b of blocos) {
      const el = container.querySelector(`[data-section="${b.id}"]`);
      expect(el, b.id).not.toBeNull();
      expect(el!.getAttribute("data-bloco")).toBe(b.tipo);
      expect(el!.querySelector("h1"), b.id).toBeNull();
    }
    const texto = container.querySelector('[data-section="b-texto"]')!;
    expect(texto.querySelector("b")).toBeNull();
    expect(texto.textContent).toContain("<b>negrito</b>");
    expect(container.querySelectorAll("h1").length).toBe(1);
  });
  it("FAQ em <details>/<summary>; vídeo como fachada", () => {
    const { container } = render(<PageRenderer def={def} content={content} data={null} />);
    const faq = container.querySelector('[data-section="b-faq"]')!;
    expect(faq.querySelectorAll("details summary").length).toBeGreaterThan(0);
    const vid = container.querySelector('[data-section="b-vid"]')!;
    expect(vid.querySelector("iframe")).toBeNull();
    fireEvent.click(vid.querySelector("button")!);
    expect(vid.querySelector("iframe")?.getAttribute("src")).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ");
  });
  it("cópia de seção repete o conteúdo da origem", () => {
    const { container } = render(<PageRenderer def={def} content={content} data={null} />);
    const orig = container.querySelector('[data-section="cta"]')!;
    const copia = container.querySelector('[data-section="b-cop"]')!;
    expect(copia.textContent?.trim()).toBe(orig.textContent?.trim());
  });
  it("content null continua igual à fábrica (Imprensa oculta)", () => {
    const { container } = render(<PageRenderer def={def} content={null} data={null} />);
    expect(container.querySelector('[data-section="imprensa"]')).toBeNull();
  });
});

describe("T17 PreviewBridge", () => {
  const origin = "https://tateishiknives.com";
  it("aceita só mensagens da mesma origem e com formato válido", () => {
    const ok = parsePreviewMessage({ origin, data: { type: "rt-home-modo", avancado: true } }, origin);
    expect(ok).toEqual({ type: "rt-home-modo", avancado: true });
    expect(parsePreviewMessage({ origin: "https://evil.example", data: { type: "rt-home-modo", avancado: true } }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: { type: "rt-home-modo", avancado: "sim" } }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: "rt-home-preview" }, origin)).toBeNull();
    expect(parsePreviewMessage({ origin, data: { type: "rt-home-selecionar", alvo: "abertura" } }, origin)).toEqual({ type: "rt-home-selecionar", alvo: "abertura" });
  });
  it("rt-home-preview passa pelo sanitizePage", () => {
    const m = parsePreviewMessage(
      { origin, data: { type: "rt-home-preview", dados: { valores: { "a.b": "x" }, estilos: { abertura: { desktop: { color: "expression(1)" } } } } } },
      origin,
    );
    expect(m?.type).toBe("rt-home-preview");
    expect(JSON.stringify(m)).not.toContain("expression");
  });
});
