import { tipoEfetivo } from "@/lib/catalog/categorias";

/** FormData do formulário de orçamento → objeto no formato do QuoteInputSchema (cliente e servidor). */
export function quoteFromForm(fd: FormData) {
  const s = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : "";
  };
  return {
    tipo: tipoEfetivo(s("tipo"), s("variacao")),
    uso: s("uso"),
    comprimento: s("comprimento"),
    aco: s("aco") || undefined,
    cabo: s("cabo") || undefined,
    personalizacao: s("personalizacao"),
    faixa: s("faixa"),
    prazo: s("prazo") || undefined,
    referencias: fd.get("referencias") === "on",
    mensagem: s("mensagem"),
    nome: s("nome"),
    whatsapp: s("whatsapp"),
    email: s("email"),
    cidade: s("cidade"),
    uf: s("uf"),
    contato_pref: s("contato_pref") || undefined,
    faca_ref: s("faca_ref") || null,
    lgpd: fd.get("lgpd") === "on",
  };
}
