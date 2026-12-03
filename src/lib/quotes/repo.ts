import { run } from "@/lib/db";
import { encryptRow } from "./crypto";
import type { QuoteInput } from "./schema";

/** Texto gravado em quotes.referencias quando o cliente marca o aviso das fotos (sem upload público). */
export const REFERENCIAS_TEXTO = "Tem fotos para enviar pelo WhatsApp";

/** Grava um pedido novo (`status='novo'` pelo default da tabela), dados pessoais cifrados, e devolve o id. */
export async function insertQuote(db: D1Database, input: QuoteInput, key: CryptoKey): Promise<string> {
  const id = crypto.randomUUID();
  const q = await encryptRow(key, id, { ...input, referencias: input.referencias ? REFERENCIAS_TEXTO : "" });
  await run(
    db,
    `INSERT INTO quotes (id, nome, whatsapp, email, cidade, uf, tipo, uso, comprimento, aco, cabo,
       personalizacao, faixa, prazo, referencias, mensagem, contato_pref, faca_ref)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    q.nome,
    q.whatsapp,
    q.email,
    q.cidade,
    q.uf,
    q.tipo,
    q.uso,
    q.comprimento,
    q.aco,
    q.cabo,
    q.personalizacao,
    q.faixa,
    q.prazo,
    q.referencias,
    q.mensagem,
    q.contato_pref,
    q.faca_ref || null,
  );
  return id;
}
