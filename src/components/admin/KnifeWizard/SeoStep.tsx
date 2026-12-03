"use client";

import { GooglePreview, SeoMeter } from "@/components/admin/seo/SeoMeter";
import type { Knife } from "@/lib/catalog/schema";
import { knifeDescription, knifeTitle } from "@/lib/seo/meta";
import { scoreDescription, scoreForbidden, scorePrice, scoreTitle } from "@/lib/seo/score";
import s from "./wizard.module.css";

export type Seo = { seo_title: string; seo_description: string; og_image: string };
export const toSeo = (k?: Knife): Seo => ({
  seo_title: k?.seo_title ?? "",
  seo_description: k?.seo_description ?? "",
  og_image: k?.og_image ?? "",
});
/** Payload do saveKnife: vazio = null (template / capa). */
export const seoPayload = (v: Seo, fotos: string[]) => ({
  seo_title: v.seo_title.trim() || null,
  seo_description: v.seo_description.trim() || null,
  og_image: fotos.includes(v.og_image) ? v.og_image : null,
});

/**
 * Passo recolhido "Google e redes sociais" (SEO.md §5): título, descrição, imagem de compartilhamento, medidor e
 * prévia. Vazio usa o template de §4.2. Nada aqui é obrigatório para publicar.
 * ponytail: alt por foto fica no padrão photoAlt (a página da faca não lê images.alt); editar quando ler.
 */
export function SeoStep({
  knife,
  fotos,
  value,
  onChange,
}: {
  knife: Pick<Knife, "id" | "nome" | "tipo" | "aco" | "comprimento_mm" | "hrc" | "cabo" | "preco" | "status">;
  fotos: { src: string; preview: string }[];
  value: Seo;
  onChange: (v: Seo) => void;
}) {
  const k = knife as Knife;
  const title = value.seo_title.trim() || knifeTitle(k);
  const description = value.seo_description.trim() || knifeDescription(k);
  const set = (key: keyof Seo) => (e: { target: { value: string } }) => onChange({ ...value, [key]: e.target.value });
  return (
    <details className={s.more}>
      <summary>
        Google e redes sociais <span className={s.muted}>opcional</span>
      </summary>
      <div className={s.body}>
        <label className={s.f}>
          <span>
            Título no Google <em>{value.seo_title.length}/60 — vazio usa o padrão</em>
          </span>
          <input className={s.in} name="seo_title" maxLength={60} autoComplete="off" placeholder={knifeTitle(k)} value={value.seo_title} onChange={set("seo_title")} />
        </label>
        <label className={s.f}>
          <span>
            Descrição no Google <em>{value.seo_description.length}/155 — vazio usa o padrão</em>
          </span>
          <textarea className={s.in} name="seo_description" maxLength={155} rows={3} placeholder={knifeDescription(k)} value={value.seo_description} onChange={set("seo_description")} />
        </label>
        {fotos.length > 1 && (
          <label className={s.f}>
            <span>Imagem de compartilhamento</span>
            <select className={s.in} name="og_image" value={value.og_image} onChange={set("og_image")}>
              <option value="">Capa (padrão)</option>
              {fotos.map((f, i) => (
                <option key={f.src} value={f.src}>
                  Foto {i + 1}
                </option>
              ))}
            </select>
          </label>
        )}
        <SeoMeter
          notas={[
            scoreTitle(title, k.tipo === "Sob encomenda" ? "" : k.tipo),
            scoreDescription(description),
            scoreForbidden(`${title} ${description}`),
            scorePrice(k.preco, k.status),
          ]}
        />
        <GooglePreview title={title} description={description} path={`/faca/${k.id || "…"}`} />
      </div>
    </details>
  );
}
