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
      "Rafael Tateishi forja facas japonesas e de churrasco à mão em sua oficina em Sorocaba (SP). Encomendas para todo o Brasil.",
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
  sections: [
    {
      id: "abertura",
      label: "Abertura",
      fixa: true, // tem o <h1>
      Component: S.Abertura,
      fields: [
        t("abertura.sobretitulo", "Sobretítulo", "O cuteleiro"),
        t("abertura.titulo", "Nome", "Rafael Tateishi"),
        tl(
          "abertura.texto",
          "Apresentação",
          "Cuteleiro brasileiro, forja facas de cozinha de inspiração japonesa e lâminas de churrasco, uma de cada vez, numa oficina pequena em Sorocaba (SP), onde cada peça passa pelas mesmas mãos do começo ao fim.",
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
        t("historia.titulo", "Título", "A história"),
        tl(
          "historia.texto",
          "Texto (parágrafos separados por linha em branco)",
          "Tudo começou com uma faca de churrasco feita no quintal, com uma lima velha, um maçarico e muita teimosia. A primeira lâmina entortou na têmpera; a segunda cortou.\n\nCom o tempo, a curiosidade levou aos livros, às feiras e aos cuteleiros mais experientes. Veio o encanto pela cutelaria japonesa: geometrias finas, aços duros e a ideia de que uma faca boa é aquela que desaparece na mão.\n\nHoje a oficina segue pequena de propósito. Cada faca é desenhada, forjada, temperada, afiada e encabada pela mesma pessoa, e sai com o nome 立石 gravado na lâmina.",
        ),
      ],
    },
    {
      id: "nome",
      label: "O nome",
      Component: S.Nome,
      fields: [
        t("nome.numero", "Número", "弐 — 02"),
        t("nome.titulo", "Título", "立石, a pedra que se ergue"),
        t("nome.glifo1.leitura", "1º kanji: leitura", "tate / tatsu"),
        t("nome.glifo1.sentido", "1º kanji: sentido", "erguer-se, ficar de pé"),
        t("nome.glifo2.leitura", "2º kanji: leitura", "ishi"),
        t("nome.glifo2.sentido", "2º kanji: sentido", "pedra"),
        tl(
          "nome.texto",
          "Texto",
          "Tateishi, o sobrenome da família, se escreve 立石: “pedra em pé”. É a pedra firme no meio do caminho, que não sai do lugar, e é também a pedra de afiar, sem a qual nenhum fio existe. Essa é a marca gravada em cada lâmina.",
        ),
      ],
    },
    {
      id: "filosofia",
      label: "Filosofia de trabalho",
      Component: S.Filosofia,
      fields: [
        t("filosofia.numero", "Número", "参 — 03"),
        t("filosofia.titulo", "Título", "Filosofia de trabalho"),
        tl("filosofia.texto", "Texto", "Três ideias que guiam cada peça que sai da bancada."),
        ...items(
          "filosofia",
          "Princípio",
          [
            ["titulo", "título", "texto"],
            ["texto", "texto", "textoLongo"],
          ],
          [
            ["Uma de cada vez", "Nada de produção em série. Cada faca tem começo, meio e fim antes da próxima começar."],
            [
              "Função antes de enfeite",
              "Geometria, equilíbrio e retenção de fio vêm primeiro. A beleza vem do que funciona bem.",
            ],
            ["Para a vida toda", "Aços escolhidos para durar, cabos estabilizados e afiação garantida para quem compra."],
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
          "Uma bigorna, uma forja a gás, pedras de afiar e muita luz natural, em Sorocaba (SP). É ali que o aço vira faca. Atendemos a região de Sorocaba e enviamos para todo o Brasil.",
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
        tl("trajetoria.texto", "Texto", "Os marcos da oficina, do quintal até aqui."),
        ...items(
          "trajetoria",
          "Marco",
          [
            ["ano", "ano", "texto"],
            ["titulo", "título", "texto"],
            ["texto", "texto", "textoLongo"],
          ],
          [
            ["2014", "A primeira faca", "Uma faca de churrasco feita no quintal, de uma lima reaproveitada."],
            ["2016", "A primeira forja", "Forja a gás montada em casa e os primeiros aços carbono comprados."],
            [
              "2019",
              "Encontro com a cutelaria japonesa",
              "Estudo de geometrias, tratamento térmico e afiação em pedras d’água.",
            ],
            ["2022", "Nasce a R. Tateishi", "A marca 立石 passa a ser gravada nas lâminas e as encomendas ganham fila."],
            ["2026", "Hoje", "Catálogo próprio, peças sob encomenda e envio para todo o Brasil."],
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
          "Cada aço tem um temperamento. A escolha depende de como a faca vai ser usada e cuidada.",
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
              "Fio muito agudo e fácil de afiar. Pedem secar logo após o uso e criam pátina com o tempo.",
              "Aogami #2 | 61–63 HRC\n1095 | 60–62 HRC\n52100 | 60–62 HRC\n5160 | 57–59 HRC · churrasco e campo",
            ],
            ["Aços inox", "Menos manutenção, ótimos para o dia a dia na cozinha.", "AEB-L | 60–62 HRC\nVG-10 | 59–61 HRC"],
            ["Damasco", "Camadas de dois aços soldadas na forja. Cada desenho é único.", "1095 / 15N20 | 58–60 HRC"],
            [
              "Cabos",
              "Madeiras estabilizadas para não rachar nem inchar com a água.",
              "Madeiras brasileiras | estabilizadas em resina\nÉbano e búfalo | cabos estilo japonês (wa)\nMicarta e G10 | facas de campo",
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
          "Da barra de aço à faca pronta: dezenas de horas, seis etapas e nenhum atalho.",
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
              "Conversa sobre o uso, a mão e o estilo de quem vai cozinhar. Sai um desenho em escala e a escolha do aço.",
              "1 a 3 dias",
            ],
            [
              "鍛",
              "Forja",
              "O aço é aquecido e martelado até ganhar a forma da lâmina, alinhando a estrutura do metal ao longo do perfil.",
              "4 a 8 horas",
            ],
            [
              "焼",
              "Têmpera e revenimento",
              "Normalização, têmpera em óleo e revenimento controlado para chegar à dureza ideal: firme no fio, tenaz no corpo.",
              "1 dia",
            ],
            [
              "削",
              "Desbaste e geometria",
              "A lâmina é afinada até a espessura certa, com o chanfro e a curvatura que definem como ela corta.",
              "6 a 10 horas",
            ],
            [
              "研",
              "Afiação",
              "Pedras d’água de granulação progressiva, até o fio cortar papel sem esforço. Por fim, o polimento.",
              "2 a 4 horas",
            ],
            [
              "仕",
              "Cabo e acabamento",
              "Cabo em madeira estabilizada, ajuste fino do equilíbrio e a gravação de 立石 na lâmina.",
              "1 a 2 dias",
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
        tl("imprensa.texto", "Texto", "Onde a R. Tateishi já esteve e onde vai estar."),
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
          "Conte como você cozinha. A gente escolhe junto o perfil, o aço e o cabo, e você acompanha cada etapa por fotos.",
        ),
        t("cta.botao", "Botão", "Pedir orçamento"),
        t("cta.botao2", "Botão 2", "Ver facas prontas"),
      ],
    },
  ],
};
