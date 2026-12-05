import { readFileSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { HomeContent } from "@/lib/home/types";
import type { PageDefinition, SectionProps } from "@/lib/pages/definition";
import { homeDefinition } from "@/lib/pages/home/definition";
import { PageRenderer } from "./PageRenderer";

afterEach(cleanup);

const sec = (id: string) =>
  function Sec({ v }: SectionProps) {
    return (
      <section data-section={id}>
        <p>{v(`${id}.texto`)}</p>
      </section>
    );
  };

const def: PageDefinition = {
  page: "home",
  rota: "/",
  label: "Teste",
  sections: ["a", "b", "c"].map((id) => ({
    id,
    label: id,
    Component: sec(id),
    fields: [{ key: `${id}.texto`, label: "Texto", tipo: "texto", padrao: `fábrica ${id}` }],
    fixa: id === "a",
  })),
  ordemPadrao: ["a", "b", "c"],
  seo: { title: "t", description: "d" },
};

const content = (c: Partial<HomeContent>): HomeContent => ({
  versao: 2,
  ordem: [],
  ocultas: [],
  valores: {},
  estilos: {},
  blocos: [],
  ...c,
});

const order = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-section]")].map((s) => s.getAttribute("data-section"));

describe("PageRenderer", () => {
  it("sem conteúdo usa a ordem e os valores de fábrica", () => {
    const { container } = render(<PageRenderer def={def} content={null} data={null} />);
    expect(order(container)).toEqual(["a", "b", "c"]);
    expect(container.textContent).toContain("fábrica b");
  });

  it("ordem reordena; ids fora da ordem seguem a ordem de fábrica; id desconhecido é ignorado", () => {
    const { container } = render(
      <PageRenderer def={def} content={content({ ordem: ["c", "x", "a"] })} data={null} />,
    );
    expect(order(container)).toEqual(["c", "a", "b"]);
  });

  it("ocultas esconde a seção, mas nunca a fixa", () => {
    const { container } = render(
      <PageRenderer def={def} content={content({ ocultas: ["a", "b"] })} data={null} />,
    );
    expect(order(container)).toEqual(["a", "c"]);
  });

  it("valor salvo substitui o de fábrica; lista no lugar de texto volta ao de fábrica", () => {
    const { container } = render(
      <PageRenderer
        def={def}
        content={content({ valores: { "a.texto": "salvo", "b.texto": [{ x: "y" }] } })}
        data={null}
      />,
    );
    expect(container.textContent).toContain("salvo");
    expect(container.textContent).not.toContain("fábrica a");
    expect(container.textContent).toContain("fábrica b");
  });

  it("valor com <script> aparece como texto", () => {
    const evil = '<script>alert(1)</script><img src=x onerror="alert(2)">';
    const { container } = render(
      <PageRenderer def={def} content={content({ valores: { "a.texto": evil } })} data={null} />,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain(evil);
  });
});

describe("home", () => {
  const renderHome = () =>
    render(<PageRenderer def={homeDefinition} content={null} data={{ featured: [] }} />);

  it("renderiza exatamente 1 <h1> e as seções na ordem do protótipo", () => {
    const { container } = renderHome();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(order(container)).toEqual(homeDefinition.ordemPadrao);
  });

  it("a seção do <h1> (hero) é fixa", () => {
    expect(homeDefinition.sections.find((s) => s.id === "hero")?.fixa).toBe(true);
  });

  it("tem as mesmas keys, na mesma ordem, do schema() do protótipo", () => {
    const html = readFileSync("docs/pages/opcao-2-washi/index.html", "utf8");
    const doc = new DOMParser().parseFromString(html, "text/html");
    // Mesma leitura do camposDoDom() do protótipo.
    const proto = [...doc.querySelectorAll("[data-section]")].map((sec) => {
      const keys: string[] = [];
      const add = (k?: string) => k && !keys.includes(k) && keys.push(k);
      sec
        .querySelectorAll<HTMLElement>("[data-edit],[data-edit-href],[data-edit-img],[data-edit-alt]")
        .forEach((el) => {
          const d = el.dataset;
          if (d.editImg) {
            add(d.editImg);
            add(d.editAlt);
          } else add(d.editAlt);
          add(d.editHref);
          add(d.edit);
        });
      return [sec.getAttribute("data-section"), keys];
    });
    const ours = homeDefinition.sections.map((s) => [s.id, s.fields.map((f) => f.key)]);
    expect(ours).toEqual(proto);
  });

  it("categorias e guia linkam para as landings de tipo", () => {
    const { container } = renderHome();
    const hrefs = (sel: string) =>
      [...container.querySelectorAll(sel)].map((a) => a.getAttribute("href"));
    // Só categorias que existem (0006 removeu santoku, nakiri, kiritsuke e campo: os links davam 404).
    const reais = ["gyuto", "petty", "bunka", "sujihiki", "yanagiba", "churrasco"].map((s) => `/catalogo/${s}`);
    expect(hrefs(".cat").filter((h) => h?.startsWith("/catalogo/"))).toEqual(["/catalogo/gyuto", "/catalogo/bunka", "/catalogo/churrasco"]);
    expect(hrefs(".g-row")).toEqual(["/catalogo/gyuto", "/catalogo/bunka", "/catalogo/petty", "/catalogo/sujihiki", "/catalogo/churrasco"]);
    for (const h of hrefs(".g-row")) expect(reais).toContain(h);
  });

  it("imagem do hero com width/height", () => {
    const img = renderHome().container.querySelector(".hero-img img");
    expect(img?.getAttribute("width")).toBe("1600");
    expect(img?.getAttribute("height")).toBe("2400");
  });
});
