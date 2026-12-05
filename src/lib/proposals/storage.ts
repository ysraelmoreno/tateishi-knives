import { decryptBlob, encryptBlob } from "@/lib/quotes/crypto";
import { proposalPdf } from "./pdf";
import type { Proposal } from "./repo";

// PDF da proposta enviada fica no R2 (cifrado com a QUOTES_KEY), em propostas/<id>.pdf: fora de fotos/, então
// a rota pública /img não serve. Gerado uma vez ao enviar — o cliente baixa sempre o mesmo documento e o Worker
// não refaz o PDF (CPU) a cada download. Rascunho não é guardado: o painel gera na hora.

export const proposalPdfKey = (id: string) => `propostas/${id}.pdf`;

export async function storeProposalPdf(media: R2Bucket, key: CryptoKey, id: string, pdf: Uint8Array) {
  await media.put(proposalPdfKey(id), await encryptBlob(key, "proposal", id, "pdf", pdf), {
    httpMetadata: { contentType: "application/octet-stream" },
  });
}

export async function dropProposalPdf(media: R2Bucket, id: string) {
  await media.delete(proposalPdfKey(id));
}

/** PDF guardado, ou gera (e guarda, se não for rascunho). Falha do R2 não impede o download. */
export async function proposalPdfBytes(media: R2Bucket, key: CryptoKey, p: Proposal): Promise<Uint8Array> {
  if (p.status !== "rascunho") {
    try {
      const obj = await media.get(proposalPdfKey(p.id));
      const pdf = obj && (await decryptBlob(key, "proposal", p.id, "pdf", new Uint8Array(await obj.arrayBuffer())));
      if (pdf) return pdf;
    } catch (err) {
      console.error("proposta: falha ao ler PDF do R2", err instanceof Error ? err.message : err);
    }
  }
  const pdf = await proposalPdf(p);
  if (p.status !== "rascunho") await storeProposalPdf(media, key, p.id, pdf).catch(() => {});
  return pdf;
}

export const pdfResponse = (pdf: Uint8Array, filename: string, download: boolean, extra: Record<string, string> = {}) =>
  new Response(pdf as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...extra,
    },
  });
