import { Fragment } from "react";
import type { HomeContent } from "@/lib/home/types";
import { defaultValues, type PageDefinition } from "@/lib/pages/definition";

/**
 * Renderer genérico das páginas do builder (home, catálogo, portfólio, cuteleiro).
 * Aplica `ordem` (ids fora dela seguem na ordem de fábrica), `ocultas` (sem conteúdo salvo: `ocultasPadrao`;
 * nunca em seção `fixa`) e `valores`.
 * Cada `Component` desenha o próprio `<section data-section={id}>`, dentro de `<div data-page={def.page}>`
 * (escopo do CSS: src/styles/sections.css e o CSS de cada página). Estilos e blocos entram na T17.
 * `content` já vem do sanitizePage (T11/T17); `null` = página de fábrica.
 */
export function PageRenderer<D>({
  def,
  content,
  data,
}: {
  def: PageDefinition<D>;
  content: HomeContent | null;
  data: D;
}) {
  const fabrica = defaultValues(def);
  const valores = content?.valores ?? {};
  const v = (key: string) => {
    const salvo = Object.hasOwn(valores, key) ? valores[key] : undefined;
    if (typeof salvo === "string") return salvo;
    const padrao = fabrica[key];
    return typeof padrao === "string" ? padrao : "";
  };

  const byId = new Map(def.sections.flatMap((s) => (s.Component ? [[s.id, s] as const] : [])));
  const ocultas = new Set(content?.ocultas ?? def.ocultasPadrao ?? []);
  const ids = [
    ...new Set([...(content?.ordem ?? []), ...def.ordemPadrao, ...byId.keys()]),
  ].filter((id) => byId.has(id) && !(ocultas.has(id) && !byId.get(id)!.fixa));

  return (
    <div data-page={def.page}>
      {ids.map((id) => {
        const { Component } = byId.get(id)!;
        return Component ? <Component key={id} v={v} data={data} /> : null;
      })}
    </div>
  );
}

/** Texto do builder com quebras de linha (`\n` → `<br>`), sempre como texto (nunca HTML). */
export function TextLines({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}
