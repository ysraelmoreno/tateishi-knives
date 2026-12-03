"use server";

import { authEnv, clientIp } from "@/lib/auth/guard";
import { getDb, getEnv } from "@/lib/env";
import { quoteFromForm } from "@/lib/quotes/form";
import { getWhatsapp } from "@/lib/settings";
import { quotesKey } from "@/lib/quotes/key";
import { createQuote, type QuoteResult } from "@/lib/quotes/submit";
import { verifyTurnstile } from "@/lib/turnstile";

/**
 * Única Server Action pública do site (sem requireAdmin): quem protege é o Turnstile + limite por IP.
 * Sem TURNSTILE_SECRET_KEY o siteverify recusa (falha fechada).
 */
export type SubmitQuoteResult = QuoteResult & { whatsapp?: string };

export async function submitQuote(fd: FormData): Promise<SubmitQuoteResult> {
  const ip = await clientIp();
  const token = String(fd.get("cf-turnstile-response") ?? "").slice(0, 2048);
  const turnstileOk = await verifyTurnstile(token, getEnv().TURNSTILE_SECRET_KEY ?? "", ip);
  // ponytail: sem RATE_LIMIT_SALT o hash do IP fica sem sal (o limite continua valendo).
  const salt = authEnv().RATE_LIMIT_SALT ?? "";
  const db = getDb();
  const r = await createQuote(db, quoteFromForm(fd), {
    turnstileOk,
    ip,
    salt,
    key: await quotesKey(),
    fotos: fd.getAll("fotos"),
    media: getEnv().MEDIA,
  });
  // Sucesso: número do WhatsApp para o link do resumo (a página é estática, não o conhece).
  return r.ok ? { ...r, whatsapp: await getWhatsapp(db) } : r;
}
