import { describe, expect, it } from "vitest";
import {
  applyFilters,
  catalog,
  featured,
  filtersToQuery,
  inCatalog,
  inPortfolio,
  isFeatured,
  normalize,
  parseFilters,
  portfolio,
  steels,
} from "./rules";
import { KnifeSchema, rowToKnife, type Knife, type KnifeRow } from "./schema";

let n = 0;
const knife = (p: Partial<Knife> = {}): Knife => ({
  id: `faca-${++n}`,
  nome: `Faca ${n}`,
  tipo: "Gyuto",
  aco: "Aço 52100",
  comprimento_mm: 210,
  hrc: 61,
  cabo: "Ébano",
  preco: 1000,
  status: "disponivel",
  publicado: true,
  destaque: false,
  portfolio: false,
  descricao: "",
  historia: "",
  ano: 2025,
  fotos: ["/fotos/gyuto.jpg"],
  posicao: null,
  peso_g: 180,
  espessura_mm: 2.4,
  chanfro: "50/50",
  saya: false,
  ordem: n,
  ...p,
});

// Tipos presentes no catálogo (CatalogBrowser deriva das peças).
const TIPOS = ["Gyuto", "Petty", "Santoku", "Nakiri"];

describe("regras do CONTRATO", () => {
  it("catálogo: publicada e não vendida", () => {
    expect(inCatalog(knife())).toBe(true);
    expect(inCatalog(knife({ status: "encomenda" }))).toBe(true);
    expect(inCatalog(knife({ status: "vendida" }))).toBe(false);
    expect(inCatalog(knife({ publicado: false }))).toBe(false);
    expect(inCatalog(knife({ status: "vendida", portfolio: true }))).toBe(false);
  });

  it("portfólio: publicada e (vendida ou portfolio:true)", () => {
    expect(inPortfolio(knife({ status: "vendida" }))).toBe(true);
    expect(inPortfolio(knife({ portfolio: true }))).toBe(true);
    expect(inPortfolio(knife())).toBe(false);
    expect(inPortfolio(knife({ status: "vendida", publicado: false }))).toBe(false);
  });

  it("destaques: publicada e destaque, no máximo 6, na ordem do painel", () => {
    expect(isFeatured(knife({ destaque: true }))).toBe(true);
    expect(isFeatured(knife({ destaque: true, publicado: false }))).toBe(false);
    const list = Array.from({ length: 8 }, (_, i) => knife({ destaque: true, ordem: 8 - i }));
    const f = featured(list);
    expect(f).toHaveLength(6);
    expect(f.map((k) => k.ordem)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("listas filtram e ordenam", () => {
    const vendida = knife({ status: "vendida", ano: 2023 });
    const nova = knife({ portfolio: true, ano: 2026 });
    const comum = knife();
    expect(catalog([vendida, nova, comum])).toEqual([nova, comum]);
    expect(portfolio([vendida, nova, comum])).toEqual([nova, vendida]);
  });
});

describe("filtros e ordenação", () => {
  const items = [
    knife({
      id: "a",
      nome: "Gyuto Kiri",
      tipo: "Gyuto",
      aco: "Aço 52100",
      comprimento_mm: 210,
      preco: 1480,
      ano: 2026,
      ordem: 1,
    }),
    knife({
      id: "b",
      nome: "Petty Ko",
      tipo: "Petty",
      aco: "AEB-L inox",
      comprimento_mm: 135,
      preco: 640,
      ano: 2025,
      ordem: 2,
    }),
    knife({
      id: "c",
      nome: "Nakiri Hana",
      tipo: "Nakiri",
      aco: "Aogami #2",
      comprimento_mm: 165,
      preco: null,
      status: "encomenda",
      ano: 2025,
      ordem: 3,
      cabo: "Magnólia",
    }),
    knife({
      id: "d",
      nome: "Yanagiba",
      tipo: "Yanagiba",
      aco: "Aço 1095",
      comprimento_mm: 270,
      preco: 1690,
      ano: 2025,
      ordem: 4,
    }),
  ];
  const ids = (l: Knife[]) => l.map((k) => k.id);

  it("tipo, status, comprimento, aço e busca sem acento", () => {
    expect(ids(applyFilters(items, parseFilters({ tipo: "petty" }, [], TIPOS)))).toEqual(["b"]);
    expect(ids(applyFilters(items, parseFilters({ status: "encomenda" })))).toEqual(["c"]);
    expect(ids(applyFilters(items, parseFilters({ comp: "ate-150" })))).toEqual(["b"]);
    expect(ids(applyFilters(items, parseFilters({ comp: "150-210" })))).toEqual(["a", "c"]);
    expect(ids(applyFilters(items, parseFilters({ comp: "acima-210" })))).toEqual(["d"]);
    expect(ids(applyFilters(items, parseFilters({ aco: "aço 1095" }, steels(items))))).toEqual([
      "d",
    ]);
    expect(ids(applyFilters(items, parseFilters({ q: "MAGNOLIA" })))).toEqual(["c"]);
  });

  it("ordenações do protótipo; sem preço vai para o fim", () => {
    expect(ids(applyFilters(items, parseFilters({})))).toEqual(["a", "b", "c", "d"]);
    expect(ids(applyFilters(items, parseFilters({ ordem: "preco-asc" })))).toEqual([
      "b",
      "a",
      "d",
      "c",
    ]);
    expect(ids(applyFilters(items, parseFilters({ ordem: "preco-desc" })))).toEqual([
      "d",
      "a",
      "b",
      "c",
    ]);
    expect(ids(applyFilters(items, parseFilters({ ordem: "comp-asc" })))).toEqual([
      "b",
      "c",
      "a",
      "d",
    ]);
    expect(ids(applyFilters(items, parseFilters({ ordem: "comp-desc" })))).toEqual([
      "d",
      "a",
      "c",
      "b",
    ]);
  });

  it("valores fora das opções são ignorados", () => {
    const f = parseFilters(
      {
      tipo: "Machado",
      status: "vendida",
      comp: "x",
      aco: "Titânio",
      ordem: "<script>",
      q: "a".repeat(100),
      },
      [],
      TIPOS,
    );
    expect(f).toEqual({
      tipo: undefined,
      status: undefined,
      comp: undefined,
      aco: undefined,
      ordem: "recentes",
      q: "a".repeat(60),
    });
  });

  it("query string sem padrões, ida e volta", () => {
    const f = parseFilters({ tipo: "Gyuto", ordem: "recentes", q: "kiri" }, [], TIPOS);
    expect(filtersToQuery(f)).toBe("tipo=Gyuto&q=kiri");
    expect(parseFilters(Object.fromEntries(new URLSearchParams(filtersToQuery(f))), [], TIPOS)).toEqual(f);
  });

  it("normalize tira acento e caixa", () => {
    expect(normalize("Ébano e Búfalo")).toBe("ebano e bufalo");
  });
});

describe("KnifeSchema e rowToKnife", () => {
  it("aceita uma faca válida e recusa campos ruins", () => {
    expect(KnifeSchema.safeParse(knife()).success).toBe(true);
    expect(KnifeSchema.safeParse(knife({ id: "Com Espaço" })).success).toBe(false);
    expect(KnifeSchema.safeParse(knife({ status: "x" as never })).success).toBe(false);
    expect(KnifeSchema.safeParse(knife({ fotos: ["../etc/passwd"] })).success).toBe(false);
    expect(KnifeSchema.safeParse(knife({ fotos: ["javascript:alert(1)"] })).success).toBe(false);
    expect(KnifeSchema.safeParse(knife({ posicao: "center;background:red" })).success).toBe(false);
    expect(KnifeSchema.safeParse(knife({ posicao: "center 62%" })).success).toBe(true);
  });

  it("converte 0/1 e o JSON das fotos, descartando fotos inválidas", () => {
    const k = knife();
    const row: KnifeRow = {
      ...k,
      publicado: 1,
      destaque: 0,
      portfolio: 1,
      saya: 0,
      fotos: '["/fotos/a.jpg","x:y",3]',
    };
    const out = rowToKnife(row);
    expect(out.publicado).toBe(true);
    expect(out.portfolio).toBe(true);
    expect(out.destaque).toBe(false);
    expect(out.fotos).toEqual(["/fotos/a.jpg"]);
    expect(rowToKnife({ ...row, fotos: "{quebrado" }).fotos).toEqual([]);
  });
});
