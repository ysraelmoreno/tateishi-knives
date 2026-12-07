import type { Knife } from "@/lib/catalog/schema";
import type { PageDefinition } from "@/lib/pages/definition";
import { PortfolioCta, PortfolioPieces, PortfolioTop } from "@/components/pages/portfolio/sections";

/** Dados de fora do builder: as peças do portfólio (vendidas ou marcadas `portfolio`). */
export type PortfolioData = { knives: Knife[] };

// Textos de fábrica = docs/pages/portfolio.
export const portfolioDefinition: PageDefinition<PortfolioData> = {
  page: "portfolio",
  rota: "/portfolio",
  label: "Portfólio",
  seo: {
    title: "Portfólio: facas artesanais já entregues | R. Tateishi",
    description:
      "Facas que já fiz sob medida para cozinheiros e churrasqueiros de todo o Brasil, com a história de cada uma. Encomende a sua.",
  },
  ordemPadrao: ["topo", "pecas", "cta"],
  sections: [
    {
      id: "topo",
      label: "Topo",
      fixa: true, // tem o <h1>
      Component: PortfolioTop,
      fields: [
        { key: "topo.sobretitulo", label: "Sobretítulo", tipo: "texto", padrao: "Portfólio · 作品" },
        { key: "topo.titulo", label: "Título", tipo: "texto", padrao: "Peças que já têm" },
        { key: "topo.destaque", label: "Título: palavra em vermelho", tipo: "texto", padrao: "dono" },
        {
          key: "topo.texto",
          label: "Texto",
          tipo: "textoLongo",
          padrao:
            "Facas que já vendi e encomendas que saíram daqui. Quase todas começaram com uma conversa no WhatsApp: pra quem era, o que ia cortar, que madeira a pessoa queria no cabo.",
        },
      ],
    },
    {
      id: "pecas",
      label: "Peças",
      fixa: true, // lista as facas
      Component: PortfolioPieces,
      fields: [
        { key: "pecas.vazio", label: "Sem resultados", tipo: "texto", padrao: "Nenhuma peça com esses filtros." },
        {
          key: "pecas.semHistoria",
          label: "Texto da peça sem história",
          tipo: "textoLongo",
          padrao: "Saiu da minha bancada em Sorocaba.",
        },
        { key: "pecas.botao", label: "Botão da peça", tipo: "texto", padrao: "Quero uma parecida" },
      ],
    },
    {
      id: "cta",
      label: "Chamada: encomenda",
      Component: PortfolioCta,
      fields: [
        { key: "cta.sobretitulo", label: "Sobretítulo", tipo: "texto", padrao: "Sob encomenda" },
        { key: "cta.titulo", label: "Título", tipo: "texto", padrao: "Gostou de alguma?" },
        {
          key: "cta.texto",
          label: "Texto",
          tipo: "textoLongo",
          padrao:
            "Dá pra fazer uma parecida ou partir dela pra algo seu. Me conta o que você tem em mente que eu respondo pelo WhatsApp com as opções e o valor.",
        },
        { key: "cta.botao", label: "Botão", tipo: "texto", padrao: "Pedir orçamento" },
        { key: "cta.link", label: "Link do botão", tipo: "link", padrao: "/orcamento" },
      ],
    },
  ],
};
