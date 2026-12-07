import type { QuoteRow } from "@/lib/quotes/admin-repo";
import { DEIXO } from "@/lib/quotes/schema";
import { calcTotais, centsToInput, parseBRL, type SinalTipo } from "./money";
import type { Proposal } from "./repo";
import { addDays, type ProposalInput, todaySP } from "./schema";

// Estado do formulário da proposta (tudo texto, como o cuteleiro digita) e conversões.
// Puro: roda no navegador (formulário) e no servidor (pré-preenchimento).

export type ItemForm = {
  descricao: string;
  tipo: string;
  aco: string;
  comprimento: string;
  cabo: string;
  saya: string;
  gravacao: string;
  valor: string;
};

export type ProposalForm = {
  nome: string;
  whatsapp: string;
  email: string;
  cidade: string;
  uf: string;
  itens: ItemForm[];
  frete: string;
  desconto: string;
  sinal_tipo: SinalTipo;
  sinal: string;
  prazo: string;
  validade: string;
  pagamento: string;
  observacoes: string;
};

/** Validade padrão de uma proposta nova (o cuteleiro troca no formulário). */
export const VALIDADE_DIAS = 15;
/** Sinal padrão de uma proposta nova: 50% do total (editável). */
export const SINAL_PADRAO = "50";

export const blankItem = (): ItemForm => ({
  descricao: "",
  tipo: "",
  aco: "",
  comprimento: "",
  cabo: "",
  saya: "",
  gravacao: "",
  valor: "",
});

export const blankForm = (hoje = todaySP()): ProposalForm => ({
  nome: "",
  whatsapp: "",
  email: "",
  cidade: "",
  uf: "",
  itens: [blankItem()],
  frete: "",
  desconto: "",
  sinal_tipo: "pct",
  sinal: SINAL_PADRAO,
  prazo: "",
  validade: addDays(hoje, VALIDADE_DIAS),
  pagamento: "",
  observacoes: "",
});

// Respostas do orçamento que querem dizer "o cuteleiro escolhe": não viram especificação.
// "Deixar com o cuteleiro" = valor antigo de DEIXO, em orçamentos já gravados.
const VAGO = new Set([DEIXO, "Deixar com o cuteleiro", "Não sei", ""]);
const firme = (v: string) => (VAGO.has(v.trim()) ? "" : v.trim());

/** Pré-preenche com o orçamento: cliente e a faca pedida (sem valor: quem dá o preço é o cuteleiro). */
export function fromQuote(q: QuoteRow, hoje = todaySP()): ProposalForm {
  const tipo = firme(q.tipo);
  return {
    ...blankForm(hoje),
    nome: q.nome,
    whatsapp: q.whatsapp,
    email: q.email,
    cidade: q.cidade,
    uf: q.uf,
    itens: [
      {
        ...blankItem(),
        descricao: tipo ? `${tipo} sob encomenda` : "Faca sob encomenda",
        tipo,
        aco: firme(q.aco),
        comprimento: firme(q.comprimento),
        cabo: firme(q.cabo),
        gravacao: q.personalizacao,
      },
    ],
  };
}

export function fromProposal(p: Proposal): ProposalForm {
  return {
    nome: p.nome,
    whatsapp: p.whatsapp,
    email: p.email,
    cidade: p.cidade,
    uf: p.uf,
    itens: p.itens.map((i) => ({ ...blankItem(), ...i, valor: centsToInput(i.valor) })),
    frete: centsToInput(p.frete),
    desconto: centsToInput(p.desconto),
    sinal_tipo: p.sinal_tipo,
    sinal: p.sinal_tipo === "pct" ? String(p.sinal) : centsToInput(p.sinal),
    prazo: p.prazo,
    validade: p.validade,
    pagamento: p.pagamento,
    observacoes: p.observacoes,
  };
}

const pct = (s: string) => {
  const t = s.replace("%", "").trim();
  if (!t) return 0;
  return /^\d{1,3}$/.test(t) ? Number(t) : null;
};

/**
 * Texto → valores do schema (centavos). Erros de número por campo ("itens.0.valor", "frete"…);
 * o resto (obrigatórios, limites) o servidor valida com o ProposalInputSchema.
 */
export function toInput(f: ProposalForm): { input: ProposalInput; erros: Record<string, string> } {
  const erros: Record<string, string> = {};
  const money = (campo: string, v: string) => {
    const c = parseBRL(v);
    if (c === null) erros[campo] = "Valor inválido. Ex.: 1.400 ou 1.400,50";
    return c ?? 0;
  };
  const itens = f.itens.map((i, n) => ({ ...i, valor: money(`itens.${n}.valor`, i.valor) }));
  let sinal = 0;
  if (f.sinal_tipo === "pct") {
    const p = pct(f.sinal);
    if (p === null || p > 100) erros.sinal = "Use um número de 0 a 100.";
    sinal = p ?? 0;
  } else sinal = money("sinal", f.sinal);
  return {
    input: {
      ...f,
      itens,
      frete: money("frete", f.frete),
      desconto: money("desconto", f.desconto),
      sinal,
    },
    erros,
  };
}

/** Proposta montada a partir do formulário, para gerar o PDF no navegador (mesmos dados que acabaram de ser salvos). */
export function localProposal(
  input: ProposalInput,
  meta: { id: string; numero: number; quoteId: string | null },
): Proposal {
  const agora = new Date().toISOString();
  return {
    ...input,
    id: meta.id,
    numero: meta.numero,
    quote_id: meta.quoteId,
    status: "rascunho",
    total: calcTotais(input).total,
    token: "",
    enviada_em: null,
    created_at: agora,
    updated_at: agora,
    locked: false,
  };
}
