import { fitDescription, fitTitle, SITE_URL } from "@/lib/seo/meta";
import type { Nota } from "@/lib/seo/score";
import s from "./seo.module.css";

/** Notas do medidor (score.ts). Só orienta: nunca bloqueia salvar ou publicar. */
export function SeoMeter({ notas }: { notas: (Nota | null)[] }) {
  return (
    <ul className={s.meter} aria-label="Medidor de SEO">
      {notas.filter((n): n is Nota => !!n).map((n) => (
        <li key={n.frase} className={s[n.nivel]}>
          <span className={s.sr}>{n.nivel}: </span>
          {n.frase}
        </li>
      ))}
    </ul>
  );
}

/** "Como aparece no Google": título azul, URL e descrição, com os cortes de meta.ts. */
export function GooglePreview({ title, description, path }: { title: string; description: string; path: string }) {
  return (
    <figure className={s.google} aria-label="Como aparece no Google">
      <figcaption>
        <small>Como aparece no Google</small>
      </figcaption>
      <small>{SITE_URL.replace(/^https:\/\//, "") + path.replace(/\/$/, "").replace(/\//g, " › ")}</small>
      <b>{fitTitle(title)}</b>
      <p>{fitDescription(description)}</p>
    </figure>
  );
}
