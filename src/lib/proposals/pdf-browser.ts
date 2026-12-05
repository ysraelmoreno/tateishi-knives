import { PDF_ASSET_FILES, type PdfAssets, proposalPdf } from "./pdf";
import type { Proposal } from "./repo";

// Navegador do painel: baixa fontes/logo de /pdf/ (uma vez por sessão) e monta o PDF com pdf-lib.
// Importe só com import() dinâmico a partir de um clique: pdf-lib (~1 MB) fica fora do bundle inicial
// e o Worker nunca gera PDF (limite de 10 ms de CPU do plano Free).

let assets: Promise<PdfAssets> | null = null;

function loadAssets(): Promise<PdfAssets> {
  assets ??= Promise.all(
    Object.entries(PDF_ASSET_FILES).map(async ([k, f]) => {
      const r = await fetch(`/pdf/${f}`);
      if (!r.ok) throw new Error(`Não deu para carregar ${f}`);
      return [k, new Uint8Array(await r.arrayBuffer())] as const;
    }),
  ).then((e) => Object.fromEntries(e) as PdfAssets);
  assets.catch(() => (assets = null)); // falhou (rede): tenta de novo no próximo clique
  return assets;
}

/** PDF da proposta, gerado aqui no navegador. Devolve os bytes e quanto tempo levou (ms). */
export async function buildProposalPdf(p: Proposal): Promise<{ pdf: Uint8Array; ms: number }> {
  const a = await loadAssets();
  const t0 = performance.now();
  const pdf = await proposalPdf(p, a);
  return { pdf, ms: Math.round(performance.now() - t0) };
}
