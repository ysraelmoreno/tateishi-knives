import { z } from "zod";

// Formulário de orçamento (docs/pages/orcamento). Enums e limites iguais ao protótipo.
// Tipo: categoria do orçamento, "Categoria Variação" ou "Não sei" (lista em categorias.ts/quoteTipos);
// o schema só limita o texto e createQuote confere contra as categorias do banco.
export const QUOTE_USOS = ["Profissional", "Doméstico", "Presente", "Coleção"] as const;
export const QUOTE_COMPRIMENTOS = [
  "",
  "Até 150 mm",
  "150–180 mm",
  "180–210 mm",
  "210–240 mm",
  "Acima de 240 mm",
] as const;
export const QUOTE_ACOS = [
  "Deixar com o cuteleiro",
  "Carbono (52100, 1095)",
  "Inox (AEB-L, VG-10)",
  "Damasco",
] as const;
export const QUOTE_CABOS = [
  "Deixar com o cuteleiro",
  "Jacarandá",
  "Pau-ferro",
  "Ipê",
  "Madeira estabilizada colorida",
  "Micarta / G10",
] as const;
export const QUOTE_FAIXAS = [
  "Até R$ 800",
  "R$ 800 – 1.200",
  "R$ 1.200 – 1.800",
  "Acima de R$ 1.800",
  "Quero uma sugestão",
] as const;
export const QUOTE_PRAZOS = ["Sem pressa", "Em até 2 meses", "Data especial"] as const;
export const QUOTE_CONTATOS = ["WhatsApp", "E-mail", "Ligação"] as const;
export const UFS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;
export const QUOTE_STATUS = ["novo", "respondido", "fechado", "perdido"] as const;

export const WHATSAPP_BR_RE = /^\(\d{2}\) 9\d{4}-\d{4}$/;

// Mensagens do protótipo (MSG), usadas por campo no formulário.
export const QUOTE_MESSAGES = {
  tipo: "Escolha um tipo de faca — ou “Não sei, me ajude”.",
  uso: "Conte para que a faca vai ser usada.",
  faixa: "Escolha uma faixa de investimento — pode ser “Quero uma sugestão”.",
  nome: "Informe seu nome.",
  whatsapp: "Informe o WhatsApp com DDD, ex.: (11) 98765-4321.",
  email: "Informe um e-mail válido, ex.: nome@email.com.",
  cidade: "Informe sua cidade.",
  uf: "Selecione o estado.",
  lgpd: "Marque a autorização para podermos responder ao seu pedido.",
  personalizacao: "Use no máximo 60 caracteres.",
  mensagem: "Use no máximo 1000 caracteres.",
  invalido: "Valor inválido.",
} as const;

const M = QUOTE_MESSAGES;
const choice = <T extends readonly [string, ...string[]]>(
  values: T,
  message: string = M.invalido,
) => z.enum(values, { error: message });

export const QuoteInputSchema = z
  .object({
    tipo: z.string({ error: M.tipo }).trim().min(1, M.tipo).max(80, M.tipo),
    uso: choice(QUOTE_USOS, M.uso),
    comprimento: choice(QUOTE_COMPRIMENTOS).default(""),
    aco: choice(QUOTE_ACOS).default("Deixar com o cuteleiro"),
    cabo: choice(QUOTE_CABOS).default("Deixar com o cuteleiro"),
    personalizacao: z.string().trim().max(60, M.personalizacao).default(""),
    faixa: choice(QUOTE_FAIXAS, M.faixa),
    prazo: choice(QUOTE_PRAZOS).default("Sem pressa"),
    /** Só o aviso "Tenho fotos para enviar pelo WhatsApp" (sem upload público). */
    referencias: z.boolean().default(false),
    mensagem: z.string().trim().max(1000, M.mensagem).default(""),
    nome: z.string().trim().min(2, M.nome).max(80, M.nome),
    whatsapp: z.string().trim().regex(WHATSAPP_BR_RE, M.whatsapp),
    email: z.union([z.literal(""), z.email(M.email).max(120, M.email)]).default(""),
    cidade: z.string().trim().min(1, M.cidade).max(60, M.cidade),
    uf: choice(UFS, M.uf),
    contato_pref: choice(QUOTE_CONTATOS).default("WhatsApp"),
    faca_ref: z.string().trim().max(80).nullable().default(null),
    lgpd: z.literal(true, { error: M.lgpd }),
  })
  .superRefine((q, ctx) => {
    // Como no protótipo: e-mail vira obrigatório quando o contato preferido é e-mail.
    if (q.contato_pref === "E-mail" && !q.email)
      ctx.addIssue({ code: "custom", path: ["email"], message: M.email });
  });

export type QuoteInput = z.infer<typeof QuoteInputSchema>;
export type QuoteStatus = (typeof QUOTE_STATUS)[number];

/** Rótulos do resumo e da mensagem do WhatsApp (LABELS do protótipo, mesma ordem). */
export const QUOTE_LABELS = {
  tipo: "Tipo",
  uso: "Uso",
  comprimento: "Comprimento",
  aco: "Aço",
  cabo: "Cabo",
  personalizacao: "Gravação",
  faixa: "Investimento",
  prazo: "Prazo",
  referencias: "Referências",
  mensagem: "Mensagem",
  nome: "Nome",
  whatsapp: "WhatsApp",
  email: "E-mail",
  cidade: "Cidade",
  uf: "UF",
  contato_pref: "Contato",
} as const;

/** Erros do zod → { campo: primeira mensagem } para mostrar no formulário. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
