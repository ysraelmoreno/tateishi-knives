import { getDb, getEnv } from "@/lib/env";
import { getProposalByToken, TOKEN_RE } from "@/lib/proposals/repo";
import { loadProposalPdf, pdfFilename, pdfResponse } from "@/lib/proposals/storage";
import { quotesKey } from "@/lib/quotes/key";

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow, noarchive", "Referrer-Policy": "no-referrer" };
const notFound = () => new Response("Não encontrada", { status: 404, headers: { "Cache-Control": "no-store", ...NOINDEX } });

/** PDF da proposta pelo link público (o arquivo guardado no envio). Rascunho, token inválido ou sem arquivo → 404. */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN_RE.test(token)) return notFound();
  const key = await quotesKey();
  if (!key) return notFound();
  const p = await getProposalByToken(getDb(), key, token);
  if (!p || p.locked) return notFound();
  // Só o arquivo guardado no envio; se faltar, 404 (o Worker não gera PDF).
  const pdf = await loadProposalPdf(getEnv().MEDIA, key, p.id);
  if (!pdf) return notFound();
  return pdfResponse(pdf, pdfFilename(p), true, NOINDEX);
}
