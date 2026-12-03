"use client";

import { useState } from "react";
import { QuoteForm } from "./QuoteForm";

// Foto da lateral conforme o tipo escolhido. ponytail: fotos de simulação de public/fotos; Nakiri e Bunka
// ainda sem foto própria → bigorna (trocar quando houver).
const FOTOS: Record<string, { src: string; alt: string }> = {
  Gyuto: { src: "/fotos/gyuto.jpg", alt: "Faca gyuto artesanal" },
  Santoku: { src: "/fotos/santoku.jpg", alt: "Faca santoku artesanal" },
  Petty: { src: "/fotos/petty.jpg", alt: "Faca petty artesanal" },
  Churrasco: { src: "/fotos/churrasco.jpg", alt: "Faca de churrasco artesanal" },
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
