import { getEnv } from "@/lib/env";
import { importQuotesKey } from "./crypto";

/** Chave dos orçamentos (secret QUOTES_KEY). Null se ausente/inválida: gravar recusa, ler mostra 🔒. */
export const quotesKey = () => importQuotesKey((getEnv() as unknown as { QUOTES_KEY?: string }).QUOTES_KEY);
