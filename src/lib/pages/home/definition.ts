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
  f("hero.sobretitulo", "Sobretítulo", "texto", "Cutelaria artesanal · Brasil"),
  f("hero.titulo", "Título — linha 1", "texto", "Aço forjado,"),
  f("hero.titulo2", "Título — linha 2", "texto", "corte"),
  f("hero.destaque", "Título — palavra em vermelho", "texto", "silencioso"),
  f(
    "hero.texto",
    "Texto de apresentação",
    "textoLongo",
    "Facas de inspiração japonesa e lâminas de churrasco feitas uma a uma, à mão, do bloco de aço ao fio final. Peças únicas para quem cozinha com intenção.",
  ),
  ...btn("hero.botao1", "Botão 1", "#facas", "Ver as facas", "Botão 1 — texto"),
  ...btn("hero.botao2", "Botão 2", "/orcamento", "Encomenda personalizada", "Botão 2 — texto"),
  ...(
    [
      ["12+", "anos de forja"],
      ["60–63", "HRC típico"],
      ["1/1", "peças únicas"],
    ] as const
  ).flatMap(([n, legenda], i) => [
    f(`hero.numero${i + 1}`, `Número ${i + 1}`, "texto", n),
    f(`hero.numero${i + 1}.legenda`, `Número ${i + 1} — legenda`, "texto", legenda),
  ]),
  ...img(
    "hero.foto",
    "Foto principal",
    "/fotos/hero.jpg",
    "Faca de chef com cabo preto sobre fundo claro",
  ),
];

const CATS = [
  ["Japonesas", "Perfis clássicos, fio fino"],
  ["Santoku", "Três virtudes, uso diário"],
  ["Gyuto", "A faca do chef"],
  ["Churrasco", "Campo, fogo e brasa"],
  ["Sob encomenda", "Desenhada para você →"],
];
const categorias: FieldDef[] = [
  f("categorias.titulo", "Título", "texto", "Categorias"),
  f(
    "categorias.texto",
    "Texto",
    "textoLongo",
    "Cada linha nasce de um uso. Escolha pelo que vai à tábua — ou peça algo que ainda não existe.",
  ),
  ...CATS.flatMap(([nome, texto], i) => [
    f(`categorias.cat${i + 1}.nome`, `Categoria ${i + 1} — nome`, "texto", nome),
    f(`categorias.cat${i + 1}.texto`, `Categoria ${i + 1} — descrição`, "texto", texto),
  ]),
];

const destaques: FieldDef[] = [
  f("destaques.titulo", "Título", "texto", "Em destaque"),
  f(
    "destaques.texto",
    "Texto",
    "textoLongo",
    "Peças disponíveis ou recém-saídas da bancada. Valores de referência — cada faca é única e o acabamento pode variar.",
  ),
];

const PASSOS = [
  [
    "Forja",
    "O aço é aquecido e martelado até ganhar forma, alinhando a estrutura do metal ao longo da lâmina.",
  ],
  [
    "Têmpera",
    "Tratamento térmico controlado e revenimento para chegar à dureza ideal — firme no fio, tenaz no corpo.",
  ],
  [
    "Afiação",
    "Desbaste e polimento em pedras de granulação progressiva, até o fio cortar papel sem esforço.",
  ],
  [
    "Acabamento",
    "Cabo em madeira nativa estabilizada, ajuste fino do equilíbrio e gravação da marca do cuteleiro.",
  ],
];
const processo: FieldDef[] = [
  f("processo.titulo", "Título", "texto", "O processo"),
  f(
    "processo.texto",
    "Texto",
    "textoLongo",
    "Quatro etapas, dezenas de horas. Nada é estampado, nada é apressado.",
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
  f("sobre.titulo", "Título", "texto", "Rafael Tateishi, ferreiro de bancada."),
  f("sobre.citacao", "Citação", "textoLongo", "Uma boa faca desaparece na mão. Sobra só o corte."),
  f(
    "sobre.texto1",
    "Parágrafo 1",
    "textoLongo",
    "Comecei forjando facas de churrasco no quintal e me apaixonei pelo rigor da cutelaria japonesa: geometrias finas, aços duros, nenhum excesso. Hoje cada peça sai da minha oficina com o mesmo cuidado — uma de cada vez.",
  ),
  f("sobre.link", "Link — conheça o cuteleiro", "link", "/cuteleiro"),
  f("sobre.link.texto", "Texto do link", "texto", "Conheça o cuteleiro"),
  f("sobre.assinatura", "Assinatura — nome", "texto", "Rafael Tateishi"),
  f("sobre.cargo", "Assinatura — cargo", "texto", "Cuteleiro, fundador"),
];

const FOTOS = [
  ["bigorna", "Bigorna e martelo na oficina"],
  ["ervas", "Faca de chef picando ervas"],
  ["brisket", "Fatiando brisket defumado"],
  ["corte-churrasco", "Ponto da carne, corte limpo"],
  ["tabua", "Faca de trinchar e garfo na tábua"],
  ["oficina", "Luz de fim de tarde na forja"],
];
const galeria: FieldDef[] = [
  f("galeria.titulo", "Título", "texto", "Portfólio"),
  f(
    "galeria.texto",
    "Texto",
    "textoLongo",
    "Algumas peças que já foram para novas cozinhas. O portfólio completo conta a história de cada uma.",
  ),
  ...FOTOS.flatMap(([arquivo, texto], i) => {
    const label = i === 3 ? "Foto 4 (larga)" : `Foto ${i + 1}`;
    return [
      ...img(`galeria.foto${i + 1}`, label, `/fotos/${arquivo}.jpg`, texto),
      f(`galeria.foto${i + 1}.legenda`, `Foto ${i + 1} — legenda`, "texto", texto),
    ];
  }),
  f("galeria.link", "Link — ver portfólio", "link", "/portfolio"),
  f("galeria.link.texto", "Texto do link", "texto", "Ver portfólio"),
];

const GUIA = [
  [
    "Uma faca para tudo",
    "Santoku",
    "Lâmina larga e ponta baixa. Corta, pica e fatia legumes, carnes e peixes. Ótima primeira faca.",
    "165–180 mm",
  ],
  [
    "Cozinho muito, gosto de precisão",
    "Gyuto",
    "A faca do chef japonês. Perfil mais longo, permite movimento de balanço e cortes grandes.",
    "210–240 mm",
  ],
  [
    "Muito vegetal na tábua",
    "Nakiri",
    "Lâmina reta e retangular, contato total com a tábua. Cortes limpos em folhas e raízes.",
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
    "Lâminas robustas para desossar, porcionar e servir. Aço tenaz que aguenta o tranco.",
    "150–250 mm",
  ],
];
const guia: FieldDef[] = [
  f("guia.titulo", "Título", "texto", "Qual faca escolher?"),
  f(
    "guia.texto",
    "Texto",
    "textoLongo",
    "Um guia rápido. Na dúvida, chame no WhatsApp — a gente conversa sobre como você cozinha.",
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
    "Escolha perfil, aço, comprimento, madeira do cabo e gravação. Você acompanha cada etapa por fotos até a entrega.",
  ),
  f("cta.item1", "Vantagem 1", "texto", "Conversa inicial e esboço sem custo"),
  f("cta.item2", "Vantagem 2", "texto", "Prazo médio de 30 a 60 dias"),
  f("cta.item3", "Vantagem 3", "texto", "Envio para todo o Brasil"),
  ...btn(
    "cta.botao1",
    "Botão principal",
    "/orcamento",
    "Pedir orçamento",
    "Botão principal — texto",
  ),
  f("cta.botao2.texto", "Botão WhatsApp — texto", "texto", "Começar no WhatsApp"),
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
