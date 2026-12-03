// Landings por tipo (/catalogo/<slug>, T25). O next.config.ts importa este arquivo (redirects): só imports
// relativos e nada de Cloudflare/D1 em nível de módulo; o D1 chega por parâmetro.
import { z } from "zod";
import type { KnifeType } from "./schema";

export const TYPE_SLUGS: Record<string, KnifeType> = {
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

export const typeFromSlug = (slug: string): KnifeType | null =>
  Object.hasOwn(TYPE_SLUGS, slug) ? TYPE_SLUGS[slug] : null;

/** Slug da landing do tipo. "Sob encomenda" (e tipo desconhecido) não tem landing. */
export const typeSlug = (tipo: string): string | null =>
  Object.keys(TYPE_SLUGS).find((s) => TYPE_SLUGS[s] === tipo) ?? null;

/** Nome no texto: "Faca {Tipo} artesanal"; churrasco vira "Faca de churrasco artesanal" (SEO.md §4.2). */
export const typeLabel = (tipo: KnifeType) => (tipo === "Churrasco" ? "de churrasco" : tipo);

export type TypeContent = { titulo: string; descricao: string; intro: string };

// Textos de fábrica: guia "Qual faca escolher?" da home + SEO.md §1.2/§1.3. Só fatos gerais do perfil de
// lâmina e do que o site já diz (conversa no WhatsApp, orçamento, envio para todo o Brasil); nada sobre o
// Rafael que não esteja confirmado. Parágrafos separados por linha em branco.
const ENCOMENDA =
  "Cada peça é forjada e acabada à mão, uma a uma, por isso o desenho do aço e o acabamento variam de faca para faca. Se nenhuma das peças prontas servir, dá para encomendar: você escolhe o perfil, o aço, o comprimento e o cabo, e a conversa acontece pelo WhatsApp, do desenho à entrega. O envio é para todo o Brasil, em embalagem protegida.";
const CUIDADO =
  "Para durar, lave à mão logo depois do uso, seque bem e guarde num suporte ou protetor de lâmina, nunca solta na gaveta. Use tábua de madeira ou polietileno e afie em pedra d'água.";

const FACTORY: Record<string, TypeContent> = {
  gyuto: {
    titulo: "Faca Gyuto artesanal",
    descricao:
      "A faca do chef japonesa: perfil longo, para quem cozinha muito e gosta de precisão.",
    intro: [
      "O nome gyuto quer dizer “faca de boi”: no Japão, é a faca do chef, a que fica o tempo todo na mão de quem cozinha. O perfil é longo e a ponta é fina, com uma curva suave que aceita o movimento de balanço e também o corte para a frente, típico da escola japonesa.",
      "É a faca para quem cozinha muito e gosta de precisão. Fatia carnes e peixes, pica cebola e ervas, corta abóbora e repolho, e dá conta de quase tudo o que vai à tábua. Os comprimentos mais comuns ficam entre 210 e 240 mm: a de 210 mm é mais ágil em cozinhas e tábuas menores; a de 240 mm rende mais em cortes grandes.",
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
      "Faca utilitária japonesa para frutas, ervas, descascar e acabamentos. A companheira da gyuto.",
    intro: [
      "A petty é a faca utilitária da cozinha japonesa: pequena, leve e de ponta fina. É a faca dos trabalhos pequenos e dos detalhes, aquela que entra onde a lâmina maior fica desajeitada.",
      "Serve para frutas, ervas, descascar, limpar uma peça de carne, tirar sementes e fazer acabamentos. Por isso é chamada de companheira da gyuto: uma faz o trabalho grande na tábua, a outra cuida do que pede controle e delicadeza, às vezes até fora da tábua, na mão. As medidas mais comuns ficam entre 120 e 150 mm.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  bunka: {
    titulo: "Faca Bunka artesanal",
    descricao:
      "Faca japonesa versátil, de lâmina larga e ponta em ângulo, para cortar, picar e fatiar no dia a dia.",
    intro: [
      "A bunka é uma faca japonesa de uso geral, parente próxima da santoku. A lâmina é larga e o fio é quase reto, mas a ponta termina em ângulo, num corte reto e inclinado. Essa ponta deixa a faca mais precisa nos cortes finos e nos detalhes.",
      "Corta, pica e fatia legumes, carnes e peixes, com o movimento para baixo e para a frente, e a lâmina larga ajuda a levar o que foi cortado da tábua para a panela. Para quem quer uma faca só para o dia a dia, mas com uma ponta mais útil que a da santoku, é uma escolha a considerar. O comprimento costuma ficar perto do de uma santoku.",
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
      "A faca de sushi e sashimi: lâmina longa e estreita para fatiar peixe cru num único movimento.",
    intro: [
      "Yanagiba quer dizer “lâmina de folha de salgueiro”. É a faca de sushi e de sashimi: longa, estreita e de ponta fina, feita para fatiar peixe cru puxando a lâmina num único movimento, do calcanhar à ponta, sem serrar.",
      "O corte limpo preserva a textura do peixe e deixa a superfície da fatia lisa e brilhante. O comprimento é o que faz isso possível, por isso a yanagiba costuma ser bem mais longa que uma faca de uso geral. Tradicionalmente o fio é de um lado só, o que pede atenção para quem é canhoto: vale combinar isso antes, na conversa da encomenda.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  sujihiki: {
    titulo: "Faca Sujihiki artesanal",
    descricao:
      "A faca de fatiar japonesa: lâmina longa e estreita, fio dos dois lados, para carnes e peixes.",
    intro: [
      "Sujihiki quer dizer, ao pé da letra, “puxar o músculo”: é a faca de fatiar da cozinha japonesa. A lâmina é longa, estreita e de ponta fina, pensada para atravessar a peça inteira num único movimento, puxando do calcanhar até a ponta, sem serrar e sem rasgar as fibras.",
      "É parente próxima da yanagiba, mas tem fio dos dois lados, como uma faca ocidental, o que deixa o uso mais simples para destros e canhotos. Vai bem em rosbife, peito defumado, lombo, salmão e atum: a fatia sai lisa, do mesmo tamanho do começo ao fim, e o suco fica na carne. Os comprimentos mais comuns ficam entre 240 e 300 mm, porque é o comprimento da lâmina que permite o corte de uma vez só.",
      ENCOMENDA,
      CUIDADO,
    ].join("\n\n"),
  },
  churrasco: {
    titulo: "Faca de churrasco artesanal",
    descricao:
      "Facas de churrasco robustas para desossar, porcionar e servir. Aço tenaz, que aguenta o tranco da tábua.",
    intro: [
      "Fogo, brasa e campo: a faca de churrasco artesanal é feita para a tábua ao lado da churrasqueira. É robusta, para desossar, limpar, porcionar e servir, com um aço tenaz, que aguenta o tranco da tábua e do uso pesado.",
      "O comprimento muda com o uso. Lâminas mais curtas dão controle para limpar e desossar; as mais longas fatiam peças grandes, como picanha, costela e fraldinha, num corte só. As medidas mais comuns ficam entre 150 e 250 mm. O cabo também conta: precisa firmar a mão mesmo com gordura e calor por perto. Uma faca de churrasco feita à mão também é um presente que acompanha muitos churrascos.",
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

export const TypeContentSchema = z
  .object({
    titulo: z.string().trim().min(1).max(120),
    descricao: z.string().trim().min(1).max(300),
    intro: z.string().trim().min(1).max(8000),
  })
  .partial();

/**
 * Textos da landing: fábrica sobrescrita campo a campo por settings['tipo.<slug>'] (JSON). JSON inválido ou
 * fora do formato → fábrica. Slug desconhecido → null. O texto do dono é sempre renderizado como texto.
 */
export async function getTypeContent(db: D1Database, slug: string): Promise<TypeContent | null> {
  if (!typeFromSlug(slug)) return null;
  const factory = FACTORY[slug];
  const row = await db
    .prepare("SELECT value FROM settings WHERE key = ?")
    .bind(`tipo.${slug}`)
    .first<{ value: string }>();
  if (!row) return { ...factory };
  let parsed: unknown;
  try {
    parsed = JSON.parse(row.value);
  } catch {
    return { ...factory };
  }
  const r = TypeContentSchema.safeParse(parsed);
  return r.success ? { ...factory, ...r.data } : { ...factory };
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
