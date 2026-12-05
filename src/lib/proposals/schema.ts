import { z } from "zod";

// Proposta que o cuteleiro monta para o cliente (a partir de um orçamento ou avulsa).
// Valores em centavos (money.ts). Status: rascunho → enviada → aceita/recusada; "expirada" não é gravada:
// é a enviada cuja validade já passou (isExpired).

export const PROPOSAL_STATUS = ["rascunho", "enviada", "aceita", "recusada"] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUS)[number];
/** Status mostrado: o gravado ou "expirada". */
export type ProposalShownStatus = ProposalStatus | "expirada";
export const PROPOSAL_FILTERS = ["rascunho", "enviada", "aceita", "recusada", "expirada"] as const;

export const ITENS_MAX = 10;
const MAX_CENTS = 100_000_000_00; // R$ 100 milhões: só para barrar número absurdo

const texto = (max: number) => z.string().trim().max(max, `Use no máximo ${max} caracteres.`).default("");
const cents = z.number().int("Valor inválido.").min(0, "Valor inválido.").max(MAX_CENTS, "Valor alto demais.");

export const ProposalItemSchema = z.object({
  descricao: z.string().trim().min(1, "Descreva a faca.").max(120, "Use no máximo 120 caracteres."),
  tipo: texto(60),
  aco: texto(60),
  comprimento: texto(40),
  cabo: texto(60),
  saya: texto(60),
  gravacao: texto(80),
  valor: cents,
});
export type ProposalItem = z.infer<typeof ProposalItemSchema>;

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const ProposalInputSchema = z
  .object({
    nome: z.string().trim().min(2, "Informe o nome do cliente.").max(80, "Use no máximo 80 caracteres."),
    whatsapp: texto(30),
    email: z.union([z.literal(""), z.email("E-mail inválido.").max(120)]).default(""),
    cidade: texto(60),
    uf: texto(2),
    itens: z.array(ProposalItemSchema).min(1, "Coloque pelo menos uma faca.").max(ITENS_MAX, `No máximo ${ITENS_MAX} facas.`),
    frete: cents.default(0),
    desconto: cents.default(0),
    sinal_tipo: z.enum(["pct", "valor"]).default("pct"),
    sinal: cents.default(0),
    prazo: texto(120),
    validade: z.string().regex(DATE_RE, "Escolha a data de validade."),
    pagamento: texto(200),
    observacoes: texto(1500),
  })
  .superRefine((p, ctx) => {
    if (p.sinal_tipo === "pct" && p.sinal > 100) ctx.addIssue({ code: "custom", path: ["sinal"], message: "O sinal vai de 0 a 100%." });
  });
export type ProposalInput = z.infer<typeof ProposalInputSchema>;

const TZ = "America/Sao_Paulo";
/** Hoje em Brasília, "AAAA-MM-DD". */
export const todaySP = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** Hoje + n dias, "AAAA-MM-DD" (padrão da validade de uma proposta nova). */
export function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Validade inclusiva: vale até o fim do dia escolhido. */
export const isExpired = (p: { status: ProposalStatus; validade: string }, hoje = todaySP()) =>
  p.status === "enviada" && p.validade < hoje;

export const shownStatus = (p: { status: ProposalStatus; validade: string }, hoje = todaySP()): ProposalShownStatus =>
  isExpired(p, hoje) ? "expirada" : p.status;

/** "2026-12-19" → "19/12/2026". */
export const dataBR = (iso: string) => (DATE_RE.test(iso) ? iso.split("-").reverse().join("/") : iso);

/** "Proposta nº 0007". */
export const numeroTxt = (n: number) => `nº ${String(n).padStart(4, "0")}`;
