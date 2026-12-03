"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { applyAction, availableActions, type Acao } from "@/components/pages/edit-mode/rules";
import { KEY_RE, type Breakpoint, type HomeContent, type HomeListItem } from "@/lib/home/types";
import { blockValue, tiposDeBloco, TIPOS, type BlockField } from "@/lib/pages/blocks";
import { PAGES } from "@/lib/pages/registry";
import type { PageId } from "@/lib/pages/schema";
import { cssValue } from "@/lib/pages/styles";
import { setValue } from "../basic/state";
import { applyStyle, insertBlock, setBlockField, styleControls } from "./options";
import s from "./advanced.module.css";

const CONTROLS = styleControls();
const TELAS: [Breakpoint, string][] = [
  ["desktop", "Desktop"],
  ["celular", "Celular"],
];
const ACAO_LABEL: Record<Acao, string> = {
  subir: "Subir",
  descer: "Descer",
  duplicar: "Duplicar",
  ocultar: "Ocultar / mostrar",
  excluir: "Excluir",
};

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/**
 * Painel do modo Avançado: estilos por alvo e tela (lista branca), biblioteca de blocos, campos do bloco e ações
 * da T20. Liga o edit-mode do iframe (`rt-home-modo`) e aplica o que ele manda (seleção, texto, ações).
 */
export function AdvancedPanel({
  page,
  content,
  onChange,
  frame,
  onBasic,
  onTela,
}: {
  page: PageId;
  content: HomeContent;
  onChange: (c: HomeContent) => void;
  frame: RefObject<HTMLIFrameElement | null>;
  onBasic: () => void;
  /** Aba Desktop/Celular: o editor estreita a prévia no Celular, para o @media do celular valer. */
  onTela: (t: Breakpoint) => void;
}) {
  const def = PAGES[page].def;
  const [alvo, setAlvo] = useState<string>(content.ordem[0] ?? "");
  const [tela, setTela] = useState<Breakpoint>("desktop");
  const latest = useRef({ content, onChange });
  useEffect(() => {
    latest.current = { content, onChange };
  });

  const post = (msg: Record<string, unknown>) =>
    frame.current?.contentWindow?.postMessage(msg, location.origin);

  // Liga o edit-mode no iframe (de novo a cada load) e desliga ao sair do Avançado.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const on = () => {
      el.contentWindow?.postMessage({ type: "rt-home-modo", avancado: true }, location.origin);
      // ponytail: a PreviewBridge entra por import(); reenvia uma vez, como o usePreview.
      setTimeout(
        () =>
          el.contentWindow?.postMessage({ type: "rt-home-modo", avancado: true }, location.origin),
        800,
      );
    };
    on();
    el.addEventListener("load", on);
    return () => {
      el.removeEventListener("load", on);
      el.contentWindow?.postMessage({ type: "rt-home-modo", avancado: false }, location.origin);
    };
  }, [frame]);

  // Mensagens do iframe: só da mesma origem e do próprio iframe.
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (
        ev.origin !== location.origin ||
        ev.source !== frame.current?.contentWindow ||
        !isObj(ev.data)
      )
        return;
      const d = ev.data;
      const { content: c, onChange: set } = latest.current;
      if (d.type === "rt-home-selecao" && typeof d.alvo === "string" && KEY_RE.test(d.alvo))
        setAlvo(d.alvo);
      else if (
        d.type === "rt-home-edit" &&
        typeof d.key === "string" &&
        KEY_RE.test(d.key) &&
        typeof d.valor === "string"
      ) {
        const key = d.key;
        const b = c.blocos.find((x) => key.startsWith(`${x.id}.`));
        const campo = b ? key.slice(b.id.length + 1) : "";
        set(
          b && !campo.includes(".")
            ? setBlockField(c, b.id, campo, d.valor)
            : setValue(c, key, d.valor),
        );
      } else if (
        d.type === "rt-home-acao" &&
        typeof d.alvo === "string" &&
        (Object.keys(ACAO_LABEL) as unknown[]).includes(d.acao)
      )
        set(applyAction(c, def, { acao: d.acao as Acao, alvo: d.alvo }));
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [def, frame]);

  const secoes = def.sections.filter((x) => x.Component).map((x) => x.id);
  const label = (id: string) =>
    def.sections.find((x) => x.id === id)?.label ??
    TIPOS[content.blocos.find((b) => b.id === id)?.tipo ?? ""]?.label ??
    id;
  const bloco = content.blocos.find((b) => b.id === alvo);
  const naOrdem = content.ordem.includes(alvo);
  const decls = content.estilos[alvo]?.[tela] ?? {};

  const select = (id: string) => {
    setAlvo(id);
    post({ type: "rt-home-selecionar", alvo: id });
  };
  const add = (tipo: string) => {
    const c = insertBlock(content, tipo, naOrdem ? alvo : undefined, secoes);
    onChange(c);
    const novo = c.blocos[c.blocos.length - 1];
    if (novo) setTimeout(() => select(novo.id), 300);
  };
  const act = (acao: Acao) => {
    const c = applyAction(content, def, { acao, alvo });
    onChange(c);
    if (!c.ordem.includes(alvo)) setAlvo(c.ordem[0] ?? "");
  };

  function field(f: BlockField) {
    if (!bloco) return null;
    const id = `adv-${bloco.id}-${f.key}`;
    const v = blockValue(bloco, f.key);
    const set = (nv: string | HomeListItem[]) =>
      onChange(setBlockField(content, bloco.id, f.key, nv));
    if (f.tipo === "lista") {
      const itens = Array.isArray(v) ? v : [];
      return (
        <fieldset key={f.key} className={s.lista}>
          <legend>{f.label}</legend>
          {itens.map((item, i) => (
            <div key={i} className={s.item}>
              {f.subcampos?.map((sf) => (
                <label key={sf.key} className={s.field}>
                  <span>{sf.label}</span>
                  <input
                    value={item[sf.key] ?? ""}
                    onChange={(e) =>
                      set(itens.map((x, j) => (j === i ? { ...x, [sf.key]: e.target.value } : x)))
                    }
                  />
                </label>
              ))}
              <button
                type="button"
                className={s.small}
                onClick={() => set(itens.filter((_, j) => j !== i))}
              >
                Remover
              </button>
            </div>
          ))}
          {itens.length < (f.max ?? 50) && (
            <button
              type="button"
              className={s.small}
              onClick={() =>
                set([
                  ...itens,
                  Object.fromEntries((f.subcampos ?? []).map((sf) => [sf.key, String(sf.padrao)])),
                ])
              }
            >
              Adicionar
            </button>
          )}
        </fieldset>
      );
    }
    const str = typeof v === "string" ? v : "";
    const opcoes = bloco.tipo === "copia" && f.key === "origem" ? secoes : f.opcoes;
    return (
      <label key={f.key} className={s.field} htmlFor={id}>
        <span>{f.label}</span>
        {f.tipo === "opcao" ? (
          <select id={id} value={str} onChange={(e) => set(e.target.value)}>
            {opcoes?.map((o) => (
              <option key={o} value={o}>
                {bloco.tipo === "copia" ? label(o) : o}
              </option>
            ))}
          </select>
        ) : f.tipo === "textoLongo" ? (
          <textarea id={id} rows={3} value={str} onChange={(e) => set(e.target.value)} />
        ) : (
          <input
            id={id}
            type={f.tipo === "link" ? "url" : "text"}
            placeholder={f.tipo === "imagem" ? "/fotos/… ou https://…" : undefined}
            value={str}
            onChange={(e) => set(e.target.value)}
          />
        )}
      </label>
    );
  }

  return (
    <>
      <div className={s.warn}>
        <span aria-hidden="true">机</span>
        <h2>Use um computador para o modo avançado</h2>
        <p>
          O modo avançado precisa de tela grande. No celular, o modo básico edita textos, fotos e a
          ordem das seções.
        </p>
        <button type="button" onClick={onBasic}>
          Voltar ao modo básico
        </button>
      </div>
      <div className={s.panel}>
        <label className={s.field}>
          <span>Editando</span>
          <select value={alvo} onChange={(e) => select(e.target.value)}>
            {!naOrdem && alvo && <option value={alvo}>{alvo}</option>}
            {content.ordem.map((id) => (
              <option key={id} value={id}>
                {label(id)}
                {content.ocultas.includes(id) ? " (oculta)" : ""}
              </option>
            ))}
          </select>
        </label>
        <p className={s.help}>
          Clique num elemento da prévia para selecioná-lo; dê dois cliques num texto para editar.
        </p>

        {naOrdem && (
          <div className={s.acts} role="group" aria-label="Ações">
            {availableActions(def, content, alvo).map((a) => (
              <button key={a} type="button" className={s.small} onClick={() => act(a)}>
                {ACAO_LABEL[a]}
              </button>
            ))}
          </div>
        )}

        {bloco && TIPOS[bloco.tipo].campos.length > 0 && (
          <details open className={s.box}>
            <summary>Campos do bloco</summary>
            {TIPOS[bloco.tipo].campos.map(field)}
          </details>
        )}

        {alvo && (
          <details open className={s.box}>
            <summary>Estilo</summary>
            <div className={s.tabs} role="tablist" aria-label="Tela">
              {TELAS.map(([t, l]) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tela === t}
                  onClick={() => {
                    setTela(t);
                    onTela(t);
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
            {CONTROLS.map((c) => {
              const id = `st-${c.prop}`;
              const cur = decls[c.prop] ?? "";
              return (
                <label key={`${alvo}-${tela}-${c.prop}`} className={s.field} htmlFor={id}>
                  <span>{c.label}</span>
                  {c.opcoes ? (
                    <select
                      id={id}
                      value={cur}
                      onChange={(e) =>
                        onChange(applyStyle(content, alvo, tela, c.prop, e.target.value))
                      }
                    >
                      <option value="">Padrão</option>
                      {c.opcoes.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    // Texto livre: grava ao sair do campo; valor fora da lista branca não é salvo.
                    <input
                      id={id}
                      defaultValue={cur}
                      placeholder="Padrão"
                      onChange={(e) => {
                        const v = e.target.value.trim();
                        e.target.setAttribute(
                          "aria-invalid",
                          String(v !== "" && cssValue(c.prop, v) === null),
                        );
                      }}
                      onBlur={(e) =>
                        onChange(applyStyle(content, alvo, tela, c.prop, e.target.value))
                      }
                      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                    />
                  )}
                </label>
              );
            })}
          </details>
        )}

        <details open className={s.box}>
          <summary>Adicionar bloco</summary>
          <div className={s.lib}>
            {tiposDeBloco(secoes).map((t) => (
              <button
                key={t.tipo}
                type="button"
                onClick={() => add(t.tipo)}
                title={`Inserir ${t.label}`}
              >
                <span aria-hidden="true">{t.icone}</span> {t.label}
              </button>
            ))}
          </div>
        </details>
      </div>
    </>
  );
}
