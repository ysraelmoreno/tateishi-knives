import { draftMode } from "next/headers";
import { requireAdminApi } from "@/lib/auth/guard";
import { isPageId, PAGES } from "@/lib/pages/registry";

// Prévia do editor: ?p=<página> (PAGES), exige sessão, liga o draftMode() e redireciona para a rota.
// Páginas em draft mode: o Next responde sem cache (private, no-store) e o DraftPreview marca noindex.
const PRIVATE = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

export async function GET(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const p = new URL(req.url).searchParams.get("p");
  if (!isPageId(p))
    return Response.json({ error: "Página desconhecida." }, { status: 400, headers: PRIVATE });
  (await draftMode()).enable();
  return new Response(null, { status: 307, headers: { ...PRIVATE, Location: PAGES[p].rota } });
}
