import { requireAdminApi } from "@/lib/auth/guard";
import { getDb, getEnv } from "@/lib/env";
import { pdfFilename } from "@/lib/proposals/pdf";
import { getProposal } from "@/lib/proposals/repo";
import { pdfResponse, proposalPdfBytes } from "@/lib/proposals/storage";
import { quotesKey } from "@/lib/quotes/key";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const notFound = () => new Response("Não encontrada", { status: 404, headers: { "Cache-Control": "no-store" } });

/** PDF da proposta no painel: rascunho gerado na hora (prévia), enviada o arquivo guardado. ?baixar=1 → download. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await params;
  if (!UUID.test(id)) return notFound();
  const key = await quotesKey();
  if (!key) return notFound();
  const p = await getProposal(getDb(), key, id);
  if (!p || p.locked) return notFound();
  const pdf = await proposalPdfBytes(getEnv().MEDIA, key, p);
  return pdfResponse(pdf, pdfFilename(p), new URL(req.url).searchParams.has("baixar"));
}
