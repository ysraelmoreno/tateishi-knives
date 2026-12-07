// Regras do modo de edição (T20): funções puras sobre o HomeContent v2. Usadas pelo iframe (barra de ações)
// e pelo admin (T21) ao receber `rt-home-acao`.
import type { HomeContent } from "@/lib/home/types";
import { moveSection } from "@/components/admin/builder/basic/state";
import { duplicateTree, insertTree, moveInParent, removeTree } from "@/lib/pages/layout-edit";

export type Acao = "subir" | "descer" | "duplicar" | "ocultar" | "excluir";
export const ACOES: readonly Acao[] = ["subir", "descer", "duplicar", "ocultar", "excluir"];

/** O que as regras usam da PageDefinition (estrutural: aceita qualquer PageDefinition<D>). */
type Def = { sections: { id: string; fixa?: boolean }[] };

const isFixa = (def: Def, alvo: string) => def.sections.some((s) => s.id === alvo && s.fixa);

/**
 * Ações da barra para o alvo: seção `fixa` (h1, lista de facas) só move; Coluna só muda de lugar (o número de
 * colunas vem da proporção das Colunas); outras seções e blocos, todas.
 */
export function availableActions(def: Def, content: HomeContent, alvo: string): Acao[] {
  if (isFixa(def, alvo)) return ["subir", "descer"];
  if (content.blocos.some((b) => b.id === alvo && b.tipo === "coluna")) return ["subir", "descer"];
  return [...ACOES];
}

/**
 * Aplica a ação da barra, sem mutar `content`. Ação não permitida (ex.: ocultar seção `fixa`) → `content` igual.
 * excluir: seção original só entra em `ocultas` (fica na ordem, dá para voltar); bloco sai com tudo o que tem
 * dentro. duplicar: seção vira bloco `copia` (origem = seção) logo depois; bloco é copiado com o que tem dentro.
 * Bloco dentro de Seção/Linha/Colunas sobe e desce entre os irmãos.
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
    case "descer": {
      const dir = acao === "subir" ? -1 : 1;
      return moveInParent(content, alvo, dir) ?? moveSection(content, alvo, dir);
    }
    case "ocultar":
      return content.ocultas.includes(alvo)
        ? { ...content, ocultas: content.ocultas.filter((x) => x !== alvo) }
        : { ...content, ocultas: [...content.ocultas, alvo] };
    case "excluir":
      if (!bloco)
        return content.ocultas.includes(alvo) ? content : { ...content, ocultas: [...content.ocultas, alvo] };
      return removeTree(content, alvo);
    case "duplicar":
      if (bloco) return duplicateTree(content, alvo);
      return insertTree(content, { tipo: "copia", campos: { origem: alvo } }, { depoisDe: alvo })?.content ?? content;
  }
}
