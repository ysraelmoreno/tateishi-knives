"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HomeContent } from "@/lib/home/types";
import { KEY_RE } from "@/lib/home/types";
import { defaultValues } from "@/lib/pages/definition";
import { PAGES, sanitizeOptions } from "@/lib/pages/registry";
import { sanitizePage, type PageId } from "@/lib/pages/schema";
import { PageRenderer } from "./PageRenderer";
import { mountEditMode, type EditMode } from "./edit-mode/editMode";

// Ponte da prévia do editor (PLANO §1): só montada em draft mode + sessão (DraftPreview, import dinâmico).

export type PreviewMessage =
  | { type: "rt-home-preview"; dados: HomeContent }
  | { type: "rt-home-modo"; avancado: boolean }
  | { type: "rt-home-selecionar"; alvo: string };

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/** Mensagem válida do editor (mesma origem, formato conferido; dados pelo sanitizePage) ou null. */
export function parsePreviewMessage(
  ev: { origin: string; data: unknown },
  origin: string,
  page?: PageId,
): PreviewMessage | null {
  if (ev.origin !== origin || !isObj(ev.data)) return null;
  const d = ev.data;
  switch (d.type) {
    case "rt-home-preview":
      if (!isObj(d.dados)) return null;
      return {
        type: d.type,
        dados: sanitizePage(d.dados, page ? sanitizeOptions(PAGES[page].def) : {}).content,
      };
    case "rt-home-modo":
      return typeof d.avancado === "boolean" ? { type: d.type, avancado: d.avancado } : null;
    case "rt-home-selecionar":
      return typeof d.alvo === "string" && KEY_RE.test(d.alvo) ? { type: d.type, alvo: d.alvo } : null;
    default:
      return null;
  }
}

/** Mostra o render do servidor até a 1ª prévia; depois redesenha a página com o conteúdo recebido. */
export default function PreviewBridge({
  page,
  data,
  children,
}: {
  page: PageId;
  data: unknown;
  children: ReactNode;
}) {
  const [content, setContent] = useState<HomeContent>();
  const contentRef = useRef(content);
  const edit = useRef<EditMode | null>(null);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const m = parsePreviewMessage(ev, location.origin, page);
      if (!m) return;
      if (m.type === "rt-home-preview") setContent(m.dados);
      else if (m.type === "rt-home-modo") {
        document.documentElement.dataset.rtModo = m.avancado ? "avancado" : "basico";
        // T20: modo Avançado liga a seleção/edição dentro da página.
        if (m.avancado && !edit.current) {
          const def = PAGES[page].def;
          edit.current = mountEditMode(def, () => contentRef.current, defaultValues(def));
        } else if (!m.avancado) {
          edit.current?.destroy();
          edit.current = null;
        }
      } else {
        document
          .querySelector(`[data-section="${CSS.escape(m.alvo)}"]`)
          ?.scrollIntoView({ block: "start", behavior: "smooth" });
        edit.current?.selecionar(m.alvo, false);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      edit.current?.destroy();
      edit.current = null;
    };
  }, [page]);

  // Seções redesenhadas não passam pelo observer do Header: revela tudo (nada fica em branco).
  useEffect(() => {
    document.querySelectorAll(".rv:not(.in)").forEach((el) => el.classList.add("in"));
    contentRef.current = content;
    edit.current?.atualizar();
  }, [content]);

  return content ? <PageRenderer def={PAGES[page].def} content={content} data={data} /> : children;
}
