"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guard";
import { typeFromSlug } from "@/lib/catalog/types";
import { run } from "@/lib/db";
import { getDb } from "@/lib/env";

/** Limites de SEO.md §5: título 60, descrição 155, introdução 1500. */
const TextsSchema = z.object({
  titulo: z.string().trim().min(1).max(60),
  descricao: z.string().trim().min(1).max(155),
  intro: z.string().trim().min(1).max(1500),
});

export type TypeTextsState = { ok?: boolean; erro?: string; at?: number };

/** "Textos dos tipos": grava settings['tipo.<slug>'] e revalida a landing /catalogo/<slug>. */
export async function saveTypeTexts(_: TypeTextsState, form: FormData): Promise<TypeTextsState> {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  if (!typeFromSlug(slug)) return { ok: false, erro: "Tipo desconhecido.", at: Date.now() };
  const r = TextsSchema.safeParse({
    titulo: form.get("titulo"),
    descricao: form.get("descricao"),
    intro: form.get("intro"),
  });
  if (!r.success)
    return { ok: false, erro: "Preencha os três campos: título até 60, descrição até 155 e introdução até 1500 letras.", at: Date.now() };
  await run(
    getDb(),
    "INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    `tipo.${slug}`,
    JSON.stringify(r.data),
  );
  revalidatePath(`/catalogo/${slug}`);
  return { ok: true, at: Date.now() };
}
