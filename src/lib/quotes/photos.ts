import { sniffImageType } from "@/lib/images";
import { decryptBytes, encryptBytes } from "./crypto";

// Fotos de referência do orçamento (facas que o cliente gosta, cabos, gravações).
// O navegador reduz para 1600 px em JPEG — o que também tira o EXIF (GPS do celular) — e o servidor
// grava no R2 cifrado com a QUOTES_KEY, em orcamentos/<id>/<n>. Fora de fotos/: a rota pública /img não serve.

export const QUOTE_PHOTOS_MAX = 5;
export const QUOTE_PHOTO_MAX_BYTES = 1024 * 1024;
const LADO = 1600;

export const quotePhotoKey = (id: string, n: number) => `orcamentos/${id}/${n}`;

/** Navegador: reduz a foto (maior lado 1600 px) e devolve um JPEG. */
export async function shrinkQuotePhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, LADO / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error();
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const q of [0.82, 0.7, 0.55]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
      if (blob && blob.size <= QUOTE_PHOTO_MAX_BYTES) return blob;
    }
    throw new Error();
  } finally {
    bitmap.close();
  }
}

/** Servidor: arquivos do FormData → bytes JPEG/WebP validados pelo conteúdo, ou mensagem de erro. */
export async function readQuotePhotos(
  files: FormDataEntryValue[],
): Promise<{ ok: true; fotos: Uint8Array[] } | { ok: false; erro: string }> {
  const blobs = files.filter((f): f is File => typeof f !== "string" && f.size > 0);
  if (blobs.length > QUOTE_PHOTOS_MAX) return { ok: false, erro: `Envie no máximo ${QUOTE_PHOTOS_MAX} fotos.` };
  const fotos: Uint8Array[] = [];
  for (const b of blobs) {
    if (b.size > QUOTE_PHOTO_MAX_BYTES) return { ok: false, erro: "Alguma foto ficou grande demais. Remova e escolha de novo." };
    const bytes = new Uint8Array(await b.arrayBuffer());
    if (!sniffImageType(bytes)) return { ok: false, erro: "Envie só fotos (JPG ou WebP)." };
    fotos.push(bytes);
  }
  return { ok: true, fotos };
}

/** Grava cifradas; devolve quantas gravou (falha no R2 não perde o pedido). */
export async function saveQuotePhotos(media: R2Bucket, key: CryptoKey, id: string, fotos: Uint8Array[]): Promise<number> {
  let n = 0;
  for (const bytes of fotos) {
    try {
      await media.put(quotePhotoKey(id, n), await encryptBytes(key, id, n, bytes));
      n++;
    } catch (err) {
      console.error("orçamento: falha ao gravar foto", err instanceof Error ? err.message : err);
      break;
    }
  }
  return n;
}

/** Bytes decifrados e tipo, ou null. */
export async function loadQuotePhoto(
  media: R2Bucket,
  key: CryptoKey,
  id: string,
  n: number,
): Promise<{ bytes: Uint8Array; type: string } | null> {
  const obj = await media.get(quotePhotoKey(id, n));
  if (!obj) return null;
  const bytes = await decryptBytes(key, id, n, new Uint8Array(await obj.arrayBuffer()));
  const type = bytes && sniffImageType(bytes);
  return bytes && type ? { bytes, type } : null;
}
