import { requireAdminApi } from "@/lib/auth/guard";
import { run } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { imageKey, imageSrc, MAX_UPLOAD_BODY, validateUpload } from "@/lib/images";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * POST multipart com a foto já redimensionada no navegador (lib/images.ts → resizeInBrowser + uploadForm).
 * Route handler (não Server Action) porque o corpo passa do limite das actions.
 */
export async function POST(request: Request): Promise<Response> {
  const denied = await requireAdminApi();
  if (denied) return denied;
  // CSRF: só aceita formulário vindo do próprio site.
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return json({ error: "Origem não permitida." }, 403);
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BODY) {
    return json({ error: "Foto grande demais (máximo 1,5 MB por tamanho)." }, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Envio inválido." }, 400);
  }
  const check = await validateUpload(form);
  if (!check.ok) return json({ error: check.error }, check.status);

  const { DB, MEDIA } = getEnv();
  const { alt, width, height, files } = check.value;
  const id = crypto.randomUUID();
  await Promise.all(
    files.map((f) =>
      MEDIA.put(imageKey(id, f.width), f.bytes, { httpMetadata: { contentType: f.type } }),
    ),
  );
  const sizes = files.map((f) => f.width);
  await run(
    DB,
    "INSERT INTO images (id, alt, width, height, sizes) VALUES (?, ?, ?, ?, ?)",
    id,
    alt,
    width,
    height,
    JSON.stringify(sizes),
  );
  return json({ id, sizes, width, height, src: imageSrc(id, files[files.length - 1].width) }, 201);
}
