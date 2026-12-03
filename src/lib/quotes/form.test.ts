import { describe, expect, it } from "vitest";
import { quoteFromForm } from "./form";
import { QuoteInputSchema } from "./schema";

const fd = (entries: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.append(k, v);
  return f;
};

describe("quoteFromForm", () => {
  const base = {
    tipo: "Gyuto",
    uso: "Doméstico",
    comprimento: "",
    aco: "Deixar com o cuteleiro",
    faixa: "Até R$ 800",
    prazo: "Sem pressa",
    nome: "Ana Souza",
    whatsapp: "(15) 98765-4321",
    cidade: "Sorocaba",
    uf: "SP",
    contato_pref: "WhatsApp",
  };
  it("checkbox marcado vira true; faca_ref vazio vira null; passa no schema", () => {
    const q = QuoteInputSchema.parse(quoteFromForm(fd({ ...base, lgpd: "on", referencias: "on" })));
    expect(q.referencias).toBe(true);
    expect(q.lgpd).toBe(true);
    expect(q.faca_ref).toBeNull();
  });
  it("variação da gyuto vira o tipo; ignorada em outro tipo", () => {
    expect(quoteFromForm(fd({ ...base, gyuto_variacao: "Gyuto K-tip" })).tipo).toBe("Gyuto K-tip");
    expect(quoteFromForm(fd({ ...base, tipo: "Petty", gyuto_variacao: "Gyuto K-tip" })).tipo).toBe("Petty");
    expect(QuoteInputSchema.safeParse({ ...quoteFromForm(fd({ ...base, gyuto_variacao: "Gyuto full tang", lgpd: "on" })) }).success).toBe(true);
  });
  it("sem lgpd e sem tipo → erro nesses campos", () => {
    const r = QuoteInputSchema.safeParse(quoteFromForm(fd({ ...base, tipo: "" })));
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["tipo", "lgpd"]));
  });
});
