"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { removeDraft, saveProposal, sendProposal } from "@/app/admin/(painel)/propostas/actions";
import { useToast } from "@/components/admin/Toast";
import { blankItem, type ItemForm, type ProposalForm as Form, toInput } from "@/lib/proposals/form";
import { brl, calcTotais } from "@/lib/proposals/money";
import { addDays, ITENS_MAX, todaySP } from "@/lib/proposals/schema";
import { QUOTE_ACOS, QUOTE_CABOS, QUOTE_COMPRIMENTOS, UFS } from "@/lib/quotes/schema";
import s from "./proposals.module.css";

const ACOS = QUOTE_ACOS.filter((a) => a !== "Deixar com o cuteleiro");
const CABOS = QUOTE_CABOS.filter((a) => a !== "Deixar com o cuteleiro");
const COMPRIMENTOS = QUOTE_COMPRIMENTOS.filter(Boolean);
const VALIDADES = [7, 15, 30];

/**
 * Montar/editar proposta (rascunho). Pensado para o celular: um campo por linha, teclado numérico nos valores,
 * total e sinal sempre à vista na barra de baixo com o botão Salvar.
 */
export function ProposalForm({
  id,
  quoteId,
  inicial,
  tipos,
}: {
  id?: string;
  quoteId: string | null;
  inicial: Form;
  tipos: string[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState<Form>(inicial);
  const [salvo, setSalvo] = useState(JSON.stringify(inicial));
  const [erros, setErros] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [confirmaExcluir, setConfirmaExcluir] = useState(false);
  const dirty = JSON.stringify(f) !== salvo;

  const { input, erros: errosNum } = useMemo(() => toInput(f), [f]);
  const tot = calcTotais(input);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((o) => ({ ...o, [k]: v }));
  const setItem = (n: number, k: keyof ItemForm, v: string) =>
    setF((o) => ({ ...o, itens: o.itens.map((it, i) => (i === n ? { ...it, [k]: v } : it)) }));
  const err = (campo: string) => erros[campo] ?? errosNum[campo];

  /** Salva; devolve o id (ou null se falhou). */
  async function salvar(): Promise<string | null> {
    if (Object.keys(errosNum).length) {
      setErros(errosNum);
      toast("Confira os valores marcados.");
      return null;
    }
    const r = await saveProposal(id ?? null, quoteId, input);
    if (!r.ok) {
      setErros(r.campos ?? {});
      toast(r.erro);
      return null;
    }
    setErros({});
    setSalvo(JSON.stringify(f));
    return r.id;
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const novo = await salvar();
      if (!novo) return;
      toast("Proposta salva.");
      if (!id) router.replace(`/admin/propostas/${novo}`);
      else router.refresh();
    });
  };

  const enviar = () =>
    start(async () => {
      const pid = dirty || !id ? await salvar() : id;
      if (!pid) return;
      const r = await sendProposal(pid);
      if (!r.ok) return toast(r.erro);
      toast("Proposta pronta. Agora mande o link pelo WhatsApp.");
      if (!id) router.replace(`/admin/propostas/${pid}`);
      else router.refresh();
    });

  const excluir = () => {
    if (!id) return;
    if (!confirmaExcluir) return setConfirmaExcluir(true);
    start(async () => {
      const r = await removeDraft(id);
      if (!r.ok) return toast(r.erro);
      toast("Rascunho excluído.");
      router.replace("/admin/propostas");
    });
  };

  const field = (
    campo: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    o: { type?: string; inputMode?: "decimal" | "numeric" | "tel" | "email" | "text"; list?: string; placeholder?: string; required?: boolean; prefix?: string; max?: number; autoComplete?: string } = {},
  ) => (
    <label className={s.f}>
      <span>
        {label}
        {!o.required && <em> (opcional)</em>}
      </span>
      <span className={o.prefix ? s.pre : undefined}>
        {o.prefix && <i aria-hidden="true">{o.prefix}</i>}
        <input
          className={s.in}
          type={o.type ?? "text"}
          inputMode={o.inputMode}
          list={o.list}
          placeholder={o.placeholder}
          maxLength={o.max}
          autoComplete={o.autoComplete ?? "off"}
          required={o.required}
          value={value}
          aria-invalid={err(campo) ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      </span>
      {err(campo) && <small className={s.err}>{err(campo)}</small>}
    </label>
  );

  const hoje = todaySP();

  return (
    <form className={s.form} onSubmit={onSubmit} aria-busy={pending || undefined} noValidate>
      <datalist id="pTipos">{tipos.map((t) => <option key={t} value={t} />)}</datalist>
      <datalist id="pAcos">{ACOS.map((t) => <option key={t} value={t} />)}</datalist>
      <datalist id="pCabos">{CABOS.map((t) => <option key={t} value={t} />)}</datalist>
      <datalist id="pComp">{COMPRIMENTOS.map((t) => <option key={t} value={t} />)}</datalist>

      <section className={s.card}>
        <h2>Cliente</h2>
        {field("nome", "Nome", f.nome, (v) => set("nome", v), { required: true, max: 80, autoComplete: "off" })}
        {field("whatsapp", "WhatsApp", f.whatsapp, (v) => set("whatsapp", v), {
          type: "tel",
          inputMode: "tel",
          placeholder: "(15) 98765-4321",
          max: 30,
        })}
        {field("email", "E-mail", f.email, (v) => set("email", v), { type: "email", inputMode: "email", max: 120 })}
        <div className={s.grid2}>
          {field("cidade", "Cidade", f.cidade, (v) => set("cidade", v), { max: 60 })}
          <label className={s.f}>
            <span>
              UF <em>(opcional)</em>
            </span>
            <select className={s.in} value={f.uf} onChange={(e) => set("uf", e.target.value)}>
              <option value="">—</option>
              {UFS.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className={s.card}>
        <h2>{f.itens.length > 1 ? "Facas" : "Faca"}</h2>
        {err("itens") && <small className={s.err}>{err("itens")}</small>}
        {f.itens.map((it, n) => (
          <fieldset key={n} className={s.item}>
            <legend>
              Faca {n + 1}
              {f.itens.length > 1 && (
                <button
                  type="button"
                  className={s.linkBtn}
                  onClick={() => setF((o) => ({ ...o, itens: o.itens.filter((_, i) => i !== n) }))}
                >
                  Remover
                </button>
              )}
            </legend>
            {field(`itens.${n}.descricao`, "Descrição", it.descricao, (v) => setItem(n, "descricao", v), {
              required: true,
              max: 120,
              placeholder: "Ex.: Gyuto 210 mm sob encomenda",
            })}
            {field(`itens.${n}.valor`, "Valor", it.valor, (v) => setItem(n, "valor", v), {
              required: true,
              inputMode: "decimal",
              prefix: "R$",
              placeholder: "1.400,00",
            })}
            <div className={s.grid2}>
              {field(`itens.${n}.tipo`, "Tipo", it.tipo, (v) => setItem(n, "tipo", v), { list: "pTipos", max: 60 })}
              {field(`itens.${n}.comprimento`, "Comprimento", it.comprimento, (v) => setItem(n, "comprimento", v), {
                list: "pComp",
                max: 40,
                placeholder: "210 mm",
              })}
              {field(`itens.${n}.aco`, "Aço", it.aco, (v) => setItem(n, "aco", v), { list: "pAcos", max: 60 })}
              {field(`itens.${n}.cabo`, "Cabo", it.cabo, (v) => setItem(n, "cabo", v), { list: "pCabos", max: 60 })}
              {field(`itens.${n}.saya`, "Saya (bainha)", it.saya, (v) => setItem(n, "saya", v), { max: 60, placeholder: "Ex.: em madeira" })}
              {field(`itens.${n}.gravacao`, "Gravação", it.gravacao, (v) => setItem(n, "gravacao", v), { max: 80 })}
            </div>
          </fieldset>
        ))}
        {f.itens.length < ITENS_MAX && (
          <button type="button" className={s.ghost} onClick={() => setF((o) => ({ ...o, itens: [...o.itens, blankItem()] }))}>
            + Adicionar outra faca
          </button>
        )}
      </section>

      <section className={s.card}>
        <h2>Valores</h2>
        <div className={s.grid2}>
          {field("frete", "Frete", f.frete, (v) => set("frete", v), { inputMode: "decimal", prefix: "R$", placeholder: "0,00" })}
          {field("desconto", "Desconto", f.desconto, (v) => set("desconto", v), { inputMode: "decimal", prefix: "R$", placeholder: "0,00" })}
        </div>
        <div className={s.f}>
          <span className={s.flabel} id="sinalL">
            Sinal para começar <em>(opcional)</em>
          </span>
          <div className={s.sinal}>
            <div className={s.seg} role="group" aria-labelledby="sinalL">
              {(
                [
                  ["pct", "%"],
                  ["valor", "R$"],
                ] as const
              ).map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={f.sinal_tipo === v}
                  onClick={() => setF((o) => ({ ...o, sinal_tipo: v, sinal: v === "pct" ? "50" : "" }))}
                >
                  {l}
                </button>
              ))}
            </div>
            <input
              className={s.in}
              inputMode={f.sinal_tipo === "pct" ? "numeric" : "decimal"}
              aria-labelledby="sinalL"
              aria-invalid={err("sinal") ? true : undefined}
              value={f.sinal}
              placeholder={f.sinal_tipo === "pct" ? "50" : "500,00"}
              onChange={(e) => set("sinal", e.target.value)}
            />
          </div>
          {err("sinal") && <small className={s.err}>{err("sinal")}</small>}
        </div>
        <dl className={s.resumo}>
          <div>
            <dt>Facas</dt>
            <dd>{brl(tot.subtotal)}</dd>
          </div>
          {tot.frete > 0 && (
            <div>
              <dt>Frete</dt>
              <dd>{brl(tot.frete)}</dd>
            </div>
          )}
          {tot.desconto > 0 && (
            <div>
              <dt>Desconto</dt>
              <dd>− {brl(tot.desconto)}</dd>
            </div>
          )}
          <div className={s.total}>
            <dt>Total</dt>
            <dd>{brl(tot.total)}</dd>
          </div>
          {tot.sinal > 0 && (
            <>
              <div>
                <dt>Sinal</dt>
                <dd>{brl(tot.sinal)}</dd>
              </div>
              <div>
                <dt>Restante</dt>
                <dd>{brl(tot.restante)}</dd>
              </div>
            </>
          )}
        </dl>
      </section>

      <section className={s.card}>
        <h2>Condições</h2>
        {field("prazo", "Prazo de produção", f.prazo, (v) => set("prazo", v), { max: 120, placeholder: "Ex.: 45 dias depois do sinal" })}
        <div className={s.f}>
          <label className={s.flabel} htmlFor="pValidade">
            Proposta vale até
          </label>
          <input
            id="pValidade"
            className={s.in}
            type="date"
            min={hoje}
            value={f.validade}
            aria-invalid={err("validade") ? true : undefined}
            onChange={(e) => set("validade", e.target.value)}
          />
          <div className={s.chips}>
            {VALIDADES.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={f.validade === addDays(hoje, d)}
                onClick={() => set("validade", addDays(hoje, d))}
              >
                {d} dias
              </button>
            ))}
          </div>
          {err("validade") && <small className={s.err}>{err("validade")}</small>}
        </div>
        {field("pagamento", "Forma de pagamento", f.pagamento, (v) => set("pagamento", v), {
          max: 200,
          placeholder: "Ex.: Pix. Sinal para começar e o restante antes do envio.",
        })}
        <label className={s.f}>
          <span>
            Observações <em>(opcional, o cliente vê)</em>
          </span>
          <textarea
            className={s.in}
            rows={4}
            maxLength={1500}
            value={f.observacoes}
            onChange={(e) => set("observacoes", e.target.value)}
          />
          {err("observacoes") && <small className={s.err}>{err("observacoes")}</small>}
        </label>
      </section>

      <section className={`${s.card} ${s.send}`}>
        <h2>Pronta para mandar?</h2>
        <p>
          Ao enviar, o painel gera o PDF e um link para o cliente ver a proposta. Depois disso ela fica fixa; se
          precisar mudar, dá para editar de novo.
        </p>
        <div className={s.acts}>
          <button type="button" className={s.primary} disabled={pending} onClick={enviar}>
            {pending ? "Aguarde…" : "Enviar ao cliente"}
          </button>
          {id &&
            (dirty ? (
              <span className={s.hint}>Salve para ver o PDF.</span>
            ) : (
              <a className={s.ghost} href={`/api/admin/propostas/${id}/pdf`} target="_blank" rel="noopener">
                Ver PDF
              </a>
            ))}
          {id && (
            <button type="button" className={s.danger} disabled={pending} onClick={excluir}>
              {confirmaExcluir ? "Toque de novo para excluir" : "Excluir rascunho"}
            </button>
          )}
        </div>
      </section>

      <div className={s.bar}>
        <div>
          <b>{brl(tot.total)}</b>
          <small>{tot.sinal > 0 ? `Sinal ${brl(tot.sinal)}` : "Total"}</small>
        </div>
        <button type="submit" className={s.primary} disabled={pending || (!!id && !dirty)}>
          {pending ? "Salvando…" : id && !dirty ? "Salvo" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
