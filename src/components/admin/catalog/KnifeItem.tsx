"use client";

import Link from "@/components/admin/Pending";
import { useState, useTransition } from "react";
import {
  copyKnife,
  featureKnife,
  publishKnife,
  removeKnife,
  sellKnife,
  unsellKnife,
  type CatalogResult,
} from "@/app/admin/(painel)/catalogo/actions";
import { useToast } from "@/components/admin/Toast";
import { BRL, photoUrl } from "@/components/catalog/format";
import type { Knife } from "@/lib/catalog/schema";
import s from "./catalog.module.css";

const STATUS = { disponivel: "Disponível", vendida: "Vendida", encomenda: "Sob encomenda" } as const;

/** Selos do protótipo: situação (ou Rascunho), Destaque, Portfólio. */
function Selos({ k }: { k: Knife }) {
  return (
    <div className={s.tags}>
      {k.publicado ? (
        <span className={`${s.pill} ${k.status === "disponivel" ? "" : s[k.status]}`}>{STATUS[k.status]}</span>
      ) : (
        <span className={`${s.pill} ${s.rascunho}`}>Rascunho</span>
      )}
      {k.destaque && <span className={`${s.pill} ${s.star}`}>Destaque</span>}
      {k.portfolio && <span className={s.pill}>Portfólio</span>}
    </div>
  );
}

type Ask = null | "sold" | "del";

export function KnifeItem({ k }: { k: Knife }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [ask, setAsk] = useState<Ask>(null);
  const sold = k.status === "vendida";

  const act = (fn: () => Promise<CatalogResult>, ok: string) =>
    start(async () => {
      const r = await fn();
      setAsk(null);
      toast(r.ok ? ok : r.erro);
    });

  const meta = [k.aco, k.comprimento_mm && `${k.comprimento_mm}mm`, k.hrc && `${k.hrc} HRC`, k.cabo]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className={`${s.item} ${sold ? s.sold : ""}`} aria-busy={pending || undefined}>
      <div className={s.media}>
        {k.fotos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(k.fotos[0], 480)} alt="" loading="lazy" />
        ) : (
          <span className={s.noimg} aria-hidden="true">
            刀
          </span>
        )}
      </div>
      <div className={s.info}>
        <h3>{k.nome || "Sem nome"}</h3>
        <p className={s.meta}>{meta || "—"}</p>
        <p className={s.price}>{k.preco == null ? "Sob consulta" : BRL.format(k.preco)}</p>
        <Selos k={k} />
        {k.publicado && (
          <a className={s.seesite} href={`/faca/${encodeURIComponent(k.id)}`} target="_blank" rel="noopener">
            Ver no site ↗
          </a>
        )}
      </div>
      <div className={s.acts} role="group" aria-label={`Ações para ${k.nome}`}>
        <Link href={`/admin/catalogo/${encodeURIComponent(k.id)}`}>Editar</Link>
        <button
          type="button"
          className={s.key}
          disabled={pending}
          onClick={() => act(() => copyKnife(k.id), "Cópia criada como rascunho. Agora é só pôr as fotos da nova peça.")}
        >
          Duplicar
        </button>
        <button
          type="button"
          disabled={pending}
          aria-pressed={k.destaque}
          onClick={() =>
            act(() => featureKnife(k.id, !k.destaque), k.destaque ? "Fora do destaque" : "Em destaque na home")
          }
        >
          {k.destaque ? "Tirar destaque" : "Destacar"}
        </button>
        {k.publicado ? (
          <>
            <button
              type="button"
              disabled={pending}
              aria-expanded={sold ? undefined : ask === "sold"}
              onClick={() => (sold ? act(() => unsellKnife(k.id), "De volta a disponível") : setAsk("sold"))}
            >
              {sold ? "Disponível" : "Vendida"}
            </button>
            <button type="button" disabled={pending} onClick={() => act(() => publishKnife(k.id, false), "Ocultada do site")}>
              Ocultar
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={pending} aria-expanded={ask === "del"} onClick={() => setAsk("del")}>
              Excluir
            </button>
            <button type="button" disabled={pending} onClick={() => act(() => publishKnife(k.id, true), "Publicada no site")}>
              Publicar
            </button>
          </>
        )}
      </div>
      {ask === "sold" && (
        <div className={s.offer} role="group" aria-label="História no portfólio">
          <p>Quer contar a história dela no portfólio?</p>
          <div>
            <button
              type="button"
              className={s.btn}
              disabled={pending}
              onClick={() => act(() => sellKnife(k.id, true), "Vendida. Conte a história em Editar.")}
            >
              Sim, no portfólio
            </button>
            <button
              type="button"
              className={`${s.btn} ${s.ghost}`}
              disabled={pending}
              onClick={() => act(() => sellKnife(k.id, false), "Marcada como vendida")}
            >
              Agora não
            </button>
            <button type="button" className={s.linkbtn} onClick={() => setAsk(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      {ask === "del" && (
        <div
          className={s.offer}
          role="group"
          aria-label="Confirmar exclusão"
          onKeyDown={(e) => e.key === "Escape" && setAsk(null)}
        >
          <p>Excluir “{k.nome || "Sem nome"}”? Não dá para desfazer.</p>
          <div>
            <button type="button" className={`${s.btn} ${s.ghost}`} autoFocus onClick={() => setAsk(null)}>
              Cancelar
            </button>
            <button
              type="button"
              className={`${s.btn} ${s.red}`}
              disabled={pending}
              onClick={() => act(() => removeKnife(k.id), "Rascunho excluído")}
            >
              Sim, excluir
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
