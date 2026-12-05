import type { ProposalShownStatus } from "@/lib/proposals/schema";

export const PSTATUS_LABEL: Record<ProposalShownStatus, string> = {
  rascunho: "Rascunho",
  enviada: "Enviada",
  aceita: "Aceita",
  recusada: "Recusada",
  expirada: "Expirada",
};
