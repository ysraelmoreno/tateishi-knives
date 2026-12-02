import type { Knife } from "@/lib/catalog/schema";
import type { PageDefinition } from "@/lib/pages/definition";
import { CatalogCta, CatalogGrid, CatalogTop } from "@/components/pages/catalogo/sections";

/** Dados de fora do builder: as facas do catálogo (publicadas e não vendidas). */
export type CatalogData = { knives: Knife[] };

// Textos de fábrica = docs/pages/catalogo. A CTA reaproveita o texto do estado vazio do protótipo.
export const catalogoDefinition: PageDefinition<CatalogData> = {
  page: "catalogo",
  rota: "/catalogo",
  label: "Catálogo",
  seo: {
    title: "Catálogo de facas japonesas artesanais | R. Tateishi",
    description:
      "Gyuto, santoku, nakiri, petty e facas de churrasco artesanais, prontas para entrega. Veja aço, medidas e preço e fale no WhatsApp.",
  },
  ordemPadrao: ["topo", "grade", "cta"],
  sections: [
    {
      id: "topo",
      label: "Topo",
      fixa: true, // tem o <h1>
      Component: CatalogTop,
      fields: [
        {
          key: "topo.sobretitulo",
          label: "Sobretítulo",
          tipo: "texto",
          padrao: "Facas forjadas à mão",
        },
        { key: "topo.titulo", label: "Título", tipo: "texto", padrao: "Catálogo" },
        { key: "topo.kanji", label: "Kanji", tipo: "texto", padrao: "刃物" },
        {
          key: "topo.texto",
          label: "Texto",
          tipo: "textoLongo",
          padrao:
            "Peças prontas para envio e modelos feitos sob encomenda. Cada faca é única: o acabamento e o desenho do aço variam de uma para outra.",
        },
      ],
    },
    {
      id: "grade",
      label: "Facas e filtros",
      fixa: true, // lista as facas
      Component: CatalogGrid,
      fields: [
        {
          key: "grade.vazio.titulo",
          label: "Sem resultados: título",
          tipo: "texto",
          padrao: "Nenhuma faca com esses filtros",
        },
        {
          key: "grade.vazio.texto",
          label: "Sem resultados: texto",
          tipo: "textoLongo",
          padrao:
            "Não achou o que procura? Cada peça pode ser feita sob medida: escolha o tipo, o aço e o cabo.",
        },
        {
          key: "grade.vazio.botao",
          label: "Sem resultados: botão",
          tipo: "texto",
          padrao: "Pedir um orçamento",
        },
      ],
    },
    {
      id: "cta",
      label: "Chamada: sob encomenda",
      Component: CatalogCta,
      fields: [
        { key: "cta.sobretitulo", label: "Sobretítulo", tipo: "texto", padrao: "Sob encomenda" },
        { key: "cta.titulo", label: "Título", tipo: "texto", padrao: "Não achou o que procura?" },
        {
          key: "cta.texto",
          label: "Texto",
          tipo: "textoLongo",
          padrao: "Cada peça pode ser feita sob medida: escolha o tipo, o aço e o cabo.",
        },
        { key: "cta.botao", label: "Botão", tipo: "texto", padrao: "Pedir um orçamento" },
        { key: "cta.link", label: "Link do botão", tipo: "link", padrao: "/orcamento" },
      ],
    },
  ],
};
