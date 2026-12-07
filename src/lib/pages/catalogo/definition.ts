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
      "Gyuto, bunka, petty, sujihiki e facas de churrasco feitas à mão, prontas pra enviar. Veja aço, medidas e preço e me chame no WhatsApp.",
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
          padrao: "Facas japonesas e de churrasco, feitas à mão",
        },
        { key: "topo.titulo", label: "Título", tipo: "texto", padrao: "Catálogo" },
        { key: "topo.kanji", label: "Kanji", tipo: "texto", padrao: "刃物" },
        {
          key: "topo.texto",
          label: "Texto",
          tipo: "textoLongo",
          padrao:
            "Aqui estão as facas que tenho prontas e os modelos que faço sob encomenda. Em cada uma você vê o aço, as medidas e o cabo. Se quiser mais foto ou tiver dúvida, me chama.",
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
          padrao: "Nada com esses filtros",
        },
        {
          key: "grade.vazio.texto",
          label: "Sem resultados: texto",
          tipo: "textoLongo",
          padrao:
            "Agora não tenho nenhuma pronta assim. Mas faço sob encomenda, do formato, aço e cabo que você quiser.",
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
        { key: "cta.titulo", label: "Título", tipo: "texto", padrao: "Não achou o que queria?" },
        {
          key: "cta.texto",
          label: "Texto",
          tipo: "textoLongo",
          padrao:
            "Me conta como você cozinha. Eu desenho, a gente escolhe o aço junto e eu forjo a sua.",
        },
        { key: "cta.botao", label: "Botão", tipo: "texto", padrao: "Pedir um orçamento" },
        { key: "cta.link", label: "Link do botão", tipo: "link", padrao: "/orcamento" },
      ],
    },
  ],
};
