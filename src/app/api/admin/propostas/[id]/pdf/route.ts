import { requireAdminApi } from "@/lib/auth/guard";
import { getDb, getEnv } from "@/lib/env";
import { getProposal } from "@/lib/proposals/repo";
import { loadProposalPdf, pdfFilename, pdfResponse } from "@/lib/proposals/storage";
import { quotesKey } from "@/lib/quotes/key";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const missing = (msg: string) =>
  new Response(msg, { status: 404, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });

/**
 * PDF de uma proposta enviada, no painel: só lê do R2 e decifra (o Worker não gera PDF).
 * Rascunho não tem arquivo: a prévia é gerada no navegador. ?baixar=1 → download.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await params;
  if (!UUID.test(id)) return missing("Proposta não encontrada.");
  const key = await quotesKey();
  if (!key) return missing("Chave dos dados (QUOTES_KEY) ausente.");
  const p = await getProposal(getDb(), key, id);
  if (!p) return missing("Proposta não encontrada.");
  const pdf = p.status === "rascunho" ? null : await loadProposalPdf(getEnv().MEDIA, key, id);
  if (!pdf) return missing("PDF não encontrado. Toque em “Editar de novo” e envie outra vez.");
  return pdfResponse(pdf, pdfFilename(p), new URL(req.url).searchParams.has("baixar"));
}
