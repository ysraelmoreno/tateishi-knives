// Interesse numa faca: grava em `interests` e devolve o link do WhatsApp (T09).
import { run } from "./db";
import { getKnife } from "./catalog/queries";
import { getWhatsapp, WHATSAPP_FALLBACK } from "./settings";
import { interestText, waLink } from "./whatsapp";

/** Origens de clique no WhatsApp (SEO.md §9). Fora da lista vira `outro`. */
export const ORIGENS = [
  "home",
  "catalogo",
  "tipo",
  "faca",
  "portfolio",
  "cuteleiro",
  "flutuante",
  "rodape",
] as const;
export type InterestOrigem = (typeof ORIGENS)[number] | "outro";

/** id especial para links sem faca (botão flutuante, rodapé…). */
export const GERAL = "geral";
export const GERAL_TEXT = "Olá! Vim pelo site.";

/** `origem` fora da lista vira `outro`. */
export const normalizeOrigem = (v: string | null | undefined): InterestOrigem =>
  (ORIGENS as readonly string[]).includes(v ?? "") ? (v as InterestOrigem) : "outro";

/**
 * Registra o interesse e devolve a URL do wa.me: faca publicada → mensagem com nome e link;
 * inexistente/não publicada ou qualquer erro → WhatsApp genérico (nunca erro para o cliente).
 * Só faca existente (ou `geral`) gera linha: id arbitrário não enche a tabela.
 */
export async function registerInterest(
  db: D1Database,
  id: string,
  origem: string | null | undefined,
  siteOrigin: string,
): Promise<string> {
  let numero = WHATSAPP_FALLBACK;
  try {
    numero = await getWhatsapp(db);
    if (id === GERAL) {
      await record(db, GERAL, origem);
      return waLink(numero, GERAL_TEXT);
    }
    const knife = await getKnife(db, id);
    if (!knife) return waLink(numero);
    const url = `${siteOrigin}/faca/${encodeURIComponent(knife.id)}`;
    await record(db, knife.id, origem);
    return waLink(numero, interestText(knife.nome, url));
  } catch (err) {
    console.error("interesse: falha ao ler", err instanceof Error ? err.message : err);
    return waLink(numero);
  }
}

/** Grava 1 linha; falha de escrita não impede o redirecionamento. */
const record = (db: D1Database, knifeId: string, origem: string | null | undefined) =>
  run(
    db,
    "INSERT INTO interests (knife_id, origem) VALUES (?, ?)",
    knifeId,
    normalizeOrigem(origem),
  )
    .then(() => undefined)
    .catch((err: unknown) =>
      console.error("interesse: falha ao gravar", err instanceof Error ? err.message : err),
    );
