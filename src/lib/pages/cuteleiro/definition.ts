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
    "trajetoria",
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
          "Sou cuteleiro em Sorocaba (SP) e forjo facas à mão desde 2017. Faço facas de cozinha no estilo japonês e facas de churrasco, uma de cada vez. Não pego atalho para entregar mais rápido nem para sair mais barato.",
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
        t("historia.titulo", "Título", "Como começou"),
        tl(
          "historia.texto",
          "Texto (parágrafos separados por linha em branco)",
          "Comecei a forjar facas em 2017. Seja faca de churrasco ou faca japonesa, sempre cuidei das mesmas coisas: a geometria da lâmina, o equilíbrio na mão e um fio que dure.\n\nA oficina continua pequena, e é de propósito. Cada faca é desenhada, forjada, temperada, afiada e encabada na mesma bancada.",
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
          "Tateishi é o sobrenome da minha família e se escreve 立石. O primeiro kanji quer dizer erguer-se, ficar de pé. O segundo quer dizer pedra. Eu gosto da imagem que os dois formam juntos, uma pedra de pé, firme no lugar. É esse nome que vai gravado nas minhas facas.",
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
            ["Uma de cada vez", "Não faço em série. Começo uma faca e só parto para a próxima quando ela está pronta."],
            [
              "Primeiro, cortar bem",
              "Antes de pensar em enfeite, penso na geometria, no equilíbrio e em quanto tempo o fio vai durar. Faca bonita é faca que corta bem.",
            ],
            [
              "Feita para durar",
              "Escolho o aço pelo uso e penso o cabo para aguentar a água da cozinha. Bem cuidada, a faca vai te acompanhar por muitos anos.",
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
          "É em Sorocaba (SP) que o aço vira faca. Forja, tratamento térmico, afiação e cabo, faço tudo na mesma oficina. Não recebo visitas, mas atendo Sorocaba, Votorantim e região pelo WhatsApp e envio para todo o Brasil.",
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
        t("oficina.nota", "Nota", "Fotos ilustrativas de banco de imagens. Substituir por fotos da oficina real."),
      ],
    },
    {
      id: "trajetoria",
      label: "Linha do tempo",
      Component: S.Trajetoria,
      fields: [
        t("trajetoria.numero", "Número", "伍 — 05"),
        t("trajetoria.titulo", "Título", "Linha do tempo"),
        tl("trajetoria.texto", "Texto", "Alguns marcos, de 2017 até hoje."),
        ...items(
          "trajetoria",
          "Marco",
          [
            ["ano", "ano", "texto"],
            ["titulo", "título", "texto"],
            ["texto", "texto", "textoLongo"],
          ],
          // Marcos 2 a 4 vazios = escondidos (Trajetoria pula marco sem ano e título) até o Rafael confirmar (COPY.md #10).
          [
            ["2017", "A primeira forja", "Comecei a forjar facas à mão."],
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
            ["2026", "Hoje", "Lancei o site, com facas prontas e sob encomenda e envio para todo o Brasil."],
          ],
        ),
      ],
    },
    {
      id: "materiais",
      label: "Aços e materiais",
      Component: S.Materiais,
      fields: [
        t("materiais.numero", "Número", "陸 — 06"),
        t("materiais.titulo", "Título", "Aços e materiais"),
        tl(
          "materiais.texto",
          "Texto",
          "Cada aço tem seu temperamento. Escolho junto com você, pensando em como a faca vai ser usada e cuidada.",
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
              "Pegam um fio muito fino e são fáceis de afiar. Pedem para secar logo depois do uso e vão escurecendo com o tempo, ganhando pátina. Eu acho bonito, é a marca do uso.",
              // Listas de aços e cabos vazias até o Rafael confirmar (COPY.md #3, #11).
              "",
            ],
            ["Aços inox", "Dão menos trabalho para cuidar. Bons para quem quer usar todo dia sem preocupação.", ""],
            ["Damasco", "Camadas de dois aços soldadas na forja. O desenho nunca sai igual.", ""],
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
        t("processo.numero", "Número", "漆 — 07"),
        t("processo.titulo", "Título", "O processo, em detalhe"),
        tl(
          "processo.texto",
          "Texto",
          "Da barra de aço à faca pronta são seis etapas, e não pulo nenhuma.",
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
              "Primeiro a gente conversa sobre o uso, a sua mão e o seu jeito de cozinhar. Daí sai um desenho em escala e a escolha do aço.",
              "",
            ],
            [
              "鍛",
              "Forja",
              "Aqueço o aço e martelo até chegar no formato da lâmina.",
              "",
            ],
            [
              "", // 焼 sem fonte confirmada (COPY.md §2): etapa sem kanji
              "Têmpera e revenimento",
              "Faço a normalização, a têmpera e o revenimento com a temperatura controlada, até chegar na dureza certa. Fio firme e lâmina resistente.",
              "",
            ],
            [
              "削",
              "Desbaste e geometria",
              "Vou afinando a lâmina até a espessura certa e acerto o chanfro e a curva. É isso que define como ela corta.",
              "",
            ],
            [
              "研",
              "Afiação",
              "Afio com calma até o fio cortar papel sem esforço. Depois vem o polimento.",
              "",
            ],
            [
              "", // 仕 sozinho não quer dizer acabamento (seria 仕上げ, shiage): etapa sem kanji
              "Cabo e acabamento",
              "Monto o cabo, acerto o equilíbrio e coloco a minha assinatura.",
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
        t("imprensa.numero", "Número", "捌 — 08"),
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
          "Me conta como você cozinha. A gente escolhe junto o formato, o aço e o cabo, e eu vou te mostrando a faca pelo WhatsApp até ela chegar.",
        ),
        t("cta.botao", "Botão", "Pedir orçamento"),
        t("cta.botao2", "Botão 2", "Ver facas prontas"),
      ],
    },
  ],
};
