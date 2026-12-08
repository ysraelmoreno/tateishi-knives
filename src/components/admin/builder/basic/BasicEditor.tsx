"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  publishPage,
  restorePageFactory,
  savePageDraft,
} from "@/app/admin/(painel)/pagina/actions";
import { useToast } from "@/components/admin/Toast";
import type { HomeContent } from "@/lib/home/types";
import type { FieldDef, SectionDef } from "@/lib/pages/definition";
import { PAGES } from "@/lib/pages/registry";
import type { PageId } from "@/lib/pages/schema";
import { AdvancedPanel } from "../advanced/AdvancedPanel";
import { usePreview } from "../usePreview";
import { ImageField } from "./ImageField";
import { SeoPanel } from "./SeoPanel";
import {
  factoryContent,
  groupFields,
  initialEditorContent,
  labelInGroup,
  moveSection,
  setValue,
  toggleHidden,
} from "./state";
import s from "./basic.module.css";

type Status = "salvo" | "naoSalvo" | "rascunho" | "publicada";
const STATUS: Record<Status, string> = {
  salvo: "Tudo salvo.",
  naoSalvo: "Alterações não salvas.",
  rascunho: "Rascunho salvo (ainda não publicado).",
  publicada: "Página publicada.",
};
const FALHA = "Não foi possível falar com o servidor. Nada foi salvo.";

/** Chave do alt de uma imagem: `x.alt` da mesma seção (abertura.foto → abertura.alt, hero.foto → hero.foto.alt). */
function altKeyOf(sec: SectionDef, key: string): string {
  const base = key.replace(/\.[^.]+$/, "");
  const keys = new Set(sec.fields.map((f) => f.key));
  return [`${key}.alt`, `${base}.alt`].find((k) => keys.has(k)) ?? `${key}.alt`;
}

export type Modo = "basico" | "avancado";

export function BasicEditor({
  page,
  saved,
  modo: modoInicial = "basico",
}: {
  page: PageId;
  saved: HomeContent | null;
  modo?: Modo;
}) {
  const def = PAGES[page].def;
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [content, setContent] = useState(() => initialEditorContent(def, saved));
  const [status, setStatus] = useState<Status>("salvo");
  const [modo, setModo] = useState<Modo>(modoInicial);
  const [celular, setCelular] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const [askLeave, setAskLeave] = useState<PageId | null>(null);
  const { ref, onLoad } = usePreview(content);
  const dirty = status === "naoSalvo";

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const edit = (c: HomeContent) => {
    setContent(c);
    setStatus("naoSalvo");
  };
  const value = (f: FieldDef) => {
    const v = content.valores[f.key] ?? f.padrao;
    return typeof v === "string" ? v : "";
  };
  const setField = (key: string, v: string) => edit(setValue(content, key, v));

  /** Grava o rascunho; true se gravou. Falha → toast e continua "não salvo". */
  async function saveDraft(): Promise<boolean> {
    try {
      const r = await savePageDraft(page, JSON.stringify(content));
      if (!r.ok) {
        toast(r.erro);
        return false;
      }
      if (r.descartados.length)
        toast(`Alguns itens não foram aceitos e ficaram de fora: ${r.descartados.join("; ")}.`);
      setStatus("rascunho");
      return true;
    } catch {
      toast(FALHA);
      return false;
    }
  }

  const onDraft = () => start(async () => void (await saveDraft()));

  const onPublish = () =>
    start(async () => {
      if (dirty && !(await saveDraft())) return;
      try {
        const r = await publishPage(page);
        if (!r.ok) return toast(r.erro ?? "Não foi possível publicar.");
        setStatus("publicada");
        toast(`${PAGES[page].label} publicada.`);
      } catch {
        toast("Não foi possível publicar. Tente de novo.");
      }
    });

  const onReset = () =>
    start(async () => {
      try {
        const r = await restorePageFactory(page);
        if (!r.ok) return toast("Não foi possível restaurar a página.");
        setContent(factoryContent(def));
        setStatus("salvo");
        setAskReset(false);
        toast("Página original restaurada.");
      } catch {
        toast("Não foi possível restaurar a página.");
      }
    });

  const go = (p: PageId) =>
    router.push(`/admin/pagina?p=${p}${modo === "avancado" ? "&modo=avancado" : ""}`);
  const pick = (p: PageId) => {
    if (p === page) return;
    if (dirty) setAskLeave(p);
    else go(p);
  };

  const byId = new Map(def.sections.map((sec) => [sec.id, sec]));
  const ordered = content.ordem.map((id) => byId.get(id)).filter((x): x is SectionDef => !!x);
  // Seções sem Component (rodapé no layout) só têm campos: ficam no fim, sem mover nem ocultar.
  const extras = def.sections.filter((sec) => !sec.Component && !content.ordem.includes(sec.id));

  return (
    <section className={s.wrap} aria-busy={pending || undefined}>
      <div className={s.bar}>
        <div className={s.pages} role="group" aria-label="Página editada">
          {(Object.keys(PAGES) as PageId[]).map((p) => (
            <button key={p} type="button" aria-pressed={p === page} onClick={() => pick(p)}>
              {PAGES[p].label}
            </button>
          ))}
        </div>
        <div className={s.pages} role="group" aria-label="Modo do editor">
          <button type="button" aria-pressed={modo === "basico"} onClick={() => setModo("basico")}>
            Básico
          </button>
          <button
            type="button"
            aria-pressed={modo === "avancado"}
            onClick={() => {
              setModo("avancado");
              setCelular(false);
            }}
          >
            Avançado
          </button>
        </div>
        <p className={s.state} role="status">
          {pending ? "Salvando…" : STATUS[status]}
        </p>
        <div className={s.btns}>
          <button
            type="button"
            className={`${s.btn} ${s.link}`}
            onClick={() => setAskReset(true)}
            disabled={pending}
          >
            Restaurar página original
          </button>
          <button
            type="button"
            className={`${s.btn} ${s.ghost}`}
            onClick={onDraft}
            disabled={pending || !dirty}
          >
            Salvar rascunho
          </button>
          <button
            type="button"
            className={`${s.btn} ${s.red}`}
            onClick={onPublish}
            disabled={pending}
          >
            Publicar
          </button>
        </div>
        {askLeave && (
          <div className={s.confirm} role="group" aria-labelledby="pbLeaveQ">
            <p id="pbLeaveQ">
              <b>Trocar de página sem salvar?</b> As alterações em {PAGES[page].label} serão
              perdidas.
            </p>
            <div>
              <button
                type="button"
                className={`${s.btn} ${s.ghost}`}
                onClick={() => setAskLeave(null)}
              >
                Continuar editando
              </button>
              <button type="button" className={`${s.btn} ${s.red}`} onClick={() => go(askLeave)}>
                Trocar sem salvar
              </button>
            </div>
          </div>
        )}
        {askReset && (
          <div className={s.confirm} role="group" aria-labelledby="pbResetQ">
            <p id="pbResetQ">
              <b>Restaurar a página original?</b> Isso apaga o rascunho e a versão publicada de{" "}
              {PAGES[page].label}. O site volta a ser como era antes das suas edições.
            </p>
            <div>
              <button
                type="button"
                className={`${s.btn} ${s.ghost}`}
                onClick={() => setAskReset(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={`${s.btn} ${s.red}`}
                onClick={onReset}
                disabled={pending}
              >
                Sim, restaurar
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={s.pb}>
        {modo === "avancado" ? (
          <div>
            <AdvancedPanel
              page={page}
              content={content}
              onChange={edit}
              frame={ref}
              onBasic={() => setModo("basico")}
              onTela={(t) => setCelular(t === "celular")}
            />
          </div>
        ) : (
          <ol className={s.secs} aria-label={`Seções de ${PAGES[page].label}`}>
            {[...ordered, ...extras].map((sec) => {
              const i = content.ordem.indexOf(sec.id);
              const hidden = content.ocultas.includes(sec.id);
              const alts = new Set(
                sec.fields.filter((f) => f.tipo === "imagem").map((f) => altKeyOf(sec, f.key)),
              );
              return (
                <li key={sec.id} className={`${s.sec} ${hidden ? s.off : ""}`}>
                  <details>
                    <summary>
                      {sec.label}
                      {hidden && <small> (oculta)</small>}
                      {sec.fixa && <small> (fixa)</small>}
                    </summary>
                    <div className={s.fields}>
                      {groupFields(
                        sec.fields.filter(
                          (f) =>
                            !alts.has(f.key) && // alt é editado junto da imagem
                            // ponytail: opcao/lista (galeria, FAQ) ficam no modo Avançado (T21).
                            ["imagem", "texto", "textoLongo", "link"].includes(f.tipo),
                        ),
                      ).map((g, gi) => {
                        const fields = g.campos.map((f) => {
                        const label = labelInGroup(f.label, g.titulo);
                        const id = `f-${f.key}`;
                        if (f.tipo === "imagem") {
                          const ak = altKeyOf(sec, f.key);
                          const altDef = sec.fields.find((x) => x.key === ak);
                          return (
                            <ImageField
                              key={f.key}
                              id={id}
                              label={label}
                              src={value(f)}
                              alt={altDef ? value(altDef) : String(content.valores[ak] ?? "")}
                              onSrc={(v) => setField(f.key, v)}
                              onAlt={(v) => setField(ak, v)}
                            />
                          );
                        }
                        return (
                          <label key={f.key} className={s.field} htmlFor={id}>
                            <span>{label}</span>
                            {f.tipo === "textoLongo" ? (
                              <textarea
                                id={id}
                                rows={4}
                                value={value(f)}
                                onChange={(e) => setField(f.key, e.target.value)}
                              />
                            ) : (
                              <input
                                id={id}
                                type={f.tipo === "link" ? "url" : "text"}
                                value={value(f)}
                                onChange={(e) => setField(f.key, e.target.value)}
                              />
                            )}
                          </label>
                        );
                        });
                        return g.titulo ? (
                          <fieldset key={`g${gi}`} className={s.group}>
                            <legend>{g.titulo}</legend>
                            {fields}
                          </fieldset>
                        ) : (
                          fields
                        );
                      })}
                    </div>
                  </details>
                  {i >= 0 && (
                    <div className={s.tools}>
                      <button
                        type="button"
                        aria-label={`Subir ${sec.label}`}
                        disabled={i === 0}
                        onClick={() => edit(moveSection(content, sec.id, -1))}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Descer ${sec.label}`}
                        disabled={i === content.ordem.length - 1}
                        onClick={() => edit(moveSection(content, sec.id, 1))}
                      >
                        ↓
                      </button>
                      {!sec.fixa && (
                        <button
                          type="button"
                          aria-pressed={hidden}
                          onClick={() => edit(toggleHidden(content, def, sec.id))}
                        >
                          {hidden ? "Mostrar" : "Ocultar"}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
            <SeoPanel def={def} content={content} onField={setField} />
          </ol>
        )}
        <div className={s.prev}>
          <p className={s.eyebrow}>Prévia ao vivo</p>
          <iframe
            key={page}
            ref={ref}
            onLoad={onLoad}
            src={`/api/admin/preview?p=${page}`}
            title={`Prévia de ${PAGES[page].label}`}
            style={modo === "avancado" && celular ? { width: 390 } : undefined}
          />
        </div>
      </div>
    </section>
  );
}
