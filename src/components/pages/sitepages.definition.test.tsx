import { render } from "@testing-library/react";
import { EMPTY_HOME } from "@/lib/home/types";
import type { Knife } from "@/lib/catalog/schema";
import type { PageDefinition } from "@/lib/pages/definition";
import { catalogoDefinition } from "@/lib/pages/catalogo/definition";
import { cuteleiroDefinition } from "@/lib/pages/cuteleiro/definition";
import { portfolioDefinition } from "@/lib/pages/portfolio/definition";
import { PageRenderer } from "./PageRenderer";

const knife = (over: Partial<Knife>): Knife => ({
  id: "gyuto-kiri-210",
  nome: "Gyuto Kiri 210mm",
  tipo: "Gyuto",
  aco: "Aço 52100",
  comprimento_mm: 210,
  hrc: 61,
  cabo: "Ébano",
  preco: 1480,
  status: "disponivel",
  publicado: true,
  destaque: false,
  portfolio: false,
  descricao: "Faca do chef.",
  historia: "",
  ano: 2026,
  fotos: ["/fotos/gyuto.jpg"],
  posicao: null,
  peso_g: 178,
  espessura_mm: 2.4,
  chanfro: "50/50",
  saya: true,
  ordem: 1,
  ...over,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pages: [PageDefinition<any>, unknown][] = [
  [catalogoDefinition, { knives: [knife({})] }],
  [portfolioDefinition, { knives: [knife({ id: "x", status: "vendida" })] }],
  [cuteleiroDefinition, null],
];

describe.each(pages)("definição %#", (def, data) => {
  const draw = (valores: Record<string, string> = {}) =>
    render(<PageRenderer def={def} content={{ ...EMPTY_HOME, valores }} data={data as never} />);

  it("keys únicas e ordemPadrao só com seções que existem", () => {
    const keys = def.sections.flatMap((s) => s.fields.map((f) => f.key));
    expect(new Set(keys).size).toBe(keys.length);
    const ids = def.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...def.ordemPadrao].sort()).toEqual([...ids].sort());
  });

  it("exatamente 1 <h1>, numa seção fixa que não some com ocultas", () => {
    const { container, unmount } = draw();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    const top = container.querySelector("h1")!.closest("[data-section]")!.getAttribute("data-section")!;
    expect(def.sections.find((s) => s.id === top)?.fixa).toBe(true);
    unmount();
    const hidden = render(
      <PageRenderer def={def} content={{ ...EMPTY_HOME, ocultas: [top] }} data={data as never} />,
    );
    expect(hidden.container.querySelectorAll("h1")).toHaveLength(1);
  });

  it("valor salvo substitui o de fábrica e <script> vira texto", () => {
    const key = def.sections.find((s) => s.fixa)!.fields.find((f) => f.key.endsWith(".titulo"))!.key;
    const { container } = draw({ [key]: "<script>alert(1)</script>Novo" });
    expect(container.querySelector("h1")!.textContent).toContain("<script>alert(1)</script>Novo");
    expect(container.querySelector("script")).toBeNull();
  });
});

describe("páginas", () => {
  it("cuteleiro: valor salvo troca um texto", () => {
    const { container } = render(
      <PageRenderer
        def={cuteleiroDefinition}
        content={{ ...EMPTY_HOME, valores: { "historia.titulo": "Minha história" } }}
        data={null}
      />,
    );
    expect(container.querySelector("#hist-t")!.textContent).toBe("Minha história");
    expect(container.textContent).not.toContain("A história");
  });

  it("portfólio: cada peça linka para /faca/<id>", () => {
    const { container } = render(
      <PageRenderer
        def={portfolioDefinition}
        content={null}
        data={{ knives: [knife({ id: "pampa-200", status: "vendida" })] }}
      />,
    );
    expect(container.querySelector('a[href="/faca/pampa-200"]')).not.toBeNull();
  });

  it("catálogo: chips de tipo são links para /catalogo/<tipo>", () => {
    const { container } = render(
      <PageRenderer
        def={catalogoDefinition}
        content={null}
        data={{ knives: [knife({}), knife({ id: "pampa", tipo: "Churrasco" })] }}
      />,
    );
    expect(container.querySelector('a.chip[href="/catalogo/gyuto"]')).not.toBeNull();
    expect(container.querySelector('a.chip[href="/catalogo/churrasco"]')).not.toBeNull();
    expect(container.querySelectorAll(".cat-card")).toHaveLength(2);
  });
});
