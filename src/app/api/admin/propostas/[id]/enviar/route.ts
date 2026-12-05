import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth/guard";
import { getEnv } from "@/lib/env";
import { sendWithPdf } from "@/lib/proposals/send";
import { PROPOSAL_PDF_MAX } from "@/lib/proposals/storage";
import { quotesKey } from "@/lib/quotes/key";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * "Enviar ao cliente": multipart com o PDF gerado no navegador (lib/proposals/pdf-browser.ts).
 * Route handler como api/admin/upload: sessão de admin, origem do próprio site (CSRF) e tamanho antes de ler.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const denied = await requireAdminApi();
  if (denied) return denied;
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Origem não permitida." }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > PROPOSAL_PDF_MAX + 64 * 1024)
    return json({ error: "PDF grande demais (máximo 2 MB)." }, 413);
  const { id } = await params;
  if (!UUID.test(id)) return json({ error: "Proposta não encontrada." }, 404);
  const key = await quotesKey();
  if (!key) return json({ error: "Chave dos dados (QUOTES_KEY) ausente." }, 503);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Envio inválido." }, 400);
  }
  const { DB, MEDIA } = getEnv();
  const r = await sendWithPdf(DB, MEDIA, key, id, form);
  if (!r.ok) return json({ error: r.erro }, r.status);
  revalidatePath("/admin", "layout");
  return json({ ok: true });
}
