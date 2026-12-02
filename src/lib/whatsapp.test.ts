import { describe, expect, it } from "vitest";
import { interestHref, interestText, quoteWaText, waLink } from "./whatsapp";

describe("whatsapp", () => {
  it("waLink usa só os dígitos e codifica o texto", () => {
    expect(waLink("+55 (11) 99999-9999")).toBe("https://wa.me/5511999999999");
    const url = waLink("5511999999999", 'Faca "Pampa 8"" & cia? 100% — ação #1\nok');
    expect(url).toBe(
      "https://wa.me/5511999999999?text=Faca%20%22Pampa%208%22%22%20%26%20cia%3F%20100%25%20%E2%80%94%20a%C3%A7%C3%A3o%20%231%0Aok",
    );
    expect(new URL(url).searchParams.get("text")).toBe('Faca "Pampa 8"" & cia? 100% — ação #1\nok');
  });

  it("interestHref aponta para a rota de interesse com a origem", () => {
    expect(interestHref({ id: "gyuto-kiri-210" }, "faca")).toBe(
      "/api/interesse/gyuto-kiri-210?origem=faca",
    );
    expect(interestHref({ id: "a/b?c" }, "home")).toBe("/api/interesse/a%2Fb%3Fc?origem=home");
  });

  it("interestText", () => {
    expect(interestText('Pampa 8"', "https://x.com/faca/pampa-200")).toBe(
      'Olá! Tenho interesse na faca Pampa 8". https://x.com/faca/pampa-200',
    );
  });

  it("quoteWaText segue o protótipo: saudação, rótulos na ordem, campos vazios fora", () => {
    const text = quoteWaText({
      tipo: "Gyuto",
      uso: "Presente",
      comprimento: "",
      personalizacao: "M.S. & <b>",
      nome: "Ana",
      whatsapp: "(11) 98765-4321",
      referencias: true,
    });
    expect(text.split("\n")).toEqual([
      "Olá, Rafael! Quero um orçamento de faca sob encomenda.",
      "Tipo: Gyuto",
      "Uso: Presente",
      "Gravação: M.S. & <b>",
      "Nome: Ana",
      "WhatsApp: (11) 98765-4321",
      "Tenho fotos de referência para enviar.",
    ]);
    expect(waLink("55", text)).toContain("%26%20%3Cb%3E");
  });
});
