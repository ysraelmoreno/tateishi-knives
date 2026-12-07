// Blocos de layout do page builder: Seção, Linha, Colunas e Coluna contêm outros blocos.
// Formato: `blocos` continua uma lista plana; o contêiner guarda os ids dos filhos em `filhos` (na ordem).
// Filho não entra em `ordem` (só os blocos do 1º nível). Conteúdo antigo, sem `filhos`, não muda nada.
// Módulo puro: usado pelo schema (servidor), pelo renderer e pelo editor.
import type { HomeBlock } from "@/lib/home/types";

export const LAYOUT_TIPOS = ["secao", "linha", "colunas", "coluna"] as const;
/** Mais fundo possível: página > seção (1) > colunas (2) > coluna (3) > bloco (4). */
export const MAX_DEPTH = 4;
/** Filhos por contêiner (Colunas: o número de colunas da proporção, no máximo 4). */
export const MAX_FILHOS = 12;

/** Proporções das Colunas → frações de cada coluna. A lista de opções do tipo vem daqui. */
export const PROPORCOES: Record<string, number[]> = {
  "1:1": [1, 1],
  "1:2": [1, 2],
  "2:1": [2, 1],
  "1:1:1": [1, 1, 1],
  "1:2:1": [1, 2, 1],
  "1:1:1:1": [1, 1, 1, 1],
};
export const nColunas = (proporcao: unknown) => PROPORCOES[String(proporcao ?? "")]?.length ?? 2;

export const isContainer = (tipo: string) => (LAYOUT_TIPOS as readonly string[]).includes(tipo);

/** Bloco comum que pode ir dentro de um contêiner (cópia de seção não: ela repete uma seção inteira). */
const isConteudo = (tipo: string) => !isContainer(tipo) && tipo !== "copia";

/** Quem pode conter quem. Seção > (Linha | Colunas | bloco); Colunas > Coluna; Linha/Coluna > bloco. */
export function canContain(pai: string, filho: string): boolean {
  switch (pai) {
    case "secao":
      return filho === "linha" || filho === "colunas" || isConteudo(filho);
    case "colunas":
      return filho === "coluna";
    case "linha":
    case "coluna":
      return isConteudo(filho);
    default:
      return false;
  }
}

/** Pode ficar no 1º nível da página (Coluna só existe dentro de Colunas). */
export const canBeRoot = (tipo: string) => tipo !== "coluna";

/** Máximo de filhos do contêiner. */
export const maxFilhos = (b: Pick<HomeBlock, "tipo" | "campos">) =>
  b.tipo === "colunas" ? nColunas(b.campos?.proporcao) : MAX_FILHOS;

/** Ids que são filhos de algum bloco (não desenhados no 1º nível). */
export const childIds = (blocos: readonly HomeBlock[]) =>
  new Set(blocos.flatMap((b) => b.filhos ?? []));

/** Pai de `id`, se for filho de alguém. */
export const parentOf = (blocos: readonly HomeBlock[], id: string) =>
  blocos.find((b) => b.filhos?.includes(id));

/** Nível de `id` (1 = 1º nível da página). */
export function depthOf(blocos: readonly HomeBlock[], id: string): number {
  let d = 1;
  for (let p = parentOf(blocos, id); p && d <= MAX_DEPTH + 1; p = parentOf(blocos, p.id)) d++;
  return d;
}

/** Ids de `id` e de todos os blocos dentro dele (pré-ordem). */
export function subtreeIds(blocos: readonly HomeBlock[], id: string): string[] {
  const byId = new Map(blocos.map((b) => [b.id, b]));
  const out: string[] = [];
  const walk = (x: string) => {
    if (out.includes(x) || out.length > blocos.length) return;
    out.push(x);
    byId.get(x)?.filhos?.forEach(walk);
  };
  walk(id);
  return out;
}

/** Altura da subárvore (1 = bloco sem filhos). */
export function heightOf(blocos: readonly HomeBlock[], id: string, guard = 0): number {
  const b = blocos.find((x) => x.id === id);
  if (!b?.filhos?.length || guard > MAX_DEPTH) return 1;
  return 1 + Math.max(...b.filhos.map((f) => heightOf(blocos, f, guard + 1)));
}

/**
 * Problemas da árvore (vazio = válida): filho inexistente, repetido ou com dois pais, tipo que o pai não
 * aceita, filhos demais, `filhos` em bloco que não é contêiner, Coluna solta e profundidade além do limite.
 */
export function treeErrors(blocos: readonly HomeBlock[]): string[] {
  const erros: string[] = [];
  const byId = new Map(blocos.map((b) => [b.id, b]));
  const pai = new Map<string, string>();
  for (const b of blocos) {
    if (b.filhos === undefined) continue;
    if (!isContainer(b.tipo)) {
      erros.push(`${b.id}: ${b.tipo} não tem filhos`);
      continue;
    }
    if (b.filhos.length > maxFilhos(b)) erros.push(`${b.id}: filhos demais`);
    for (const f of b.filhos) {
      const filho = byId.get(f);
      if (!filho) erros.push(`${b.id}: filho ${f} não existe`);
      else if (pai.has(f) || f === b.id) erros.push(`${b.id}: ${f} já tem pai`);
      else if (!canContain(b.tipo, filho.tipo))
        erros.push(`${b.id}: ${b.tipo} não aceita ${filho.tipo}`);
      pai.set(f, b.id);
    }
  }
  for (const b of blocos) {
    if (!pai.has(b.id) && !canBeRoot(b.tipo)) erros.push(`${b.id}: ${b.tipo} fora de Colunas`);
    let d = 1;
    for (let p = pai.get(b.id); p !== undefined; p = pai.get(p))
      if (++d > MAX_DEPTH) {
        erros.push(`${b.id}: fundo demais`);
        break;
      }
  }
  return erros;
}

/**
 * Conserta a árvore para o sanitize: tira de `filhos` o que não vale (e lista em `descartados`), depois tira
 * Colunas soltas e o que passar da profundidade. Devolve blocos novos; nunca muta a entrada.
 */
export function repairTree(blocos: readonly HomeBlock[], descartados: string[]): HomeBlock[] {
  const byId = new Map(blocos.map((b) => [b.id, b]));
  const pai = new Map<string, string>();
  let out = blocos.map((b, i) => {
    const { filhos, ...resto } = b;
    if (filhos === undefined) return resto as HomeBlock;
    if (!isContainer(b.tipo)) {
      descartados.push(`blocos[${i}].filhos`);
      return resto as HomeBlock;
    }
    const ok: string[] = [];
    filhos.forEach((f, j) => {
      const filho = byId.get(f);
      if (
        filho &&
        f !== b.id &&
        !pai.has(f) &&
        canContain(b.tipo, filho.tipo) &&
        ok.length < maxFilhos(b)
      ) {
        ok.push(f);
        pai.set(f, b.id);
      } else descartados.push(`blocos[${i}].filhos[${j}]`);
    });
    return { ...resto, filhos: ok };
  });
  // Coluna fora de Colunas e blocos fundo demais saem (com o que tiverem dentro).
  const fora = new Set<string>();
  for (const b of out) {
    let d = 1;
    for (let p = pai.get(b.id); p !== undefined && d <= MAX_DEPTH; p = pai.get(p)) d++;
    if (d > MAX_DEPTH || (!pai.has(b.id) && !canBeRoot(b.tipo))) fora.add(b.id);
  }
  if (fora.size) {
    for (const id of [...fora]) subtreeIds(out, id).forEach((x) => fora.add(x));
    out.forEach((b, i) => fora.has(b.id) && descartados.push(`blocos[${i}]`));
    out = out
      .filter((b) => !fora.has(b.id))
      .map((b) => (b.filhos ? { ...b, filhos: b.filhos.filter((f) => !fora.has(f)) } : b));
  }
  return out;
}
