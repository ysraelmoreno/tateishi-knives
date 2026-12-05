// Landings por tipo (/catalogo/<slug>, T25). O next.config.ts importa este arquivo (redirects): só imports
// relativos e nada de Cloudflare/D1 em nível de módulo; o D1 chega por parâmetro.

/** Tipos de antes das categorias (0005): só para os redirects de /catalogo?tipo= e os textos de fábrica. */
export const TYPE_SLUGS: Record<string, string> = {
  gyuto: "Gyuto",
  santoku: "Santoku",
  nakiri: "Nakiri",
  petty: "Petty",
  bunka: "Bunka",
  kiritsuke: "Kiritsuke",
  yanagiba: "Yanagiba",
  sujihiki: "Sujihiki",
  churrasco: "Churrasco",
  campo: "Campo",
};

/** Slug sem acento, minúsculo, com hífens (endereço da landing de uma categoria). */
export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

/** Slug da landing do tipo (sempre slugify do nome da categoria). "Sob encomenda" não tem landing. */
export const typeSlug = (tipo: string): string | null =>
  tipo && tipo !== "Sob encomenda" ? slugify(tipo) || null : null;

/** Nome no texto: "Faca {Tipo} artesanal"; churrasco vira "Faca de churrasco artesanal" (SEO.md §4.2). */
export const typeLabel = (tipo: string) => (tipo === "Churrasco" ? "de churrasco" : tipo);

export type TypeContent = { titulo: string; descricao: string; intro: string };

// Textos de fábrica: guia "Qual faca escolher?" da home + SEO.md §1.2/§1.3. Só fatos gerais do perfil de
// lâmina e do que o site já diz (conversa no WhatsApp, orçamento, envio para todo o Brasil); nada que o cuteleiro
// não tenha confirmado. Voz em primeira pessoa (docs/plano/COPY.md §1). Parágrafos separados por linha em branco.
const ENCOMENDA =
  "Faço cada faca à mão, uma de cada vez, então o desenho do aço e o acabamento mudam um pouco de uma para outra. Se nenhuma das prontas servir, faço sob encomenda. Você escolhe o formato, o aço, o tamanho e o cabo, e a gente conversa pelo WhatsApp do desenho até a entrega. Envio para todo o Brasil, bem embalada.";
const CUIDADO =
  "Para a sua faca durar, lave à mão logo depois de usar, seque bem e guarde num suporte ou numa capa, nunca solta na gaveta. Use tábua de madeira ou de polietileno e afie na pedra d'água.";

const FACTORY: Record<string, TypeContent> = {
  gyuto: {
    titulo: "Faca Gyuto artesanal",
    descricao:
      "A faca de chef japonesa, de lâmina longa, para quem cozinha muito e gosta de precisão. Feita à mão, peça única.",
    intro: [
      "Gyuto quer dizer “faca de boi”. No Japão é a faca de chef, a que fica o tempo todo na mão de quem cozinha. A lâmina é longa, a ponta é fina e a curva é suave, então ela aceita tanto o movimento de balanço quanto o corte empurrando para a frente.",
      "É a faca para quem cozinha muito e gosta de precisão. Fatia carne e peixe, pica cebola e erva, corta abóbora e repolho. Costumo fazer entre 210 e 240 mm. A de 210 é mais ágil em cozinha e tábua pequenas, a de 240 rende mais no corte grande.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  santoku: {
    titulo: "Faca Santoku artesanal",
    descricao:
      "“Três virtudes” no nome: corta, pica e fatia legumes, carnes e peixes. Ótima primeira faca.",
    intro: [
      "Santoku quer dizer “três virtudes”: a faca corta, pica e fatia, e vai bem com legumes, carnes e peixes. A lâmina é larga, a ponta é baixa e o fio é quase reto, o que favorece o corte para baixo e para a frente, com a lâmina sempre perto da tábua.",
      "Por ser versátil e mais curta que uma gyuto, é uma ótima primeira faca japonesa e a faca do dia a dia de muita gente. A lâmina larga ajuda a levar o que foi cortado da tábua para a panela. As medidas mais comuns ficam entre 165 e 180 mm, um tamanho confortável para quase todas as mãos e bancadas.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  nakiri: {
    titulo: "Faca Nakiri artesanal",
    descricao:
      "“Cortador de verduras”: lâmina reta e retangular para cortes limpos em folhas e raízes.",
    intro: [
      "Nakiri quer dizer “cortador de verduras”. A lâmina é reta e retangular, com o fio em contato total com a tábua do começo ao fim. Assim o corte desce inteiro de uma vez e separa as fatias sem deixar pedaços presos uns aos outros.",
      "É a faca para quem tem muito vegetal na tábua: cortes limpos em folhas, raízes, cebola, cenoura e repolho, em fatias finas e cubos regulares. O movimento é para baixo ou para a frente, sem balanço. A ponta quadrada não serve para trabalho de ponta, por isso a nakiri costuma andar ao lado de uma faca menor. As medidas mais comuns ficam entre 160 e 180 mm.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  petty: {
    titulo: "Faca Petty artesanal",
    descricao:
      "Faca pequena e leve para fruta, erva, descascar e acabamento. A companheira da gyuto, feita à mão.",
    intro: [
      "A petty é a faca de apoio da cozinha japonesa. Pequena, leve e de ponta fina, ela entra onde a faca grande fica desajeitada.",
      "Serve para fruta, erva, descascar, limpar uma peça de carne e tirar semente. Por isso dizem que é a companheira da gyuto. Uma faz o trabalho pesado na tábua e a outra cuida dos detalhes, às vezes até na mão. Costumo fazer entre 120 e 150 mm.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  bunka: {
    titulo: "Faca Bunka artesanal",
    descricao:
      "Faca japonesa de lâmina larga e ponta angulada, para cortar, picar e fatiar no dia a dia. Feita à mão.",
    intro: [
      "A bunka é uma faca japonesa de uso geral. Tem lâmina larga e fio quase reto, mas a ponta termina num corte reto e inclinado, o que deixa a faca mais precisa nos cortes finos.",
      "Corta, pica e fatia legume, carne e peixe, e a lâmina larga ajuda a levar tudo da tábua para a panela. Se você quer uma faca só para o dia a dia, mas com uma ponta que trabalha bem, é uma ótima escolha. Costumo fazer entre 165 e 180 mm.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  kiritsuke: {
    titulo: "Faca Kiritsuke artesanal",
    descricao:
      "Faca japonesa longa de ponta em ângulo, entre a gyuto e a yanagiba, para fatiar e cortar com precisão.",
    intro: [
      "A kiritsuke é uma faca japonesa longa, de perfil quase reto e ponta em ângulo. Fica entre a gyuto e a yanagiba: tem comprimento para fatiar carnes e peixes num movimento só e uma lâmina que também corta legumes com o fio inteiro na tábua.",
      "A ponta em ângulo é boa para cortes finos e trabalhos de precisão. Como o fio é mais reto que o da gyuto, o corte é para baixo e para a frente, com pouco balanço. É uma faca para quem já cozinha com frequência e quer uma lâmina longa, versátil e de presença marcante na bancada.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  yanagiba: {
    titulo: "Faca Yanagiba artesanal",
    descricao:
      "A faca de sushi e sashimi, longa e estreita, para fatiar peixe cru num movimento só. Feita à mão.",
    intro: [
      "Yanagiba quer dizer “lâmina de folha de salgueiro”. É a faca de sushi e sashimi, longa, estreita e de ponta fina, feita para fatiar peixe cru puxando a lâmina num movimento só, sem serrar.",
      "O corte limpo preserva a textura do peixe e deixa a fatia lisa e brilhante. O fio é de um lado só, como manda a tradição, então se você for canhoto, me avisa logo na conversa da encomenda. Costumo fazer entre 240 e 300 mm.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  sujihiki: {
    titulo: "Faca Sujihiki artesanal",
    descricao:
      "A faca de fatiar japonesa, longa e estreita, com fio dos dois lados, para carne e peixe. Feita à mão.",
    intro: [
      "Sujihiki quer dizer, ao pé da letra, “puxar o músculo”. É a faca de fatiar dos japoneses, longa, estreita e de ponta fina, feita para atravessar a peça inteira num movimento só, puxando do calcanhar até a ponta, sem serrar.",
      "É parente da yanagiba, mas tem fio dos dois lados, então funciona igual para destro e canhoto. Vai muito bem em rosbife, peito defumado, lombo, salmão e atum. A fatia sai lisa, do mesmo tamanho do começo ao fim, e o suco fica na carne. Costumo fazer entre 240 e 300 mm, porque é o comprimento que deixa cortar de uma vez só.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  churrasco: {
    titulo: "Faca de churrasco artesanal",
    descricao:
      "Faca de churrasco robusta, para desossar, porcionar e servir. Aço que aguenta o tranco da tábua. Feita à mão.",
    intro: [
      "Faca de churrasco é para ficar na tábua do lado da churrasqueira. Faço robusta, para desossar, limpar, porcionar e servir, com um aço tenaz que aguenta o tranco do uso pesado.",
      "O tamanho muda com o uso. Lâmina mais curta dá controle para limpar e desossar, e a mais longa fatia picanha, costela e fraldinha num corte só. Costumo fazer entre 150 e 250 mm. O cabo também importa, tem que firmar a mão mesmo com gordura e calor por perto. E uma faca de churrasco feita à mão é um baita presente.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  campo: {
    titulo: "Faca Campo artesanal",
    descricao:
      "Faca utilitária para camping e preparo de alimentos ao ar livre, robusta e fácil de manter.",
    intro: [
      "A faca de campo é uma faca utilitária para camping e preparo de alimentos ao ar livre. Acompanha a cozinha de acampamento, a pescaria e o churrasco longe de casa: corta alimentos, abre embalagens e resolve as pequenas tarefas do dia ao ar livre.",
      "Por isso o desenho pede robustez e um cabo firme, que não escorregue com a mão molhada. A lâmina costuma ser mais curta e mais grossa que a de uma faca de cozinha, e o aço precisa ser fácil de manter e de afiar longe da bancada. Uma bainha boa completa o conjunto e protege a lâmina no transporte.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
};

/**
 * Textos da landing: os da categoria (painel) campo a campo; vazio → fábrica do slug; sem fábrica (categoria nova)
 * → texto genérico. O texto do dono é sempre renderizado como texto.
 */
export function typeContent(c: { slug: string; nome: string; titulo: string; descricao: string; intro: string }): TypeContent {
  const f = FACTORY[c.slug] ?? {
    titulo: `Faca ${typeLabel(c.nome)} artesanal`,
    descricao: `Faca ${typeLabel(c.nome)} feita à mão, peça única ou sob encomenda.`,
    intro: [ENCOMENDA, CUIDADO].join("\n\n"),
  };
  return { titulo: c.titulo || f.titulo, descricao: c.descricao || f.descricao, intro: c.intro || f.intro };
}

/** /catalogo?tipo=<Tipo> → 308 para a landing (uma regra por tipo; next.config.ts). */
export function typeRedirects() {
  return Object.entries(TYPE_SLUGS).map(([slug, tipo]) => ({
    source: "/catalogo",
    has: [{ type: "query" as const, key: "tipo", value: tipo }],
    destination: `/catalogo/${slug}`,
    permanent: true,
  }));
}
