"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { photoUrl } from "@/components/catalog/format";
import type { Knife } from "@/lib/catalog/schema";

const statusTxt = (k: Knife) => (k.status === "vendida" ? "Vendida" : "Encomenda especial");

/**
 * Galeria do portfólio (docs/pages/portfolio): filtros por tipo e ano, cada peça é um link real para /faca/<id>
 * (SEO); com JS o clique abre o detalhe num <dialog> (Esc e foco preso nativos), com #<id> na URL.
 */
export function PortfolioList({
  knives,
  texts,
}: {
  knives: Knife[];
  texts: { vazio: string; semHistoria: string; botao: string };
}) {
  const [tipo, setTipo] = useState("");
  const [ano, setAno] = useState("");
  const [atual, setAtual] = useState<string | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const voltar = useRef<HTMLElement | null>(null);

  const tipos = [...new Set(knives.map((k) => k.tipo))].sort();
  const anos = [...new Set(knives.map((k) => k.ano).filter((a): a is number => a != null))].sort((a, b) => b - a);
  const visiveis = knives.filter((k) => (!tipo || k.tipo === tipo) && (!ano || String(k.ano) === ano));
  const lista = visiveis.some((k) => k.id === atual) ? visiveis : knives;
  const f = knives.find((k) => k.id === atual) ?? null;

  const abrir = (id: string) => {
    if (!dlg.current?.open) voltar.current = document.activeElement as HTMLElement | null;
    setAtual(id);
    history.replaceState(null, "", `#${id}`);
  };
  const fechar = () => dlg.current?.close();
  const passo = (n: number) => {
    const i = lista.findIndex((k) => k.id === atual);
    abrir(lista[(i + n + lista.length) % lista.length].id);
  };

  // Abre/fecha o <dialog> conforme a peça atual.
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (f && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
    }
    if (f) {
      d.scrollTop = 0;
      title.current?.focus();
    }
  }, [f]);

  // #<id> na chegada (link compartilhado) e no voltar do navegador.
  useEffect(() => {
    const doHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (knives.some((k) => k.id === id)) setAtual(id);
      else if (dlg.current?.open) dlg.current.close();
    };
    doHash();
    addEventListener("hashchange", doHash);
    return () => removeEventListener("hashchange", doHash);
  }, [knives]);

  const onClose = () => {
    document.body.style.overflow = "";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    const id = atual;
    setAtual(null);
    const card = id && document.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);
    (card || voltar.current)?.focus();
  };

  const ficha = f
    ? ([
        ["Aço", f.aco],
        ["Dureza", f.hrc && `${f.hrc} HRC`],
        ["Lâmina", f.comprimento_mm && `${f.comprimento_mm} mm`],
        ["Cabo", f.cabo],
        ["Peso", f.peso_g && `${f.peso_g} g`],
        ["Chanfro", f.chanfro],
      ].filter(([, v]) => v) as [string, string][])
    : [];

  return (
    <>
      <div className="pf-filters" role="group" aria-label="Filtrar peças">
        <label>
          Tipo{" "}
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos</option>
            {tipos.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Ano{" "}
          <select value={ano} onChange={(e) => setAno(e.target.value)}>
            <option value="">Todos</option>
            {anos.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <output aria-live="polite">
          {visiveis.length} {visiveis.length === 1 ? "peça" : "peças"}
        </output>
      </div>

      {visiveis.length ? (
        <div className="pf-works">
          {visiveis.map((k) => (
            <article className="pf-work" key={k.id}>
              <Link
                href={`/faca/${encodeURIComponent(k.id)}`}
                data-id={k.id}
                aria-haspopup="dialog"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // nova aba: segue o link
                  e.preventDefault();
                  abrir(k.id);
                }}
              >
                <div className="media">
                  {k.fotos[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photoUrl(k.fotos[0], 960)} alt={`${k.nome}, faca em ${k.aco}`} loading="lazy" />
                  )}
                </div>
                <div className="cap">
                  <h2>{k.nome}</h2>
                  <span className="yr">{k.ano}</span>
                  <span className="meta">
                    {k.tipo} · {k.aco}
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p className="pf-empty">{texts.vazio}</p>
      )}

      <dialog
        className="pf-detail"
        ref={dlg}
        aria-labelledby="d-title"
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && fechar()}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).closest("select,input,textarea")) return;
          const n = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
          if (!n) return;
          e.preventDefault();
          passo(n);
        }}
      >
        {f && (
          <>
            <div className="d-bar">
              <span className="pos">
                {lista.indexOf(f) + 1} / {lista.length}
              </span>
              {lista.length > 1 && (
                <>
                  <button type="button" aria-label="Peça anterior" onClick={() => passo(-1)}>
                    ←
                  </button>
                  <button type="button" aria-label="Próxima peça" onClick={() => passo(1)}>
                    →
                  </button>
                </>
              )}
              <button type="button" aria-label="Fechar detalhe" onClick={fechar}>
                ✕
              </button>
            </div>
            <div className="d-body">
              <div className="d-photos">
                {f.fotos.map((src, n) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src + n}
                    src={photoUrl(src, 1600)}
                    alt={`${f.nome}, foto ${n + 1} de ${f.fotos.length}`}
                    loading="lazy"
                  />
                ))}
              </div>
              <div className="d-txt">
                <p className="sub">
                  {f.tipo} · {f.ano} · {statusTxt(f)}
                </p>
                <h2 id="d-title" tabIndex={-1} ref={title}>
                  {f.nome}
                </h2>
                <div className="hist">
                  {(f.historia || f.descricao || texts.semHistoria).split(/\n\s*\n/).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <dl className="pf-ficha">
                  {ficha.map(([t, v]) => (
                    <div key={t}>
                      <dt>{t}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <Link className="btn" href={`/orcamento?faca=${encodeURIComponent(f.nome)}`}>
                  {texts.botao}{" "}
                  <span className="arr" aria-hidden="true">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
