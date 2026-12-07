// Edição da árvore de blocos (layout.ts) no editor: inserir modelo (bloco, layout ou pré-pronto), mover entre
// irmãos, duplicar e excluir com tudo o que tem dentro, trocar a proporção das Colunas. Funções puras.
import { BLOCK_ID_RE, type HomeBlock, type HomeContent, type HomeValue } from "@/lib/home/types";
import { isBlockType, TIPOS } from "./blocks";
import {
  canBeRoot,
  canContain,
  depthOf,
  isContainer,
  MAX_DEPTH,
  MAX_FILHOS,
  maxFilhos,
  nColunas,
  parentOf,
  subtreeIds,
  treeErrors,
} from "./layout";
import { MAX_BLOCKS } from "./schema";

/** Modelo de bloco a inserir: tipo, campos que trocam os de fábrica e filhos (layout). */
export type Molde = { tipo: string; campos?: Record<string, HomeValue>; filhos?: Molde[] };
/** Onde inserir: dentro de um contêiner (no fim) ou logo depois de um bloco/seção. Nada = fim da página. */
export type Posicao = { dentro?: string; depoisDe?: string };

function newId(usados: Set<string>): string {
  for (;;) {
    const id = `b-${crypto.randomUUID().slice(0, 8)}`;
    if (!usados.has(id) && BLOCK_ID_RE.test(id)) {
      usados.add(id);
      return id;
    }
  }
}

/** Campos de fábrica do tipo (vazios ficam de fora: o render usa o padrão; link vazio não passaria). */
function camposDeFabrica(tipo: string): Record<string, HomeValue> {
  const out: Record<string, HomeValue> = {};
  for (const c of TIPOS[tipo].campos) if (c.padrao !== "") out[c.key] = structuredClone(c.padrao);
  return out;
}

/** Colunas sempre com uma Coluna por fração da proporção. */
function moldeCompleto(m: Molde): Molde {
  if (m.tipo !== "colunas") return { ...m, filhos: m.filhos?.map(moldeCompleto) };
  const n = nColunas(m.campos?.proporcao ?? TIPOS.colunas.campos[0].padrao);
  const filhos = (m.filhos ?? []).slice(0, n).map(moldeCompleto);
  while (filhos.length < n) filhos.push({ tipo: "coluna" });
  return { ...m, filhos };
}

const alturaMolde = (m: Molde): number => 1 + Math.max(0, ...(m.filhos ?? []).map(alturaMolde));
const tiposOk = (m: Molde): boolean => isBlockType(m.tipo) && (m.filhos ?? []).every(tiposOk);

/** Cria os blocos do modelo (raiz por último em `out`). */
function build(m: Molde, usados: Set<string>, out: HomeBlock[]): string {
  const id = newId(usados);
  const filhos = (m.filhos ?? []).map((f) => build(f, usados, out));
  out.push({
    id,
    tipo: m.tipo,
    campos: { ...camposDeFabrica(m.tipo), ...structuredClone(m.campos ?? {}) },
    ...(isContainer(m.tipo) && { filhos }),
  });
  return id;
}

const cabe = (blocos: HomeBlock[], pai: HomeBlock, m: Molde) =>
  canContain(pai.tipo, m.tipo) &&
  (pai.filhos?.length ?? 0) < maxFilhos(pai) &&
  depthOf(blocos, pai.id) + alturaMolde(m) <= MAX_DEPTH;

const inserirDepois = (lista: string[], ref: string, id: string) => {
  const i = lista.indexOf(ref);
  return i < 0 ? [...lista, id] : [...lista.slice(0, i + 1), id, ...lista.slice(i + 1)];
};

/**
 * Insere o modelo. `dentro` de um contêiner que aceita o tipo: no fim dele. `depoisDe`: logo depois, no mesmo
 * pai se ele aceitar; senão sobe até um nível que aceite (no limite, o 1º nível da página).
 * Devolve o conteúdo e o id da raiz nova, ou null se não couber (tipo, profundidade, limite de blocos).
 */
export function insertTree(
  content: HomeContent,
  molde: Molde,
  pos: Posicao = {},
): { content: HomeContent; id: string } | null {
  const m = moldeCompleto(molde);
  if (!tiposOk(m)) return null;
  const blocos = content.blocos;
  let pai: HomeBlock | undefined;
  let depois: string | undefined;
  const dentro = pos.dentro ? blocos.find((b) => b.id === pos.dentro) : undefined;
  if (dentro && cabe(blocos, dentro, m)) pai = dentro;
  else {
    let x = pos.depoisDe ?? pos.dentro;
    while (x) {
      const p = parentOf(blocos, x);
      if (!p || cabe(blocos, p, m)) {
        pai = p;
        depois = x;
        break;
      }
      x = p.id;
    }
  }
  if (!pai && !canBeRoot(m.tipo)) return null;

  const novos: HomeBlock[] = [];
  const id = build(m, new Set(blocos.map((b) => b.id)), novos);
  if (blocos.length + novos.length > MAX_BLOCKS) return null;
  const todos = [
    ...blocos.map((b) =>
      b === pai
        ? {
            ...b,
            filhos: depois ? inserirDepois(b.filhos ?? [], depois, id) : [...(b.filhos ?? []), id],
          }
        : b,
    ),
    ...novos,
  ];
  if (treeErrors(todos).length) return null;
  const ordem = pai
    ? content.ordem
    : depois && content.ordem.includes(depois)
      ? inserirDepois(content.ordem, depois, id)
      : [...content.ordem, id];
  return { content: { ...content, blocos: todos, ordem }, id };
}

/** Tira o bloco e tudo dentro dele (da ordem, das ocultas, do pai e dos estilos). */
export function removeTree(content: HomeContent, id: string): HomeContent {
  if (!content.blocos.some((b) => b.id === id)) return content;
  const fora = new Set(subtreeIds(content.blocos, id));
  const estilos = Object.fromEntries(Object.entries(content.estilos).filter(([k]) => !fora.has(k)));
  return {
    ...content,
    blocos: content.blocos
      .filter((b) => !fora.has(b.id))
      .map((b) =>
        b.filhos?.includes(id) ? { ...b, filhos: b.filhos.filter((f) => f !== id) } : b,
      ),
    ordem: content.ordem.filter((x) => !fora.has(x)),
    ocultas: content.ocultas.filter((x) => !fora.has(x)),
    estilos,
  };
}

/** Copia o bloco com tudo dentro (ids novos, estilos junto) logo depois dele. Sem espaço no pai → igual. */
export function duplicateTree(content: HomeContent, id: string): HomeContent {
  const blocos = content.blocos;
  const orig = blocos.find((b) => b.id === id);
  if (!orig) return content;
  const pai = parentOf(blocos, id);
  if (pai && (pai.filhos?.length ?? 0) >= maxFilhos(pai)) return content;
  const ids = subtreeIds(blocos, id);
  if (blocos.length + ids.length > MAX_BLOCKS) return content;
  const usados = new Set(blocos.map((b) => b.id));
  const mapa = new Map(ids.map((x) => [x, newId(usados)]));
  const copias = ids.map((x) => {
    const b = blocos.find((y) => y.id === x)!;
    return {
      id: mapa.get(x)!,
      tipo: b.tipo,
      campos: structuredClone(b.campos),
      ...(b.filhos && { filhos: b.filhos.map((f) => mapa.get(f) ?? f) }),
    };
  });
  const novo = mapa.get(id)!;
  const i = blocos.findIndex((b) => b.id === id);
  const todos = [...blocos.slice(0, i + 1), ...copias, ...blocos.slice(i + 1)].map((b) =>
    b === pai ? { ...b, filhos: inserirDepois(b.filhos ?? [], id, novo) } : b,
  );
  const estilos = { ...content.estilos };
  for (const [velho, nv] of mapa)
    if (content.estilos[velho]) estilos[nv] = structuredClone(content.estilos[velho]);
  return {
    ...content,
    blocos: todos,
    ordem: pai ? content.ordem : inserirDepois(content.ordem, id, novo),
    ocultas: content.ocultas.includes(id) ? [...content.ocultas, novo] : content.ocultas,
    estilos,
  };
}

/** Sobe/desce o bloco entre os irmãos do mesmo pai. null = não tem pai (é do 1º nível: use a `ordem`). */
export function moveInParent(content: HomeContent, id: string, dir: -1 | 1): HomeContent | null {
  const pai = parentOf(content.blocos, id);
  if (!pai?.filhos) return null;
  const i = pai.filhos.indexOf(id);
  const j = i + dir;
  if (j < 0 || j >= pai.filhos.length) return content;
  const filhos = [...pai.filhos];
  [filhos[i], filhos[j]] = [filhos[j], filhos[i]];
  return { ...content, blocos: content.blocos.map((b) => (b === pai ? { ...b, filhos } : b)) };
}

/**
 * Troca a proporção das Colunas e acerta o número de Colunas: cria as que faltam; nas que sobram, os blocos
 * de dentro passam para a última coluna que fica (nada se perde).
 */
export function setProporcao(content: HomeContent, id: string, proporcao: string): HomeContent {
  const b = content.blocos.find((x) => x.id === id && x.tipo === "colunas");
  if (!b || !TIPOS.colunas.campos[0].opcoes?.includes(proporcao)) return content;
  const n = nColunas(proporcao);
  const atuais = b.filhos ?? [];
  const usados = new Set(content.blocos.map((x) => x.id));
  let blocos = content.blocos;
  let filhos = atuais.slice(0, n);
  if (atuais.length < n) {
    const novos = Array.from({ length: n - atuais.length }, () => ({
      id: newId(usados),
      tipo: "coluna",
      campos: camposDeFabrica("coluna"),
      filhos: [] as string[],
    }));
    blocos = [...blocos, ...novos];
    filhos = [...atuais, ...novos.map((x) => x.id)];
  }
  const sobra = atuais.slice(n);
  const movidos = sobra.flatMap((c) => blocos.find((x) => x.id === c)?.filhos ?? []);
  const ultima = filhos[filhos.length - 1];
  blocos = blocos
    .filter((x) => !sobra.includes(x.id))
    .map((x) => {
      if (x.id === id) return { ...x, campos: { ...x.campos, proporcao }, filhos };
      if (x.id === ultima && movidos.length)
        return { ...x, filhos: [...(x.filhos ?? []), ...movidos].slice(0, MAX_FILHOS) };
      return x;
    });
  // Passou de MAX_FILHOS na última coluna: o que não coube sai (raro: 12 blocos numa coluna).
  const soltos = new Set(movidos.filter((f) => !blocos.some((x) => x.filhos?.includes(f))));
  let out: HomeContent = { ...content, blocos };
  for (const f of soltos) out = removeTreeLoose(out, f);
  const estilos = Object.fromEntries(
    Object.entries(out.estilos).filter(([k]) => !sobra.includes(k)),
  );
  return { ...out, estilos };
}

/** removeTree para bloco que já não tem pai nem está na ordem. */
const removeTreeLoose = (c: HomeContent, id: string): HomeContent => {
  const fora = new Set(subtreeIds(c.blocos, id));
  return { ...c, blocos: c.blocos.filter((b) => !fora.has(b.id)) };
};

/** Blocos da página em árvore (pré-ordem): seções da definição e blocos, com o nível de cada um. */
export function flattenTree(content: HomeContent): { id: string; nivel: number }[] {
  const out: { id: string; nivel: number }[] = [];
  const byId = new Map(content.blocos.map((b) => [b.id, b]));
  const walk = (id: string, nivel: number) => {
    if (nivel > MAX_DEPTH || out.some((x) => x.id === id)) return;
    out.push({ id, nivel });
    byId.get(id)?.filhos?.forEach((f) => walk(f, nivel + 1));
  };
  content.ordem.forEach((id) => walk(id, 1));
  return out;
}
