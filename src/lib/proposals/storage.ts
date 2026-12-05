import { decryptBlob, encryptBlob } from "@/lib/quotes/crypto";

// PDF da proposta enviada fica no R2 (cifrado com a QUOTES_KEY), em propostas/<id>.pdf: fora de fotos/, então
// a rota pública /img não serve. Quem gera é o navegador do Rafa ao enviar (pdf-browser.ts); o Worker só valida,
// cifra, guarda e depois lê e decifra. Nunca gera PDF (limite de 10 ms de CPU do plano Free).

export const proposalPdfKey = (id: string) => `propostas/${id}.pdf`;

/** Limite do PDF enviado pelo painel (o de uma faca tem ~100 KB; dez facas com observações, ~110 KB). */
export const PROPOSAL_PDF_MAX = 2 * 1024 * 1024;

export async function storeProposalPdf(media: R2Bucket, key: CryptoKey, id: string, pdf: Uint8Array) {
  await media.put(proposalPdfKey(id), await encryptBlob(key, "proposal", id, "pdf", pdf), {
    httpMetadata: { contentType: "application/octet-stream" },
  });
}

export async function dropProposalPdf(media: R2Bucket, id: string) {
  await media.delete(proposalPdfKey(id));
}

/** PDF guardado e decifrado, ou null (não existe, chave não bate ou arquivo trocado). */
export async function loadProposalPdf(media: R2Bucket, key: CryptoKey, id: string): Promise<Uint8Array | null> {
  const obj = await media.get(proposalPdfKey(id));
  if (!obj) return null;
  return decryptBlob(key, "proposal", id, "pdf", new Uint8Array(await obj.arrayBuffer()));
}

const isPdf = (b: Uint8Array) => b.length > 5 && String.fromCharCode(...b.slice(0, 5)) === "%PDF-";

/** Arquivo "pdf" do formulário do envio → bytes, ou erro com status HTTP. */
export async function readProposalPdfUpload(
  form: FormData,
): Promise<{ ok: true; pdf: Uint8Array } | { ok: false; status: number; erro: string }> {
  const f = form.get("pdf");
  if (!f || typeof f === "string") return { ok: false, status: 400, erro: "Faltou o PDF da proposta." };
  if (f.size > PROPOSAL_PDF_MAX) return { ok: false, status: 413, erro: "PDF grande demais (máximo 2 MB)." };
  const pdf = new Uint8Array(await f.arrayBuffer());
  if (!isPdf(pdf)) return { ok: false, status: 400, erro: "O arquivo enviado não é um PDF." };
  return { ok: true, pdf };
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

/** Nome do arquivo para download: proposta-0007-r-tateishi.pdf */
export const pdfFilename = (p: { numero: number }) => `proposta-${String(p.numero).padStart(4, "0")}-r-tateishi.pdf`;
