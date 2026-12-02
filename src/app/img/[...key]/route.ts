import { getEnv } from "@/lib/env";
import { IMAGE_KEY_RE } from "@/lib/images";

const notFound = () =>
  new Response("Não encontrada", { status: 404, headers: { "Cache-Control": "no-store" } });

/** Serve as fotos do R2. A chave nunca é reaproveitada (uuid novo por upload), então o cache é eterno. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> },
): Promise<Response> {
  const key = (await params).key.join("/");
  if (!IMAGE_KEY_RE.test(key)) return notFound();

  const obj = await getEnv().MEDIA.get(key, { onlyIf: request.headers });
  if (!obj) return notFound();

  const headers = new Headers({
    "Cache-Control": "public, max-age=31536000, immutable",
    "Content-Type": obj.httpMetadata?.contentType ?? "image/webp",
    ETag: obj.httpEtag,
    "X-Content-Type-Options": "nosniff",
  });
  // Pré-condição satisfeita (If-None-Match igual): R2 devolve o objeto sem corpo.
  if (!("body" in obj)) return new Response(null, { status: 304, headers });
  return new Response(obj.body, { headers });
}
