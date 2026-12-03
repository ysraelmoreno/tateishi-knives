// Estado do editor Básico (T18): funções puras sobre o HomeContent v2, sem React.
import type { HomeContent } from "@/lib/home/types";

/** O que o editor usa da PageDefinition (estrutural: aceita qualquer PageDefinition<D>). */
type Def = {
  ordemPadrao: string[];
  ocultasPadrao?: string[];
  sections: { id: string; fixa?: boolean }[];
};

/** Estado de fábrica: ordem e ocultas padrão da definição (Imprensa do cuteleiro já oculta), sem valores. */
export function factoryContent(def: Def): HomeContent {
  return {
    versao: 2,
    ordem: [...def.ordemPadrao],
    ocultas: [...(def.ocultasPadrao ?? [])],
    valores: {},
    estilos: {},
    blocos: [],
  };
}

/** Conteúdo salvo (rascunho ou publicado) ou, sem nada salvo, o de fábrica. */
export const initialEditorContent = (def: Def, saved: HomeContent | null): HomeContent =>
  saved ?? factoryContent(def);

/** Oculta/mostra a seção. Seção `fixa` nunca fica oculta. */
export function toggleHidden(content: HomeContent, def: Def, id: string): HomeContent {
  const fixa = def.sections.some((s) => s.id === id && s.fixa);
  const hidden = content.ocultas.includes(id);
  const ocultas = hidden
    ? content.ocultas.filter((x) => x !== id)
    : fixa
      ? content.ocultas
      : [...content.ocultas, id];
  return { ...content, ocultas };
}

/** Troca a seção com a vizinha (-1 sobe, 1 desce); nas pontas não muda. */
export function moveSection(content: HomeContent, id: string, dir: -1 | 1): HomeContent {
  const i = content.ordem.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= content.ordem.length) return content;
  const ordem = [...content.ordem];
  [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
  return { ...content, ordem };
}

/** Grava um valor de campo. */
export const setValue = (content: HomeContent, key: string, value: string): HomeContent => ({
  ...content,
  valores: { ...content.valores, [key]: value },
});
