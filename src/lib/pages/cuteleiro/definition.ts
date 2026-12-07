import type { FieldType } from "@/lib/pages/blocks";
import type { FieldDef, PageDefinition } from "@/lib/pages/definition";
import * as S from "@/components/pages/cuteleiro/sections";

const f = (key: string, label: string, tipo: FieldType, padrao: string): FieldDef => ({
  key,
  label,
  tipo,
  padrao,
});
const t = (key: string, label: string, padrao: string) => f(key, label, "texto", padrao);
const tl = (key: string, label: string, padrao: string) => f(key, label, "textoLongo", padrao);

/** Itens repetidos (princípios, marcos, etapas…): keys `<prefixo>.<n>.<campo>`, n a partir de 1. */
const items = (prefix: string, label: string, cols: [string, string, FieldType][], rows: string[][]) =>
  rows.flatMap((row, i) =>
    cols.map(([campo, nome, tipo], j) => f(`${prefix}.${i + 1}.${campo}`, `${label} ${i + 1}: ${nome}`, tipo, row[j])),
  );

// Textos e fotos de fábrica = docs/pages/cuteleiro (fotos do seed em /fotos). A página não lista facas: data = null.
export const cuteleiroDefinition: PageDefinition<null> = {
  page: "cuteleiro",
  rota: "/cuteleiro",
  label: "O cuteleiro",
  seo: {
    title: "Rafael Tateishi, cuteleiro em Sorocaba (SP) | R. Tateishi",
    description:
      "Sou o Rafael Tateishi e forjo à mão facas de cozinha no estilo japonês e facas de churrasco, na minha oficina em Sorocaba (SP). Envio para todo o Brasil.",
  },
  ordemPadrao: [
    "abertura",
    "historia",
    "nome",
    "filosofia",
    "oficina",
    "materiais",
    "processo",
    "imprensa",
    "cta",
  ],
  // Imprensa sem itens reais ainda (COPY.md #17): oculta de fábrica.
  ocultasPadrao: ["imprensa"],
  sections: [
    {
      id: "abertura",
      label: "Abertura",
      fixa: true, // tem o <h1>
      Component: S.Abertura,
      fields: [
        t("abertura.sobretitulo", "Sobretítulo", "O cuteleiro · 職人"),
        t("abertura.titulo", "Nome", "Rafael Tateishi"),
        tl(
          "abertura.texto",
          "Apresentação",
          "Sou o Rafael. Forjo facas desde 2017 numa oficina pequena em Sorocaba, no interior de São Paulo. Faço faca de cozinha no estilo japonês e faca de churrasco, e cada uma passa inteira pela minha mão.",
        ),
        t("abertura.botao", "Botão", "Encomendar uma faca"),
        t("abertura.botao2", "Botão 2", "Ver o processo"),
        f("abertura.foto", "Foto", "imagem", "/fotos/cuteleiro.jpg"),
        t("abertura.alt", "Descrição da foto (alt)", "Ferreiro de avental de couro martelando aço incandescente na bigorna"),
      ],
    },
    {
      id: "historia",
      label: "A história",
      Component: S.Historia,
      fields: [
        t("historia.numero", "Número", "壱 — 01"),
        t("historia.titulo", "Título", "Desde 2017"),
        tl(
          "historia.texto",
          "Texto (parágrafos separados por linha em branco)",
          "Forjei minha primeira faca em 2017. De lá pra cá fui aprendendo, errando e ajustando, e ainda aprendo alguma coisa a cada faca.\n\nA oficina continua pequena, e eu gosto assim. Dá pra conversar com quem vai usar a faca e fazer do jeito que a pessoa precisa, sem linha de produção no meio.",
        ),
      ],
    },
    {
      id: "nome",
      label: "O nome",
      Component: S.Nome,
      fields: [
        t("nome.numero", "Número", "弐 — 02"),
        t("nome.titulo", "Título", "立石, o nome da família"),
        t("nome.glifo1.leitura", "1º kanji: leitura", "tate (tatsu, tateru)"),
        t("nome.glifo1.sentido", "1º kanji: sentido", "erguer-se, ficar de pé"),
        t("nome.glifo2.leitura", "2º kanji: leitura", "ishi"),
        t("nome.glifo2.sentido", "2º kanji: sentido", "pedra"),
        tl(
          "nome.texto",
          "Texto",
          "Tateishi é o sobrenome da minha família. Em japonês se escreve 立石: o primeiro kanji é erguer-se, ficar de pé, e o segundo é pedra. Eu gosto da imagem de uma pedra de pé, parada no lugar. É o que vai gravado em toda faca que eu faço.",
        ),
      ],
    },
    {
      id: "filosofia",
      label: "Filosofia de trabalho",
      Component: S.Filosofia,
      fields: [
        t("filosofia.numero", "Número", "参 — 03"),
        t("filosofia.titulo", "Título", "Como eu trabalho"),
        tl("filosofia.texto", "Texto", "Três coisas de que eu não abro mão."),
        ...items(
          "filosofia",
          "Princípio",
          [
            ["titulo", "título", "texto"],
            ["texto", "texto", "textoLongo"],
          ],
          [
            ["Uma de cada vez", "Não faço em série. Começo uma faca e só pego a próxima quando ela está pronta."],
            [
              "Primeiro, cortar bem",
              "Acabamento bonito é bom, mas o que eu quero é que você pegue a faca e ela corte como tem que cortar. Por isso geometria e equilíbrio vêm antes de qualquer detalhe.",
            ],
            [
              "Feita para durar",
              "Escolho o aço pensando no uso e faço o cabo pra aguentar pia e água. Cuidando direitinho, a faca te acompanha por muitos anos.",
            ],
          ],
        ),
      ],
    },
    {
      id: "oficina",
      label: "A oficina",
      Component: S.Oficina,
      fields: [
        t("oficina.numero", "Número", "肆 — 04"),
        t("oficina.titulo", "Título", "A oficina"),
        tl(
          "oficina.texto",
          "Texto",
          "Fica em Sorocaba (SP). É lá que eu forjo, tempero, afio e encabo tudo. Não recebo visita, mas atendo pelo WhatsApp quem é de Sorocaba, Votorantim e região, e mando faca pra qualquer canto do Brasil.",
        ),
        ...items(
          "oficina",
          "Foto",
          [
            ["foto", "imagem", "imagem"],
            ["alt", "descrição (alt)", "texto"],
            ["legenda", "legenda", "texto"],
          ],
          [
            [
              "/fotos/oficina.jpg",
              "Oficina com luz de fim de tarde entrando pela janela e o ferreiro na bigorna",
              "A bancada no fim da tarde",
            ],
            ["/fotos/bigorna.jpg", "Bigorna, martelo e barras de aço", "Bigorna e martelos"],
            ["/fotos/forja.jpg", "Martelo batendo em aço incandescente", "O aço na forja"],
          ],
        ),
        t("oficina.nota", "Nota abaixo das fotos (vazia = escondida)", ""),
      ],
    },
    {
      id: "materiais",
      label: "Aços e materiais",
      Component: S.Materiais,
      fields: [
        t("materiais.numero", "Número", "伍 — 05"),
        t("materiais.titulo", "Título", "Aços e materiais"),
        tl(
          "materiais.texto",
          "Texto",
          "Na hora do orçamento a gente escolhe o aço junto. Depende de como você vai usar a faca e de quanto cuidado quer ter com ela.",
        ),
        ...items(
          "materiais",
          "Grupo",
          [
            ["titulo", "título", "texto"],
            ["texto", "texto", "textoLongo"],
            ["lista", "itens (um por linha: nome | detalhe)", "textoLongo"],
          ],
          [
            [
              "Aços carbono",
              "Pegam um fio muito fino e são fáceis de afiar. Pedem pra secar logo depois de usar e vão escurecendo com o tempo, a tal da pátina. Eu acho bonito, mostra que a faca é usada.",
              // Listas de aços e cabos vazias até o Rafael confirmar (COPY.md #3, #11).
              "",
            ],
            ["Aços inox", "Dão menos trabalho. Bons pra quem quer usar todo dia sem ficar se preocupando.", ""],
            ["Damasco", "Camadas de dois aços soldadas na forja. O desenho que aparece na lâmina nunca sai igual.", ""],
            [
              "Cabos",
              "Uso madeira estabilizada, que não racha nem incha com a água.",
              "",
            ],
          ],
        ),
      ],
    },
    {
      id: "processo",
      label: "O processo, em detalhe",
      Component: S.Processo,
      fields: [
        t("processo.numero", "Número", "陸 — 06"),
        t("processo.titulo", "Título", "O processo, em detalhe"),
        tl(
          "processo.texto",
          "Texto",
          "O passo a passo completo, do jeito que acontece na bancada.",
        ),
        f("processo.foto", "Foto", "imagem", "/fotos/forja.jpg"),
        t("processo.alt", "Descrição da foto (alt)", "Martelo batendo em aço incandescente sobre a bigorna, com faíscas"),
        ...items(
          "processo",
          "Etapa",
          [
            ["kanji", "kanji", "texto"],
            ["titulo", "título", "texto"],
            ["texto", "texto", "textoLongo"],
            ["tempo", "tempo", "texto"],
          ],
          [
            [
              "図",
              "Desenho e escolha do aço",
              "Primeiro a gente conversa: o que você cozinha, o tamanho da sua mão, se gosta de faca leve ou pesada. Daí eu faço um desenho em escala e escolho o aço.",
              "",
            ],
            [
              "鍛",
              "Forja",
              "Aqueço o aço até ficar laranja e martelo até aparecer o formato da lâmina.",
              "",
            ],
            [
              "", // 焼 sem fonte confirmada (COPY.md §2): etapa sem kanji
              "Têmpera e revenimento",
              "Normalização, têmpera e revenimento, com a temperatura controlada. É aqui que a faca ganha a dureza que vai segurar o fio sem lascar.",
              "",
            ],
            [
              "削",
              "Desbaste e geometria",
              "Vou afinando a lâmina e acertando o chanfro e a curva. É o que decide se ela entra no alimento ou empurra.",
              "",
            ],
            [
              "研",
              "Afiação",
              "Afio sem pressa, testo o fio e só depois dou o polimento.",
              "",
            ],
            [
              "", // 仕 sozinho não quer dizer acabamento (seria 仕上げ, shiage): etapa sem kanji
              "Cabo e acabamento",
              "Monto o cabo, acerto o equilíbrio na mão e gravo o 立石 na lâmina.",
              "",
            ],
          ],
        ),
      ],
    },
    {
      id: "imprensa",
      label: "Imprensa, eventos e feiras",
      Component: S.Imprensa,
      fields: [
        t("imprensa.numero", "Número", "漆 — 07"),
        t("imprensa.titulo", "Título", "Imprensa, eventos e feiras"),
        tl("imprensa.texto", "Texto", "Onde já estive e onde vou estar."),
        ...items(
          "imprensa",
          "Item",
          [
            ["tag", "tipo", "texto"],
            ["titulo", "título", "texto"],
            ["texto", "local e data", "texto"],
          ],
          [
            ["Feira", "Nome da feira de cutelaria", "Cidade · mês/ano"],
            ["Imprensa", "Título da matéria ou entrevista", "Veículo · mês/ano"],
            ["Evento", "Workshop, jantar ou exposição", "Local · mês/ano"],
          ],
        ),
      ],
    },
    {
      id: "cta",
      label: "Chamada: sob encomenda",
      Component: S.Cta,
      fields: [
        t("cta.sobretitulo", "Sobretítulo", "Sob encomenda"),
        t("cta.titulo", "Título", "Vamos desenhar a sua faca?"),
        tl(
          "cta.texto",
          "Texto",
          "Me conta como você cozinha. A gente escolhe junto o formato, o aço e o cabo, e eu vou te mandando foto pelo WhatsApp enquanto ela fica pronta.",
        ),
        t("cta.botao", "Botão", "Pedir orçamento"),
        t("cta.botao2", "Botão 2", "Ver facas prontas"),
      ],
    },
  ],
};
