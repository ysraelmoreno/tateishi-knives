"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { deleteCategoria, saveCategoria } from "@/lib/catalog/categorias";
import { getDb } from "@/lib/env";

export type CategoriaState = { ok?: boolean; erro?: string; campos?: Record<string, string>; slug?: string; at?: number };

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};

/** FormData do CategoriaForm → objeto do CategoriaSchema. Variações: listas paralelas var_nome/var_resumo/var_foto. */
function fromForm(fd: FormData) {
  const nomes = fd.getAll("var_nome").map(String);
  const resumos = fd.getAll("var_resumo").map(String);
  const fotos = fd.getAll("var_foto").map(String);
  return {
    nome: str(fd, "nome"),
    kanji: str(fd, "kanji"),
    resumo: str(fd, "resumo"),
    foto: str(fd, "foto").trim() || null,
    orcamento: fd.get("orcamento") === "on",
    ordem: Number(str(fd, "ordem")) || 0,
    variacoes: nomes
      .map((nome, i) => ({ nome, resumo: resumos[i] ?? "", foto: fotos[i]?.trim() || null }))
      .filter((v) => v.nome.trim()),
    titulo: str(fd, "titulo"),
    descricao: str(fd, "descricao"),
    intro: str(fd, "intro"),
  };
}

// Categoria aparece no orçamento, catálogo, landings, rodapé, sitemap e cards: revalida o site inteiro.
const revalidateSite = () => revalidatePath("/", "layout");

export async function saveCategoriaAction(_: CategoriaState, fd: FormData): Promise<CategoriaState> {
  await requireAdmin();
  const original = str(fd, "original") || null;
  const r = await saveCategoria(getDb(), fromForm(fd), original);
  if (!r.ok) return { ok: false, erro: Object.values(r.campos)[0], campos: r.campos, at: Date.now() };
  revalidateSite();
  return { ok: true, slug: r.slug, at: Date.now() };
}

export async function deleteCategoriaAction(_: CategoriaState, fd: FormData): Promise<CategoriaState> {
  await requireAdmin();
  const r = await deleteCategoria(getDb(), str(fd, "original"));
  if (!r.ok) return { ok: false, erro: r.erro, at: Date.now() };
  revalidateSite();
  return { ok: true, at: Date.now() };
}
