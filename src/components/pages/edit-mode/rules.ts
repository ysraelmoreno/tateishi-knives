// Regras do modo de edição (T20): funções puras sobre o HomeContent v2. Usadas pelo iframe (barra de ações)
// e pelo admin (T21) ao receber `rt-home-acao`.
import { BLOCK_ID_RE, type HomeContent } from "@/lib/home/types";
import { moveSection } from "@/components/admin/builder/basic/state";

export type Acao = "subir" | "descer" | "duplicar" | "ocultar" | "excluir";
export const ACOES: readonly Acao[] = ["subir", "descer", "duplicar", "ocultar", "excluir"];

/** O que as regras usam da PageDefinition (estrutural: aceita qualquer PageDefinition<D>). */
type Def = { sections: { id: string; fixa?: boolean }[] };

const isFixa = (def: Def, alvo: string) => def.sections.some((s) => s.id === alvo && s.fixa);

/** Ações da barra para o alvo: seção `fixa` (h1, lista de facas) só move; outras seções e blocos, todas. */
export function availableActions(def: Def, _content: HomeContent, alvo: string): Acao[] {
  return isFixa(def, alvo) ? ["subir", "descer"] : [...ACOES];
}

/** Id de bloco novo (BLOCK_ID_RE), diferente dos que já existem. */
function newBlockId(content: HomeContent): string {
  const usados = new Set(content.blocos.map((b) => b.id));
  for (;;) {
    const id = `b-${crypto.randomUUID().slice(0, 8)}`;
    if (!usados.has(id) && BLOCK_ID_RE.test(id)) return id;
  }
}

/** Insere `id` na ordem logo depois de `alvo` (sem `alvo` na ordem: no fim). */
function after(ordem: string[], alvo: string, id: string): string[] {
  const i = ordem.indexOf(alvo);
  return i < 0 ? [...ordem, id] : [...ordem.slice(0, i + 1), id, ...ordem.slice(i + 1)];
}

/**
 * Aplica a ação da barra, sem mutar `content`. Ação não permitida (ex.: ocultar seção `fixa`) → `content` igual.
 * excluir: seção original só entra em `ocultas` (fica na ordem, dá para voltar); bloco sai de `blocos` e `ordem`.
 * duplicar: seção vira bloco `copia` (origem = seção) logo depois; bloco é copiado com id novo logo depois.
 */
export function applyAction(
  content: HomeContent,
  def: Def,
  { acao, alvo }: { acao: Acao; alvo: string },
): HomeContent {
  if (!availableActions(def, content, alvo).includes(acao)) return content;
  const bloco = content.blocos.find((b) => b.id === alvo);
  switch (acao) {
    case "subir":
      return moveSection(content, alvo, -1);
    case "descer":
      return moveSection(content, alvo, 1);
    case "ocultar":
      return content.ocultas.includes(alvo)
        ? { ...content, ocultas: content.ocultas.filter((x) => x !== alvo) }
        : { ...content, ocultas: [...content.ocultas, alvo] };
    case "excluir":
      if (!bloco)
        return content.ocultas.includes(alvo) ? content : { ...content, ocultas: [...content.ocultas, alvo] };
      return {
        ...content,
        blocos: content.blocos.filter((b) => b.id !== alvo),
        ordem: content.ordem.filter((x) => x !== alvo),
        ocultas: content.ocultas.filter((x) => x !== alvo),
      };
    case "duplicar": {
      const id = newBlockId(content);
      const novo = bloco
        ? { id, tipo: bloco.tipo, campos: structuredClone(bloco.campos) }
        : { id, tipo: "copia", campos: { origem: alvo } };
      const i = content.blocos.findIndex((b) => b.id === alvo);
      const blocos = i < 0 ? [...content.blocos, novo] : [...content.blocos.slice(0, i + 1), novo, ...content.blocos.slice(i + 1)];
      return { ...content, blocos, ordem: after(content.ordem, alvo, id) };
    }
  }
}
