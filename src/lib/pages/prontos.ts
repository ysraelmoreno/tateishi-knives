// Componentes pré-prontos do page builder: seções montadas com os blocos e o layout que já existem, com texto
// de fábrica na voz do site (docs/plano/COPY.md §1: primeira pessoa do Rafael, só fatos confirmados) e fotos
// de /fotos. Inserir = insertTree(molde): depois disso é bloco comum, editável como qualquer outro.
// ponytail: a lista final é do dono; estes 9 cobrem o pedido. Depoimento traz texto de exemplo para trocar
// (não inventamos fala de cliente).
import type { Molde } from "./layout-edit";

export type Pronto = {
  id: string;
  label: string;
  /** Uma linha: o que é e quando usar. */
  descricao: string;
  icone: string;
  /** Palavras extras para a busca. */
  busca: string;
  molde: Molde;
};

const texto = (titulo: string, t: string): Molde => ({
  tipo: "texto",
  campos: { titulo, texto: t },
});
const coluna = (...filhos: Molde[]): Molde => ({ tipo: "coluna", filhos });

export const PRONTOS: Pronto[] = [
  {
    id: "encomenda",
    label: "Chamada para encomenda",
    descricao: "Faixa com texto curto e botão para o orçamento.",
    icone: "➜",
    busca: "cta botão orçamento sob medida",
    molde: {
      tipo: "secao",
      campos: { fundo: "papel", alinhar: "centro" },
      filhos: [
        {
          tipo: "cta",
          campos: {
            titulo: "Quer uma faca do seu jeito?",
            texto:
              "Me conta o que você mais corta, o tamanho da sua mão e se prefere aço carbono ou inox. Eu desenho junto com você e te passo valor e prazo antes de começar.",
            botao: "Pedir orçamento",
            link: "/orcamento",
          },
        },
      ],
    },
  },
  {
    id: "perguntas",
    label: "Perguntas frequentes",
    descricao: "Lista de perguntas que abrem com um clique.",
    icone: "?",
    busca: "faq dúvidas prazo envio cuidado",
    molde: {
      tipo: "faq",
      campos: {
        titulo: "Dúvidas que sempre aparecem",
        itens: [
          {
            pergunta: "Quanto tempo demora uma encomenda?",
            resposta:
              "Depende da faca e de quantas estão na frente. Te passo o prazo certinho no orçamento, antes de você fechar.",
          },
          {
            pergunta: "Você envia para todo o Brasil?",
            resposta: "Envio sim. A faca sai de Sorocaba bem embalada pra qualquer estado.",
          },
          {
            pergunta: "A faca da foto é a que eu recebo?",
            resposta:
              "É. As facas prontas são peças únicas, então a da foto é a mesma que vai chegar na sua casa.",
          },
          {
            pergunta: "Posso visitar a oficina?",
            resposta:
              "A oficina não recebe visitas. Qualquer dúvida, me chama no WhatsApp que eu respondo.",
          },
          {
            pergunta: "Como cuido da faca?",
            resposta:
              "Lava à mão, seca logo depois e guarda longe das outras facas. Lava-louças, nunca.",
          },
        ],
      },
    },
  },
  {
    id: "depoimento",
    label: "Depoimento",
    descricao: "Fala de um cliente, com nome e cidade. Troque pelo texto real.",
    icone: "❝",
    busca: "citação cliente opinião avaliação",
    molde: {
      tipo: "citacao",
      campos: {
        texto: "Cole aqui o que o cliente escreveu sobre a faca, do jeito que ele mandou.",
        autor: "Nome do cliente",
        papel: "Cidade",
      },
    },
  },
  {
    id: "galeria",
    label: "Galeria de fotos",
    descricao: "Grade com seis fotos de facas da bancada.",
    icone: "▦",
    busca: "fotos imagens portfólio",
    molde: {
      tipo: "galeria",
      campos: {
        titulo: "Algumas que saíram da bancada",
        fotos: [
          { imagem: "/fotos/gyuto-com-saya-1.jpg", alt: "Gyuto com saya de madeira", legenda: "" },
          { imagem: "/fotos/bunka-par-com-saya-1.jpg", alt: "Par de bunkas com saya", legenda: "" },
          { imagem: "/fotos/petty-conjunto-1.jpg", alt: "Conjunto de pettys", legenda: "" },
          { imagem: "/fotos/sujihiki-com-saya-1.jpg", alt: "Sujihiki com saya", legenda: "" },
          { imagem: "/fotos/yanagiba-conjunto-1.jpg", alt: "Conjunto de yanagibas", legenda: "" },
          {
            imagem: "/fotos/gyuto-k-tip-com-saya-1.jpg",
            alt: "Gyuto de ponta k-tip com saya",
            legenda: "",
          },
        ],
      },
    },
  },
  {
    id: "texto-foto",
    label: "Texto e foto",
    descricao: "Um parágrafo ao lado de uma foto da forja.",
    icone: "◧",
    busca: "imagem história processo oficina",
    molde: {
      tipo: "texto-imagem",
      campos: {
        titulo: "Da barra de aço até a sua tábua",
        texto:
          "Aqueço o aço na forja até ficar laranja e vou martelando até aparecer a lâmina. Depois vêm a têmpera, o desbaste, a afiação e o cabo. Tudo aqui na oficina, em Sorocaba.",
        imagem: "/fotos/forja.jpg",
        alt: "Martelo batendo em aço incandescente sobre a bigorna",
        lado: "esquerda",
      },
    },
  },
  {
    id: "numeros",
    label: "Faixa de números",
    descricao: "Três números lado a lado, em fundo escuro.",
    icone: "#",
    busca: "estatísticas dados destaque contadores",
    molde: {
      tipo: "secao",
      campos: { fundo: "escuro", alinhar: "centro", espacamento: "pequeno" },
      filhos: [
        {
          tipo: "colunas",
          campos: { proporcao: "1:1:1", alinhar: "topo" },
          filhos: [
            coluna(texto("2017", "o ano em que comecei a forjar")),
            coluna(texto("1/1", "nenhuma faca sai igual à outra")),
            coluna(texto("Brasil todo", "envio de Sorocaba pra qualquer estado")),
          ],
        },
      ],
    },
  },
  {
    id: "passos",
    label: "Passo a passo",
    descricao: "Como funciona uma encomenda, em três colunas.",
    icone: "③",
    busca: "etapas processo como funciona encomenda",
    molde: {
      tipo: "secao",
      filhos: [
        texto("Como funciona uma encomenda", "Do primeiro oi até a faca chegar na sua casa."),
        {
          tipo: "colunas",
          campos: { proporcao: "1:1:1" },
          filhos: [
            coluna(
              texto(
                "1. A conversa",
                "Você me conta o que cozinha e como gosta de segurar a faca. Se tiver foto de referência, manda junto.",
              ),
            ),
            coluna(
              texto(
                "2. O orçamento",
                "Te passo valor e prazo. Se fechar, a sua faca entra na fila da oficina.",
              ),
            ),
            coluna(
              texto(
                "3. A forja e o envio",
                "Forjo, afio e monto o cabo. Quando ela fica pronta, embalo e mando pra você.",
              ),
            ),
          ],
        },
      ],
    },
  },
  {
    id: "destaque-faca",
    label: "Destaque de faca",
    descricao: "Foto grande de uma faca, texto e botão para o catálogo.",
    icone: "刃",
    busca: "catálogo produto gyuto vitrine",
    molde: {
      tipo: "colunas",
      campos: { proporcao: "1:1", alinhar: "centro" },
      filhos: [
        coluna({
          tipo: "imagem",
          campos: {
            imagem: "/fotos/gyuto-com-saya-1.jpg",
            alt: "Gyuto com saya de madeira",
            legenda: "",
          },
        }),
        coluna({
          tipo: "cta",
          campos: {
            titulo: "Gyuto",
            texto:
              "A faca de chef, a que mais fica na mão. Lâmina comprida pra fatiar e ponta fina pro trabalho miúdo.",
            botao: "Ver os gyutos",
            link: "/catalogo/gyuto",
          },
        }),
      ],
    },
  },
  {
    id: "whatsapp",
    label: "Contato pelo WhatsApp",
    descricao: "Convite para conversar, com botão que abre o WhatsApp.",
    icone: "☏",
    busca: "contato telefone conversa mensagem",
    molde: {
      tipo: "secao",
      campos: { alinhar: "centro" },
      filhos: [
        {
          tipo: "cta",
          campos: {
            titulo: "Prefere conversar?",
            texto: "Me chama no WhatsApp e conta o que você procura. Quem responde sou eu.",
            botao: "Chamar no WhatsApp",
            // Mesma rota do rodapé: conta o interesse e redireciona ao número do painel.
            link: "/api/interesse/geral",
          },
        },
      ],
    },
  },
];

/** Busca simples: todas as palavras no nome, na descrição ou nas palavras extras (sem acento, sem caixa). */
export function buscarProntos(q: string, lista: readonly Pronto[] = PRONTOS): Pronto[] {
  const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const termos = norm(q).split(/\s+/).filter(Boolean);
  return lista.filter((p) => {
    const alvo = norm(`${p.label} ${p.descricao} ${p.busca}`);
    return termos.every((t) => alvo.includes(t));
  });
}
