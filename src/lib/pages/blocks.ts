// Tipos de bloco do page builder: porte de TIPOS/videoEmbed/tiposDeBloco do RT_HOME v2
// (docs/pages/opcao-2-washi/index.html). Fotos de fábrica apontam para /fotos/ (seed em public/fotos).
import type { HomeBlock, HomeValue } from "@/lib/home/types";
import { PROPORCOES } from "./layout";

export type FieldType = "texto" | "textoLongo" | "link" | "imagem" | "opcao" | "lista";

export type BlockField = {
  key: string;
  label: string;
  tipo: FieldType;
  padrao: HomeValue;
  opcoes?: string[];
  max?: number;
  subcampos?: BlockField[];
};

export type BlockType = { label: string; icone: string; campos: BlockField[] };

const F_ = (
  key: string,
  label: string,
  tipo: FieldType,
  padrao: HomeValue,
  extra?: Partial<BlockField>,
): BlockField => ({ key, label, tipo, padrao, ...extra });

const FOTO = [
  F_("imagem", "Foto", "imagem", "/fotos/oficina.jpg"),
  F_("alt", "Descrição (alt)", "texto", "Foto da oficina"),
  F_("legenda", "Legenda", "texto", ""),
];

export const TIPOS: Record<string, BlockType> = {
  texto: {
    label: "Texto",
    icone: "¶",
    campos: [
      F_("titulo", "Título", "texto", "Um novo título"),
      F_(
        "texto",
        "Parágrafo",
        "textoLongo",
        "Escreva aqui um parágrafo sobre a oficina, as facas ou o processo.",
      ),
    ],
  },
  "texto-imagem": {
    label: "Texto e imagem",
    icone: "◧",
    campos: [
      F_("titulo", "Título", "texto", "Feita para durar"),
      F_("texto", "Parágrafo", "textoLongo", "Cada lâmina é temperada e afiada à mão."),
      F_("imagem", "Imagem", "imagem", "/fotos/forja.jpg"),
      F_("alt", "Descrição da imagem (alt)", "texto", "Aço incandescente na bigorna"),
      F_("lado", "Imagem à", "opcao", "esquerda", { opcoes: ["esquerda", "direita"] }),
    ],
  },
  imagem: { label: "Imagem", icone: "▣", campos: FOTO.map((c) => ({ ...c })) },
  galeria: {
    label: "Galeria",
    icone: "▦",
    campos: [
      F_("titulo", "Título", "texto", "Galeria"),
      F_(
        "fotos",
        "Fotos (até 8)",
        "lista",
        [
          { imagem: "/fotos/bigorna.jpg", alt: "Bigorna", legenda: "" },
          { imagem: "/fotos/oficina.jpg", alt: "Oficina", legenda: "" },
          { imagem: "/fotos/forja.jpg", alt: "Forja", legenda: "" },
        ],
        { max: 8, subcampos: FOTO },
      ),
    ],
  },
  citacao: {
    label: "Citação / depoimento",
    icone: "❝",
    campos: [
      F_("texto", "Citação", "textoLongo", "A faca mais afiada que já tive na cozinha."),
      F_("autor", "Autor", "texto", "Nome do cliente"),
      F_("papel", "Cidade ou profissão", "texto", "Chef, São Paulo"),
    ],
  },
  cta: {
    label: "Chamada (CTA)",
    icone: "➜",
    campos: [
      F_("titulo", "Título", "texto", "Quer uma faca só sua?"),
      F_("texto", "Texto", "textoLongo", "Conte como você cozinha e a gente desenha junto."),
      F_("botao", "Texto do botão", "texto", "Pedir orçamento"),
      F_("link", "Link do botão", "link", "/orcamento"),
    ],
  },
  faq: {
    label: "Perguntas frequentes",
    icone: "?",
    campos: [
      F_("titulo", "Título", "texto", "Perguntas frequentes"),
      F_(
        "itens",
        "Perguntas",
        "lista",
        [
          { pergunta: "Qual o prazo de uma encomenda?", resposta: "Em média de 30 a 60 dias." },
          { pergunta: "Vocês enviam para todo o Brasil?", resposta: "Sim, com seguro." },
        ],
        {
          max: 20,
          subcampos: [
            F_("pergunta", "Pergunta", "texto", "Pergunta"),
            F_("resposta", "Resposta", "textoLongo", "Resposta"),
          ],
        },
      ),
    ],
  },
  video: {
    label: "Vídeo",
    icone: "▶",
    campos: [
      F_("titulo", "Título", "texto", ""),
      F_("url", "Link do YouTube ou Vimeo", "link", ""),
      F_("legenda", "Legenda", "texto", ""),
    ],
  },
  espaco: { label: "Espaço", icone: "↕", campos: [F_("altura", "Altura (px)", "texto", "64")] },
  divisor: { label: "Divisor", icone: "—", campos: [] },
  // Layout (lib/pages/layout.ts): contêm outros blocos em `filhos`. Opções só de lista fechada (viram
  // data-atributos no render); estilo livre continua só pela lista branca de styles.ts.
  secao: {
    label: "Seção",
    icone: "▭",
    campos: [
      F_("fundo", "Fundo", "opcao", "claro", { opcoes: ["claro", "papel", "escuro"] }),
      F_("espacamento", "Espaço em cima e embaixo", "opcao", "médio", {
        opcoes: ["pequeno", "médio", "grande"],
      }),
      F_("alinhar", "Alinhar o texto", "opcao", "esquerda", { opcoes: ["esquerda", "centro"] }),
    ],
  },
  linha: {
    label: "Linha",
    icone: "⇹",
    campos: [
      F_("distribuir", "Distribuir", "opcao", "início", {
        opcoes: ["início", "centro", "fim", "espalhado"],
      }),
      F_("alinhar", "Alinhar na vertical", "opcao", "centro", {
        opcoes: ["topo", "centro", "base"],
      }),
      F_("espaco", "Espaço entre itens", "opcao", "médio", {
        opcoes: ["pequeno", "médio", "grande"],
      }),
    ],
  },
  colunas: {
    label: "Colunas",
    icone: "▥",
    campos: [
      F_("proporcao", "Colunas e proporção", "opcao", "1:1", { opcoes: Object.keys(PROPORCOES) }),
      F_("alinhar", "Alinhar na vertical", "opcao", "topo", { opcoes: ["topo", "centro", "base"] }),
      F_("espaco", "Espaço entre colunas", "opcao", "médio", {
        opcoes: ["pequeno", "médio", "grande"],
      }),
    ],
  },
  coluna: {
    label: "Coluna",
    icone: "▯",
    campos: [F_("fundo", "Fundo", "opcao", "nenhum", { opcoes: ["nenhum", "papel", "escuro"] })],
  },
  copia: {
    label: "Cópia de seção",
    icone: "⧉",
    campos: [F_("origem", "Seção de origem", "opcao", "cta", { opcoes: [] })],
  },
};

export const isBlockType = (tipo: unknown): tipo is string =>
  typeof tipo === "string" && Object.prototype.hasOwnProperty.call(TIPOS, tipo);

/** URL de embed (youtube-nocookie ou player.vimeo) de um link do YouTube/Vimeo; outro domínio → null. */
export function videoEmbed(url: unknown): string | null {
  const s = String(url ?? "").trim();
  let m = s.match(
    /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:[?&#].*)?$/,
  );
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = s.match(/^https:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d{1,12})(?:[?#].*)?$/);
  return m ? `https://player.vimeo.com/video/${m[1]}` : null;
}

/** Altura do bloco "espaco" em px, limitada a 0–400 (como no render do protótipo). */
export const spacerHeight = (v: unknown) =>
  Math.min(400, Math.max(0, parseInt(String(v ?? ""), 10) || 0));

/** Valor de um campo do bloco: salvo ou de fábrica (val() do protótipo). */
export function blockValue(b: HomeBlock, key: string): HomeValue {
  return b.campos?.[key] ?? TIPOS[b.tipo]?.campos.find((c) => c.key === key)?.padrao ?? "";
}

/** Biblioteca de blocos para o editor; `secoes` = opções da "cópia de seção" (seções da página). */
export const tiposDeBloco = (secoes: readonly string[]) =>
  Object.entries(TIPOS)
    .filter(([tipo]) => tipo !== "coluna") // coluna nasce e some junto com o bloco Colunas
    .map(([tipo, t]) => ({
      tipo,
      label: t.label,
      icone: t.icone,
      campos: structuredClone(t.campos).map((c) =>
        tipo === "copia" ? { ...c, opcoes: [...secoes] } : c,
      ),
    }));
