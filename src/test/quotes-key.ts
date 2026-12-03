import { importQuotesKey } from "@/lib/quotes/crypto";

/** Chave AES fixa dos testes (no Worker vem do secret QUOTES_KEY). */
export const testQuotesKey = () => importQuotesKey(btoa(String.fromCharCode(...new Uint8Array(32).fill(7)))) as Promise<CryptoKey>;
