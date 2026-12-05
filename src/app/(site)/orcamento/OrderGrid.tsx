"use client";

import { useState } from "react";
import { QuoteForm, type TipoOrcamento } from "./QuoteForm";

// Foto da lateral conforme o tipo escolhido: a da variação, senão a da categoria (painel), senão a bigorna.
const PADRAO = { src: "/fotos/bigorna.jpg", alt: "Bigorna e martelo na oficina do cuteleiro" };

export function OrderGrid({ tipos, fotos }: { tipos: TipoOrcamento[]; fotos: Record<string, string> }) {
  const [tipo, setTipo] = useState("");
  const foto = fotos[tipo] ? { src: fotos[tipo], alt: `Faca ${tipo} R. Tateishi` } : PADRAO;
  return (
    <div className="wrap order-grid">
      <div className="panel">
        <h2 id="form-t" className="sr">
          Formulário de pedido de orçamento
        </h2>
        <QuoteForm tipos={tipos} onTipo={setTipo} />
      </div>
      <aside className="aside" aria-label="Atendimento">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- foto estática de /public */}
          <img key={foto.src} src={foto.src} alt={foto.alt} width={900} height={1125} loading="lazy" />
        </figure>
        <div className="note">
          <b>Sem compromisso</b>
          <p>Pedir orçamento não custa nada. Você só paga o sinal se gostar da proposta.</p>
        </div>
        <div className="note">
          <b>Uma de cada vez</b>
          <p>Forjo cada faca à mão, da barra de aço até o fio.</p>
        </div>
        <a
          className="btn ghost wa-alt"
          href="/api/interesse/geral?origem=outro"
          target="_blank"
          rel="noopener nofollow"
        >
          Prefere conversar? Me chama no WhatsApp
        </a>
      </aside>
    </div>
  );
}
