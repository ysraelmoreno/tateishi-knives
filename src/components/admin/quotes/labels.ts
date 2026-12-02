import type { QuoteStatus } from "@/lib/quotes/schema";

export const STATUS_LABEL: Record<QuoteStatus, string> = {
  novo: "Novo",
  respondido: "Respondido",
  fechado: "Fechado",
  perdido: "Perdido",
};

const TZ = "America/Sao_Paulo";
export const quando = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(
    new Date(iso),
  );
