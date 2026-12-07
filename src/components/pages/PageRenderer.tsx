import { Fragment } from "react";
import type { HomeContent } from "@/lib/home/types";
import { defaultValues, type PageDefinition } from "@/lib/pages/definition";
import { childIds } from "@/lib/pages/layout";
import { buildCss } from "@/lib/pages/styles";
import { Block } from "./blocks/Blocks";

/**
 * Renderer genérico das páginas do builder (home, catálogo, portfólio, cuteleiro).
 * Aplica `ordem` (ids fora dela seguem na ordem de fábrica), `ocultas` (sem conteúdo salvo: `ocultasPadrao`;
 * nunca em seção `fixa`) e `valores`.
 * Cada `Component` desenha o próprio `<section data-section={id}>`, dentro de `<div data-page={def.page}>`
 * (escopo do CSS: src/styles/sections.css e o CSS de cada página).
 * T17: `estilos` viram `<style id="rt-estilos">` (buildCss; celular só no @media) e `blocos` entram na posição
 * de `ordem` (blocos fora dela vão para o fim). `copia` repete a seção de origem (nunca uma `fixa`: <h1>/lista).
 * Blocos de layout (lib/pages/layout.ts) desenham os filhos; filho nunca aparece solto no 1º nível.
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
  const blocos = new Map((content?.blocos ?? []).map((b) => [b.id, b] as const));
  const ocultas = new Set(content?.ocultas ?? def.ocultasPadrao ?? []);
  // Blocos dentro de Seção/Linha/Colunas são desenhados pelo pai, nunca no 1º nível.
  const filhos = childIds(content?.blocos ?? []);
  const ids = [
    ...new Set([...(content?.ordem ?? []), ...def.ordemPadrao, ...byId.keys(), ...blocos.keys()]),
  ].filter(
    (id) =>
      (byId.has(id) || blocos.has(id)) &&
      !filhos.has(id) &&
      !(ocultas.has(id) && !byId.get(id)?.fixa),
  );
  const ctx = { blocos, ocultas };

  const alvos = new Set([...def.sections.map((s) => s.id), ...blocos.keys()]);
  const css = buildCss(content?.estilos, (alvo) => alvos.has(alvo));

  return (
    <div data-page={def.page}>
      {/* CSS só da lista branca (buildCss revalida; alvos casam KEY_RE): sem "<" possível. */}
      {css && <style id="rt-estilos" dangerouslySetInnerHTML={{ __html: css }} />}
      {ids.map((id) => {
        const b = blocos.get(id);
        if (!b) {
          const { Component } = byId.get(id)!;
          return Component ? <Component key={id} v={v} data={data} /> : null;
        }
        if (b.tipo !== "copia") return <Block key={id} b={b} ctx={ctx} />;
        const origem = byId.get(String(b.campos.origem ?? ""));
        // ponytail: a cópia repete ids/aria-labelledby da origem; trocar ids por prefixo se virar problema de a11y.
        return (
          <div key={id} data-section={id} data-bloco="copia">
            {origem?.Component && !origem.fixa && <origem.Component v={v} data={data} />}
          </div>
        );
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
