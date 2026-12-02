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
          "Cuteleiro em Sorocaba (SP), forja à mão desde 2017 facas de cozinha de inspiração japonesa e facas de churrasco, uma de cada vez. Shokunin katagi é o temperamento do artesão japonês: não aceitar atalho por pressa nem por preço. É essa a régua da oficina.",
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
          "A R. Tateishi forja facas à mão desde 2017. Do churrasco à cozinha de inspiração japonesa, o rigor é o mesmo: geometria, equilíbrio e fio.\n\nA oficina segue pequena de propósito. Cada faca é desenhada, forjada, temperada, afiada e encabada na mesma bancada.",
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
          "Tateishi, o sobrenome da família, se escreve 立石: o kanji de erguer-se, ficar de pé, ao lado do kanji de pedra. Gostamos da imagem que os dois formam juntos: uma pedra de pé, firme no lugar. É o nome que assina cada faca.",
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
            [
              "Feita para durar",
              "Aço escolhido para o uso e cabo pensado para a água da cozinha. Bem cuidada, a faca acompanha você por muitos anos.",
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
          "É em Sorocaba (SP) que o aço vira faca: forja, tratamento térmico, afiação e cabo, tudo na mesma oficina. A oficina não recebe visitas; atendemos Sorocaba, Votorantim e região pelo WhatsApp e enviamos para todo o Brasil.",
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
        tl("trajetoria.texto", "Texto", "Os marcos da oficina, de 2017 até aqui."),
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
            ["2017", "Começa a forja", "Rafael começa a forjar facas à mão."],
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
            ["2026", "Hoje", "Site próprio, peças prontas e sob encomenda, envio para todo o Brasil."],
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
              "Fio muito agudo e fácil de afiar. Pedem secar logo após o uso e escurecem com o tempo, criando pátina. Wabi-sabi é a estética japonesa que vê beleza no que o tempo marca.",
              // Listas de aços e cabos vazias até o Rafael confirmar (COPY.md #3, #11).
              "",
            ],
            ["Aços inox", "Menos manutenção, ótimos para o dia a dia na cozinha.", ""],
            ["Damasco", "Camadas de dois aços soldadas na forja. Cada desenho é único.", ""],
            [
              "Cabos",
              "Madeiras estabilizadas para não rachar nem inchar com a água.",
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
          "Da barra de aço à faca pronta: seis etapas, as mesmas mãos e nenhum atalho.",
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
              "",
            ],
            [
              "鍛",
              "Forja",
              "O aço é aquecido e martelado até ganhar a forma da lâmina, alinhando a estrutura do metal ao longo do perfil.",
              "",
            ],
            [
              "", // 焼 sem fonte confirmada (COPY.md §2): etapa sem kanji
              "Têmpera e revenimento",
              "Normalização, têmpera e revenimento controlados para chegar à dureza certa: firme no fio, tenaz no corpo.",
              "",
            ],
            [
              "削",
              "Desbaste e geometria",
              "A lâmina é afinada até a espessura certa, com o chanfro e a curvatura que definem como ela corta.",
              "",
            ],
            [
              "研",
              "Afiação",
              "Afiação progressiva até o fio cortar papel sem esforço. Por fim, o polimento.",
              "",
            ],
            [
              "", // 仕 sozinho não quer dizer acabamento (seria 仕上げ, shiage): etapa sem kanji
              "Cabo e acabamento",
              "Cabo, ajuste fino do equilíbrio e a assinatura do cuteleiro.",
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
          "Conte como você cozinha. A gente escolhe junto o perfil, o aço e o cabo, e você acompanha a peça pelo WhatsApp até a entrega.",
        ),
        t("cta.botao", "Botão", "Pedir orçamento"),
        t("cta.botao2", "Botão 2", "Ver facas prontas"),
      ],
    },
  ],
};
