"use client";

import Link from "@/components/admin/Pending";
import { useState } from "react";
import type { Knife } from "@/lib/catalog/schema";
import { KnifeItem } from "./KnifeItem";
import s from "./catalog.module.css";

const SITUACOES = [
  ["disponivel", "Disponível"],
  ["vendida", "Vendida"],
  ["encomenda", "Sob encomenda"],
  ["rascunho", "Rascunho"],
] as const;

const fold = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Lista do catálogo do painel: busca, filtros por tipo/situação e grade/lista (protótipo, seção Catálogo). */
export function CatalogList({ knives, initialStatus }: { knives: Knife[]; initialStatus: string }) {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [st, setSt] = useState(initialStatus);
  const [list, setList] = useState(false);

  const termo = fold(q.trim());
  const shown = knives.filter(
    (k) =>
      (!tipo || k.tipo === tipo) &&
      (!st || (st === "rascunho" ? !k.publicado : k.publicado && k.status === st)) &&
      (!termo || fold([k.nome, k.aco, k.cabo, k.tipo].join(" ")).includes(termo)),
  );

  return (
    <section className={s.wrap}>
      <div className={s.toolbar}>
        <label className={s.search}>
          <span className={s.sr}>Buscar</span>
          <input
            className={s.in}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome, aço, cabo…"
          />
        </label>
        <div className={s.row}>
          <label>
            <span className={s.sr}>Filtrar por tipo</span>
            <select className={s.in} value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="">Todos os tipos</option>
              {[...new Set(knives.map((k) => k.tipo))].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            <span className={s.sr}>Filtrar por situação</span>
            <select className={s.in} value={st} onChange={(e) => setSt(e.target.value)}>
              <option value="">Todas as situações</option>
              {SITUACOES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <div className={s.viewtoggle} role="group" aria-label="Visualização">
            <button type="button" aria-pressed={!list} onClick={() => setList(false)}>
              Grade
            </button>
            <button type="button" aria-pressed={list} onClick={() => setList(true)}>
              Lista
            </button>
          </div>
        </div>
      </div>
      <div className={s.head}>
        <p className={s.count} aria-live="polite">
          {shown.length} de {knives.length} facas
        </p>
        <Link className={s.btn} href="/admin/catalogo/nova">
          Nova faca
        </Link>
      </div>
      <div className={`${s.cat} ${list ? s.list : ""}`}>
        {shown.length ? (
          shown.map((k) => <KnifeItem key={k.id} k={k} />)
        ) : (
          <p className={s.empty}>Nenhuma faca com esses filtros.</p>
        )}
      </div>
    </section>
  );
}
