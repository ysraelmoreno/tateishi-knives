// Modo de edição dentro do iframe da prévia (T20), portado do protótipo docs/pages/opcao-2-washi (edicao).
// DOM puro, sem React: montado pelo PreviewBridge com `rt-home-modo {avancado:true}`.
// Envia ao admin (sempre para location.origin): rt-home-selecao, rt-home-edit, rt-home-acao.
import { KEY_RE, type HomeContent } from "@/lib/home/types";
import { TIPOS, blockValue } from "@/lib/pages/blocks";
import { availableActions, type Acao } from "./rules";

/** O que o edit-mode usa da PageDefinition. */
type Def = {
  sections: { id: string; label: string; fixa?: boolean; fields: { key: string; tipo: string }[] }[];
};

export type Selecao = { alvo: string; tipo: "secao" | "bloco" | "texto"; secao: string };

const BOTOES: [Acao, string, string][] = [
  ["subir", "↑", "Subir"],
  ["descer", "↓", "Descer"],
  ["duplicar", "⧉", "Duplicar"],
  ["ocultar", "◌", "Ocultar"],
  ["excluir", "✕", "Excluir"],
];

const CSS_TEXT = `
.rt-ui{position:fixed;inset:0;pointer-events:none;z-index:9999}
.rt-box{position:fixed;display:none;outline:1px dashed var(--hanko,#b3261e);outline-offset:2px}
.rt-box.rt-sel{outline:2px solid var(--hanko,#b3261e)}
.rt-tag{position:absolute;left:0;top:-24px;background:var(--sumi,#1a1a1a);color:var(--washi,#f5f1e8);font:600 11px/1 var(--sans,sans-serif);letter-spacing:.04em;padding:5px 7px;white-space:nowrap}
.rt-sel .rt-tag{background:var(--hanko,#b3261e)}
.rt-bar{position:fixed;display:none;gap:2px;padding:3px;pointer-events:auto;background:var(--sumi,#1a1a1a);box-shadow:0 6px 20px rgba(26,26,26,.25)}
.rt-bar button{width:40px;height:36px;border:0;background:transparent;color:var(--washi,#f5f1e8);font:16px/1 var(--sans,sans-serif);cursor:pointer}
.rt-bar button:hover,.rt-bar button:focus-visible{background:var(--hanko,#b3261e)}
.rt-bar button[hidden]{display:none}
.rt-edit [data-section],.rt-edit [data-edit],.rt-edit [data-edit-img],.rt-edit a{cursor:pointer}
.rt-edit [contenteditable]{cursor:text;outline:2px solid var(--hanko,#b3261e);outline-offset:4px;background:rgba(179,38,30,.05)}
`;

/** Texto do elemento como o TextLines desenha (`<br>` = `\n`); null se tiver outro elemento dentro. */
function plainText(el: Element): string | null {
  let s = "";
  for (const n of el.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) s += n.textContent;
    else if (n.nodeName === "BR") s += "\n";
    else if (n.nodeType !== Node.COMMENT_NODE) return null;
  }
  return s;
}

/**
 * Monta o modo de edição. `getContent` = conteúdo da prévia atual (undefined = render do servidor, de fábrica).
 * Os componentes das seções não marcam data-edit: `anotar()` acha os textos pelo valor (campo texto/textoLongo
 * cujo texto é exatamente o elemento). ponytail: texto com marcação dentro (botão com seta) não fica editável;
 * se precisar, as seções passam a emitir data-edit.
 */
export function mountEditMode(def: Def, getContent: () => HomeContent | undefined, fabrica: Record<string, unknown>) {
  let selecionado: (Selecao & { el: Element }) | null = null;
  let editando: { el: HTMLElement; nodes: Node[]; antes: string } | null = null;
  const off: (() => void)[] = [];

  const style = document.createElement("style");
  style.textContent = CSS_TEXT;
  const ui = document.createElement("div");
  ui.className = "rt-ui";
  const mkBox = (cls: string) => {
    const box = document.createElement("div");
    box.className = `rt-box ${cls}`;
    const tag = document.createElement("span");
    tag.className = "rt-tag";
    box.appendChild(tag);
    return box;
  };
  const boxHover = mkBox("rt-hover");
  const boxSel = mkBox("rt-sel");
  const bar = document.createElement("div");
  bar.className = "rt-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Ações da seção");
  for (const [acao, icone, nome] of BOTOES) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.acao = acao;
    b.textContent = icone;
    b.setAttribute("aria-label", nome);
    b.title = nome;
    bar.appendChild(b);
  }
  [boxHover, boxSel, bar].forEach((n) => ui.appendChild(n)); // append() colide com o tipo Element do Workers
  document.head.appendChild(style);
  document.body.appendChild(ui);
  document.documentElement.classList.add("rt-edit");

  const enviar = (msg: Record<string, unknown>) => parent.postMessage(msg, location.origin);
  const labels = new Map(def.sections.map((s) => [s.id, s.label]));

  /** Marca com data-edit (e data-tipo) os elementos de texto editáveis, pelo valor atual de cada campo. */
  function anotar() {
    const content = getContent();
    const valores = content?.valores ?? {};
    const valor = (k: string) => {
      const v = Object.hasOwn(valores, k) ? valores[k] : fabrica[k];
      return typeof v === "string" ? v : "";
    };
    const campos: [string, string, string, string][] = []; // secao, key, tipo, valor
    for (const s of def.sections)
      for (const f of s.fields)
        if (f.tipo === "texto" || f.tipo === "textoLongo") campos.push([s.id, f.key, f.tipo, valor(f.key)]);
    for (const b of content?.blocos ?? [])
      for (const f of TIPOS[b.tipo]?.campos ?? [])
        if (f.tipo === "texto" || f.tipo === "textoLongo") {
          const v = blockValue(b, f.key);
          campos.push([b.id, `${b.id}.${f.key}`, f.tipo, typeof v === "string" ? v : ""]);
        }
    // Re-render pode reaproveitar o nó com outro texto: refaz todas as marcas.
    document.querySelectorAll<HTMLElement>("[data-edit]").forEach((el) => {
      if (el !== editando?.el) delete el.dataset.edit;
    });
    for (const [secao, key, tipo, v] of campos) {
      if (!v.trim()) continue;
      for (const sec of document.querySelectorAll(`[data-section="${CSS.escape(secao)}"]`))
        for (const el of sec.querySelectorAll<HTMLElement>("*:not([data-edit])"))
          if (plainText(el) === v) {
            el.dataset.edit = key;
            el.dataset.tipo = tipo;
          }
    }
  }

  const alvoDe = (target: EventTarget | null): (Selecao & { el: Element }) | null => {
    const el = target instanceof Element ? target : null;
    const sec = el?.closest<HTMLElement>("[data-section]");
    if (!el || !sec?.dataset.section || ui.contains(el)) return null;
    const secao = sec.dataset.section;
    const item = el.closest<HTMLElement>("[data-edit]");
    if (item?.dataset.edit && sec.contains(item)) return { el: item, alvo: item.dataset.edit, tipo: "texto", secao };
    return { el: sec, alvo: secao, tipo: sec.dataset.bloco ? "bloco" : "secao", secao };
  };

  const pos = (box: HTMLElement, el: Element | null | undefined, label = "") => {
    if (!el || !el.isConnected || el.closest("[hidden]")) {
      box.style.display = "none";
      return;
    }
    const r = el.getBoundingClientRect();
    Object.assign(box.style, {
      display: "block",
      top: `${r.top}px`,
      left: `${r.left}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });
    const tag = box.querySelector<HTMLElement>(".rt-tag")!;
    tag.textContent = label;
    tag.style.top = r.top < 96 ? "2px" : "-24px"; // perto do topo: etiqueta por dentro (header fixo)
  };
  const labelDe = (s: Selecao) => {
    if (labels.has(s.secao)) return labels.get(s.secao)!;
    const tipo = document.querySelector<HTMLElement>(`[data-section="${CSS.escape(s.secao)}"]`)?.dataset.bloco;
    return (tipo && TIPOS[tipo]?.label) || (s.tipo === "bloco" ? "Bloco" : "");
  };

  function reposicionar() {
    if (selecionado && !selecionado.el.isConnected) selecionar(selecionado.alvo, false); // re-render trocou o nó
    pos(boxSel, selecionado?.el, selecionado ? labelDe(selecionado) : "");
    const sec = selecionado && document.querySelector(`[data-section="${CSS.escape(selecionado.secao)}"]`);
    const r = sec ? sec.getBoundingClientRect() : null;
    bar.style.display = r ? "flex" : "none";
    if (!r || !selecionado) return;
    const acoes = availableActions(def, getContent() ?? { versao: 2, ordem: [], ocultas: [], valores: {}, estilos: {}, blocos: [] }, selecionado.secao);
    bar.querySelectorAll<HTMLButtonElement>("button").forEach((b) => {
      b.hidden = !acoes.includes(b.dataset.acao as Acao);
    });
    Object.assign(bar.style, {
      top: `${Math.max(76, r.top + 8)}px`,
      left: `${Math.max(8, Math.min(innerWidth - bar.offsetWidth - 8, r.right - bar.offsetWidth - 8))}px`,
    });
  }

  const avisar = (s: Selecao) =>
    enviar({ type: "rt-home-selecao", alvo: s.alvo, tipo: s.tipo, secao: s.secao });

  function selecionar(alvo: string, notificar = true) {
    if (!KEY_RE.test(alvo)) return;
    const k = CSS.escape(alvo);
    const el = document.querySelector<HTMLElement>(`[data-section="${k}"],[data-edit="${k}"]`);
    selecionado = !el
      ? null
      : el.dataset.section === alvo
        ? { el, alvo, tipo: el.dataset.bloco ? "bloco" : "secao", secao: alvo }
        : alvoDe(el);
    if (selecionado && notificar) avisar(selecionado);
    reposicionar();
  }

  /** Termina a edição de texto: devolve os nós do React e, se salvar e mudou, envia o valor ao admin. */
  function fimEdicao(salvar: boolean) {
    if (!editando) return;
    const { el, nodes, antes } = editando;
    editando = null;
    const valor = el.innerText.replace(/\r/g, "").replace(/\n$/, "");
    el.removeAttribute("contenteditable");
    el.replaceChildren(...nodes); // o React continua dono dos nós; a próxima prévia já traz o valor novo
    if (salvar && valor !== antes && el.dataset.edit) enviar({ type: "rt-home-edit", key: el.dataset.edit, valor });
  }

  const on = <K extends keyof DocumentEventMap>(
    t: K,
    fn: (e: DocumentEventMap[K]) => void,
    capture = true,
  ) => {
    document.addEventListener(t, fn, capture);
    off.push(() => document.removeEventListener(t, fn, capture));
  };

  on("mouseover", (e) => {
    if (editando) return;
    const a = alvoDe(e.target);
    pos(boxHover, a?.el, a ? labelDe(a) : "");
  });
  on("mouseout", (e) => {
    if (!e.relatedTarget) boxHover.style.display = "none";
  });
  on("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (t && bar.contains(t)) {
      const acao = t.closest<HTMLElement>("[data-acao]")?.dataset.acao;
      if (acao && selecionado) enviar({ type: "rt-home-acao", acao, alvo: selecionado.secao });
      e.preventDefault();
      return;
    }
    if (editando?.el.contains(t)) return;
    e.preventDefault(); // links e botões não navegam no modo de edição
    e.stopPropagation();
    const a = alvoDe(t);
    if (a) {
      selecionado = a;
      avisar(a);
      reposicionar();
    }
  });
  on("submit", (e) => e.preventDefault());
  on("dblclick", (e) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-edit]") : null;
    if (!el || editando || plainText(el) === null) return; // contentEditable só em texto
    e.preventDefault();
    const nodes = [...el.childNodes];
    editando = { el, nodes, antes: plainText(el)! };
    el.replaceChildren(...nodes.map((n) => n.cloneNode(true))); // edita cópias; os nós do React ficam guardados
    el.contentEditable = "plaintext-only";
    if (el.contentEditable !== "plaintext-only") el.contentEditable = "true";
    el.focus();
    getSelection()?.selectAllChildren(el);
  });
  on("paste", (e) => {
    if (!editando || !(e.target instanceof Node) || !editando.el.contains(e.target)) return;
    e.preventDefault(); // colagem só como texto puro, nunca HTML
    const texto = e.clipboardData?.getData("text/plain") ?? "";
    document.execCommand("insertText", false, texto);
  });
  on("drop", (e) => {
    if (editando) e.preventDefault();
  });
  on("keydown", (e) => {
    if (!editando) return;
    const longo = editando.el.dataset.tipo === "textoLongo";
    if (e.key === "Escape") {
      e.preventDefault();
      fimEdicao(false);
    } else if (e.key === "Enter" && !(longo && e.shiftKey)) {
      e.preventDefault();
      editando.el.blur();
    }
  });
  on("focusout", (e) => {
    if (editando?.el === e.target) fimEdicao(true);
  });
  const onMove = () => reposicionar();
  addEventListener("scroll", onMove, { passive: true, capture: true });
  addEventListener("resize", onMove);
  const ro = new ResizeObserver(onMove);
  ro.observe(document.body);
  off.push(() => {
    removeEventListener("scroll", onMove, { capture: true });
    removeEventListener("resize", onMove);
    ro.disconnect();
  });

  anotar();
  return {
    selecionar,
    /** Depois de cada prévia: remarca os textos e reposiciona a seleção. */
    atualizar() {
      anotar();
      reposicionar();
    },
    destroy() {
      fimEdicao(true);
      off.forEach((f) => f());
      ui.remove();
      style.remove();
      document.documentElement.classList.remove("rt-edit");
    },
  };
}

export type EditMode = ReturnType<typeof mountEditMode>;
