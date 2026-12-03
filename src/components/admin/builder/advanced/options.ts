// Modo Avançado (T21): funções puras sobre o HomeContent v2 (estilos por tela, blocos). Sem React.
import {
  BLOCK_ID_RE,
  KEY_RE,
  type Breakpoint,
  type HomeContent,
  type HomeValue,
} from "@/lib/home/types";
import { isBlockType, TIPOS } from "@/lib/pages/blocks";
import { cssValue, FONT_NAMES, FORBIDDEN_KEY_RE, STYLE_PROPS } from "@/lib/pages/styles";

export type StyleControl = { prop: string; label: string; opcoes?: string[] };

const LABEL: Record<string, string> = {
  color: "Cor do texto",
  "background-color": "Cor de fundo",
  "border-color": "Cor da borda",
  "background-image": "Imagem de fundo",
  "font-family": "Fonte",
  "font-size": "Tamanho da fonte",
  "line-height": "Altura da linha",
  "letter-spacing": "Espaço entre letras",
  "font-weight": "Peso da fonte",
  "font-style": "Estilo da fonte",
  "text-align": "Alinhamento",
  "text-transform": "Maiúsculas",
  "padding-top": "Espaço interno em cima",
  "padding-right": "Espaço interno à direita",
  "padding-bottom": "Espaço interno embaixo",
  "padding-left": "Espaço interno à esquerda",
  "margin-top": "Margem em cima",
  "margin-bottom": "Margem embaixo",
  "border-radius": "Arredondamento",
  "border-width": "Espessura da borda",
  "border-style": "Tipo de borda",
  "max-width": "Largura máxima",
  "min-height": "Altura mínima",
  gap: "Espaço entre itens",
  opacity: "Opacidade",
  "object-fit": "Encaixe da imagem",
  "aspect-ratio": "Proporção",
};

const OPCOES: Record<string, string[]> = {
  "font-family": FONT_NAMES,
  "font-weight": ["normal", "bold", "300", "400", "500", "600", "700", "800", "900"],
  "font-style": ["normal", "italic"],
  "text-align": ["left", "center", "right", "justify"],
  "text-transform": ["none", "uppercase", "lowercase", "capitalize"],
  "border-style": ["none", "solid", "dashed", "dotted", "double"],
  "object-fit": ["cover", "contain", "fill", "none", "scale-down"],
};

/** Controles do painel de estilo: um por propriedade da lista branca; opções só as que o cssValue aceita. */
export const styleControls = (): StyleControl[] =>
  STYLE_PROPS.map((prop) => {
    const opcoes = OPCOES[prop]?.filter((v) => cssValue(prop, v) !== null);
    return { prop, label: LABEL[prop] ?? prop, ...(opcoes && { opcoes }) };
  });

/**
 * Grava `prop: value` no alvo, só na tela pedida. Valor fora da lista branca → `content` igual; "" remove a
 * declaração (e a tela/alvo que ficarem vazios).
 */
export function applyStyle(
  content: HomeContent,
  alvo: string,
  tela: Breakpoint,
  prop: string,
  value: string,
): HomeContent {
  if (!KEY_RE.test(alvo) || FORBIDDEN_KEY_RE.test(alvo)) return content;
  const v = value.trim();
  if (v !== "" && cssValue(prop, v) === null) return content;
  const porTela = { ...content.estilos[alvo] };
  const decls = { ...porTela[tela] };
  if (v === "") {
    if (!(prop in decls)) return content;
    delete decls[prop];
  } else decls[prop] = v;
  if (Object.keys(decls).length) porTela[tela] = decls;
  else delete porTela[tela];
  const estilos = { ...content.estilos };
  if (Object.keys(porTela).length) estilos[alvo] = porTela;
  else delete estilos[alvo];
  return { ...content, estilos };
}

function newBlockId(content: HomeContent): string {
  const usados = new Set(content.blocos.map((b) => b.id));
  for (;;) {
    const id = `b-${crypto.randomUUID().slice(0, 8)}`;
    if (!usados.has(id) && BLOCK_ID_RE.test(id)) return id;
  }
}

/**
 * Bloco novo com os campos de fábrica do tipo, logo depois de `depoisDe` na ordem (ou no fim).
 * Campos vazios de fábrica ficam de fora (o render usa o padrão; link vazio não passaria no sanitize).
 * Cópia de seção: origem = 1ª de `secoes` (as da página), se dada.
 */
export function insertBlock(
  content: HomeContent,
  tipo: string,
  depoisDe?: string,
  secoes?: readonly string[],
): HomeContent {
  if (!isBlockType(tipo)) return content;
  const id = newBlockId(content);
  const campos: Record<string, HomeValue> = {};
  for (const c of TIPOS[tipo].campos)
    if (c.padrao !== "") campos[c.key] = structuredClone(c.padrao);
  if (tipo === "copia" && secoes?.length) campos.origem = secoes[0];
  const i = depoisDe ? content.ordem.indexOf(depoisDe) : -1;
  const ordem =
    i < 0
      ? [...content.ordem, id]
      : [...content.ordem.slice(0, i + 1), id, ...content.ordem.slice(i + 1)];
  return { ...content, ordem, blocos: [...content.blocos, { id, tipo, campos }] };
}

/** Grava um campo do bloco (`campo` de 1º nível). Bloco inexistente → `content` igual. */
export function setBlockField(
  content: HomeContent,
  id: string,
  campo: string,
  value: HomeValue,
): HomeContent {
  if (!content.blocos.some((b) => b.id === id)) return content;
  return {
    ...content,
    blocos: content.blocos.map((b) =>
      b.id === id ? { ...b, campos: { ...b.campos, [campo]: value } } : b,
    ),
  };
}
