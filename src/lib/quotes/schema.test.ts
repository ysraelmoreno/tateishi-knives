import { describe, expect, it } from "vitest";
import { fieldErrors, QUOTE_MESSAGES as M, QuoteInputSchema } from "./schema";

const valid = {
  tipo: "Gyuto",
  uso: "Doméstico",
  faixa: "R$ 800 – 1.200",
  nome: "Ana Souza",
  whatsapp: "(11) 98765-4321",
  cidade: "São Paulo",
  uf: "SP",
  lgpd: true,
};

const errorsFor = (patch: Record<string, unknown>) => {
  const r = QuoteInputSchema.safeParse({ ...valid, ...patch });
  return r.success ? {} : fieldErrors(r.error);
};

describe("QuoteInputSchema", () => {
  it("aceita o mínimo e preenche os padrões do protótipo", () => {
    const r = QuoteInputSchema.parse(valid);
    expect(r).toMatchObject({
      comprimento: "",
      aco: "Deixar com o cuteleiro",
      cabo: "Deixar com o cuteleiro",
      prazo: "Sem pressa",
      contato_pref: "WhatsApp",
      email: "",
      referencias: false,
      faca_ref: null,
    });
  });

  it("apara espaços", () => {
    expect(QuoteInputSchema.parse({ ...valid, nome: "  Ana  " }).nome).toBe("Ana");
  });

  it.each([
    ["nome", "A", M.nome],
    ["nome", "x".repeat(81), M.nome],
    ["whatsapp", "11987654321", M.whatsapp],
    ["whatsapp", "(11) 8765-4321", M.whatsapp],
    ["whatsapp", "(11) 88765-4321", M.whatsapp],
    ["email", "nao-e-email", M.email],
    ["cidade", "", M.cidade],
    ["cidade", "x".repeat(61), M.cidade],
    ["uf", "XX", M.uf],
    ["personalizacao", "x".repeat(61), M.personalizacao],
    ["mensagem", "x".repeat(1001), M.mensagem],
    ["tipo", "Machado", M.tipo],
    ["uso", "Revenda", M.uso],
    ["faixa", "R$ 1", M.faixa],
    ["prazo", "Ontem", M.invalido],
    ["contato_pref", "Pombo", M.invalido],
    ["comprimento", "1 metro", M.invalido],
    ["aco", "Titânio", M.invalido],
    ["cabo", "Plástico", M.invalido],
    ["lgpd", false, M.lgpd],
    ["lgpd", undefined, M.lgpd],
  ])("recusa %s = %j", (campo, valor, msg) => {
    expect(errorsFor({ [campo]: valor })[campo]).toBe(msg);
  });

  it("e-mail obrigatório quando o contato preferido é e-mail", () => {
    expect(errorsFor({ contato_pref: "E-mail" }).email).toBe(M.email);
    expect(errorsFor({ contato_pref: "E-mail", email: "ana@exemplo.com" })).toEqual({});
  });

  it("aceita os limites exatos", () => {
    expect(
      errorsFor({
        nome: "Al",
        mensagem: "x".repeat(1000),
        personalizacao: "x".repeat(60),
        cidade: "x".repeat(60),
      }),
    ).toEqual({});
  });
});
