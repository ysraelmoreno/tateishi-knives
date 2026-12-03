import { requireAdminApi } from "@/lib/auth/guard";
import { getEnv } from "@/lib/env";
import { quotesKey } from "@/lib/quotes/key";
import { loadQuotePhoto, QUOTE_PHOTOS_MAX } from "@/lib/quotes/photos";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const notFound = () => new Response("Não encontrada", { status: 404, headers: { "Cache-Control": "no-store" } });

/** Foto de referência de um orçamento: só no painel, decifrada na hora, nunca em cache público. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id, n } = await params;
  const i = Number(n);
  if (!UUID.test(id) || !Number.isInteger(i) || i < 0 || i >= QUOTE_PHOTOS_MAX) return notFound();
  const key = await quotesKey();
  if (!key) return notFound();
  const foto = await loadQuotePhoto(getEnv().MEDIA, key, id, i);
  if (!foto) return notFound();
  return new Response(foto.bytes as BodyInit, {
    headers: { "Content-Type": foto.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
