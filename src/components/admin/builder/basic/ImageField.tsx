"use client";

import { useState } from "react";
import { useToast } from "@/components/admin/Toast";
import { resizeInBrowser, uploadForm } from "@/lib/images";
import s from "./basic.module.css";

/** Imagem da seção: upload (redimensionada no navegador) + alt obrigatório ou "imagem decorativa" (alt=""). */
export function ImageField(props: {
  id: string;
  label: string;
  src: string;
  alt: string;
  onSrc: (v: string) => void;
  onAlt: (v: string) => void;
}) {
  const { id, label, src, alt, onSrc, onAlt } = props;
  const toast = useToast();
  const [decorativa, setDecorativa] = useState(alt === "");
  const [busy, setBusy] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const img = await resizeInBrowser(file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: uploadForm(img, alt || label),
      });
      const body = (await res.json().catch(() => ({}))) as { src?: unknown; error?: string };
      if (!res.ok || typeof body.src !== "string")
        throw new Error(body.error || "Não foi possível enviar a foto.");
      onSrc(body.src);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Não foi possível enviar a foto.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className={s.img} aria-busy={busy || undefined}>
      <legend>{label}</legend>
      {/* eslint-disable-next-line @next/next/no-img-element -- miniatura do painel */}
      {src && <img src={src} alt="" />}
      <label className={s.field} htmlFor={id}>
        <span>{busy ? "Enviando…" : "Trocar foto"}</span>
        <input
          id={id}
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </label>
      <label className={s.field} htmlFor={`${id}-alt`}>
        <span>Descrição da foto (alt)</span>
        <input
          id={`${id}-alt`}
          type="text"
          value={alt}
          disabled={decorativa}
          required={!decorativa}
          onChange={(e) => onAlt(e.target.value)}
        />
      </label>
      <label className={s.check}>
        <input
          type="checkbox"
          checked={decorativa}
          onChange={(e) => {
            setDecorativa(e.target.checked);
            if (e.target.checked) onAlt("");
          }}
        />
        É imagem decorativa (sem descrição)
      </label>
    </fieldset>
  );
}
