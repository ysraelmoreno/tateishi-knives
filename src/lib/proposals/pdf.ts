import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, type PDFFont, type PDFImage, type PDFPage, rgb, setCharacterSpacing } from "pdf-lib";
import { brl, calcTotais } from "./money";
import type { Proposal } from "./repo";
import { dataBR, numeroTxt, todaySP } from "./schema";

// PDF da proposta com a identidade da Washi: papel washi, tinta sumi, detalhe hanko, logo 立石 (logo-tinta.png),
// Shippori Mincho nos títulos e Manrope no texto (subset latino, public/pdf/). Função pura: recebe as fontes e o logo
// em bytes. Roda no NAVEGADOR do painel (pdf-browser.ts) e nos testes; nunca no Worker (CPU do plano Free).
// Texto em primeira pessoa do Rafael (COPY.md §1).

const C = {
  washi: rgb(0xf4 / 255, 0xf1 / 255, 0xea / 255),
  sumi: rgb(0x1a / 255, 0x1a / 255, 0x1a / 255),
  sumi2: rgb(0x4a / 255, 0x47 / 255, 0x43 / 255),
  sumi3: rgb(0x8a / 255, 0x85 / 255, 0x7c / 255),
  line: rgb(0xd5 / 255, 0xd2 / 255, 0xcb / 255),
  hanko: rgb(0xb3 / 255, 0x26 / 255, 0x1e / 255),
};

const W = 595.28;
const H = 841.89;
const M = 56;
const BOTTOM = 84; // acima do rodapé

// Só os caracteres que as fontes embutidas têm (o resto sairia como quadradinho).
const CHARS = new Set(
  [...Array.from({ length: 0x5f }, (_, i) => String.fromCharCode(0x20 + i)), ...Array.from({ length: 0x60 }, (_, i) => String.fromCharCode(0xa0 + i))].join("") +
    "–—‘’“”•…€·",
);
export const pdfSafe = (s: string) =>
  [...s.normalize("NFC").replace(/\t/g, " ")].filter((c) => c === "\n" || CHARS.has(c)).join("");

/** Fontes (TTF) e logo (PNG) do PDF, em bytes. */
export type PdfAssets = { sans: Uint8Array; sansBold: Uint8Array; serif: Uint8Array; logo: Uint8Array };
/** Arquivos em public/pdf/ (servidos em /pdf/…). */
export const PDF_ASSET_FILES: Record<keyof PdfAssets, string> = {
  sans: "Manrope-Regular.ttf",
  sansBold: "Manrope-Bold.ttf",
  serif: "ShipporiMincho-SemiBold.ttf",
  logo: "logo.png",
};

type Fonts = { sans: PDFFont; bold: PDFFont; serif: PDFFont };

class Writer {
  page!: PDFPage;
  y = 0;
  pages: PDFPage[] = [];
  constructor(
    private doc: PDFDocument,
    public f: Fonts,
  ) {
    this.newPage();
  }
  newPage() {
    this.page = this.doc.addPage([W, H]);
    this.page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C.washi });
    this.pages.push(this.page);
    this.y = H - M;
  }
  ensure(h: number) {
    if (this.y - h < BOTTOM) this.newPage();
  }
  text(t: string, x: number, y: number, size: number, font: PDFFont, color = C.sumi, tracking = 0) {
    const s = pdfSafe(t);
    if (!s) return;
    if (tracking) this.page.pushOperators(setCharacterSpacing(tracking));
    this.page.drawText(s, { x, y, size, font, color });
    if (tracking) this.page.pushOperators(setCharacterSpacing(0));
  }
  width(t: string, size: number, font: PDFFont, tracking = 0) {
    const s = pdfSafe(t);
    return font.widthOfTextAtSize(s, size) + tracking * Math.max(0, s.length - 1);
  }
  right(t: string, xRight: number, y: number, size: number, font: PDFFont, color = C.sumi, tracking = 0) {
    this.text(t, xRight - this.width(t, size, font, tracking), y, size, font, color, tracking);
  }
  /** Quebra em linhas que cabem em `max` (respeita \n). */
  wrap(t: string, size: number, font: PDFFont, max: number): string[] {
    const out: string[] = [];
    for (const par of pdfSafe(t).split("\n")) {
      let line = "";
      for (const word of par.split(/ +/)) {
        const tryLine = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(tryLine, size) <= max || !line) line = tryLine;
        else {
          out.push(line);
          line = word;
        }
        // Palavra sozinha maior que a linha: corta no caractere.
        while (font.widthOfTextAtSize(line, size) > max && line.length > 1) {
          let i = line.length - 1;
          while (i > 1 && font.widthOfTextAtSize(line.slice(0, i), size) > max) i--;
          out.push(line.slice(0, i));
          line = line.slice(i);
        }
      }
      out.push(line);
    }
    return out;
  }
  /** Parágrafo a partir de this.y; quebra de página no meio se precisar. */
  para(t: string, x: number, max: number, size: number, font: PDFFont, color = C.sumi2, lh = size * 1.55) {
    for (const l of this.wrap(t, size, font, max)) {
      this.ensure(lh);
      this.y -= lh;
      this.text(l, x, this.y + (lh - size) / 2, size, font, color);
    }
  }
  /** Sobretítulo do site (.eyebrow): traço + caixa alta espaçada. */
  eyebrow(t: string, x = M) {
    this.ensure(30);
    this.y -= 22;
    this.page.drawLine({ start: { x, y: this.y + 3 }, end: { x: x + 20, y: this.y + 3 }, thickness: 0.8, color: C.hanko });
    this.text(t.toUpperCase(), x + 28, this.y, 7.5, this.f.bold, C.sumi3, 1.6);
    this.y -= 10;
  }
  rule(color = C.line, thickness = 0.6) {
    this.page.drawLine({ start: { x: M, y: this.y }, end: { x: W - M, y: this.y }, thickness, color });
  }
}

const SPECS: [keyof Proposal["itens"][number], string][] = [
  ["tipo", "Tipo"],
  ["aco", "Aço"],
  ["comprimento", "Comprimento"],
  ["cabo", "Cabo"],
  ["saya", "Saya"],
  ["gravacao", "Gravação"],
];

/** Gera o PDF (bytes começam com %PDF). `agora` = emissão impressa enquanto não foi enviada. */
export async function proposalPdf(p: Proposal, A: PdfAssets, agora = new Date()): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const titulo = `Proposta ${numeroTxt(p.numero)} — R. Tateishi`;
  doc.setTitle(titulo);
  doc.setAuthor("Rafael Tateishi");
  doc.setSubject(`Proposta para ${pdfSafe(p.nome)}`);
  doc.setCreator("R. Tateishi — Cutelaria Artesanal");
  doc.setProducer("tateishiknives.com");
  doc.setLanguage("pt-BR");
  // Sem ligaduras/alternativas contextuais: o pdf-lib mede a largura sem elas e o texto saía com buracos ("ofi cina").
  const opts = { features: { liga: false, clig: false, calt: false, dlig: false } };
  const f: Fonts = {
    sans: await doc.embedFont(A.sans, opts),
    bold: await doc.embedFont(A.sansBold, opts),
    serif: await doc.embedFont(A.serif, opts),
  };
  const logo: PDFImage = await doc.embedPng(A.logo);
  const w = new Writer(doc, f);
  const t = calcTotais(p);
  // Data de Brasília (enviada às 22h do dia 4 é dia 4, não o dia 5 do UTC).
  const emissao = dataBR(todaySP(p.enviada_em ? new Date(p.enviada_em) : agora));

  // Cabeçalho: logo à esquerda, número e datas à direita.
  const lw = 66;
  const lh = (logo.height / logo.width) * lw;
  w.page.drawImage(logo, { x: M - 4, y: H - M - lh + 6, width: lw, height: lh });
  w.right("PROPOSTA Nº", W - M, H - M - 8, 7.5, f.bold, C.sumi3, 1.6);
  w.right(String(p.numero).padStart(4, "0"), W - M, H - M - 36, 24, f.serif);
  w.right(`Feita em ${emissao}`, W - M, H - M - 54, 9, f.sans, C.sumi2);
  w.right(`Válida até ${dataBR(p.validade)}`, W - M, H - M - 67, 9, f.bold, C.hanko);
  w.y = H - M - lh - 10;
  w.rule(C.sumi, 0.8);

  // Para quem.
  w.eyebrow("Para");
  w.y -= 18;
  w.text(p.nome, M, w.y, 18, f.serif);
  const onde = [p.cidade, p.uf].filter(Boolean).join("/");
  if (onde) {
    w.y -= 15;
    w.text(onde, M, w.y, 9.5, f.sans, C.sumi3);
  }
  w.y -= 10;
  const primeiro = p.nome.trim().split(/\s+/)[0] ?? "";
  w.para(
    `Olá, ${primeiro}. Segue a proposta que preparei para você. Cada faca é feita à mão, uma de cada vez, ` +
      "na minha oficina em Sorocaba (SP). Abaixo estão os detalhes, os valores e as condições. " +
      "Se estiver tudo certo, me avise pelo WhatsApp e a gente combina o sinal para eu começar.",
    M,
    W - 2 * M,
    10.5,
    f.sans,
  );

  // Facas.
  w.eyebrow(p.itens.length > 1 ? "As facas" : "A faca");
  const valX = W - M;
  const textX = M + 30;
  const textMax = W - M - textX - 100;
  p.itens.forEach((it, i) => {
    const desc = w.wrap(it.descricao, 13, f.serif, textMax);
    const specs = SPECS.filter(([k]) => String(it[k] ?? "").trim()).map(([k, l]) => `${l}: ${String(it[k]).trim()}`);
    const specLines = specs.length ? w.wrap(specs.join("   ·   "), 9, f.sans, textMax) : [];
    w.ensure(desc.length * 17 + specLines.length * 13 + 24);
    w.y -= 20;
    w.text(String(i + 1).padStart(2, "0"), M, w.y, 11, f.serif, C.hanko);
    w.right(brl(it.valor), valX, w.y, 11, f.bold);
    desc.forEach((l, j) => {
      if (j) w.y -= 17;
      w.text(l, textX, w.y, 13, f.serif);
    });
    for (const l of specLines) {
      w.y -= 13;
      w.text(l, textX, w.y, 9, f.sans, C.sumi2);
    }
    w.y -= 12;
    w.rule();
  });

  // Totais, alinhados à direita.
  const linhas: [string, string, boolean?][] = [["Facas", brl(t.subtotal)]];
  if (t.frete) linhas.push(["Frete", brl(t.frete)]);
  if (t.desconto) linhas.push(["Desconto", `− ${brl(t.desconto)}`]);
  w.ensure(linhas.length * 16 + 90);
  const labX = W - M - 230;
  w.y -= 8;
  for (const [l, v] of linhas) {
    w.y -= 16;
    w.text(l, labX, w.y, 9.5, f.sans, C.sumi2);
    w.right(v, valX, w.y, 9.5, f.sans, C.sumi2);
  }
  w.y -= 12;
  w.page.drawLine({ start: { x: labX, y: w.y }, end: { x: valX, y: w.y }, thickness: 0.8, color: C.sumi });
  w.y -= 22;
  w.text("Total", labX, w.y, 11, f.bold);
  w.right(brl(t.total), valX, w.y, 18, f.serif);
  if (t.sinal > 0) {
    const pct = p.sinal_tipo === "pct" ? ` (${p.sinal}%)` : "";
    w.y -= 18;
    w.text(`Sinal para começar${pct}`, labX, w.y, 9.5, f.sans, C.sumi2);
    w.right(brl(t.sinal), valX, w.y, 9.5, f.bold, C.hanko);
    w.y -= 14;
    w.text("Restante", labX, w.y, 9.5, f.sans, C.sumi2);
    w.right(brl(t.restante), valX, w.y, 9.5, f.sans, C.sumi2);
  }

  // Condições.
  const cond: [string, string][] = [
    ["Prazo de produção", p.prazo],
    ["Forma de pagamento", p.pagamento],
    ["Validade", `Esta proposta vale até ${dataBR(p.validade)}.`],
  ];
  w.eyebrow("Condições");
  const kW = 130;
  for (const [k, v] of cond) {
    if (!v.trim()) continue;
    const ls = w.wrap(v, 10, f.sans, W - 2 * M - kW);
    w.ensure(ls.length * 15 + 6);
    w.y -= 15;
    w.text(k, M, w.y, 9, f.bold, C.sumi3);
    ls.forEach((l, j) => {
      if (j) w.y -= 15;
      w.text(l, M + kW, w.y, 10, f.sans, C.sumi);
    });
    w.y -= 5;
  }
  if (p.observacoes.trim()) {
    w.eyebrow("Observações");
    w.para(p.observacoes, M, W - 2 * M, 10, f.sans);
  }

  // Assinatura.
  w.ensure(80);
  w.y -= 28;
  w.text("Qualquer dúvida, é só me chamar.", M, w.y, 10.5, f.sans, C.sumi2);
  w.y -= 30;
  w.text("Rafael Tateishi", M, w.y, 16, f.serif);
  w.y -= 14;
  w.text("R. Tateishi — Cutelaria Artesanal", M, w.y, 8.5, f.bold, C.sumi3, 0.8);

  // Rodapé em todas as páginas.
  w.pages.forEach((pg, i) => {
    pg.drawLine({ start: { x: M, y: 52 }, end: { x: W - M, y: 52 }, thickness: 0.6, color: C.line });
    pg.drawText("tateishiknives.com  ·  Sorocaba (SP)  ·  envio para todo o Brasil", { x: M, y: 38, size: 8, font: f.sans, color: C.sumi3 });
    const pagTxt = `${numeroTxt(p.numero)}  ·  página ${i + 1} de ${w.pages.length}`;
    pg.drawText(pagTxt, { x: W - M - f.sans.widthOfTextAtSize(pagTxt, 8), y: 38, size: 8, font: f.sans, color: C.sumi3 });
  });

  return doc.save();
}
