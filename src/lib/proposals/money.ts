// Dinheiro das propostas: tudo em centavos (inteiros), para a soma nunca errar por arredondamento.

/** "1.400", "1.400,50", "1400.5", "R$ 1.400,00" → centavos. Vazio → 0. Inválido → null. */
export function parseBRL(text: string): number | null {
  const t = text.replace(/R\$|\s/g, "");
  if (!t) return 0;
  if (!/^\d[\d.,]*$/.test(t)) return null;
  let inteiro = t;
  let frac = "";
  const virgula = t.lastIndexOf(",");
  if (virgula >= 0) {
    inteiro = t.slice(0, virgula);
    frac = t.slice(virgula + 1);
  } else {
    // Só pontos: "1.400" é milhar; "1400.5" (um ponto e 1–2 casas no fim) é decimal.
    const m = /^(\d+)\.(\d{1,2})$/.exec(t);
    if (m) [, inteiro, frac] = m;
  }
  if (frac.length > 2 || /[,]/.test(inteiro)) return null;
  const reais = Number(inteiro.replace(/\./g, ""));
  if (!Number.isSafeInteger(reais)) return null;
  return reais * 100 + Number(frac.padEnd(2, "0") || 0);
}

const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
/** 140000 → "R$ 1.400,00" (com espaço normal, para o PDF não tropeçar no espaço fino). */
export const brl = (cents: number) => fmt.format(cents / 100).replace(/\s/g, " ");

/** Centavos → texto para o campo do formulário: 140000 → "1.400,00"; 0 → "". */
export const centsToInput = (cents: number) =>
  cents ? new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2 }).format(cents / 100) : "";

export type SinalTipo = "pct" | "valor";

export type Totais = {
  subtotal: number;
  frete: number;
  desconto: number;
  total: number;
  sinal: number;
  restante: number;
};

/**
 * Subtotal (soma das facas) + frete − desconto = total (nunca negativo).
 * Sinal: porcentagem do total (arredondada ao centavo) ou valor fixo (no máximo o total).
 */
export function calcTotais(p: {
  itens: { valor: number }[];
  frete: number;
  desconto: number;
  sinal_tipo: SinalTipo;
  sinal: number;
}): Totais {
  const subtotal = p.itens.reduce((a, i) => a + i.valor, 0);
  const desconto = Math.min(p.desconto, subtotal + p.frete);
  const total = subtotal + p.frete - desconto;
  const sinal =
    p.sinal_tipo === "pct" ? Math.round((total * Math.min(100, Math.max(0, p.sinal))) / 100) : Math.min(p.sinal, total);
  return { subtotal, frete: p.frete, desconto, total, sinal, restante: total - sinal };
}
