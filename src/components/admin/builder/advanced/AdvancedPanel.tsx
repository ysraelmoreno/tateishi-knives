"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { applyAction, availableActions, type Acao } from "@/components/pages/edit-mode/rules";
import { KEY_RE, type Breakpoint, type HomeContent, type HomeListItem } from "@/lib/home/types";
import { useToast } from "@/components/admin/Toast";
import { blockValue, tiposDeBloco, TIPOS, type BlockField } from "@/lib/pages/blocks";
import { canContain, isContainer, parentOf } from "@/lib/pages/layout";
import { flattenTree, insertTree, type Molde } from "@/lib/pages/layout-edit";
import { buscarProntos } from "@/lib/pages/prontos";
import { PAGES } from "@/lib/pages/registry";
import type { PageId } from "@/lib/pages/schema";
import { cssValue } from "@/lib/pages/styles";
import { setValue } from "../basic/state";
import { applyStyle, setBlockField, styleControls } from "./options";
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
  // Escolha "dentro/depois" do contêiner selecionado; null = padrão (dentro só se ele estiver vazio).
  const [escolha, setEscolha] = useState<{ alvo: string; dentro: boolean } | null>(null);
  const [busca, setBusca] = useState("");
  const toast = useToast();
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
      ) {
        const alvoMsg = d.alvo;
        const nc = applyAction(c, def, { acao: d.acao as Acao, alvo: alvoMsg });
        set(nc);
        // Bloco excluído pela barra da prévia: a seleção vai para o pai (ou a 1ª seção).
        if (c.blocos.some((b) => b.id === alvoMsg) && !nc.blocos.some((b) => b.id === alvoMsg))
          setAlvo(parentOf(c.blocos, alvoMsg)?.id ?? nc.ordem[0] ?? "");
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [def, frame]);

  const secoes = def.sections.filter((x) => x.Component).map((x) => x.id);
  const label = (id: string) => {
    const sec = def.sections.find((x) => x.id === id);
    if (sec) return sec.label;
    const b = content.blocos.find((x) => x.id === id);
    if (!b) return id;
    if (b.tipo === "coluna") {
      const i = parentOf(content.blocos, id)?.filhos?.indexOf(id) ?? -1;
      return `Coluna ${i + 1}`;
    }
    // Título ajuda a achar o bloco na lista (vários "Texto" na mesma seção).
    const t = blockValue(b, "titulo");
    return `${TIPOS[b.tipo]?.label ?? id}${typeof t === "string" && t ? ` · ${t.slice(0, 28)}` : ""}`;
  };
  const arvore = flattenTree(content);
  const bloco = content.blocos.find((b) => b.id === alvo);
  const naOrdem = arvore.some((x) => x.id === alvo);
  const decls = content.estilos[alvo]?.[tela] ?? {};
  const pai = bloco ? parentOf(content.blocos, bloco.id) : undefined;
  // Contêiner que recebe blocos (Colunas recebe só Coluna, que nasce sozinha): dá para inserir dentro.
  const podeDentro = !!bloco && isContainer(bloco.tipo) && bloco.tipo !== "colunas";
  const dentro = escolha?.alvo === alvo ? escolha.dentro : (bloco?.filhos?.length ?? 0) === 0;
  const setDentro = (d: boolean) => setEscolha({ alvo, dentro: d });
  const inserirDentro = podeDentro && dentro;
  const pos = inserirDentro ? { dentro: alvo } : { depoisDe: naOrdem ? alvo : undefined };

  const select = (id: string) => {
    setAlvo(id);
    post({ type: "rt-home-selecionar", alvo: id });
  };
  const inserir = (molde: Molde, nome: string) => {
    const r = insertTree(content, molde, pos);
    if (!r) return toast(`${nome} não cabe aqui. Selecione outro lugar da página e tente de novo.`);
    onChange(r.content);
    setTimeout(() => select(r.id), 300);
  };
  const add = (tipo: string) =>
    inserir(
      { tipo, campos: tipo === "copia" && secoes.length ? { origem: secoes[0] } : {} },
      TIPOS[tipo]?.label ?? "O bloco",
    );
  const act = (acao: Acao, id = alvo) => {
    const c = applyAction(content, def, { acao, alvo: id });
    onChange(c);
    if (id === alvo && !flattenTree(c).some((x) => x.id === alvo))
      setAlvo(pai?.id ?? c.ordem[0] ?? "");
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
            {arvore.map(({ id, nivel }) => (
              <option key={id} value={id}>
                {"\u00a0\u00a0\u00a0".repeat(nivel - 1)}
                {nivel > 1 ? "└ " : ""}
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

        {pai && (
          <button type="button" className={s.small} onClick={() => select(pai.id)}>
            ↖ Selecionar {label(pai.id)}
          </button>
        )}

        {bloco && isContainer(bloco.tipo) && (
          <details open className={s.box}>
            <summary>Dentro de {label(bloco.id)}</summary>
            {(bloco.filhos ?? []).length === 0 && (
              <p className={s.help}>
                Vazio. Escolha um bloco ou componente pronto abaixo para pôr aqui.
              </p>
            )}
            <ol className={s.kids}>
              {(bloco.filhos ?? []).map((id, i, all) => (
                <li key={id}>
                  <button type="button" className={s.kid} onClick={() => select(id)}>
                    {label(id)}
                    {content.ocultas.includes(id) ? " (oculto)" : ""}
                  </button>
                  <button
                    type="button"
                    className={s.small}
                    aria-label={`Subir ${label(id)}`}
                    disabled={i === 0}
                    onClick={() => act("subir", id)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className={s.small}
                    aria-label={`Descer ${label(id)}`}
                    disabled={i === all.length - 1}
                    onClick={() => act("descer", id)}
                  >
                    ↓
                  </button>
                  {bloco.tipo !== "colunas" && (
                    <button
                      type="button"
                      className={s.small}
                      aria-label={`Excluir ${label(id)}`}
                      onClick={() => act("excluir", id)}
                    >
                      ✕
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </details>
        )}

        {bloco && TIPOS[bloco.tipo].campos.length > 0 && (
          <details open className={s.box}>
            <summary>Campos do bloco</summary>
            {TIPOS[bloco.tipo].campos.map(field)}
          </details>
        )}

        {podeDentro && (
          <div className={s.tabs} role="radiogroup" aria-label="Onde inserir">
            <button
              type="button"
              role="radio"
              aria-checked={dentro}
              onClick={() => setDentro(true)}
            >
              Inserir dentro de {label(alvo)}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!dentro}
              onClick={() => setDentro(false)}
            >
              Inserir depois
            </button>
          </div>
        )}

        <details open className={s.box}>
          <summary>Componentes prontos</summary>
          <p className={s.help}>Seções já montadas, com texto e foto. Tudo continua editável.</p>
          <label className={s.field}>
            <span>Buscar</span>
            <input
              type="search"
              value={busca}
              placeholder="ex.: perguntas, fotos, WhatsApp"
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <div className={s.prontos}>
            {buscarProntos(busca).map((p) => (
              <button
                key={p.id}
                type="button"
                className={s.pronto}
                onClick={() => inserir(p.molde, p.label)}
              >
                <span aria-hidden="true">{p.icone}</span>
                <b>{p.label}</b>
                <small>{p.descricao}</small>
              </button>
            ))}
            {buscarProntos(busca).length === 0 && <p className={s.help}>Nada com “{busca}”.</p>}
          </div>
        </details>

        <details open className={s.box}>
          <summary>Adicionar bloco</summary>
          <div className={s.lib}>
            {tiposDeBloco(secoes)
              .filter((t) => (inserirDentro ? canContain(bloco!.tipo, t.tipo) : true))
              .map((t) => (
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
      </div>
    </>
  );
}
