import { getProposal, markSent } from "./repo";
import { dropProposalPdf, readProposalPdfUpload, storeProposalPdf } from "./storage";

export type SendResult = { ok: true } | { ok: false; status: number; erro: string };

/**
 * Envio de um rascunho com o PDF que o navegador do Rafa gerou: valida, guarda cifrado no R2, marca enviada
 * (cria o link público) e passa um orçamento novo a respondido. Quem chama já conferiu sessão e origem.
 */
export async function sendWithPdf(db: D1Database, media: R2Bucket, key: CryptoKey, id: string, form: FormData): Promise<SendResult> {
  const up = await readProposalPdfUpload(form);
  if (!up.ok) return up;
  const p = await getProposal(db, key, id);
  if (!p) return { ok: false, status: 404, erro: "Essa proposta não existe mais. Recarregue a página." };
  if (p.status !== "rascunho" || p.locked) return { ok: false, status: 409, erro: "Essa proposta não é mais rascunho. Recarregue a página." };
  // PDF primeiro: se o R2 falhar, a proposta continua rascunho e o Rafa tenta de novo.
  await storeProposalPdf(media, key, id, up.pdf);
  if (!(await markSent(db, key, id))) {
    await dropProposalPdf(media, id).catch(() => {});
    return { ok: false, status: 409, erro: "Não deu para enviar. Recarregue a página." };
  }
  if (p.quote_id)
    await db
      .prepare("UPDATE quotes SET status = 'respondido', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND status = 'novo'")
      .bind(p.quote_id)
      .run();
  return { ok: true };
}
