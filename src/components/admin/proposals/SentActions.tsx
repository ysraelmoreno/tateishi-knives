"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { changeProposalStatus } from "@/app/admin/(painel)/propostas/actions";
import { useToast } from "@/components/admin/Toast";
import type { ProposalShownStatus, ProposalStatus } from "@/lib/proposals/schema";
import s from "./proposals.module.css";

/** Proposta já enviada: link, WhatsApp, PDF e a resposta do cliente. */
export function SentActions({
  id,
  status,
  shown,
  link,
  wa,
  temWhatsapp,
}: {
  id: string;
  status: ProposalStatus;
  shown: ProposalShownStatus;
  link: string;
  wa: string;
  temWhatsapp: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [confirmaEditar, setConfirmaEditar] = useState(false);

  const mudar = (st: ProposalStatus, msg: string) =>
    start(async () => {
      const r = await changeProposalStatus(id, st);
      toast(r.ok ? msg : r.erro);
      if (r.ok) router.refresh();
    });

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast("Link copiado.");
    } catch {
      toast("Não deu para copiar. Segure o dedo no link para copiar.");
    }
  };

  return (
    <div className={s.card} aria-busy={pending || undefined}>
      <h2>Mandar para o cliente</h2>
      <a className={s.wa} href={wa} target="_blank" rel="noopener">
        Enviar pelo WhatsApp
      </a>
      {!temWhatsapp && <p className={s.hint}>Essa proposta não tem o WhatsApp do cliente: escolha o contato no WhatsApp.</p>}
      <div className={s.f}>
        <span className={s.flabel}>Link da proposta</span>
        <div className={s.link}>
          <input className={s.in} readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Link da proposta" />
          <button type="button" className={s.ghost} onClick={copiar}>
            Copiar
          </button>
        </div>
      </div>
      <div className={s.acts}>
        <a className={s.ghost} href={`/api/admin/propostas/${id}/pdf?baixar=1`}>
          Baixar PDF
        </a>
        <a className={s.ghost} href={link} target="_blank" rel="noopener">
          Ver como o cliente vê
        </a>
      </div>

      <h2>O cliente respondeu?</h2>
      {shown === "expirada" && (
        <p>
          A validade passou. Se o cliente ainda quiser, toque em “Editar de novo”, mude a data e envie outra vez (o link
          continua o mesmo).
        </p>
      )}
      <div className={s.status}>
        {status !== "aceita" && (
          <button type="button" className={s.primary} disabled={pending} onClick={() => mudar("aceita", "Marcada como aceita.")}>
            Aceitou
          </button>
        )}
        {status !== "recusada" && (
          <button type="button" className={s.ghost} disabled={pending} onClick={() => mudar("recusada", "Marcada como recusada.")}>
            Recusou
          </button>
        )}
        {status !== "enviada" && (
          <button type="button" className={s.ghost} disabled={pending} onClick={() => mudar("enviada", "Voltou para enviada.")}>
            Ainda sem resposta
          </button>
        )}
      </div>
      {status === "enviada" && (
        <>
          <button
            type="button"
            className={s.danger}
            disabled={pending}
            onClick={() => (confirmaEditar ? mudar("rascunho", "Voltou para rascunho.") : setConfirmaEditar(true))}
          >
            {confirmaEditar ? "Toque de novo: o link sai do ar até reenviar" : "Editar de novo"}
          </button>
        </>
      )}
    </div>
  );
}
