"use client";

import { useEffect } from "react";
import { buildProposalPdf } from "@/lib/proposals/pdf-browser";

export type BuildPdf = typeof buildProposalPdf;

/**
 * Entrega o gerador de PDF (pdf-lib) a quem montou. Carregado com next/dynamic { ssr: false } e só depois do
 * clique: pdf-lib não entra no bundle do servidor nem no carregamento inicial do painel.
 */
export default function PdfEngine({ onReady }: { onReady: (build: BuildPdf) => void }) {
  useEffect(() => onReady(buildProposalPdf), [onReady]);
  return null;
}
