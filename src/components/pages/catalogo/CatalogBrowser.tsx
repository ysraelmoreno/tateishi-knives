"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CatalogCard } from "@/components/catalog/CatalogCard";
import { typeHref } from "@/components/catalog/format";
import { STATUS_LABEL } from "@/components/site/KnifeCard";
import {
  applyFilters,
  DEFAULT_SORT,
  filtersToQuery,
  LENGTH_RANGES,
  parseFilters,
  SORTS,
  steels,
  type CatalogFilters,
  type LengthRange,
  type SortKey,
} from "@/lib/catalog/rules";
import type { Knife } from "@/lib/catalog/schema";

const EMPTY: CatalogFilters = { ordem: DEFAULT_SORT };
const STATUS_OPTS = ["disponivel", "encomenda"] as const;

/**
 * Grade + filtros do catálogo (protótipo docs/pages/catalogo). O servidor manda todas as facas; os filtros vêm da
 * query string lida no cliente (a página continua estática, SEO.md §6). Sem JS: lista completa e chips de tipo
 * como links para /catalogo/<tipo>.
 */
export function CatalogBrowser({
  knives,
  empty,
}: {
  knives: Knife[];
  empty: { titulo: string; texto: string; botao: string };
}) {
  const acos = steels(knives);
  // Tipos com peça no catálogo, na ordem das peças (a ordem das categorias já vem do painel).
  const tipos = [...new Set(knives.map((k) => k.tipo))];
  const [f, setF] = useState<CatalogFilters>(EMPTY);
  const [open, setOpen] = useState(false);
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const openBtn = useRef<HTMLButtonElement>(null);

  // Estado inicial vem da URL (?tipo=&status=&comp=&aco=&ordem=&q=), só no cliente.
  useEffect(() => {
    const query = Object.fromEntries(new URLSearchParams(location.search));
    setF(parseFilters(query, acos, tipos)); // eslint-disable-line react-hooks/set-state-in-effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (next: Partial<CatalogFilters>) => {
    const s = { ...f, ...next };
    setF(s);
    const qs = filtersToQuery(s);
    history.replaceState(null, "", location.pathname + (qs ? `?${qs}` : ""));
  };
  const clear = () => update({ tipo: undefined, status: undefined, comp: undefined, aco: undefined, q: undefined });

  // Gaveta no celular: Esc fecha, fundo inerte, foco no título e de volta no botão.
  useEffect(() => {
    if (!open) return;
    const outside = document.querySelectorAll<HTMLElement>(
      ".site-header, .toolbar, .cat-results, .site-footer, .page-head, .float-wa",
    );
    outside.forEach((el) => (el.inert = true));
    document.body.classList.add("lock");
    panelTitle.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = matchMedia("(min-width:960px)");
    const onMq = () => setOpen(false);
    addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    const btn = openBtn.current;
    return () => {
      outside.forEach((el) => (el.inert = false));
      document.body.classList.remove("lock");
      removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      if (!mq.matches) btn?.focus();
    };
  }, [open]);

  const list = applyFilters(knives, f);
  const count = (pred: (k: Knife) => boolean) => knives.filter(pred).length;
  const ativos = (["tipo", "status", "comp", "aco"] as const).filter((k) => f[k]).length;
  const n = list.length;

  return (
    <form className="catb" role="search" aria-label="Filtrar facas" onSubmit={(e) => e.preventDefault()}>
      <div className="toolbar wrap">
        <div className="search">
          <label className="sr" htmlFor="q">
            Buscar facas
          </label>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            id="q"
            name="q"
            type="search"
            placeholder="Buscar por nome, aço, cabo…"
            autoComplete="off"
            maxLength={60}
            value={f.q ?? ""}
            onChange={(e) => update({ q: e.target.value || undefined })}
          />
        </div>
        <button
          ref={openBtn}
          className="open-filters"
          type="button"
          aria-expanded={open}
          aria-controls="filtros"
          onClick={() => setOpen(true)}
        >
          Filtros <b>{ativos || ""}</b>
        </button>
        <div className="sort">
          <label htmlFor="ordem">Ordenar</label>
          <select
            className="sel"
            id="ordem"
            name="ordem"
            value={f.ordem}
            onChange={(e) => update({ ordem: e.target.value as SortKey })}
          >
            {Object.entries(SORTS).map(([k, s]) => (
              <option key={k} value={k}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="layout wrap">
        <aside
          className={`filters${open ? " open" : ""}`}
          id="filtros"
          aria-labelledby="filtros-t"
          role={open ? "dialog" : undefined}
          aria-modal={open || undefined}
        >
          <div className="f-head">
            <h2 id="filtros-t" tabIndex={-1} ref={panelTitle}>
              Filtros
            </h2>
            <button className="f-close" type="button" aria-label="Fechar filtros" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>
          <div className="f-body">
            <fieldset>
              <legend>Tipo</legend>
              <div className="chips">
                {/* Links reais para as landings de tipo (o Google segue); com JS filtram aqui mesmo. */}
                <Link
                  className="chip"
                  href="/catalogo"
                  aria-current={!f.tipo || undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    update({ tipo: undefined });
                  }}
                >
                  <span>Todos</span>
                </Link>
                {tipos.map((t) => (
                  <Link
                    key={t}
                    className="chip"
                    href={typeHref(t)}
                    aria-current={f.tipo === t || undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      update({ tipo: t });
                    }}
                  >
                    <span>
                      {t} <small>{count((k) => k.tipo === t)}</small>
                    </span>
                  </Link>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Disponibilidade</legend>
              <div className="chips">
                <Radio name="status" label="Todas" checked={!f.status} onPick={() => update({ status: undefined })} />
                {STATUS_OPTS.map((s) => (
                  <Radio
                    key={s}
                    name="status"
                    label={STATUS_LABEL[s]}
                    n={count((k) => k.status === s)}
                    checked={f.status === s}
                    onPick={() => update({ status: s })}
                  />
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Comprimento da lâmina</legend>
              <div className="chips">
                <Radio name="comp" label="Todos" checked={!f.comp} onPick={() => update({ comp: undefined })} />
                {(Object.entries(LENGTH_RANGES) as [LengthRange, (typeof LENGTH_RANGES)[LengthRange]][]).map(
                  ([key, r]) => (
                    <Radio
                      key={key}
                      name="comp"
                      label={r.label}
                      n={count((k) => k.comprimento_mm != null && r.test(k.comprimento_mm))}
                      checked={f.comp === key}
                      onPick={() => update({ comp: key })}
                    />
                  ),
                )}
              </div>
            </fieldset>
            <fieldset>
              <legend>
                <label htmlFor="aco">Aço</label>
              </legend>
              <select
                className="sel"
                id="aco"
                name="aco"
                value={f.aco ?? ""}
                onChange={(e) => update({ aco: e.target.value || undefined })}
              >
                <option value="">Todos os aços</option>
                {acos.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </fieldset>
          </div>
          <div className="f-foot">
            <button className="btn ghost" type="button" onClick={clear}>
              Limpar
            </button>
            <button className="btn" type="button" onClick={() => setOpen(false)}>
              {n === 1 ? "Ver 1 faca" : `Ver ${n} facas`}
            </button>
          </div>
        </aside>

        <section className="cat-results" aria-labelledby="res-t">
          <h2 id="res-t" className="sr">
            Resultados
          </h2>
          <div className="status-line">
            <p aria-live="polite" aria-atomic="true">
              <strong>{n}</strong> {n === 1 ? "faca" : "facas"}
            </p>
            {(ativos > 0 || f.q) && (
              <button className="linkbtn" type="button" onClick={clear}>
                Limpar filtros
              </button>
            )}
          </div>
          {n > 0 ? (
            <div className="products">
              {list.map((k) => (
                <CatalogCard key={k.id} knife={k} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <span className="k" lang="ja" aria-hidden="true">
                無
              </span>
              <h2>{empty.titulo}</h2>
              <p>{empty.texto}</p>
              <div className="actions">
                <Link className="btn" href="/orcamento">
                  {empty.botao} <span aria-hidden="true">→</span>
                </Link>
                <button className="btn ghost" type="button" onClick={clear}>
                  Limpar filtros
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </form>
  );
}

function Radio({
  name,
  label,
  n,
  checked,
  onPick,
}: {
  name: string;
  label: string;
  n?: number;
  checked: boolean;
  onPick: () => void;
}) {
  return (
    <label className="chip">
      <input type="radio" name={name} checked={checked} onChange={onPick} />
      <span>
        {label}
        {n != null && <> <small>{n}</small></>}
      </span>
    </label>
  );
}
