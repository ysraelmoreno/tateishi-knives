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
  f("hero.sobretitulo", "Sobretítulo", "texto", "Cutelaria artesanal · desde 2017"),
  f("hero.titulo", "Título — linha 1", "texto", "Aço forjado,"),
  f("hero.titulo2", "Título — linha 2", "texto", "fio feito"),
  f("hero.destaque", "Título — palavra em vermelho", "texto", "à mão."),
  f(
    "hero.texto",
    "Texto de apresentação",
    "textoLongo",
    "Facas de cozinha de inspiração japonesa e facas de churrasco artesanais, feitas uma a uma por Rafael Tateishi. Do aço ao fio, as mesmas mãos: o que os japoneses chamam de shokunin, o artesão.",
  ),
  ...btn("hero.botao1", "Botão 1", "#facas", "Ver as facas", "Botão 1 — texto"),
  ...btn("hero.botao2", "Botão 2", "/orcamento", "Encomendar a sua", "Botão 2 — texto"),
  ...(
    [
      // ponytail: 2017 = início da forja (bio do Instagram); a dureza sem confirmação do Rafael sai.
      ["2017", "forjando desde"],
      ["100%", "feitas à mão"],
      ["1/1", "cada peça é única"],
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
  ["Facas japonesas", "Hōchō: perfis clássicos, fio fino"],
  ["Santoku", "“Três virtudes”: a faca do dia a dia"],
  ["Gyuto", "A faca do chef japonesa"],
  ["Facas de churrasco", "Para a brasa e a tábua de corte"],
  ["Sob encomenda", "Desenhada para você →"],
];
const categorias: FieldDef[] = [
  f("categorias.titulo", "Título", "texto", "Escolha pelo uso"),
  f(
    "categorias.texto",
    "Texto",
    "textoLongo",
    "Cada perfil de lâmina nasceu de um uso. Escolha pelo que vai à tábua ou à brasa, ou encomende a faca que ainda não existe.",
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
    "Facas prontas para envio ou recém-terminadas. Cada uma é única: o desenho do aço e o acabamento variam de peça para peça.",
  ),
];

const PASSOS = [
  [
    "Forja",
    "O aço é aquecido e martelado até ganhar forma, alinhando a estrutura do metal ao longo da lâmina.",
  ],
  [
    "Tratamento térmico",
    "Têmpera e revenimento controlados para chegar à dureza certa: firme no fio, tenaz no corpo.",
  ],
  [
    "Afiação",
    "Desbaste, afiação e polimento, até o fio cortar papel sem esforço.",
  ],
  ["Cabo e acabamento", "Cabo, ajuste fino do equilíbrio e a marca do cuteleiro."],
];
const processo: FieldDef[] = [
  f("processo.titulo", "Título", "texto", "Do aço ao fio"),
  f(
    "processo.texto",
    "Texto",
    "textoLongo",
    "Os japoneses chamam de monozukuri o fazer com orgulho, técnica e dedicação. Aqui são quatro etapas e as mesmas mãos: nada é estampado, nada é apressado.",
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
  f("sobre.sobretitulo", "Sobretítulo", "texto", "O cuteleiro · shokunin"),
  f("sobre.titulo", "Título", "texto", "Rafael Tateishi, cuteleiro."),
  // ponytail: citação vazia até o Rafael confirmar uma frase dele (COPY.md #5); o Sobre esconde o bloco vazio.
  f("sobre.citacao", "Citação", "textoLongo", ""),
  f(
    "sobre.texto1",
    "Parágrafo 1",
    "textoLongo",
    "Forjo facas à mão desde 2017: facas de churrasco e facas de cozinha de inspiração japonesa, com o mesmo rigor de geometria, equilíbrio e fio. Cada peça sai da oficina em Sorocaba (SP) uma de cada vez.",
  ),
  f("sobre.link", "Link — conheça o cuteleiro", "link", "/cuteleiro"),
  f("sobre.link.texto", "Texto do link", "texto", "Conheça o cuteleiro"),
  f("sobre.assinatura", "Assinatura — nome", "texto", "Rafael Tateishi"),
  f("sobre.cargo", "Assinatura — cargo", "texto", "Cuteleiro, fundador"),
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
    "Algumas facas que já foram para novas cozinhas e churrasqueiras. No portfólio, cada uma tem a sua história.",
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
    "Uma faca para tudo",
    "Santoku",
    "“Três virtudes” no nome: corta, pica e fatia legumes, carnes e peixes. Lâmina larga, ponta baixa. Ótima primeira faca.",
    "165–180 mm",
  ],
  [
    "Cozinho muito, gosto de precisão",
    "Gyuto",
    "O nome quer dizer “faca de boi”: é a faca do chef no Japão. Perfil longo, aceita o movimento de balanço e cortes grandes.",
    "210–240 mm",
  ],
  [
    "Muito vegetal na tábua",
    "Nakiri",
    "“Cortador de verduras”: lâmina reta e retangular, em contato total com a tábua. Cortes limpos em folhas e raízes.",
    "160–180 mm",
  ],
  [
    "Trabalhos pequenos e detalhes",
    "Petty",
    "Faca utilitária para frutas, ervas, descascar e acabamentos. A companheira da gyuto.",
    "120–150 mm",
  ],
  [
    "Fogo, brasa e campo",
    "Churrasco",
    "Facas de churrasco robustas para desossar, porcionar e servir. Aço tenaz, que aguenta o tranco da tábua.",
    "150–250 mm",
  ],
];
const guia: FieldDef[] = [
  f("guia.titulo", "Título", "texto", "Qual faca escolher?"),
  f(
    "guia.texto",
    "Texto",
    "textoLongo",
    "Um guia rápido. Na dúvida, chame no WhatsApp: a gente conversa sobre como você cozinha.",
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
  f("cta.titulo", "Título", "texto", "Uma faca desenhada para a sua mão."),
  f(
    "cta.texto",
    "Texto",
    "textoLongo",
    "Escolha o perfil, o aço, o comprimento e o cabo. O Rafael conversa com você pelo WhatsApp do desenho à entrega.",
  ),
  f("cta.item1", "Vantagem 1", "texto", "Conversa inicial sem custo"),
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
      "Facas de cozinha de inspiração japonesa e de churrasco feitas uma a uma, à mão, por Rafael Tateishi. Peças prontas e sob encomenda.",
  },
};
