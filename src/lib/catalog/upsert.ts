import { first, run } from "@/lib/db";
import { knifeTipos, listCategorias } from "./categorias";
import { KnifeSchema } from "./schema";

// Criar/editar faca pelo wizard do painel (T15). Quem chama (saveKnife) faz requireAdmin() e revalida.

/** Slug do nome: minúsculo, sem acento, [a-z0-9-], sem hífen nas pontas, até 60 caracteres. */
export function slugify(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

export type UpsertResult = { ok: true; id: string } | { ok: false; campos: Record<string, string> };

/** Mensagem por campo (o zod fala inglês; o dono lê português). */
const MSG: Record<string, string> = {
  id: "Endereço inválido: use letras minúsculas, números e hífens.",
  nome: "Dê um nome à faca (2 a 80 letras).",
  tipo: "Escolha o tipo da faca.",
  aco: "Aço: até 60 letras.",
  comprimento_mm: "Lâmina: entre 30 e 600 mm.",
  hrc: "Dureza: entre 40 e 70 HRC.",
  cabo: "Cabo: até 80 letras.",
  preco: "Preço inválido.",
  preco_max: "O “até” precisa ser maior que o “de”.",
  status: "Escolha a situação.",
  descricao: "Descrição longa demais.",
  historia: "História longa demais.",
  ano: "Ano entre 1990 e 2100.",
  fotos: "Alguma foto não foi enviada direito. Remova e envie de novo.",
  peso_g: "Peso: entre 1 e 5000 g.",
  espessura_mm: "Espessura: entre 0,5 e 20 mm.",
  chanfro: "Chanfro: até 40 letras.",
  seo_title: "Título no Google: até 60 letras.",
  seo_description: "Descrição no Google: até 155 letras.",
  og_image: "Escolha uma das fotos para compartilhamento.",
};

export const ID_TAKEN = "Já existe uma faca com este endereço.";
export const ID_LOCKED = "O endereço não muda depois de publicada.";

/**
 * Valida com KnifeSchema e grava. Sem `originalId` cria; com `originalId` edita a linha (o id só muda enquanto a
 * faca original nunca foi publicada: depois o endereço é permanente, sem tabela de redirecionamento).
 */
export async function upsertKnife(
  db: D1Database,
  raw: unknown,
  opts: { originalId?: string } = {},
): Promise<UpsertResult> {
  const parsed = KnifeSchema.safeParse(raw);
  if (!parsed.success) {
    const campos: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      campos[k] ??= MSG[k] ?? "Valor inválido.";
    }
    return { ok: false, campos };
  }
  const k = parsed.data;
  const { originalId } = opts;

  const campos: Record<string, string> = {};
  if (k.preco_max != null && (k.preco == null || k.preco_max <= k.preco)) campos.preco_max = MSG.preco_max;
  if (k.publicado && !k.fotos.length) campos.fotos = "Adicione pelo menos uma foto para publicar.";
  if (!knifeTipos(await listCategorias(db)).includes(k.tipo)) campos.tipo = MSG.tipo;
  if (originalId) {
    const orig = await first<{ publicado: number }>(db, "SELECT publicado FROM knives WHERE id = ?", originalId);
    if (!orig) return { ok: false, campos: { id: "Essa faca não existe mais. Recarregue a página." } };
    if (k.id !== originalId) {
      if (orig.publicado) campos.id = ID_LOCKED;
      else if (await exists(db, k.id)) campos.id = ID_TAKEN;
    }
  } else if (await exists(db, k.id)) campos.id = ID_TAKEN;
  if (Object.keys(campos).length) return { ok: false, campos };

  const values = [
    k.id, k.nome, k.tipo, k.aco, k.comprimento_mm, k.hrc, k.cabo, k.preco, k.preco_max ?? null, k.status,
    +k.publicado, +k.destaque, +k.portfolio, k.descricao, k.historia, k.ano, JSON.stringify(k.fotos),
    k.posicao, k.peso_g, k.espessura_mm, k.chanfro, +k.saya, k.ordem,
    k.seo_title || null, k.seo_description || null, k.og_image && k.fotos.includes(k.og_image) ? k.og_image : null,
  ];
  if (originalId) {
    await run(
      db,
      `UPDATE knives SET id = ?, nome = ?, tipo = ?, aco = ?, comprimento_mm = ?, hrc = ?, cabo = ?, preco = ?, preco_max = ?,
         status = ?, publicado = ?, destaque = ?, portfolio = ?, descricao = ?, historia = ?, ano = ?, fotos = ?,
         posicao = ?, peso_g = ?, espessura_mm = ?, chanfro = ?, saya = ?, ordem = ?,
         seo_title = ?, seo_description = ?, og_image = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
       WHERE id = ?`,
      ...values,
      originalId,
    );
  } else {
    await run(
      db,
      `INSERT INTO knives (id, nome, tipo, aco, comprimento_mm, hrc, cabo, preco, preco_max, status, publicado, destaque,
         portfolio, descricao, historia, ano, fotos, posicao, peso_g, espessura_mm, chanfro, saya, ordem,
         seo_title, seo_description, og_image)
       VALUES (${values.map(() => "?").join(", ")})`,
      ...values,
    );
  }
  return { ok: true, id: k.id };
}

const exists = async (db: D1Database, id: string) =>
  !!(await first(db, "SELECT 1 AS x FROM knives WHERE id = ?", id));
