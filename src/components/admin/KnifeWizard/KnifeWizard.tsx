"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { saveKnife } from "@/app/admin/(painel)/catalogo/nova/actions";
import { useToast } from "@/components/admin/Toast";
import { photoAlt, photoUrl, priceText } from "@/components/catalog/format";
import type { Knife, KnifeStatus } from "@/lib/catalog/schema";
import { slugify } from "@/lib/catalog/upsert";
import { resizeInBrowser, uploadForm } from "@/lib/images";
import { SeoStep, seoPayload, toSeo } from "./SeoStep";
import s from "./wizard.module.css";

// Wizard do protótipo (Nova faca): O essencial → Fotos da faca → Venda e publicação, com "Mais detalhes" opcional.
// Fotos: resizeInBrowser + POST /api/admin/upload; só as que subiram entram em `fotos`.
// Alt padrão de cada foto (photoAlt): "{nome}, faca {tipo} artesanal — foto {n}".

/** Tipos do passo 1: categorias do painel (nome e kanji) + "Sob encomenda". */
export type WizardTipo = { nome: string; kanji: string };
const ACOS = ["VG10", "Aogami #2", "Shirogami #2", "AUS-10", "52100", "Damasco"];
const OUTRO = "Outro";
const STATUS: [KnifeStatus, string][] = [["disponivel", "Disponível"], ["vendida", "Vendida"], ["encomenda", "Sob encomenda"]];
const CHANFROS = ["50/50 (simétrico)", "70/30", "Single bevel (um lado)", "Convexo"];
const MADEIRAS = ["Pau-ferro", "Ébano", "Jacarandá", "Wenge", "Ipê", "Imbuia", "Micarta", "Madeira estabilizada"];
const PASSOS = [["一", "O essencial"], ["二", "Fotos"], ["三", "Venda"]];
/** Passo de cada campo, para levar o dono até o erro que o servidor devolveu. */
const STEP_OF: Record<string, number> = { fotos: 2, id: 3, seo_title: 3, seo_description: 3, og_image: 3, preco: 3, preco_max: 3, status: 3, descricao: 3 };

type Draft = {
  id: string; nome: string; tipo: string; aco: string; acoOutro: string; mm: string; hrc: string; cabo: string;
  ano: string; peso: string; espessura: string; chanfro: string; saya: boolean; historia: string;
  preco: string; precoMax: string; status: KnifeStatus; descricao: string; destaque: boolean; portfolio: boolean;
};
type Foto = { key: string; src?: string; file?: File; preview: string; erro?: string };

const str = (n: number | null | undefined) => (n == null ? "" : String(n));
function toDraft(k?: Knife): Draft {
  const outro = !!k?.aco && !ACOS.includes(k.aco);
  return {
    id: k?.id ?? "", nome: k?.nome ?? "", tipo: k?.tipo ?? "", aco: outro ? OUTRO : (k?.aco ?? ""),
    acoOutro: outro ? k!.aco : "", mm: str(k?.comprimento_mm), hrc: str(k?.hrc), cabo: k?.cabo ?? "",
    ano: str(k ? k.ano : new Date().getFullYear()), peso: str(k?.peso_g), espessura: str(k?.espessura_mm),
    chanfro: k?.chanfro ?? "", saya: k?.saya ?? false, historia: k?.historia ?? "", preco: str(k?.preco), precoMax: str(k?.preco_max),
    status: k?.status ?? "disponivel", descricao: k?.descricao ?? "", destaque: k?.destaque ?? false,
    portfolio: k?.portfolio ?? false,
  };
}
const acoFinal = (d: Draft) => (d.aco === OUTRO ? d.acoOutro.trim() : d.aco);
const autoName = (d: Draft) =>
  d.tipo ? [d.tipo + (d.mm ? ` ${d.mm}mm` : ""), acoFinal(d)].filter(Boolean).join(" — ") : "";
const nomeFinal = (d: Draft) => d.nome.trim() || autoName(d) || "Faca sem nome";
/** "1.250,00" → 1250; vazio ou 0 → null ("Sob consulta"). */
export const parsePrice = (v: string) => {
  const n = parseFloat(v.replace(/[^\d,.]/g, "").replace(/\./g, "").replace(",", "."));
  return n > 0 ? Math.round(n) : null;
};
const num = (v: string) => (v.trim() ? Number(v.replace(",", ".")) : null);
const uuidOf = (src: string) => src.match(/[0-9a-f]{8}-[0-9a-f-]{27}/i)?.[0] ?? "";
let seq = 0;

export function KnifeWizard({ knife, tipos }: { knife?: Knife; tipos: WizardTipo[] }) {
  const JP = Object.fromEntries(tipos.map((t) => [t.nome, t.kanji]));
  const router = useRouter();
  const toast = useToast();
  const locked = !!knife?.publicado; // endereço permanente depois da 1ª publicação
  const [step, setStep] = useState(1);
  const [d, setD] = useState(() => toDraft(knife));
  const [nameTouched, setNameTouched] = useState(!!knife);
  const [slugTouched, setSlugTouched] = useState(!!knife);
  const [fotos, setFotos] = useState<Foto[]>(() =>
    (knife?.fotos ?? []).map((src) => ({ key: src, src, preview: photoUrl(src, 480) })),
  );
  const [seo, setSeo] = useState(() => toSeo(knife));
  const [erro, setErro] = useState("");
  const [campos, setCampos] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const ogSent = useRef(new Set<string>());

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    setErro("");
    setD((prev) => {
      const next = { ...prev, [k]: v };
      if (!nameTouched && ["tipo", "mm", "aco", "acoOutro"].includes(k)) next.nome = autoName(next);
      if (!slugTouched && !locked) next.id = slugify(next.nome.trim() || autoName(next));
      return next;
    });
  }
  const onText = (k: keyof Draft) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    set(k, e.target.value as never);

  const patchFoto = (key: string, p: Partial<Foto>) =>
    setFotos((fs) => fs.map((f) => (f.key === key ? { ...f, ...p } : f)));

  async function addFiles(list: FileList | null) {
    const files = [...(list ?? [])].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    const novos: Foto[] = files.map((file) => ({ key: `n${++seq}`, file, preview: URL.createObjectURL(file) }));
    const base = fotos.length;
    setFotos((fs) => [...fs, ...novos]);
    await Promise.all(
      novos.map(async (f, i) => {
        try {
          const img = await resizeInBrowser(f.file!);
          const alt = photoAlt({ nome: nomeFinal(d), tipo: d.tipo as Knife["tipo"] }, base + i + 1);
          const res = await fetch("/api/admin/upload", { method: "POST", body: uploadForm(img, alt) });
          const body = (await res.json().catch(() => ({}))) as { src?: unknown; error?: string };
          if (!res.ok || typeof body.src !== "string") throw new Error(body.error || "Não foi possível enviar.");
          patchFoto(f.key, { src: body.src });
        } catch (e) {
          patchFoto(f.key, { erro: e instanceof Error ? e.message : "Não foi possível enviar." });
        }
      }),
    );
  }

  // Capa nova (1ª foto enviada) com o arquivo em mãos → gera e envia a variante og (1200×630, SEO.md §4.3).
  // ponytail: foto antiga (sem o arquivo no navegador) não ganha og ao virar capa; T26 deixa escolher a imagem.
  const capa = fotos.find((f) => f.src);
  useEffect(() => {
    if (!capa?.file || !capa.src || ogSent.current.has(capa.key)) return;
    ogSent.current.add(capa.key);
    const { file, src } = capa;
    (async () => {
      const og = await resizeInBrowser(file, { og: true });
      const form = new FormData();
      form.append("id", uuidOf(src));
      form.append("og", og, "og.jpg");
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error();
    })().catch(() => toast("A imagem de compartilhamento da capa não foi enviada."));
  }, [capa, toast]);

  const move = (from: number, to: number) =>
    setFotos((fs) => {
      const next = [...fs];
      const [x] = next.splice(from, 1);
      next.splice(to, 0, x);
      return next;
    });

  function go(to: number) {
    if (to > 1 && !d.tipo) {
      setErro("Escolha o tipo da faca.");
      return setStep(1);
    }
    setErro("");
    setStep(to);
    window.scrollTo?.(0, 0);
  }

  async function save(publicar: boolean) {
    setErro("");
    setCampos({});
    if (fotos.some((f) => !f.src && !f.erro)) return setErro("Espere as fotos terminarem de enviar.");
    if (!d.tipo) {
      setStep(1);
      return setErro("Escolha o tipo da faca.");
    }
    const enviadas = fotos.filter((f) => f.src).map((f) => f.src!);
    if (publicar && !enviadas.length) {
      setStep(2);
      return setErro("Adicione pelo menos uma foto para publicar.");
    }
    const nome = nomeFinal(d);
    const payload = {
      id: d.id || slugify(nome),
      nome,
      tipo: d.tipo,
      aco: acoFinal(d),
      comprimento_mm: num(d.mm),
      hrc: num(d.hrc),
      cabo: d.cabo.trim(),
      preco: parsePrice(d.preco),
      preco_max: parsePrice(d.precoMax),
      status: d.status,
      publicado: publicar,
      destaque: d.destaque,
      portfolio: d.portfolio,
      descricao: d.descricao.trim(),
      historia: d.historia.trim(),
      ano: num(d.ano),
      fotos: enviadas,
      // Enquadramento vale para a capa: se a capa mudou, volta ao centro.
      posicao: knife && enviadas[0] === knife.fotos[0] ? knife.posicao : null,
      peso_g: num(d.peso),
      espessura_mm: num(d.espessura),
      chanfro: d.chanfro,
      saya: d.saya,
      ordem: knife?.ordem ?? 0,
      ...seoPayload(seo, enviadas),
    };
    setBusy(true);
    try {
      const r = await saveKnife(payload, knife?.id);
      if (!r.ok) {
        setCampos(r.campos);
        setErro(Object.values(r.campos).join(" "));
        setStep(STEP_OF[Object.keys(r.campos)[0]] ?? 1);
        return;
      }
      toast(publicar ? "Publicada no site ✓" : "Rascunho salvo");
      router.push("/admin/catalogo");
    } catch {
      setErro("Não foi possível salvar. Confira a internet e tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    addFiles(e.dataTransfer.files);
  };
  const preco = priceText({ preco: parsePrice(d.preco), preco_max: parsePrice(d.precoMax) });

  return (
    <section>
      <div className={s.prog} aria-label="Progresso do cadastro">
        <ol>
          {PASSOS.map(([k, l], i) => (
            <li
              key={l}
              className={i + 1 < step ? s.done : i + 1 === step ? s.on : undefined}
              aria-current={i + 1 === step ? "step" : undefined}
            >
              <span>{k}</span>
              {l}
            </li>
          ))}
        </ol>
      </div>
      <form className={`${s.wiz} ${step === 3 ? s.s3 : ""}`} noValidate onSubmit={(e) => e.preventDefault()}>
        <div>
          {step === 1 && (
            <fieldset className={s.step}>
              <legend className={s.sr}>Passo 1 de 3: O essencial</legend>
              <div className={s.steph}>
                <h2>O essencial</h2>
                <p>Só o que aparece no cartão do site.</p>
              </div>
              <div>
                <span className={s.flabel} id="tipoL">Tipo</span>
                <div className={s.chips} role="radiogroup" aria-labelledby="tipoL">
                  {tipos.map(({ nome: t, kanji }) => (
                    <label key={t} className={s.chip}>
                      <input type="radio" name="tipo" value={t} checked={d.tipo === t} onChange={onText("tipo")} />
                      <span>
                        {t} <b aria-hidden="true">{kanji}</b>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <label className={s.f}>
                <span>
                  Nome <em>— sugerido automaticamente, pode mudar</em>
                </span>
                <input
                  className={s.in}
                  name="nome"
                  autoComplete="off"
                  placeholder="Ex.: Gyuto 210mm — Damasco"
                  value={d.nome}
                  onChange={(e) => {
                    setNameTouched(e.target.value.trim() !== "");
                    set("nome", e.target.value);
                  }}
                />
              </label>
              <div className={s.grid2}>
                <label className={s.f}>
                  <span>Aço</span>
                  <select className={s.in} name="aco" value={d.aco} onChange={onText("aco")}>
                    <option value="">Escolha…</option>
                    {[...ACOS, OUTRO].map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
                {d.aco === OUTRO && (
                  <label className={s.f}>
                    <span>Qual aço?</span>
                    <input className={s.in} name="acoOutro" autoComplete="off" value={d.acoOutro} onChange={onText("acoOutro")} />
                  </label>
                )}
              </div>
              <div className={s.grid2}>
                <label className={s.f}>
                  <span>Lâmina</span>
                  <span className={s.unit}>
                    <input className={s.in} name="mm" type="number" inputMode="numeric" min={30} max={400} placeholder="210" value={d.mm} onChange={onText("mm")} />
                    <i>mm</i>
                  </span>
                </label>
                <label className={s.f}>
                  <span>Dureza</span>
                  <span className={s.unit}>
                    <input className={s.in} name="hrc" type="number" inputMode="numeric" min={50} max={68} placeholder="61" value={d.hrc} onChange={onText("hrc")} />
                    <i>HRC</i>
                  </span>
                </label>
              </div>
              <label className={s.f}>
                <span>
                  Cabo <em>— madeira</em>
                </span>
                <input className={s.in} name="cabo" list="madeiras" autoComplete="off" placeholder="Ex.: Pau-ferro" value={d.cabo} onChange={onText("cabo")} />
              </label>
              <datalist id="madeiras">
                {MADEIRAS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </datalist>
              <label className={s.f}>
                <span>Ano em que foi feita</span>
                <input className={s.in} name="ano" type="number" inputMode="numeric" min={1990} max={2100} placeholder="2026" value={d.ano} onChange={onText("ano")} />
              </label>
              <details className={s.more}>
                <summary>
                  Mais detalhes <span className={s.muted}>opcional</span>
                </summary>
                <div className={s.body}>
                  <div className={s.grid2}>
                    <label className={s.f}>
                      <span>Peso</span>
                      <span className={s.unit}>
                        <input className={s.in} name="peso" type="number" inputMode="numeric" placeholder="180" value={d.peso} onChange={onText("peso")} />
                        <i>g</i>
                      </span>
                    </label>
                    <label className={s.f}>
                      <span>Espessura</span>
                      <span className={s.unit}>
                        <input className={s.in} name="espessura" type="number" inputMode="decimal" step="0.1" placeholder="2.5" value={d.espessura} onChange={onText("espessura")} />
                        <i>mm</i>
                      </span>
                    </label>
                  </div>
                  <label className={s.f}>
                    <span>Chanfro</span>
                    <select className={s.in} name="chanfro" value={d.chanfro} onChange={onText("chanfro")}>
                      <option value="">—</option>
                      {(d.chanfro && !CHANFROS.includes(d.chanfro) ? [d.chanfro, ...CHANFROS] : CHANFROS).map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label className={s.switch}>
                    <span>
                      <b>Acompanha bainha / saya</b>
                    </span>
                    <input type="checkbox" name="saya" checked={d.saya} onChange={(e) => set("saya", e.target.checked)} />
                  </label>
                  <label className={s.f}>
                    <span>
                      História da peça <em>— aparece no portfólio</em>
                    </span>
                    <textarea
                      className={s.in}
                      name="historia"
                      rows={4}
                      placeholder="Para quem foi feita, de onde veio a madeira, o que ela tem de especial…"
                      value={d.historia}
                      onChange={onText("historia")}
                    />
                  </label>
                </div>
              </details>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className={s.step}>
              <legend className={s.sr}>Passo 2 de 3: Fotos</legend>
              <div className={s.steph}>
                <h2>Fotos da faca</h2>
                <p>A primeira foto é a capa no site. Use as setas para reordenar.</p>
              </div>
              <div
                className={`${s.drop} ${over ? s.over : ""}`}
                onDragOver={(e) => {
                  if (e.dataTransfer.types.includes("Files")) {
                    e.preventDefault();
                    setOver(true);
                  }
                }}
                onDragLeave={() => setOver(false)}
                onDrop={onDrop}
              >
                <span className={s.kanji} aria-hidden="true">写</span>
                <div className={s.btns}>
                  <label className={`${s.btn} ${s.red}`}>
                    Tirar foto
                    <input type="file" accept="image/*" capture="environment" multiple className={s.sr} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                  </label>
                  <label className={`${s.btn} ${s.ghost}`}>
                    Da galeria
                    <input type="file" accept="image/*" multiple className={s.sr} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                  </label>
                </div>
                <small className={s.hint}>ou arraste as fotos para cá</small>
              </div>
              <ul className={s.thumbs} aria-label="Fotos adicionadas">
                {fotos.map((f, i) => (
                  <li key={f.key} className={`${s.thumb} ${f.erro ? s.bad : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- miniatura local (blob:) ou já no R2 */}
                    <img src={f.preview} alt={`Foto ${i + 1}${i === 0 ? " (capa)" : ""}`} />
                    {f === capa && <span className={s.cap}>Capa</span>}
                    <span className={s.num} aria-hidden="true">{i + 1}</span>
                    {f.erro ? (
                      <p className={`${s.state} ${s.err}`} role="alert">Não enviada: {f.erro}</p>
                    ) : !f.src ? (
                      <p className={s.state}>Enviando…</p>
                    ) : null}
                    <div className={s.tb}>
                      <button type="button" disabled={i === 0} aria-label={`Mover foto ${i + 1} para a esquerda`} onClick={() => move(i, i - 1)}>←</button>
                      <button type="button" disabled={i === fotos.length - 1} aria-label={`Mover foto ${i + 1} para a direita`} onClick={() => move(i, i + 1)}>→</button>
                      <button
                        type="button"
                        disabled={i === 0 || !f.src}
                        aria-label={`Usar foto ${i + 1} como capa`}
                        onClick={() => {
                          move(i, 0);
                          toast("Nova capa definida");
                        }}
                      >
                        ★
                      </button>
                      <button type="button" aria-label={`Remover foto ${i + 1}`} onClick={() => setFotos((fs) => fs.filter((x) => x !== f))}>✕</button>
                    </div>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset className={s.step}>
              <legend className={s.sr}>Passo 3 de 3: Venda e publicação</legend>
              <div className={s.steph}>
                <h2>Venda e publicação</h2>
                <p>Confira a prévia e publique.</p>
              </div>
              <fieldset className={`${s.f} ${s.fs}`}>
                <legend className={s.flabel}>
                  Preço <em>— vazio aparece “Sob consulta”; preencha o “até” para uma faixa</em>
                </legend>
                <div className={s.range}>
                  <label className={`${s.unit} ${s.pre}`}>
                    <i>R$</i>
                    <input className={s.in} name="preco" aria-label="Preço (de)" inputMode="decimal" placeholder="Sob consulta" autoComplete="off" value={d.preco} onChange={onText("preco")} />
                  </label>
                  <label className={`${s.unit} ${s.pre} ${s.ate}`}>
                    <i>até R$</i>
                    <input className={s.in} name="preco_max" aria-label="Preço (até), opcional" inputMode="decimal" placeholder="opcional" autoComplete="off" value={d.precoMax} onChange={onText("precoMax")} />
                  </label>
                </div>
                {campos.preco_max && <small className={s.err}>{campos.preco_max}</small>}
              </fieldset>
              <div>
                <span className={s.flabel} id="statusL">Situação</span>
                <div className={s.chips} role="radiogroup" aria-labelledby="statusL">
                  {STATUS.map(([v, l]) => (
                    <label key={v} className={s.chip}>
                      <input type="radio" name="status" value={v} checked={d.status === v} onChange={onText("status")} />
                      <span>{l}</span>
                    </label>
                  ))}
                </div>
              </div>
              <label className={s.f}>
                <span>
                  Descrição curta <em>{d.descricao.length}/240</em>
                </span>
                <textarea
                  className={s.in}
                  name="descricao"
                  maxLength={240}
                  rows={3}
                  placeholder="Ex.: Perfil versátil, ótima para proteínas e vegetais. Acabamento kurouchi."
                  value={d.descricao}
                  onChange={onText("descricao")}
                />
              </label>
              <label className={s.switch}>
                <span>
                  <b>Destaque na home</b>
                  <small>Aparece na vitrine da página inicial</small>
                </span>
                <input type="checkbox" name="destaque" checked={d.destaque} onChange={(e) => set("destaque", e.target.checked)} />
              </label>
              <label className={s.switch}>
                <span>
                  <b>Mostrar no portfólio</b>
                  <small>Aparece no portfólio mesmo sem estar vendida</small>
                </span>
                <input type="checkbox" name="portfolio" checked={d.portfolio} onChange={(e) => set("portfolio", e.target.checked)} />
              </label>
              <label className={s.f}>
                <span>
                  Endereço no site <em>— /faca/…</em>
                </span>
                <input
                  className={s.in}
                  name="id"
                  autoComplete="off"
                  value={d.id}
                  disabled={locked}
                  aria-invalid={!!campos.id || undefined}
                  aria-describedby="slugHint"
                  onChange={(e) => {
                    setSlugTouched(true);
                    setD((p) => ({ ...p, id: e.target.value.toLowerCase() }));
                  }}
                  onBlur={() => setD((p) => ({ ...p, id: slugify(p.id) }))}
                />
                <p className={s.hint} id="slugHint">
                  {locked
                    ? "Publicada: o endereço não muda depois de publicada."
                    : "Pode mudar até publicar; o endereço não muda depois de publicada."}
                </p>
                {campos.id && <p className={s.err}>{campos.id}</p>}
              </label>
              <SeoStep knife={{ id: d.id, nome: nomeFinal(d), tipo: d.tipo as Knife["tipo"], aco: acoFinal(d), comprimento_mm: num(d.mm), hrc: num(d.hrc), cabo: d.cabo.trim(), preco: parsePrice(d.preco), status: d.status }} fotos={fotos.filter((f) => f.src).map((f) => ({ src: f.src!, preview: f.preview }))} value={seo} onChange={setSeo} />
            </fieldset>
          )}

          <div className={s.wfoot}>
            {step > 1 && (
              <button type="button" className={`${s.btn} ${s.ghost} ${s.back}`} onClick={() => go(step - 1)}>
                ← <span className={s.sr}>Voltar</span>
              </button>
            )}
            {step < 3 ? (
              <button type="button" className={s.btn} onClick={() => go(step + 1)}>
                {step === 2 && !fotos.length ? "Pular por agora" : "Continuar"}
              </button>
            ) : (
              <>
                <button type="button" className={`${s.btn} ${s.ghost}`} disabled={busy} onClick={() => save(false)}>
                  Salvar rascunho
                </button>
                <button type="button" className={`${s.btn} ${s.red}`} disabled={busy} onClick={() => save(true)}>
                  {locked ? "Salvar e publicar" : "Publicar"}
                </button>
              </>
            )}
          </div>
          <p className={s.err} role="alert">
            {erro}
          </p>
        </div>

        <aside className={s.preview} aria-label="Prévia do cartão no site">
          <p className={s.eyebrow}>Prévia no site</p>
          <article className={s.pcard} aria-live="polite">
            <div className={s.media}>
              {capa ? (
                // eslint-disable-next-line @next/next/no-img-element -- prévia local
                <img src={capa.preview} alt="" />
              ) : (
                <span className={s.kanji} aria-hidden="true">{JP[d.tipo]?.[0] ?? "写"}</span>
              )}
            </div>
            <h3>{d.nome.trim() || autoName(d) || "Nome da faca"}</h3>
            <p className={s.price}>{preco ?? "Sob consulta"}</p>
          </article>
          <p className={s.hint}>
            {knife?.publicado ? "Publicada" : "Ainda não publicada"} · {fotos.filter((f) => f.src).length} foto(s)
          </p>
        </aside>
      </form>
    </section>
  );
}
