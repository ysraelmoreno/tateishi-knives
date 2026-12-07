"use client";

import Script from "next/script";
import { useSearchParams } from "next/navigation";
import {
  Fragment,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { WhatsAppIcon } from "@/components/site/FloatWhatsApp";
import { tipoEfetivo, type Categoria } from "@/lib/catalog/categorias";
import { quoteFromForm } from "@/lib/quotes/form";
import { REFERENCIAS_TEXTO } from "@/lib/quotes/repo";
import { QUOTE_PHOTOS_MAX, shrinkQuotePhoto } from "@/lib/quotes/photos";
import {
  fieldErrors,
  QUOTE_ACOS,
  QUOTE_CABOS,
  QUOTE_COMPRIMENTOS,
  QUOTE_CONTATOS,
  QUOTE_FAIXAS,
  QUOTE_LABELS,
  QUOTE_USOS,
  QuoteInputSchema,
  UFS,
  type QuoteInput,
} from "@/lib/quotes/schema";
import { quoteWaText, waLink } from "@/lib/whatsapp";
import { submitQuote } from "./actions";

// Chave de teste da Cloudflare (sempre passa) se o build não tiver a real: o segredo de produção a recusa,
// então um deploy sem a chave falha fechado em vez de aceitar pedidos sem verificação.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA";
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render: (el: HTMLElement, o: { sitekey: string; language?: string; theme?: string }) => string;
  reset: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

/** Card do orçamento: categoria do painel com "mostrar no orçamento". */
export type TipoOrcamento = Pick<Categoria, "nome" | "kanji" | "resumo" | "variacoes">;
const PRAZOS = [
  ["Sem pressa", "Sem pressa"],
  ["Em até 2 meses", "Em até 2 meses"],
  ["Data especial", "Tenho uma data especial"],
] as const;
const STEPS = ["A faca", "Orçamento", "Contato"] as const;
const STEP_FIELDS: readonly (readonly string[])[] = [
  ["tipo", "uso", "comprimento", "aco", "cabo", "personalizacao"],
  ["faixa", "prazo", "referencias", "fotos", "mensagem"],
  ["nome", "whatsapp", "email", "cidade", "uf", "contato_pref", "lgpd"],
];

/** (11) 98765-4321 enquanto digita. */
function maskPhone(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Lê ?faca= no cliente (a página continua estática). */
function FacaFromUrl({ onFaca }: { onFaca: (f: string) => void }) {
  const faca = useSearchParams().get("faca")?.trim().slice(0, 80);
  useEffect(() => {
    if (faca) onFaca(faca);
  }, [faca, onFaca]);
  return null;
}

type Done = { data: QuoteInput; wa: string; fotos: number };
type Foto = { key: number; blob: Blob; url: string };
let fotoSeq = 0;

/** `onTipo`: tipo de faca escolhido (clique ou ?faca=), para a foto da lateral. */
export function QuoteForm({ tipos, onTipo }: { tipos: TipoOrcamento[]; onTipo?: (tipo: string) => void }) {
  const form = useRef<HTMLFormElement>(null);
  const onTipoRef = useRef(onTipo);
  useEffect(() => {
    onTipoRef.current = onTipo;
  });
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [step, setStep] = useState(0);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState("");
  const [faca, setFaca] = useState("");
  const [tipoSel, setTipoSel] = useState("");
  const [varSel, setVarSel] = useState("");
  const variacoesDe = (nome: string) => tipos.find((t) => t.nome === nome)?.variacoes ?? [];
  /** Escolhe o tipo (e a variação: a pedida ou a primeira) e avisa a foto da lateral. */
  const escolher = (nome: string, variacao?: string) => {
    const v = variacao ?? variacoesDe(nome)[0]?.nome ?? "";
    setTipoSel(nome);
    setVarSel(v);
    onTipoRef.current?.(tipoEfetivo(nome, v));
  };
  const [count, setCount] = useState(0);
  const [tsReady, setTsReady] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [pending, start] = useTransition();
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [lendoFotos, setLendoFotos] = useState(false);

  /** Reduz cada foto no navegador (1600 px, JPEG, sem GPS) logo ao escolher: o envio fica leve. */
  async function addFotos(files: FileList | null) {
    if (!files?.length) return;
    setLendoFotos(true);
    const novas: Foto[] = [];
    let falhou = 0;
    for (const file of [...files].slice(0, QUOTE_PHOTOS_MAX - fotos.length)) {
      try {
        const blob = await shrinkQuotePhoto(file);
        novas.push({ key: ++fotoSeq, blob, url: URL.createObjectURL(blob) });
      } catch {
        falhou++;
      }
    }
    setFotos((l) => [...l, ...novas].slice(0, QUOTE_PHOTOS_MAX));
    setLendoFotos(false);
    const sobra = files.length - (QUOTE_PHOTOS_MAX - fotos.length);
    setErrs((e) => {
      const rest = { ...e };
      delete rest.fotos;
      if (falhou) rest.fotos = "Não consegui abrir uma das fotos. Tenta outra (JPG ou PNG).";
      else if (sobra > 0) rest.fotos = `Cabem até ${QUOTE_PHOTOS_MAX} fotos.`;
      return rest;
    });
  }
  function removeFoto(key: number) {
    setFotos((l) => {
      const f = l.find((x) => x.key === key);
      if (f) URL.revokeObjectURL(f.url);
      return l.filter((x) => x.key !== key);
    });
  }

  // Widget só quando o passo 3 aparece (o token vale 5 min).
  useEffect(() => {
    if (step !== 2 || !tsReady || !widget.current || widgetId.current || !window.turnstile) return;
    widgetId.current = window.turnstile.render(widget.current, {
      sitekey: SITE_KEY,
      language: "pt-br",
      theme: "light",
    });
  }, [step, tsReady]);

  const applyFaca = useCallback((f: string) => {
    setFaca(f);
    const el = form.current;
    if (!el) return;
    // Tipo e variação pelo nome da peça (ex.: "Gyuto K-tip" → Gyuto, variação K-tip); sem tipo → "Não sei".
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
    const nf = norm(f);
    const hit =
      [...tipos].sort((a, b) => b.nome.length - a.nome.length).find((t) => nf.includes(norm(t.nome))) ??
      tipos.find((t) => /pampa|campo|churras/i.test(f) && t.nome === "Churrasco");
    if (hit) escolher(hit.nome, hit.variacoes.find((v) => nf.includes(norm(v.nome)))?.nome);
    else escolher("Não sei");
    const msg = el.elements.namedItem("mensagem") as HTMLTextAreaElement | null;
    if (msg && !msg.value) {
      msg.value = `Gostaria de uma faca parecida com a ${f}.`;
      setCount(msg.value.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- tipos vem do servidor e não muda
  }, []);

  /** Erros do zod só dos campos do passo; vazio = pode seguir. */
  function check(upTo: number): Record<string, string> {
    const parsed = QuoteInputSchema.safeParse(quoteFromForm(new FormData(form.current!)));
    if (parsed.success) return {};
    const all = fieldErrors(parsed.error);
    const fields = STEP_FIELDS.slice(0, upTo + 1).flat();
    return Object.fromEntries(Object.entries(all).filter(([k]) => fields.includes(k)));
  }

  function focusFirst(e: Record<string, string>) {
    const name = Object.keys(e)[0];
    const el = form.current?.querySelector<HTMLElement>(`[name="${name}"]`);
    el?.focus();
  }

  function next() {
    const e = check(step);
    setErrs(e);
    setAlert("");
    if (Object.keys(e).length) return focusFirst(e);
    setStep((s) => s + 1);
  }

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e = check(2);
    setErrs(e);
    if (Object.keys(e).length) {
      setAlert("");
      return focusFirst(e);
    }
    const fd = new FormData(ev.currentTarget);
    fd.delete("fotos");
    for (const f of fotos) fd.append("fotos", f.blob, "foto.jpg");
    start(async () => {
      let r: Awaited<ReturnType<typeof submitQuote>>;
      try {
        r = await submitQuote(fd);
      } catch {
        setAlert("Não deu pra enviar agora. Confere a internet e tenta de novo.");
        return;
      }
      if (r.ok) {
        const data = QuoteInputSchema.parse(quoteFromForm(fd));
        setDone({ data, wa: waLink(r.whatsapp ?? "", quoteWaText(data)), fotos: fotos.length });
        window.scrollTo({ top: form.current?.parentElement?.offsetTop ?? 0 });
        return;
      }
      setAlert(r.mensagem);
      if (r.campos) {
        setErrs(r.campos);
        const first = STEP_FIELDS.findIndex((f) => f.some((k) => k in r.campos!));
        if (first >= 0) setStep(first);
      }
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    });
  }

  function again() {
    form.current?.reset();
    setDone(null);
    for (const f of fotos) URL.revokeObjectURL(f.url);
    setFotos([]);
    setStep(0);
    setErrs({});
    setAlert("");
    setCount(0);
    setFaca("");
    setTipoSel("");
    setVarSel("");
    onTipoRef.current?.("");
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }

  const err = (k: string) =>
    errs[k] ? (
      <p className="err" id={`e-${k}`}>
        {errs[k]}
      </p>
    ) : null;
  const inv = (k: string) =>
    errs[k] ? { "aria-invalid": true as const, "aria-describedby": `e-${k}` } : {};

  return (
    <>
      <Script src={TURNSTILE_SRC} strategy="afterInteractive" onReady={() => setTsReady(true)} />
      <Suspense fallback={null}>
        <FacaFromUrl onFaca={applyFaca} />
      </Suspense>

      {done ? (
        <div className="fade">
          <div className="done-head">
            <span className="stamp" aria-hidden="true">
              受
            </span>
            <div aria-live="polite">
              <h2>Pedido recebido, {done.data.nome.split(" ")[0]}.</h2>
              <p>
                Vou te responder por <b>{done.data.contato_pref}</b> com a proposta e o prazo. Dá uma
                olhada no resumo:
              </p>
            </div>
          </div>
          <dl className="summary">
            {Object.entries(QUOTE_LABELS).map(([k, label]) => {
              const v = done.data[k as keyof QuoteInput];
              const text = k === "referencias" ? (v ? REFERENCIAS_TEXTO : "") : String(v ?? "");
              return text.trim() ? (
                <div key={k}>
                  <dt>{label}</dt>
                  <dd>{text}</dd>
                </div>
              ) : null;
            })}
            {done.fotos > 0 && (
              <div>
                <dt>Fotos</dt>
                <dd>{done.fotos === 1 ? "1 foto enviada" : `${done.fotos} fotos enviadas`}</dd>
              </div>
            )}
          </dl>
          <div className="actions">
            <a className="btn" href={done.wa} target="_blank" rel="noopener">
              <WhatsAppIcon /> Prefere conversar? Chamar no WhatsApp
            </a>
            <button type="button" className="btn ghost" onClick={again}>
              Fazer outro pedido
            </button>
          </div>
        </div>
      ) : null}

      <form
        ref={form}
        onSubmit={onSubmit}
        noValidate
        hidden={!!done}
      >
        <ol className="progress" aria-label="Progresso do pedido">
          {STEPS.map((s, i) => (
            <li
              key={s}
              className={i < step ? "done" : undefined}
              aria-current={i === step ? "step" : undefined}
            >
              {s}
            </li>
          ))}
        </ol>
        <p className="sr" aria-live="polite">
          Passo {step + 1} de 3: {STEPS[step]}
        </p>

        <input type="hidden" name="faca_ref" value={faca} />
        {faca ? (
          <p className="from">
            <span className="k" aria-hidden="true">
              注
            </span>
            <span>
              Partindo da <b>{faca}</b>. Muda o que quiser.
            </span>
          </p>
        ) : null}

        <fieldset className="step" hidden={step !== 0}>
          <legend>A faca</legend>
          <p className="step-sub">Escolha o formato e me conta como você vai usar a faca.</p>

          <fieldset className="field" {...(errs.tipo ? { "aria-describedby": "e-tipo" } : {})}>
            <legend>Tipo de faca</legend>
            <div className="cards">
              {tipos.map((t) => (
                <Fragment key={t.nome}>
                  <label className="choice">
                    <input type="radio" name="tipo" value={t.nome} checked={tipoSel === t.nome} onChange={() => escolher(t.nome)} />
                    <span className="tcard">
                      <span className="k" lang="ja" aria-hidden="true">
                        {t.kanji}
                      </span>
                      <b>{t.nome}</b>
                      <small>{t.resumo}</small>
                    </span>
                  </label>
                  {t.variacoes.length > 0 && tipoSel === t.nome ? (
                    // Linha inteira logo abaixo do card; grid dense deixa os outros tipos fecharem a linha de cima.
                    <div className="variacoes" role="radiogroup" aria-label={`Qual ${t.nome.toLowerCase()}?`}>
                      <span className="variacoes-t" aria-hidden="true">
                        Qual {t.nome.toLowerCase()}?
                      </span>
                      <div className="cards sm">
                        {t.variacoes.map((v) => (
                          <label className="choice" key={v.nome}>
                            <input
                              type="radio"
                              name="variacao"
                              value={v.nome}
                              checked={varSel === v.nome}
                              onChange={() => escolher(t.nome, v.nome)}
                            />
                            <span className="tcard">
                              <b>{v.nome}</b>
                              {v.resumo && <small>{v.resumo}</small>}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </Fragment>
              ))}
              <label className="choice wide">
                <input type="radio" name="tipo" value="Não sei" checked={tipoSel === "Não sei"} onChange={() => escolher("Não sei")} />
                <span className="tcard help">
                  <span className="k" aria-hidden="true">
                    ？
                  </span>
                  <b>Não sei, me ajude</b>
                  <small>Me conta como você cozinha que eu sugiro</small>
                </span>
              </label>
            </div>
            {err("tipo")}
          </fieldset>


          <fieldset className="field" {...(errs.uso ? { "aria-describedby": "e-uso" } : {})}>
            <legend>Pra que vai usar</legend>
            <div className="chips">
              {QUOTE_USOS.map((u) => (
                <label className="choice" key={u}>
                  <input type="radio" name="uso" value={u} />
                  <span className="chip">{u}</span>
                </label>
              ))}
            </div>
            {err("uso")}
          </fieldset>

          <div className="row two">
            <div className="field">
              <label className="lbl" htmlFor="comprimento">
                Comprimento aproximado <span className="opt">(opcional)</span>
              </label>
              <select id="comprimento" name="comprimento" defaultValue="">
                {QUOTE_COMPRIMENTOS.map((c) => (
                  <option key={c} value={c}>
                    {c || "Não sei, me sugere"}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="lbl" htmlFor="aco">
                Aço preferido <span className="opt">(opcional)</span>
              </label>
              <select id="aco" name="aco">
                {QUOTE_ACOS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
              <p className="hint">Carbono pega fio fácil, mas pede cuidado. Inox dá menos trabalho.</p>
            </div>
          </div>

          <div className="row two">
            <div className="field">
              <label className="lbl" htmlFor="cabo">
                Cabo / madeira <span className="opt">(opcional)</span>
              </label>
              <select id="cabo" name="cabo">
                {QUOTE_CABOS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="lbl" htmlFor="personalizacao">
                Gravação ou personalização <span className="opt">(opcional)</span>
              </label>
              <input
                type="text"
                id="personalizacao"
                name="personalizacao"
                maxLength={60}
                placeholder="Ex.: iniciais “M.S.” na lâmina"
                {...inv("personalizacao")}
              />
              {err("personalizacao")}
            </div>
          </div>
        </fieldset>

        <fieldset className="step" hidden={step !== 1}>
          <legend>Orçamento e prazo</legend>
          <p className="step-sub">
            Assim consigo propor algo que caiba no seu bolso. Nada aqui é definitivo.
          </p>

          <fieldset className="field" {...(errs.faixa ? { "aria-describedby": "e-faixa" } : {})}>
            <legend>Quanto pensa em gastar</legend>
            <div className="chips">
              {QUOTE_FAIXAS.map((f) => (
                <label className="choice" key={f}>
                  <input type="radio" name="faixa" value={f} />
                  <span className="chip">{f}</span>
                </label>
              ))}
            </div>
            {err("faixa")}
          </fieldset>

          <fieldset className="field">
            <legend>
              Prazo desejado <span className="opt">(opcional)</span>
            </legend>
            <div className="chips">
              {PRAZOS.map(([v, label]) => (
                <label className="choice" key={v}>
                  <input type="radio" name="prazo" value={v} defaultChecked={v === "Sem pressa"} />
                  <span className="chip">{label}</span>
                </label>
              ))}
            </div>
            <p className="hint">Data especial? Conte qual na mensagem abaixo.</p>
          </fieldset>

          <div className="field">
            <span className="lbl" id="fotosL">
              Fotos de referência <span className="opt">(opcional, até {QUOTE_PHOTOS_MAX})</span>
            </span>
            <p className="hint">Facas que você curtiu, cabos, gravações. Qualquer coisa que me ajude a enxergar a ideia.</p>
            {fotos.length > 0 && (
              <ul className="fotos" aria-labelledby="fotosL">
                {fotos.map((f, i) => (
                  <li key={f.key}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:) */}
                    <img src={f.url} alt={`Foto ${i + 1}`} />
                    <button type="button" onClick={() => removeFoto(f.key)} aria-label={`Remover foto ${i + 1}`}>
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {fotos.length < QUOTE_PHOTOS_MAX && (
              <label className="btn ghost addfoto">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr"
                  disabled={lendoFotos}
                  aria-describedby={errs.fotos ? "e-fotos" : undefined}
                  onChange={(e) => {
                    void addFotos(e.currentTarget.files);
                    e.currentTarget.value = "";
                  }}
                />
                {lendoFotos ? "Preparando fotos…" : fotos.length ? "+ Adicionar mais fotos" : "+ Adicionar fotos"}
              </label>
            )}
            {err("fotos")}
          </div>

          <div className="field">
            <label className="lbl" htmlFor="mensagem">
              Mensagem <span className="opt">(opcional)</span>{" "}
              <span className="count" aria-hidden="true">
                {count}/1000
              </span>
            </label>
            <textarea
              id="mensagem"
              name="mensagem"
              maxLength={1000}
              placeholder="Como você cozinha, para quem é, o que gostaria que a faca tivesse…"
              onInput={(e) => setCount(e.currentTarget.value.length)}
              {...inv("mensagem")}
            />
            {err("mensagem")}
          </div>
        </fieldset>

        <fieldset className="step" hidden={step !== 2}>
          <legend>Seu contato</legend>
          <p className="step-sub">É por aqui que eu te mando a proposta. Não mando propaganda, prometo.</p>

          <div className="field">
            <label className="lbl" htmlFor="nome">
              Nome
            </label>
            <input
              type="text"
              id="nome"
              name="nome"
              autoComplete="name"
              maxLength={80}
              {...inv("nome")}
            />
            {err("nome")}
          </div>
          <div className="row two">
            <div className="field">
              <label className="lbl" htmlFor="whatsapp">
                WhatsApp
              </label>
              <input
                type="tel"
                id="whatsapp"
                name="whatsapp"
                autoComplete="tel-national"
                inputMode="numeric"
                placeholder="(11) 98765-4321"
                onInput={(e) => (e.currentTarget.value = maskPhone(e.currentTarget.value))}
                {...inv("whatsapp")}
              />
              {err("whatsapp")}
            </div>
            <div className="field">
              <label className="lbl" htmlFor="email">
                E-mail <span className="opt">(opcional)</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                placeholder="nome@email.com"
                maxLength={120}
                {...inv("email")}
              />
              {err("email")}
            </div>
          </div>
          <div className="row city">
            <div className="field">
              <label className="lbl" htmlFor="cidade">
                Cidade
              </label>
              <input
                type="text"
                id="cidade"
                name="cidade"
                autoComplete="address-level2"
                maxLength={60}
                {...inv("cidade")}
              />
              {err("cidade")}
            </div>
            <div className="field">
              <label className="lbl" htmlFor="uf">
                UF
              </label>
              <select
                id="uf"
                name="uf"
                autoComplete="address-level1"
                defaultValue=""
                {...inv("uf")}
              >
                <option value="">—</option>
                {UFS.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
              {err("uf")}
            </div>
          </div>

          <fieldset className="field">
            <legend>Prefere receber a resposta por</legend>
            <div className="chips">
              {QUOTE_CONTATOS.map((c) => (
                <label className="choice" key={c}>
                  <input
                    type="radio"
                    name="contato_pref"
                    value={c}
                    defaultChecked={c === "WhatsApp"}
                  />
                  <span className="chip">{c}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label className="check">
              <input type="checkbox" name="lgpd" {...inv("lgpd")} />
              <span>
                Autorizo o uso destes dados apenas para responder a este pedido, conforme a LGPD
                (Lei 13.709/2018). Posso pedir a exclusão a qualquer momento.
              </span>
            </label>
            {err("lgpd")}
          </div>

          <div className="field" ref={widget} />
        </fieldset>

        {alert ? (
          <div className="alert" role="alert">
            {alert}
          </div>
        ) : null}

        <div className="actions">
          {step > 0 ? (
            <button type="button" className="btn ghost" onClick={() => setStep((s) => s - 1)}>
              ← Voltar
            </button>
          ) : null}
          <span className="spacer" />
          {step < 2 ? (
            <button type="button" className="btn" onClick={next}>
              Continuar{" "}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </button>
          ) : (
            <button
              type="submit"
              className="btn red"
              disabled={pending}
              aria-busy={pending || undefined}
            >
              {pending ? "Enviando…" : "Enviar pedido"}
            </button>
          )}
        </div>
      </form>
    </>
  );
}
