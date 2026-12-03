"use client";

import { GooglePreview, SeoMeter } from "@/components/admin/seo/SeoMeter";
import type { HomeContent } from "@/lib/home/types";
import type { PageDefinition } from "@/lib/pages/definition";
import { scoreAlts, scoreDescription, scoreForbidden, scoreTitle } from "@/lib/seo/score";
import s from "./basic.module.css";

/** Palavra-chave do título por página (SEO.md §4.2). */
const KEYWORD: Record<string, string> = { home: "facas", catalogo: "facas", portfolio: "facas", cuteleiro: "cuteleiro" };

/**
 * Painel "Google e redes sociais" do builder Básico (SEO.md §5): `seo.title`, `seo.description`, `seo.image` em
 * `valores`, no mesmo rascunho/publicar da página. Vazio = template da definição. O medidor só orienta.
 */
export function SeoPanel({
  def,
  content,
  onField,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  def: PageDefinition<any>;
  content: HomeContent;
  onField: (key: string, v: string) => void;
}) {
  const v = (k: string) => {
    const x = content.valores[k];
    return typeof x === "string" ? x : "";
  };
  const title = v("seo.title").trim() || def.seo.title;
  const description = v("seo.description").trim() || def.seo.description;
  const fields = def.sections.flatMap((sec) => sec.fields);
  // Imagens da página (salvas ou de fábrica) como opções de compartilhamento.
  const imagens = [
    ...new Set(
      fields
        .filter((f) => f.tipo === "imagem")
        .map((f) => v(f.key) || (typeof f.padrao === "string" ? f.padrao : ""))
        .filter(Boolean),
    ),
  ];
  // Alt vazio com padrão vazio = imagem decorativa (ImageField): fora da conta.
  const alts = fields
    .filter((f) => /\.alt$/.test(f.key))
    .map((f) => ({ alt: f.key in content.valores ? v(f.key) : String(f.padrao ?? ""), padrao: String(f.padrao ?? "") }))
    .filter((a) => a.alt || a.padrao);

  return (
    <li className={s.sec}>
      <details>
        <summary>Google e redes sociais</summary>
        <div className={s.fields}>
          <label className={s.field} htmlFor="f-seo.title">
            <span>Título no Google ({v("seo.title").length}/60, vazio usa o padrão)</span>
            <input id="f-seo.title" type="text" maxLength={60} placeholder={def.seo.title} value={v("seo.title")} onChange={(e) => onField("seo.title", e.target.value)} />
          </label>
          <label className={s.field} htmlFor="f-seo.description">
            <span>Descrição no Google ({v("seo.description").length}/155, vazio usa o padrão)</span>
            <textarea id="f-seo.description" rows={3} maxLength={155} placeholder={def.seo.description} value={v("seo.description")} onChange={(e) => onField("seo.description", e.target.value)} />
          </label>
          <label className={s.field} htmlFor="f-seo.image">
            <span>Imagem de compartilhamento</span>
            <select id="f-seo.image" value={v("seo.image")} onChange={(e) => onField("seo.image", e.target.value)}>
              <option value="">Imagem padrão do site</option>
              {imagens.map((src, i) => (
                <option key={src} value={src}>
                  Imagem {i + 1} da página ({src.split("/").pop()})
                </option>
              ))}
            </select>
          </label>
          <SeoMeter
            notas={[
              scoreTitle(title, KEYWORD[def.page] ?? ""),
              scoreDescription(description),
              scoreForbidden(`${title} ${description}`),
              alts.length ? scoreAlts(alts.map((a) => a.alt), alts.map((a) => a.padrao)) : null,
            ]}
          />
          <GooglePreview title={title} description={description} path={def.rota} />
        </div>
      </details>
    </li>
  );
}
