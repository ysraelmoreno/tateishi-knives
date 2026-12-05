import { SITE_URL } from "@/lib/seo/meta";
import { waLink, withBrDdi } from "@/lib/whatsapp";
import type { Proposal } from "./repo";

/** Caminho do link público da proposta. */
export const proposalPath = (token: string) => `/proposta/${token}`;

/** Em produção sempre o domínio do site; no `next dev`, a origem da requisição (para testar o link). */
export const publicBase = (origin: string | null) => (process.env.NODE_ENV === "production" || !origin ? SITE_URL : origin);

/** Mensagem pronta do WhatsApp, na voz do Rafael (COPY.md §1). */
export function proposalWaText(p: Pick<Proposal, "nome" | "itens">, link: string): string {
  const primeiro = p.nome.trim().split(/\s+/)[0] ?? "";
  const oque = p.itens.length > 1 ? "as suas facas" : "a sua faca";
  return (
    `Olá, ${primeiro}. Aqui é o Rafael, da R. Tateishi Cutelaria. Segue a proposta que preparei para ${oque}:\n${link}\n` +
    "No link você vê todos os detalhes e baixa o PDF. Qualquer dúvida, me chama por aqui."
  );
}

/** wa.me para o número do cliente (ou sem número, para escolher o contato no WhatsApp). */
export const proposalWaLink = (p: Pick<Proposal, "nome" | "itens" | "whatsapp">, link: string) =>
  p.whatsapp.trim() ? waLink(withBrDdi(p.whatsapp), proposalWaText(p, link)) : `https://wa.me/?text=${encodeURIComponent(proposalWaText(p, link))}`;
