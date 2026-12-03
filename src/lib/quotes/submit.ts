import { hit, ipKey } from "@/lib/rate-limit";
import { run } from "@/lib/db";
import { insertQuote } from "./repo";
import { readQuotePhotos, saveQuotePhotos } from "./photos";
import { listCategorias, quoteTipos } from "@/lib/catalog/categorias";
import { fieldErrors, QUOTE_MESSAGES, QuoteInputSchema } from "./schema";

export type QuoteResult =
  | { ok: true; id: string }
  | {
      ok: false;
      erro: "turnstile" | "limite" | "campos" | "indisponivel";
      mensagem: string;
      campos?: Record<string, string>;
    };

export const QUOTE_LIMIT = 5;
export const QUOTE_WINDOW_SEC = 3600;

/**
 * Pedido de orçamento público. Ordem: Turnstile → limite por IP (5/h, a tentativa recusada também conta)
 * → QuoteInputSchema → insert com os dados pessoais cifrados (crypto.ts). `raw` já no formato do schema (a action converte o FormData).
 */
export async function createQuote(
  db: D1Database,
  raw: unknown,
  ctx: {
    turnstileOk: boolean;
    ip: string;
    salt: string;
    key: CryptoKey | null;
    /** Fotos de referência (arquivos do FormData) e o bucket onde gravar. */
    fotos?: FormDataEntryValue[];
    media?: R2Bucket;
  },
): Promise<QuoteResult> {
  if (!ctx.turnstileOk)
    return {
      ok: false,
      erro: "turnstile",
      mensagem:
        "Não conseguimos confirmar o envio. Marque a verificação de novo e tente outra vez.",
    };
  const limite = await hit(
    db,
    await ipKey("quote:", ctx.ip, ctx.salt),
    QUOTE_LIMIT,
    QUOTE_WINDOW_SEC,
  );
  if (!limite.ok)
    return {
      ok: false,
      erro: "limite",
      mensagem: "Recebemos muitos pedidos deste endereço. Tente de novo mais tarde.",
    };
  const parsed = QuoteInputSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      erro: "campos",
      mensagem: "Confira os campos marcados.",
      campos: fieldErrors(parsed.error),
    };
  if (!quoteTipos(await listCategorias(db)).includes(parsed.data.tipo))
    return { ok: false, erro: "campos", mensagem: "Confira os campos marcados.", campos: { tipo: QUOTE_MESSAGES.tipo } };
  const fotos = await readQuotePhotos(ctx.fotos ?? []);
  if (!fotos.ok) return { ok: false, erro: "campos", mensagem: "Confira os campos marcados.", campos: { fotos: fotos.erro } };
  // Sem QUOTES_KEY não grava dado pessoal em texto puro: recusa (falha fechada).
  if (!ctx.key)
    return {
      ok: false,
      erro: "indisponivel",
      mensagem: "Não conseguimos registrar o pedido agora. Tente mais tarde ou chame no WhatsApp.",
    };
  const id = await insertQuote(db, parsed.data, ctx.key);
  if (fotos.fotos.length && ctx.media) {
    const n = await saveQuotePhotos(ctx.media, ctx.key, id, fotos.fotos);
    if (n) await run(db, "UPDATE quotes SET fotos = ? WHERE id = ?", n, id);
  }
  return { ok: true, id };
}
