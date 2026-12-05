import { getDb, getEnv } from "@/lib/env";
import { pdfFilename } from "@/lib/proposals/pdf";
import { getProposalByToken, TOKEN_RE } from "@/lib/proposals/repo";
import { pdfResponse, proposalPdfBytes } from "@/lib/proposals/storage";
import { quotesKey } from "@/lib/quotes/key";

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow, noarchive", "Referrer-Policy": "no-referrer" };
const notFound = () => new Response("Não encontrada", { status: 404, headers: { "Cache-Control": "no-store", ...NOINDEX } });

/** PDF da proposta pelo link público (o mesmo arquivo guardado no envio). Rascunho/token inválido → 404. */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN_RE.test(token)) return notFound();
  const key = await quotesKey();
  if (!key) return notFound();
  const p = await getProposalByToken(getDb(), key, token);
  if (!p || p.locked) return notFound();
  const pdf = await proposalPdfBytes(getEnv().MEDIA, key, p);
  return pdfResponse(pdf, pdfFilename(p), true, NOINDEX);
}
