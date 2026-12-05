// Home do page builder: seções, keys e valores de fábrica de docs/pages/opcao-2-washi/index.html
// (mesmas keys e ordem do schema() do protótipo; conferido em PageRenderer.test.tsx).
import { Categorias } from "@/components/pages/home/sections/Categorias";
import { Cta } from "@/components/pages/home/sections/Cta";
import { Destaques } from "@/components/pages/home/sections/Destaques";
import { Galeria } from "@/components/pages/home/sections/Galeria";
import { Guia } from "@/components/pages/home/sections/Guia";
import { Hero } from "@/components/pages/home/sections/Hero";
import { Processo } from "@/components/pages/home/sections/Processo";
import { Sobre } from "@/components/pages/home/sections/Sobre";
import { FOOTER_DEFAULTS } from "@/components/site/Footer";
import type { KnifeCardData } from "@/components/site/KnifeCard";
import type { FieldType } from "@/lib/pages/blocks";
import type { FieldDef, PageDefinition } from "@/lib/pages/definition";

export type HomeData = { featured: KnifeCardData[] };

const f = (key: string, label: string, tipo: FieldType, padrao: string): FieldDef => ({
  key,
  label,
  tipo,
  padrao,
});
const img = (key: string, label: string, src: string, alt: string) => [
  f(key, label, "imagem", src),
  f(`${key}.alt`, `${label} — descrição (alt)`, "texto", alt),
];
const btn = (
  key: string,
  label: string,
  href: string,
  texto: string,
  labelTexto = "Texto do link",
) => [
  f(`${key}.link`, `${label} — link`, "link", href),
  f(`${key}.texto`, labelTexto, "texto", texto),
];

const hero: FieldDef[] = [
  f("hero.sobretitulo", "Sobretítulo", "texto", "Cutelaria artesanal · Sorocaba (SP)"),
  f("hero.titulo", "Título — linha 1", "texto", "Forjo e afio"),
  f("hero.titulo2", "Título — linha 2", "texto", "cada faca"),
  f("hero.destaque", "Título — palavra em vermelho (o ponto final já entra sozinho)", "texto", "à mão"),
  f(
    "hero.texto",
    "Texto de apresentação",
    "textoLongo",
    "Faço facas de cozinha no estilo japonês e facas de churrasco na minha oficina em Sorocaba. Desde 2017 é assim: pego a barra de aço, levo para a forja e só largo quando a faca está afiada, com cabo e pronta para cortar.",
  ),
  ...btn("hero.botao1", "Botão 1", "#facas", "Ver as facas", "Botão 1 — texto"),
  ...btn("hero.botao2", "Botão 2", "/orcamento", "Encomendar a sua", "Botão 2 — texto"),
  ...(
    [
      // ponytail: 2017 = início da forja (bio do Instagram); a dureza sem confirmação do Rafael sai.
      ["2017", "comecei a forjar"],
      ["100%", "feitas à mão"],
      ["1/1", "nenhuma sai igual"],
    ] as const
  ).flatMap(([n, legenda], i) => [
    f(`hero.numero${i + 1}`, `Número ${i + 1}`, "texto", n),
    f(`hero.numero${i + 1}.legenda`, `Número ${i + 1} — legenda`, "texto", legenda),
  ]),
  ...img(
    "hero.foto",
    "Foto principal",
    "/fotos/gyuto-com-saya-1.jpg",
    "Gyuto kurouchi R. Tateishi com saya de madeira, sobre tábua",
  ),
];

const CATS = [
  ["Facas japonesas", "Gyuto, bunka, petty, sujihiki e yanagiba"],
  ["Gyuto", "A faca de chef, a que mais fica na mão"],
  ["Bunka", "Lâmina larga e ponta reta, para o dia a dia"],
  ["Facas de churrasco", "Para limpar, porcionar e servir na tábua"],
  ["Sob encomenda", "Do jeito que você imaginar →"],
];
const categorias: FieldDef[] = [
  f("categorias.titulo", "Título", "texto", "Que faca você procura?"),
  f(
    "categorias.texto",
    "Texto",
    "textoLongo",
    "Cada formato de lâmina nasceu para um trabalho. Comece pelo que você mais corta, na cozinha ou na churrasqueira. Se não achar o que quer, eu faço.",
  ),
  ...CATS.flatMap(([nome, texto], i) => [
    f(`categorias.cat${i + 1}.nome`, `Categoria ${i + 1} — nome`, "texto", nome),
    f(`categorias.cat${i + 1}.texto`, `Categoria ${i + 1} — descrição`, "texto", texto),
  ]),
];

const destaques: FieldDef[] = [
  f("destaques.titulo", "Título", "texto", "Saídas da bancada"),
  f(
    "destaques.texto",
    "Texto",
    "textoLongo",
    "Facas prontas para enviar ou que acabei de terminar. Como faço tudo à mão, nenhuma sai igual a outra. O desenho do aço e o acabamento sempre mudam um pouco.",
  ),
];

const PASSOS = [
  [
    "Forja",
    "Aqueço o aço e vou martelando até chegar no formato da lâmina. É aqui que a faca começa a ter cara de faca.",
  ],
  [
    "Tratamento térmico",
    "Faço a têmpera e o revenimento com a temperatura sob controle. É o que deixa o fio duro e a lâmina resistente, sem ficar quebradiça.",
  ],
  [
    "Afiação",
    "Desbasto, afio e dou o polimento. Só considero pronta quando o fio corta papel sem forçar.",
  ],
  ["Cabo e acabamento", "Monto o cabo, acerto o equilíbrio na mão e coloco a minha marca."],
];
const processo: FieldDef[] = [
  f("processo.titulo", "Título", "texto", "Como eu faço"),
  f(
    "processo.texto",
    "Texto",
    "textoLongo",
    "São quatro etapas e passo por todas elas em cada faca. Nada sai de máquina pronto, e nenhuma faca vai embora daqui antes de estar do jeito que eu quero.",
  ),
  ...img(
    "processo.foto",
    "Foto do processo",
    "/fotos/forja.jpg",
    "Martelo batendo em aço incandescente sobre a bigorna, com faíscas",
  ),
  ...PASSOS.flatMap(([titulo, texto], i) => [
    f(`processo.passo${i + 1}.titulo`, `Passo ${i + 1} — título`, "texto", titulo),
    f(`processo.passo${i + 1}.texto`, `Passo ${i + 1} — texto`, "textoLongo", texto),
  ]),
  f("processo.link", "Link — processo completo", "link", "/cuteleiro#processo"),
  f("processo.link.texto", "Texto do link", "texto", "Ver o processo completo"),
];

const sobre: FieldDef[] = [
  ...img(
    "sobre.foto",
    "Foto do cuteleiro",
    "/fotos/cuteleiro.jpg",
    "Ferreiro de avental de couro martelando aço incandescente na bigorna",
  ),
  f("sobre.sobretitulo", "Sobretítulo", "texto", "O cuteleiro"),
  f("sobre.titulo", "Título", "texto", "Prazer, sou o Rafael."),
  // ponytail: citação vazia até o Rafael confirmar uma frase dele (COPY.md #5); o Sobre esconde o bloco vazio.
  f("sobre.citacao", "Citação", "textoLongo", ""),
  f(
    "sobre.texto1",
    "Parágrafo 1",
    "textoLongo",
    "Comecei a forjar em 2017 e nunca mais parei. Faço facas de churrasco e facas de cozinha no estilo japonês, e levo o mesmo cuidado para as duas: geometria certa, equilíbrio na mão e um fio que dura. Trabalho na minha oficina em Sorocaba (SP), uma faca de cada vez.",
  ),
  f("sobre.link", "Link — conheça o cuteleiro", "link", "/cuteleiro"),
  f("sobre.link.texto", "Texto do link", "texto", "Mais sobre mim e a oficina"),
  f("sobre.assinatura", "Assinatura — nome", "texto", "Rafael Tateishi"),
  f("sobre.cargo", "Assinatura — cargo", "texto", "Cuteleiro"),
];

const FOTOS = [
  ["bunka-detalhe-kurouchi-kanji", "Kurouchi e o kanji 立石 na lâmina"],
  ["yanagiba-conjunto-nas-sayas", "Yanagibas nas sayas de madeira"],
  ["sujihiki-com-saya-2", "Sujihiki e saya de madeira escura"],
  ["petty-conjunto-2", "Conjunto de facas petty"],
  ["gyuto-k-tip-detalhe-cabo", "Cabo octogonal da gyuto k-tip"],
  ["gyuto-na-caixa", "Gyuto na caixa, pronta para a entrega"],
];
const galeria: FieldDef[] = [
  f("galeria.titulo", "Título", "texto", "Peças com dono"),
  f(
    "galeria.texto",
    "Texto",
    "textoLongo",
    "Algumas facas que já saíram daqui para a cozinha e a churrasqueira de outras pessoas. No portfólio eu conto a história de cada uma.",
  ),
  ...FOTOS.flatMap(([arquivo, texto], i) => {
    const label = i === 3 ? "Foto 4 (larga)" : `Foto ${i + 1}`;
    return [
      ...img(`galeria.foto${i + 1}`, label, `/fotos/${arquivo}.jpg`, texto),
      f(`galeria.foto${i + 1}.legenda`, `Foto ${i + 1} — legenda`, "texto", texto),
    ];
  }),
  f("galeria.link", "Link — ver portfólio", "link", "/portfolio"),
  f("galeria.link.texto", "Texto do link", "texto", "Ver o portfólio"),
];

const GUIA = [
  [
    "Cozinho muito e gosto de precisão",
    "Gyuto",
    "É a faca de chef dos japoneses. Lâmina longa, que vai bem do picado fino ao corte grande. Se for para ter uma faca só, eu começaria por ela.",
    "210–240 mm",
  ],
  [
    "Quero uma faca para o dia a dia",
    "Bunka",
    "Lâmina larga e ponta reta, angulada. Pica legume, corta carne e ainda ajuda a levar tudo da tábua para a panela.",
    "165–180 mm",
  ],
  [
    "Trabalhos pequenos e detalhes",
    "Petty",
    "Pequena e leve, para fruta, erva, descascar e limpar uma peça. Faz par com a gyuto.",
    "120–150 mm",
  ],
  [
    "Fatiar carne e peixe",
    "Sujihiki",
    "Lâmina longa e estreita, para atravessar a peça de uma vez, sem serrar. A fatia sai lisa e o suco fica na carne.",
    "240–300 mm",
  ],
  [
    "Fogo e brasa",
    "Churrasco",
    "Faca robusta para desossar, porcionar e servir. Faço com um aço que aguenta o tranco da tábua.",
    "150–250 mm",
  ],
];
const guia: FieldDef[] = [
  f("guia.titulo", "Título", "texto", "Qual faca escolher?"),
  f(
    "guia.texto",
    "Texto",
    "textoLongo",
    "Um guia rápido para ajudar. Se ficar na dúvida, me chama no WhatsApp e me conta como você cozinha, que eu te ajudo a escolher.",
  ),
  ...GUIA.flatMap(([pergunta, faca, texto, medida], i) => {
    const k = `guia.item${i + 1}`;
    const n = `Item ${i + 1}`;
    return [
      f(`${k}.pergunta`, `${n} — para quem`, "texto", pergunta),
      f(`${k}.faca`, `${n} — faca`, "texto", faca),
      f(`${k}.texto`, `${n} — descrição`, "textoLongo", texto),
      f(`${k}.medida`, `${n} — medida`, "texto", medida),
    ];
  }),
];

const cta: FieldDef[] = [
  f("cta.sobretitulo", "Sobretítulo", "texto", "Sob encomenda"),
  f("cta.titulo", "Título", "texto", "Vamos fazer a sua faca?"),
  f(
    "cta.texto",
    "Texto",
    "textoLongo",
    "Você escolhe o formato, o aço, o tamanho e o cabo. A gente conversa pelo WhatsApp desde o desenho até a faca chegar na sua casa.",
  ),
  f("cta.item1", "Vantagem 1", "texto", "Orçamento sem compromisso"),
  f("cta.item2", "Vantagem 2", "texto", "Prazo combinado na conversa"),
  f("cta.item3", "Vantagem 3", "texto", "Envio para todo o Brasil"),
  ...btn(
    "cta.botao1",
    "Botão principal",
    "/orcamento",
    "Pedir orçamento",
    "Botão principal — texto",
  ),
  f("cta.botao2.texto", "Botão WhatsApp — texto", "texto", "Conversar no WhatsApp"),
];

// Rodapé: desenhado pelo layout (Footer), editado só pela home.
const R = FOOTER_DEFAULTS;
const rodape: FieldDef[] = [
  f("rodape.texto", "Frase do rodapé", "textoLongo", R.texto),
  f("rodape.instagram.link", "Instagram — link", "link", R.instagramLink),
  f(
    "rodape.whatsapp",
    "WhatsApp (link wa.me com DDI, ex. https://wa.me/5511999999999)",
    "link",
    "https://wa.me/5500000000000",
  ),
  f("rodape.instagram", "Instagram — @", "texto", R.instagram),
  f("rodape.email.link", "E-mail — link (mailto:)", "link", R.emailLink),
  f("rodape.email", "E-mail", "texto", R.email),
  f("rodape.horario", "Horário de atendimento", "texto", R.horario),
  f("rodape.copyright", "Linha de copyright", "texto", R.copyright),
];

export const homeDefinition: PageDefinition<HomeData> = {
  page: "home",
  rota: "/",
  label: "Início",
  sections: [
    { id: "hero", label: "Abertura (hero)", Component: Hero, fields: hero, fixa: true },
    { id: "categorias", label: "Categorias", Component: Categorias, fields: categorias },
    { id: "destaques", label: "Facas em destaque", Component: Destaques, fields: destaques },
    { id: "processo", label: "O processo", Component: Processo, fields: processo },
    { id: "sobre", label: "Sobre o cuteleiro", Component: Sobre, fields: sobre },
    { id: "galeria", label: "Portfólio (galeria)", Component: Galeria, fields: galeria },
    { id: "guia", label: "Guia: qual faca escolher", Component: Guia, fields: guia },
    { id: "cta", label: "Chamada: sob encomenda", Component: Cta, fields: cta },
    { id: "rodape", label: "Rodapé e contatos", Component: null, fields: rodape, fixa: true },
  ],
  ordemPadrao: ["hero", "categorias", "destaques", "processo", "sobre", "galeria", "guia", "cta"],
  seo: {
    title: "Facas japonesas e de churrasco artesanais | R. Tateishi",
    description:
      "Faço à mão, em Sorocaba (SP), facas de cozinha no estilo japonês e facas de churrasco. Peças prontas e sob encomenda, com envio para todo o Brasil.",
  },
};
