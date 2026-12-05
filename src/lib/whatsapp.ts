import { QUOTE_LABELS, type QuoteInput } from "./quotes/schema";

export const INTEREST_ORIGINS = ["home", "catalogo", "tipo", "faca"] as const;
export type InterestOrigin = (typeof INTEREST_ORIGINS)[number];

/** Só dígitos (DDI + DDD + número). */
export const digits = (numero: string) => numero.replace(/\D/g, "");

/** Celular do Brasil com DDI: o formulário de orçamento grava "(11) 98765-4321", sem o 55. */
export function withBrDdi(numero: string): string {
  const n = digits(numero);
  return n.length <= 11 ? `55${n}` : n;
}

/** https://wa.me/<numero>[?text=<texto codificado>] */
export function waLink(numero: string, texto?: string): string {
  const base = `https://wa.me/${digits(numero)}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

/** Link de interesse numa faca: passa pela rota que conta o interesse e redireciona ao WhatsApp (T09). */
export function interestHref(knife: { id: string }, origem: InterestOrigin): string {
  return `/api/interesse/${encodeURIComponent(knife.id)}?origem=${origem}`;
}

/** Mensagem do interesse: "Olá! Tenho interesse na faca <nome>. <url>" */
export function interestText(nome: string, url: string): string {
  return `Olá! Tenho interesse na faca ${nome}. ${url}`;
}

/** Mensagem do orçamento para o WhatsApp (waText do protótipo). */
export function quoteWaText(q: Partial<QuoteInput>): string {
  const lines = ["Olá, Rafael! Quero um orçamento de faca sob encomenda."];
  for (const [k, label] of Object.entries(QUOTE_LABELS)) {
    if (k === "referencias") continue;
    const v = q[k as keyof QuoteInput];
    if (typeof v === "string" && v.trim()) lines.push(`${label}: ${v.trim()}`);
  }
  if (q.referencias) lines.push("Tenho fotos de referência para enviar.");
  return lines.join("\n");
}
