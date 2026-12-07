// Formato v2 do conteúdo da home (contrato window.RT_HOME em docs/pages/opcao-2-washi/index.html).
// Só tipos e regex: o zod e a lista branca ficam em schema.ts/styles.ts (T11).

/** Alvos de estilo e keys de campo: só letras, números, _ . - */
export const KEY_RE = /^[\w.-]{1,120}$/;
/** Id de bloco novo: b-<letras/números/_->. */
export const BLOCK_ID_RE = /^b-[\w-]{1,40}$/;

/** Valor de um campo: texto ou lista (galeria, FAQ…). */
export type HomeValue = string | HomeListItem[];
export type HomeListItem = Record<string, string>;

export type Breakpoint = "desktop" | "celular";
/** Declarações CSS (propriedade → valor), já filtradas pela lista branca. */
export type StyleDecls = Record<string, string>;
export type TargetStyles = Partial<Record<Breakpoint, StyleDecls>>;

export type HomeBlock = {
  id: string; // BLOCK_ID_RE
  tipo: string; // um dos tipos de blocks.ts
  campos: Record<string, HomeValue>;
  /** Só em blocos de layout (secao, linha, colunas, coluna): ids dos blocos de dentro, na ordem. */
  filhos?: string[];
};

export type HomeContent = {
  versao: 2;
  /** Ordem das seções e blocos (ids de data-section ou de bloco). */
  ordem: string[];
  /** Seções ocultas. */
  ocultas: string[];
  /** Valores salvos por key (`hero.titulo`…); ausente = valor de fábrica. */
  valores: Record<string, HomeValue>;
  /** Estilos por alvo (seção, key ou bloco), por breakpoint. */
  estilos: Record<string, TargetStyles>;
  blocos: HomeBlock[];
};

export type HomeState = "draft" | "published";

export const EMPTY_HOME: HomeContent = {
  versao: 2,
  ordem: [],
  ocultas: [],
  valores: {},
  estilos: {},
  blocos: [],
};
