import type { Knife, KnifeStatus } from "./schema";

// Regras do CONTRATO.md e filtros/ordenação do protótipo docs/pages/catalogo.

export const inCatalog = (k: Knife) => k.publicado && k.status !== "vendida";
export const inPortfolio = (k: Knife) => k.publicado && (k.status === "vendida" || k.portfolio);
export const isFeatured = (k: Knife) => k.publicado && k.destaque;
export const MAX_FEATURED = 6;

export const catalog = (all: Knife[]) => all.filter(inCatalog);
export const featured = (all: Knife[]) =>
  all.filter(isFeatured).sort(byOrder).slice(0, MAX_FEATURED);
/** Portfólio: mais recentes primeiro (ano), empate pela ordem do painel. */
export const portfolio = (all: Knife[]) =>
  all.filter(inPortfolio).sort((a, b) => (b.ano ?? 0) - (a.ano ?? 0) || byOrder(a, b));

const byOrder = (a: Knife, b: Knife) => a.ordem - b.ordem;

export const LENGTH_RANGES = {
  "ate-150": { label: "Até 150 mm", test: (c: number) => c < 150 },
  "150-210": { label: "150–210 mm", test: (c: number) => c >= 150 && c <= 210 },
  "acima-210": { label: "Acima de 210 mm", test: (c: number) => c > 210 },
} as const;
export type LengthRange = keyof typeof LENGTH_RANGES;

const NULL_LAST = Number.POSITIVE_INFINITY;
export const SORTS = {
  recentes: {
    label: "Mais recentes",
    cmp: (a: Knife, b: Knife) => (b.ano ?? 0) - (a.ano ?? 0) || byOrder(a, b),
  },
  "preco-asc": {
    label: "Menor preço",
    cmp: (a: Knife, b: Knife) => (a.preco ?? NULL_LAST) - (b.preco ?? NULL_LAST) || byOrder(a, b),
  },
  "preco-desc": {
    label: "Maior preço",
    cmp: (a: Knife, b: Knife) => (b.preco ?? -NULL_LAST) - (a.preco ?? -NULL_LAST) || byOrder(a, b),
  },
  "comp-asc": {
    label: "Menor comprimento",
    cmp: (a: Knife, b: Knife) => (a.comprimento_mm ?? 0) - (b.comprimento_mm ?? 0) || byOrder(a, b),
  },
  "comp-desc": {
    label: "Maior comprimento",
    cmp: (a: Knife, b: Knife) => (b.comprimento_mm ?? 0) - (a.comprimento_mm ?? 0) || byOrder(a, b),
  },
} as const;
export type SortKey = keyof typeof SORTS;
export const DEFAULT_SORT: SortKey = "recentes";

export type CatalogFilters = {
  tipo?: string;
  status?: Exclude<KnifeStatus, "vendida">;
  comp?: LengthRange;
  aco?: string;
  ordem: SortKey;
  q?: string;
};

const FILTER_STATUS = ["disponivel", "encomenda"] as const;

/** Sem acento e minúsculo, para a busca (igual ao `norm` do protótipo). */
export const normalize = (s: unknown) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const pick = <T extends string>(value: string | undefined, options: readonly T[]): T | undefined =>
  value ? options.find((o) => o.toLowerCase() === value.toLowerCase()) : undefined;

type Query = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

/**
 * Lê os filtros da query string (?tipo=&status=&comp=&aco=&ordem=&q=). Como no protótipo, valor fora das opções
 * é ignorado; `aco` só vale se existir entre os aços do catálogo.
 */
export function parseFilters(query: Query, acos: readonly string[] = [], tipos: readonly string[] = []): CatalogFilters {
  return {
    tipo: pick(one(query.tipo), tipos),
    status: pick(one(query.status), FILTER_STATUS),
    comp: pick(one(query.comp), Object.keys(LENGTH_RANGES) as LengthRange[]),
    aco: pick(one(query.aco), acos),
    ordem: pick(one(query.ordem), Object.keys(SORTS) as SortKey[]) ?? DEFAULT_SORT,
    q: one(query.q)?.slice(0, 60),
  };
}

/** Aplica filtros e ordenação sobre a lista do catálogo (já sem vendidas). */
export function applyFilters(items: Knife[], f: CatalogFilters): Knife[] {
  const q = f.q ? normalize(f.q) : "";
  return items
    .filter(
      (k) =>
        (!f.tipo || k.tipo === f.tipo) &&
        (!f.status || k.status === f.status) &&
        (!f.aco || k.aco === f.aco) &&
        (!f.comp || (k.comprimento_mm != null && LENGTH_RANGES[f.comp].test(k.comprimento_mm))) &&
        (!q || normalize([k.nome, k.tipo, k.aco, k.cabo, k.descricao].join(" ")).includes(q)),
    )
    .sort(SORTS[f.ordem].cmp);
}

/** Aços distintos do catálogo, em ordem alfabética pt-BR (opções do filtro). */
export const steels = (items: Knife[]) =>
  [...new Set(items.map((k) => k.aco).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));

/** Query string dos filtros, sem os valores padrão (para links e para o estado da URL). */
export function filtersToQuery(f: CatalogFilters): string {
  const p = new URLSearchParams();
  for (const k of ["tipo", "status", "comp", "aco", "ordem", "q"] as const) {
    const v = f[k];
    if (v && !(k === "ordem" && v === DEFAULT_SORT)) p.set(k, v);
  }
  return p.toString();
}
