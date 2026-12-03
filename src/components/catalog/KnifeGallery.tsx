"use client";

import { useRef, useState } from "react";
import { kanjiOf } from "@/components/site/KnifeCard";
import type { Knife } from "@/lib/catalog/schema";
import { photoAlt, photoUrl } from "./format";

/**
 * Galeria da faca + lightbox (<dialog> nativo: foco preso, Esc fecha, foco volta ao botão), como no protótipo.
 * A 1ª foto já vem no HTML do servidor (é a imagem LCP, com preload na página).
 */
export function KnifeGallery({
  nome,
  tipo,
  kanji,
  fotos,
  posicao,
}: Pick<Knife, "nome" | "tipo" | "fotos" | "posicao" | "kanji">) {
  const [cur, setCur] = useState(0);
  const [zoom, setZoom] = useState(false);
  const lb = useRef<HTMLDialogElement>(null);
  const n = fotos.length;
  const k = { nome, tipo };

  if (!n) {
    return (
      <div className="gallery">
        <div className="main">
          <span className="k" lang="ja" aria-hidden="true">
            {kanjiOf({ tipo, kanji }) || "刃"}
          </span>
        </div>
      </div>
    );
  }

  const show = (i: number) => setCur((i + n) % n);
  const pos = cur === 0 && posicao ? { objectPosition: posicao } : undefined;

  return (
    <div className="gallery">
      <button
        className="main"
        type="button"
        aria-label={`Ampliar foto ${cur + 1} de ${n}`}
        onClick={() => {
          setZoom(false);
          lb.current?.showModal();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl(fotos[cur], 1600)}
          alt={photoAlt(k, cur + 1)}
          fetchPriority={cur === 0 ? "high" : undefined}
          style={pos}
        />
        <span className="hint" aria-hidden="true">
          Ampliar ⤢
        </span>
      </button>
      {n > 1 && (
        <ul className="thumbs" aria-label="Fotos da faca">
          {fotos.map((f, i) => (
            <li key={f + i}>
              <button
                type="button"
                aria-label={`Mostrar foto ${i + 1}`}
                aria-current={i === cur}
                onClick={() => show(i)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoUrl(f, 480)} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        className={`lb${zoom ? " zoom" : ""}`}
        ref={lb}
        aria-labelledby="lb-t"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") show(cur - 1);
          if (e.key === "ArrowRight") show(cur + 1);
        }}
      >
        <div className="lb-top">
          <span id="lb-t">
            {nome} · {cur + 1}/{n}
          </span>
          <span style={{ display: "flex", gap: 8 }}>
            <button
              className="lb-btn"
              type="button"
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? "Reduzir" : "Ampliar"}
            </button>
            <button
              className="lb-btn"
              type="button"
              aria-label="Fechar fotos"
              onClick={() => lb.current?.close()}
            >
              ✕
            </button>
          </span>
        </div>
        <div className="lb-stage">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl(fotos[cur], 1600)}
            alt={`${photoAlt(k, cur + 1)} de ${n}`}
            onClick={() => setZoom(!zoom)}
          />
        </div>
        <div className="lb-nav" hidden={n < 2}>
          <button className="lb-btn" type="button" aria-label="Foto anterior" onClick={() => show(cur - 1)}>
            ← Anterior
          </button>
          <button className="lb-btn" type="button" aria-label="Próxima foto" onClick={() => show(cur + 1)}>
            Próxima →
          </button>
        </div>
      </dialog>
    </div>
  );
}
