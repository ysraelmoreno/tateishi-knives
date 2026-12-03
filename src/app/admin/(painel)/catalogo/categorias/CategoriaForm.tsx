"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/admin/Toast";
import type { Categoria, Variacao } from "@/lib/catalog/categorias";
import type { TypeContent } from "@/lib/catalog/types";
import { deleteCategoriaAction, saveCategoriaAction, type CategoriaState } from "./actions";
import s from "@/components/admin/builder/basic/basic.module.css";
import c from "./categorias.module.css";

type Props =
  | { categoria: Categoria; padrao: TypeContent; facas: number; ordem?: never }
  | { categoria?: never; padrao?: never; facas?: never; ordem: number };

let seq = 0;
const row = (v?: Variacao) => ({ key: ++seq, nome: v?.nome ?? "", resumo: v?.resumo ?? "", foto: v?.foto ?? "" });

/** Uma categoria (editar) ou a linha "Nova categoria" (sem `categoria`). */
export function CategoriaForm({ categoria: cat, padrao, facas = 0, ordem }: Props) {
  const [state, action, pending] = useActionState<CategoriaState, FormData>(saveCategoriaAction, {});
  const [del, delAction, deleting] = useActionState<CategoriaState, FormData>(deleteCategoriaAction, {});
  const [vars, setVars] = useState(() => (cat?.variacoes ?? []).map(row));
  const [confirm, setConfirm] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const nome = cat?.nome ?? "Nova categoria";

  useEffect(() => {
    if (!state.at) return;
    toast(state.ok ? `${cat ? "Categoria salva" : "Categoria criada"}.` : (state.erro ?? "Não salvo."));
    if (state.ok && !cat) {
      form.current?.reset();
      setVars([]); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [state, toast, cat]);
  useEffect(() => {
    if (del.at) toast(del.ok ? `${nome} apagada.` : (del.erro ?? "Não apagada."));
  }, [del, toast, nome]);

  const erro = (k: string) => state.campos?.[k] && <small className={c.err}>{state.campos[k]}</small>;

  return (
    <li className={s.sec}>
      <details open={!cat && !!state.campos}>
        <summary>
          {cat ? (
            <>
              <span lang="ja" aria-hidden="true" className={c.k}>
                {cat.kanji}
              </span>{" "}
              {cat.nome}
              <small className={c.meta}>
                {" "}
                · /catalogo/{cat.slug} · {facas} {facas === 1 ? "faca" : "facas"}
                {cat.orcamento ? "" : " · fora do orçamento"}
                {cat.variacoes.length ? ` · ${cat.variacoes.length} ${cat.variacoes.length === 1 ? "variação" : "variações"}` : ""}
              </small>
            </>
          ) : (
            "+ Nova categoria"
          )}
        </summary>
        <form ref={form} action={action} className={s.fields}>
          {cat && <input type="hidden" name="original" value={cat.slug} />}
          <div className={c.grid}>
            <label className={s.field}>
              <span>Nome</span>
              <input name="nome" required maxLength={40} defaultValue={cat?.nome} placeholder="Ex.: Kiritsuke" />
              {erro("nome")}
            </label>
            <label className={s.field}>
              <span>Kanji</span>
              <input name="kanji" maxLength={6} lang="ja" defaultValue={cat?.kanji} placeholder="牛刀" />
            </label>
            <label className={s.field}>
              <span>Ordem</span>
              <input name="ordem" type="number" min={0} max={999} defaultValue={cat?.ordem ?? ordem} />
            </label>
          </div>
          <label className={s.field}>
            <span>Resumo no card do orçamento (até 80)</span>
            <input name="resumo" maxLength={80} defaultValue={cat?.resumo} placeholder="A faca do chef · 210–240 mm" />
          </label>
          <label className={s.field}>
            <span>Foto ao lado do orçamento (opcional: /fotos/arquivo.jpg ou endereço de uma foto do catálogo)</span>
            <input name="foto" maxLength={200} defaultValue={cat?.foto ?? ""} placeholder="/fotos/gyuto-com-saya-1.jpg" />
            {erro("foto")}
          </label>
          <label className={s.check}>
            <input type="checkbox" name="orcamento" defaultChecked={cat?.orcamento ?? true} /> Mostrar no formulário de
            orçamento
          </label>

          <fieldset className={c.vars}>
            <legend>Variações (aparecem abaixo do card no orçamento; ex.: K-tip, Full tang)</legend>
            {vars.map((v, i) => (
              <div key={v.key} className={c.var}>
                <input name="var_nome" aria-label={`Variação ${i + 1}: nome`} maxLength={40} defaultValue={v.nome} placeholder="Nome" />
                <input name="var_resumo" aria-label={`Variação ${i + 1}: resumo`} maxLength={80} defaultValue={v.resumo} placeholder="Resumo" />
                <input name="var_foto" aria-label={`Variação ${i + 1}: foto`} maxLength={200} defaultValue={v.foto} placeholder="Foto (opcional)" />
                <button type="button" className={`${s.btn} ${s.ghost}`} onClick={() => setVars((l) => l.filter((x) => x.key !== v.key))}>
                  Remover
                </button>
              </div>
            ))}
            {erro("variacoes")}
            <button type="button" className={`${s.btn} ${s.ghost}`} onClick={() => setVars((l) => [...l, row()])}>
              + Variação
            </button>
          </fieldset>

          <details className={c.textos}>
            <summary>Textos da página do tipo e do Google (vazio = texto padrão)</summary>
            <label className={s.field}>
              <span>Título (até 60)</span>
              <input name="titulo" maxLength={60} defaultValue={cat?.titulo} placeholder={padrao?.titulo ?? "Faca … artesanal"} />
            </label>
            <label className={s.field}>
              <span>Descrição (até 155)</span>
              <textarea name="descricao" rows={2} maxLength={155} defaultValue={cat?.descricao} placeholder={padrao?.descricao} />
            </label>
            <label className={s.field}>
              <span>Introdução (2 ou 3 parágrafos, separados por linha em branco; até 1500)</span>
              <textarea name="intro" rows={8} maxLength={1500} defaultValue={cat?.intro} placeholder={padrao?.intro} />
            </label>
          </details>

          <p role="alert">{state.ok === false ? state.erro : ""}</p>
          <div className={s.btns}>
            <button type="submit" className={`${s.btn} ${s.red}`} disabled={pending}>
              {pending ? "Salvando…" : cat ? "Salvar" : "Criar categoria"}
            </button>
            {cat && !confirm && (
              <button type="button" className={`${s.btn} ${s.ghost}`} onClick={() => setConfirm(true)}>
                Apagar
              </button>
            )}
          </div>
        </form>
        {cat && confirm && (
          <form action={delAction} className={s.confirm}>
            <input type="hidden" name="original" value={cat.slug} />
            <p>
              {facas > 0
                ? `${facas} ${facas === 1 ? "faca usa" : "facas usam"} ${cat.nome}. Mude o tipo delas antes de apagar.`
                : `Apagar ${cat.nome}? A página /catalogo/${cat.slug} deixa de existir.`}
            </p>
            <div>
              {facas === 0 && (
                <button type="submit" className={`${s.btn} ${s.red}`} disabled={deleting}>
                  {deleting ? "Apagando…" : "Apagar"}
                </button>
              )}
              <button type="button" className={`${s.btn} ${s.ghost}`} onClick={() => setConfirm(false)}>
                Cancelar
              </button>
            </div>
          </form>
        )}
      </details>
    </li>
  );
}
