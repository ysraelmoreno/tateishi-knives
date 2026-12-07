// Prazo médio das encomendas: funções puras (servem ao cliente, sem D1). Leitura e gravação em lib/settings.ts.

/** Prazo médio de uma encomenda, em dias (settings 'prazo' = "min-max"). Mostrado no Início, no orçamento e na faca. */
export type Prazo = { min: number; max: number };
export const PRAZO_PADRAO: Prazo = { min: 30, max: 60 };
export const PRAZO_MAX_DIAS = 365;

/** min e max inteiros, 1 ≤ min ≤ max ≤ 365; senão null. */
export function parsePrazo(minRaw: unknown, maxRaw: unknown): Prazo | null {
  const min = Number(String(minRaw ?? "").trim());
  const max = Number(String(maxRaw ?? "").trim());
  if (!Number.isInteger(min) || !Number.isInteger(max)) return null;
  return min >= 1 && min <= max && max <= PRAZO_MAX_DIAS ? { min, max } : null;
}

/** "30 a 60 dias" (ou "45 dias" quando min = max). */
export const prazoTexto = (p: Prazo) =>
  p.min === p.max ? `${p.min} dias` : `${p.min} a ${p.max} dias`;
/** "30–60" para números grandes (hero do Início). */
export const prazoCurto = (p: Prazo) => (p.min === p.max ? `${p.min}` : `${p.min}–${p.max}`);
