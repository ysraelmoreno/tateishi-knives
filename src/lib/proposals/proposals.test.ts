import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { first } from "@/lib/db";
import { openTestEnv } from "@/test/d1";
import { testQuotesKey } from "@/test/quotes-key";
import { brl, calcTotais, parseBRL } from "./money";
import { readFileSync } from "node:fs";
import { PDF_ASSET_FILES, type PdfAssets, pdfSafe, proposalPdf as gerar } from "./pdf";
import { sendWithPdf } from "./send";
import {
  countProposals,
  createProposal,
  deleteDraft,
  getProposal,
  getProposalByToken,
  hashToken,
  listByQuote,
  listProposals,
  markSent,
  setProposalStatus,
  TOKEN_RE,
  updateDraft,
} from "./repo";
import { addDays, isExpired, ProposalInputSchema, shownStatus, todaySP, type ProposalInput } from "./schema";
import { loadProposalPdf, PROPOSAL_PDF_MAX, proposalPdfKey, readProposalPdfUpload } from "./storage";

// O gerador é puro: recebe fontes e logo em bytes (no painel, o navegador baixa de /pdf/).
const assets = Object.fromEntries(
  Object.entries(PDF_ASSET_FILES).map(([k, f]) => [k, new Uint8Array(readFileSync(`public/pdf/${f}`))]),
) as PdfAssets;
const proposalPdf = (p: Parameters<typeof gerar>[0], agora?: Date) => gerar(p, assets, agora);

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

const input = (o: Partial<ProposalInput> = {}): ProposalInput =>
  ProposalInputSchema.parse({
    nome: "Ana Souza",
    whatsapp: "(15) 99999-0000",
    email: "ana@example.com",
    cidade: "Sorocaba",
    uf: "SP",
    itens: [
      { descricao: "Gyuto 210 mm sob encomenda", tipo: "Gyuto", aco: "52100", comprimento: "210 mm", cabo: "Jacarandá", gravacao: "ANA", valor: 140000 },
    ],
    frete: 5000,
    desconto: 0,
    sinal_tipo: "pct",
    sinal: 50,
    prazo: "45 dias após o sinal",
    validade: addDays(todaySP(), 15),
    pagamento: "Pix",
    observacoes: "Gravação no lado esquerdo.",
    ...o,
  });

async function pdfText(pdf: Uint8Array) {
  const doc = await getDocument({ data: pdf.slice(), useSystemFonts: false }).promise;
  let out = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const c = await (await doc.getPage(i)).getTextContent();
    out += c.items.map((x) => ("str" in x ? x.str : "")).join(" ") + "\n";
  }
  return { text: out, pages: doc.numPages };
}

describe("dinheiro", () => {
  it("lê valores em reais como o cuteleiro digita", () => {
    expect(parseBRL("1.400")).toBe(140000);
    expect(parseBRL("1.400,50")).toBe(140050);
    expect(parseBRL("R$ 1.400,00")).toBe(140000);
    expect(parseBRL("1400.5")).toBe(140050);
    expect(parseBRL("850")).toBe(85000);
    expect(parseBRL("0,99")).toBe(99);
    expect(parseBRL("")).toBe(0);
    expect(parseBRL("abc")).toBeNull();
    expect(parseBRL("1,2,3")).toBeNull();
    expect(parseBRL("1,234")).toBeNull();
    expect(brl(140050)).toBe("R$ 1.400,50");
  });

  it("total = facas + frete − desconto; sinal em % ou valor", () => {
    const itens = [{ valor: 140000 }, { valor: 60000 }];
    expect(calcTotais({ itens, frete: 5000, desconto: 10000, sinal_tipo: "pct", sinal: 50 })).toEqual({
      subtotal: 200000,
      frete: 5000,
      desconto: 10000,
      total: 195000,
      sinal: 97500,
      restante: 97500,
    });
    // % arredonda ao centavo
    expect(calcTotais({ itens: [{ valor: 10001 }], frete: 0, desconto: 0, sinal_tipo: "pct", sinal: 30 }).sinal).toBe(3000);
    // valor fixo, no máximo o total
    expect(calcTotais({ itens, frete: 0, desconto: 0, sinal_tipo: "valor", sinal: 50000 })).toMatchObject({ sinal: 50000, restante: 150000 });
    expect(calcTotais({ itens, frete: 0, desconto: 0, sinal_tipo: "valor", sinal: 999999 }).sinal).toBe(200000);
    // desconto maior que tudo não deixa total negativo
    expect(calcTotais({ itens, frete: 0, desconto: 999999, sinal_tipo: "pct", sinal: 50 })).toMatchObject({ total: 0, sinal: 0 });
  });

  it("schema recusa sinal acima de 100% e proposta sem faca", () => {
    expect(ProposalInputSchema.safeParse({ ...input(), sinal: 120 }).success).toBe(false);
    expect(ProposalInputSchema.safeParse({ ...input(), itens: [] }).success).toBe(false);
  });

  it("expirada = enviada com validade antes de hoje (o último dia ainda vale)", () => {
    expect(isExpired({ status: "enviada", validade: "2026-12-03" }, "2026-12-04")).toBe(true);
    expect(isExpired({ status: "enviada", validade: "2026-12-04" }, "2026-12-04")).toBe(false);
    expect(shownStatus({ status: "aceita", validade: "2020-01-01" }, "2026-12-04")).toBe("aceita");
  });
});

describe("propostas no banco", () => {
  it("grava dados do cliente cifrados, total calculado e número sequencial", async () => {
    const key = await testQuotesKey();
    const a = await createProposal(t.db, key, input(), null);
    const b = await createProposal(t.db, key, input({ nome: "Bruno" }), null);
    expect(b.numero).toBe(a.numero + 1);
    const raw = await first<Record<string, string | number>>(t.db, "SELECT * FROM proposals WHERE id = ?", a.id);
    for (const f of ["nome", "whatsapp", "email", "cidade", "itens", "observacoes"]) expect(String(raw?.[f])).toMatch(/^enc:v1:/);
    expect(JSON.stringify(raw)).not.toContain("Ana");
    expect(JSON.stringify(raw)).not.toContain("Jacarandá");
    expect(raw?.total).toBe(145000);
    const p = await getProposal(t.db, key, a.id);
    expect(p).toMatchObject({ nome: "Ana Souza", status: "rascunho", total: 145000, locked: false, token: "" });
    expect(p?.itens[0].cabo).toBe("Jacarandá");
    // Sem chave: não abre, mas não quebra.
    const semChave = await getProposal(t.db, null, a.id);
    expect(semChave?.locked).toBe(true);
    expect(semChave?.nome).toContain("🔒");
  });

  it("a cifra é amarrada à proposta: copiar para outra linha não decifra", async () => {
    const key = await testQuotesKey();
    const a = await createProposal(t.db, key, input(), null);
    const b = await createProposal(t.db, key, input({ nome: "Outra" }), null);
    await t.db.prepare("UPDATE proposals SET nome = (SELECT nome FROM proposals WHERE id = ?) WHERE id = ?").bind(a.id, b.id).run();
    expect((await getProposal(t.db, key, b.id))?.nome).toContain("🔒");
  });

  it("link público: token inválido, rascunho e token errado não abrem; enviada abre", async () => {
    const key = await testQuotesKey();
    const { id } = await createProposal(t.db, key, input(), "orc-1");
    expect(await getProposalByToken(t.db, key, "curto")).toBeNull();
    const token = await markSent(t.db, key, id);
    expect(token).toMatch(TOKEN_RE);
    // Token guardado só cifrado + hash.
    const raw = await first<{ token: string; token_hash: string }>(t.db, "SELECT token, token_hash FROM proposals WHERE id = ?", id);
    expect(raw?.token).toMatch(/^enc:v1:/);
    expect(raw?.token_hash).toBe(await hashToken(token!));
    expect((await getProposalByToken(t.db, key, token!))?.id).toBe(id);
    expect(await getProposalByToken(t.db, key, "A".repeat(43))).toBeNull();
    // Volta a rascunho: o link para de abrir; reenviar mantém o mesmo link.
    expect(await setProposalStatus(t.db, id, "rascunho")).toBe(true);
    expect(await getProposalByToken(t.db, key, token!)).toBeNull();
    expect(await markSent(t.db, key, id)).toBe(token);
    expect(await getProposalByToken(t.db, key, token!)).not.toBeNull();
  });

  it("só rascunho é editável/excluível; transições de status", async () => {
    const key = await testQuotesKey();
    const { id } = await createProposal(t.db, key, input(), "orc-2");
    expect(await updateDraft(t.db, key, id, input({ frete: 0 }))).toBe(true);
    expect((await getProposal(t.db, key, id))?.total).toBe(140000);
    expect(await setProposalStatus(t.db, id, "aceita")).toBe(false); // rascunho não pula para aceita
    await markSent(t.db, key, id);
    expect(await updateDraft(t.db, key, id, input())).toBe(false);
    expect(await deleteDraft(t.db, id)).toBe(false);
    expect(await setProposalStatus(t.db, id, "aceita")).toBe(true);
    expect((await listByQuote(t.db, "orc-2")).map((p) => p.status)).toEqual(["aceita"]);
  });

  it("lista e conta por status, com expirada calculada pela validade", async () => {
    const key = await testQuotesKey();
    const hoje = todaySP();
    const { id } = await createProposal(t.db, key, input({ validade: addDays(hoje, -1) }), null);
    await markSent(t.db, key, id);
    const counts = await countProposals(t.db, hoje);
    expect(counts.expirada).toBeGreaterThanOrEqual(1);
    const exp = await listProposals(t.db, key, { filtro: "expirada", hoje });
    expect(exp.map((p) => p.id)).toContain(id);
    expect(exp[0].nome).not.toMatch(/^enc:/);
    expect((await listProposals(t.db, key, { filtro: "enviada", hoje })).map((p) => p.id)).not.toContain(id);
  });
});

describe("PDF", () => {
  it("gera um PDF com nome, facas, total e sinal", async () => {
    const key = await testQuotesKey();
    const { id } = await createProposal(t.db, key, input(), null);
    const p = (await getProposal(t.db, key, id))!;
    const t0 = performance.now();
    const pdf = await proposalPdf(p);
    const ms = performance.now() - t0;
    expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe("%PDF-");
    const { text } = await pdfText(pdf);
    for (const s of ["Ana Souza", "Gyuto 210 mm sob encomenda", "Jacarandá", "R$ 1.450,00", "R$ 725,00", "Segue a proposta que preparei"])
      expect(text).toContain(s);
    console.log(`PDF: ${pdf.length} bytes em ${ms.toFixed(0)} ms`);
    if (process.env.PROPOSTA_PDF_OUT) (await import("node:fs")).writeFileSync(process.env.PROPOSTA_PDF_OUT, pdf);
  });

  it("data de emissão em Brasília (22h do dia 4 não vira dia 5)", async () => {
    const key = await testQuotesKey();
    const { id } = await createProposal(t.db, key, input(), null);
    const p = (await getProposal(t.db, key, id))!;
    const { text } = await pdfText(await proposalPdf({ ...p, enviada_em: "2026-12-05T00:50:00.000Z" }));
    expect(text).toContain("Feita em 04/12/2026");
  });

  it("quebra página com muitas facas e ignora caracteres que a fonte não tem", async () => {
    const key = await testQuotesKey();
    const muitas = Array.from({ length: 10 }, (_, i) => ({
      descricao: `Faca ${i + 1} com uma descrição comprida para ocupar espaço na página 🔪`,
      tipo: "Gyuto",
      aco: "Damasco",
      comprimento: "240 mm",
      cabo: "Ipê",
      saya: "Sim",
      gravacao: "立石",
      valor: 100000,
    }));
    const { id } = await createProposal(t.db, key, input({ itens: muitas, observacoes: "x ".repeat(700) }), null);
    const p = (await getProposal(t.db, key, id))!;
    const { text, pages } = await pdfText(await proposalPdf(p));
    expect(pages).toBeGreaterThan(1);
    expect(text).toContain("Faca 10");
    expect(text).toContain("página 2 de");
    expect(pdfSafe("ok 🔪 立石 ção")).toBe("ok   ção");
  });

  it("o servidor não gera PDF: o código do Worker não importa o gerador", () => {
    for (const f of ["storage.ts", "send.ts", "repo.ts"]) expect(readFileSync(`src/lib/proposals/${f}`, "utf8")).not.toMatch(/from "\.\/pdf"|pdf-lib/);
  });
});

const pdfForm = (bytes: Uint8Array | string, name = "proposta.pdf") => {
  const fd = new FormData();
  fd.set("pdf", new File([bytes as BlobPart], name, { type: "application/pdf" }));
  return fd;
};

describe("envio com o PDF do navegador", () => {
  it("recusa sem arquivo, não-PDF e PDF grande demais", async () => {
    expect(await readProposalPdfUpload(new FormData())).toMatchObject({ ok: false, status: 400 });
    expect(await readProposalPdfUpload(pdfForm("<html>oi</html>"))).toMatchObject({ ok: false, status: 400 });
    const grande = new Uint8Array(PROPOSAL_PDF_MAX + 1);
    grande.set(new TextEncoder().encode("%PDF-1.7"));
    expect(await readProposalPdfUpload(pdfForm(grande))).toMatchObject({ ok: false, status: 413 });
    expect(await readProposalPdfUpload(pdfForm("%PDF-1.7 ok"))).toMatchObject({ ok: true });
  });

  it("guarda cifrado no R2 (fora de fotos/), marca enviada e o download devolve o mesmo arquivo", async () => {
    const key = await testQuotesKey();
    const { id } = await createProposal(t.db, key, input(), null);
    const p = (await getProposal(t.db, key, id))!;
    const pdf = await proposalPdf(p);
    expect(await sendWithPdf(t.db, t.env.MEDIA, key, id, pdfForm(pdf))).toEqual({ ok: true });
    expect((await getProposal(t.db, key, id))?.status).toBe("enviada");
    expect(proposalPdfKey(id).startsWith("fotos/")).toBe(false);
    const stored = new Uint8Array(await (await t.env.MEDIA.get(proposalPdfKey(id)))!.arrayBuffer());
    expect(new TextDecoder().decode(stored.slice(0, 5))).not.toBe("%PDF-");
    expect(await loadProposalPdf(t.env.MEDIA, key, id)).toEqual(pdf);
    // Reenviar quem já foi enviado: recusa.
    expect(await sendWithPdf(t.db, t.env.MEDIA, key, id, pdfForm(pdf))).toMatchObject({ ok: false, status: 409 });
  });

  it("PDF inválido não muda nada; arquivo faltando → download null (rota responde 404)", async () => {
    const key = await testQuotesKey();
    const { id } = await createProposal(t.db, key, input(), null);
    expect(await sendWithPdf(t.db, t.env.MEDIA, key, id, pdfForm("não é pdf"))).toMatchObject({ ok: false, status: 400 });
    expect((await getProposal(t.db, key, id))?.status).toBe("rascunho");
    await markSent(t.db, key, id); // enviada sem arquivo (ex.: R2 perdeu)
    expect(await loadProposalPdf(t.env.MEDIA, key, id)).toBeNull();
    expect(await sendWithPdf(t.db, t.env.MEDIA, key, crypto.randomUUID(), pdfForm("%PDF-1.7"))).toMatchObject({ status: 404 });
  });
});
