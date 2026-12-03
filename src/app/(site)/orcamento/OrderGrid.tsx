"use client";

import { useState } from "react";
import { QuoteForm } from "./QuoteForm";

// Foto da lateral conforme o tipo escolhido: fotos do Rafael (public/fotos). Tipo sem foto própria ainda
// (Santoku, Nakiri, Churrasco) e "Não sei" → bigorna.
const FOTOS: Record<string, { src: string; alt: string }> = {
  Gyuto: { src: "/fotos/gyuto-com-saya-1.jpg", alt: "Gyuto kurouchi R. Tateishi com saya de madeira" },
  "Gyuto K-tip": { src: "/fotos/gyuto-k-tip-com-saya-1.jpg", alt: "Gyuto K-tip R. Tateishi com saya de madeira" },
  "Gyuto full tang": { src: "/fotos/gyuto-full-tang-inteira-1.jpg", alt: "Gyuto full tang R. Tateishi com cabo azul" },
  Petty: { src: "/fotos/petty-conjunto-1.jpg", alt: "Quatro facas petty R. Tateishi sobre tábua de madeira" },
  Bunka: { src: "/fotos/bunka-par-com-saya-1.jpg", alt: "Par de bunkas kurouchi R. Tateishi com sayas" },
  Sujihiki: { src: "/fotos/sujihiki-com-saya-1.jpg", alt: "Sujihiki R. Tateishi com saya de madeira escura" },
};
const PADRAO = { src: "/fotos/bigorna.jpg", alt: "Bigorna e martelo na oficina do cuteleiro" };

export function OrderGrid() {
  const [tipo, setTipo] = useState("");
  const foto = FOTOS[tipo] ?? PADRAO;
  return (
    <div className="wrap order-grid">
      <div className="panel">
        <h2 id="form-t" className="sr">
          Formulário de pedido de orçamento
        </h2>
        <QuoteForm onTipo={setTipo} />
      </div>
      <aside className="aside" aria-label="Atendimento">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto estática de /public */}
          <img key={foto.src} src={foto.src} alt={foto.alt} width={900} height={1125} loading="lazy" />
        </figure>
        <div className="note">
          <b>Sem compromisso</b>
          <p>Pedir orçamento é grátis. Você só paga o sinal se aprovar a proposta.</p>
        </div>
        <div className="note">
          <b>Uma de cada vez</b>
          <p>Cada faca é forjada à mão por Rafael, do bloco de aço ao fio final.</p>
        </div>
        <a
          className="btn ghost wa-alt"
          href="/api/interesse/geral?origem=outro"
          target="_blank"
          rel="noopener nofollow"
        >
          Prefere conversar? WhatsApp
        </a>
      </aside>
    </div>
  );
}
