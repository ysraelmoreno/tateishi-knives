// Fotos do site: larguras permitidas, loader do next/image, redimensionamento no navegador e
// validação do upload (bytes mágicos, tamanho, larguras). Módulo puro: roda no navegador, no Worker e nos testes.

export const IMAGE_WIDTHS = [480, 960, 1600] as const;
export type ImageWidth = (typeof IMAGE_WIDTHS)[number];
export const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;
/** Teto do corpo do POST: 3 arquivos no máximo + campos do formulário. */
export const MAX_UPLOAD_BODY = IMAGE_WIDTHS.length * MAX_IMAGE_BYTES + 64 * 1024;
const WEBP_QUALITY = 0.82;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
/** Chave no R2 (e caminho depois de /img/): fotos/<uuid>/<largura>.webp, ou fotos/<uuid>/og.jpg (compartilhamento). */
export const IMAGE_KEY_RE = new RegExp(`^fotos/(${UUID})/(?:(480|960|1600)\\.webp|og\\.jpg)$`);
const UUID_RE = new RegExp(`^${UUID}$`);
/** Variante de compartilhamento (SEO.md §4.3): capa recortada em 1200×630, JPEG 0,85. */
export const OG_SIZE = { width: 1200, height: 630 } as const;
export const ogKey = (id: string) => `fotos/${id}/og.jpg`;
const IMG_SRC_RE = new RegExp(`^/img/fotos/(${UUID})/(480|960|1600)\\.webp$`);

export const imageKey = (id: string, w: ImageWidth) => `fotos/${id}/${w}.webp`;
/** URL guardada na faca/página: a maior largura enviada (o loader nunca passa dela). */
export const imageSrc = (id: string, maxWidth: ImageWidth) => `/img/${imageKey(id, maxWidth)}`;

/**
 * Loader do next/image (next.config.ts → images.loaderFile). `/img/fotos/<uuid>/<max>.webp` vira a menor
 * largura permitida ≥ `width`, sem passar da maior que existe para aquela foto. Outros caminhos
 * (ex.: /fotos/… do seed) passam como estão.
 */
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  const m = IMG_SRC_RE.exec(src);
  if (!m) return src;
  const max = Number(m[2]);
  const w = IMAGE_WIDTHS.find((x) => x >= width && x <= max) ?? max;
  return `/img/${imageKey(m[1], w as ImageWidth)}`;
}

/** Tipo pelo conteúdo, não pelo nome nem pelo Content-Type do cliente. */
export function sniffImageType(bytes: Uint8Array): "image/webp" | "image/jpeg" | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  return null;
}

export type UploadFile = {
  width: ImageWidth;
  bytes: Uint8Array;
  type: "image/webp" | "image/jpeg";
};
export type UploadInput = { alt: string; width: number; height: number; files: UploadFile[] };
export type UploadCheck =
  { ok: true; value: UploadInput } | { ok: false; status: number; error: string };

const fail = (status: number, error: string): UploadCheck => ({ ok: false, status, error });

/**
 * Valida o multipart do upload: campos `w480`/`w960`/`w1600` (arquivos), `width`/`height` (da maior) e `alt`.
 * 413 = arquivo grande demais; 415 = não é WebP/JPEG de verdade; 400 = resto.
 */
export async function validateUpload(form: FormData): Promise<UploadCheck> {
  const files: UploadFile[] = [];
  for (const w of IMAGE_WIDTHS) {
    const f = form.get(`w${w}`);
    if (f == null) continue;
    if (typeof f === "string") return fail(400, "Arquivo inválido.");
    if (f.size > MAX_IMAGE_BYTES)
      return fail(413, "Foto grande demais (máximo 1,5 MB por tamanho).");
    const bytes = new Uint8Array(await f.arrayBuffer());
    const type = sniffImageType(bytes);
    if (!type) return fail(415, "Envie uma foto em WebP ou JPEG.");
    files.push({ width: w, bytes, type });
  }
  for (const key of form.keys()) {
    if (!/^(w(480|960|1600)|width|height|alt)$/.test(key))
      return fail(400, `Campo inesperado: ${key}.`);
  }
  if (!files.length) return fail(400, "Nenhuma foto enviada.");
  // Larguras contínuas a partir de 480 (o navegador só reduz, nunca amplia).
  if (files.some((f, i) => f.width !== IMAGE_WIDTHS[i]))
    return fail(400, "Tamanhos da foto incompletos.");
  const width = Number(form.get("width"));
  const height = Number(form.get("height"));
  if (width !== files[files.length - 1].width) return fail(400, "Largura da foto não confere.");
  if (!Number.isInteger(height) || height < 1 || height > 10_000)
    return fail(400, "Altura inválida.");
  const alt = String(form.get("alt") ?? "")
    .trim()
    .slice(0, 200);
  return { ok: true, value: { alt, width, height, files } };
}

/**
 * Upload da variante og de uma foto já enviada: campos `id` (uuid da foto) e `og` (JPEG). Mandado pelo wizard
 * quando a foto vira capa (T15).
 */
export async function validateOgUpload(
  form: FormData,
): Promise<{ ok: true; id: string; bytes: Uint8Array } | { ok: false; status: number; error: string }> {
  for (const key of form.keys()) {
    if (key !== "id" && key !== "og") return { ok: false, status: 400, error: `Campo inesperado: ${key}.` };
  }
  const id = String(form.get("id") ?? "");
  const f = form.get("og");
  if (!UUID_RE.test(id) || !f || typeof f === "string") return { ok: false, status: 400, error: "Envio inválido." };
  if (f.size > MAX_IMAGE_BYTES) return { ok: false, status: 413, error: "Foto grande demais (máximo 1,5 MB por tamanho)." };
  const bytes = new Uint8Array(await f.arrayBuffer());
  if (sniffImageType(bytes) !== "image/jpeg") return { ok: false, status: 415, error: "A imagem de compartilhamento deve ser JPEG." };
  return { ok: true, id, bytes };
}

export type ResizedImage = {
  width: number;
  height: number;
  blobs: { width: ImageWidth; blob: Blob }[];
};

/**
 * No navegador: gera WebP 0,82 em 480/960/1600 (só as larguras ≤ a original; nunca amplia).
 * Navegador sem WebP no canvas cai para JPEG. Foto com menos de 480 px de largura é recusada.
 * Com `{ og: true }`: só a variante de compartilhamento (recorte central 1200×630, JPEG 0,85).
 */
export async function resizeInBrowser(file: Blob): Promise<ResizedImage>;
export async function resizeInBrowser(file: Blob, opts: { og: true }): Promise<Blob>;
export async function resizeInBrowser(file: Blob, opts?: { og: true }): Promise<ResizedImage | Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    if (opts?.og) return await ogBlob(bitmap);
    const widths = IMAGE_WIDTHS.filter((w) => w <= bitmap.width);
    if (!widths.length)
      throw new Error("Foto pequena demais: use uma com pelo menos 480 px de largura.");
    const blobs: ResizedImage["blobs"] = [];
    for (const w of widths) {
      const h = Math.round((bitmap.height * w) / bitmap.width);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Este navegador não consegue preparar a foto.");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, w, h);
      blobs.push({ width: w, blob: await toBlob(canvas) });
    }
    const max = widths[widths.length - 1];
    return { width: max, height: Math.round((bitmap.height * max) / bitmap.width), blobs };
  } finally {
    bitmap.close();
  }
}

async function ogBlob(bitmap: ImageBitmap): Promise<Blob> {
  const { width: W, height: H } = OG_SIZE;
  // Recorte central que cobre 1200×630 (como object-fit: cover).
  const scale = Math.max(W / bitmap.width, H / bitmap.height);
  const sw = W / scale;
  const sh = H / scale;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Este navegador não consegue preparar a foto.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, W, H);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Não foi possível preparar a foto.");
  return blob;
}

async function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, WEBP_QUALITY));
  const webp = await encode("image/webp");
  if (webp?.type === "image/webp") return webp;
  const jpeg = await encode("image/jpeg");
  if (!jpeg) throw new Error("Não foi possível preparar a foto.");
  return jpeg;
}

/** FormData pronto para POST /api/admin/upload. */
export function uploadForm(img: ResizedImage, alt: string): FormData {
  const form = new FormData();
  for (const { width, blob } of img.blobs) form.append(`w${width}`, blob, `${width}.webp`);
  form.append("width", String(img.width));
  form.append("height", String(img.height));
  form.append("alt", alt);
  return form;
}
