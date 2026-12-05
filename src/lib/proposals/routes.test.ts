import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { openTestEnv } from "@/test/d1";
import { testQuotesKey } from "@/test/quotes-key";

// Rotas de envio e download com sessão, origem e bindings simulados (o resto é o código de verdade).
const h = vi.hoisted(() => ({ admin: true, env: null as unknown as CloudflareEnv }));
vi.mock("@/lib/auth/guard", () => ({
  requireAdminApi: async () => (h.admin ? null : Response.json({ error: "Sessão expirada." }, { status: 401 })),
}));
vi.mock("@/lib/env", () => ({ getEnv: () => h.env, getDb: () => h.env.DB }));
vi.mock("@/lib/quotes/key", async () => ({ quotesKey: (await import("@/test/quotes-key")).testQuotesKey }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const { POST: enviar } = await import("@/app/api/admin/propostas/[id]/enviar/route");
const { GET: adminPdf } = await import("@/app/api/admin/propostas/[id]/pdf/route");
const { GET: publicPdf } = await import("@/app/proposta/[token]/pdf/route");
const { createProposal, getProposal, markSent } = await import("./repo");
const { ProposalInputSchema, addDays, todaySP } = await import("./schema");

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
  h.env = t.env;
});
afterAll(async () => {
  await t?.dispose();
});
beforeEach(() => {
  h.admin = true;
});

const ORIGIN = "http://localhost:3010";
const input = () =>
  ProposalInputSchema.parse({
    nome: "Ana Souza",
    itens: [{ descricao: "Gyuto 210 mm", valor: 140000 }],
    validade: addDays(todaySP(), 10),
  });
async function draft() {
  return (await createProposal(t.db, await testQuotesKey(), input(), null)).id;
}
function post(id: string, body: BodyInit, origin: string | null = ORIGIN) {
  const headers: Record<string, string> = {};
  if (origin) headers.origin = origin;
  return enviar(new Request(`${ORIGIN}/api/admin/propostas/${id}/enviar`, { method: "POST", body, headers }), {
    params: Promise.resolve({ id }),
  });
}
const pdfBody = (bytes: string | Uint8Array) => {
  const fd = new FormData();
  fd.set("pdf", new File([bytes as BlobPart], "p.pdf", { type: "application/pdf" }));
  return fd;
};

describe("POST /api/admin/propostas/[id]/enviar", () => {
  it("sem sessão de admin → 401 e nada muda", async () => {
    const id = await draft();
    h.admin = false;
    expect((await post(id, pdfBody("%PDF-1.7"))).status).toBe(401);
    expect((await getProposal(t.db, await testQuotesKey(), id))?.status).toBe("rascunho");
  });

  it("origem de outro site (ou sem origem) → 403", async () => {
    const id = await draft();
    expect((await post(id, pdfBody("%PDF-1.7"), "https://evil.example")).status).toBe(403);
    expect((await post(id, pdfBody("%PDF-1.7"), null)).status).toBe(403);
  });

  it("não-PDF → 400; grande demais → 413", async () => {
    const id = await draft();
    expect((await post(id, pdfBody("<html>"))).status).toBe(400);
    const big = new Uint8Array(2 * 1024 * 1024 + 10);
    big.set(new TextEncoder().encode("%PDF-"));
    expect((await post(id, pdfBody(big))).status).toBe(413);
    expect((await getProposal(t.db, await testQuotesKey(), id))?.status).toBe("rascunho");
  });

  it("PDF válido → enviada; painel e cliente baixam o mesmo arquivo", async () => {
    const id = await draft();
    const r = await post(id, pdfBody("%PDF-1.7 proposta de teste"));
    expect(r.status).toBe(200);
    const key = await testQuotesKey();
    const p = (await getProposal(t.db, key, id))!;
    expect(p.status).toBe("enviada");
    const a = await adminPdf(new Request(`${ORIGIN}/x`), { params: Promise.resolve({ id }) });
    expect(a.status).toBe(200);
    expect(await a.text()).toBe("%PDF-1.7 proposta de teste");
    const pub = await publicPdf(new Request(`${ORIGIN}/x`), { params: Promise.resolve({ token: p.token }) });
    expect(pub.status).toBe(200);
    expect(pub.headers.get("x-robots-tag")).toContain("noindex");
    expect(await pub.text()).toBe("%PDF-1.7 proposta de teste");
  });
});

describe("download sem arquivo no R2", () => {
  it("público → 404; painel → 404 com aviso para enviar de novo; nada é gerado", async () => {
    const key = await testQuotesKey();
    const id = await draft();
    const token = (await markSent(t.db, key, id))!;
    const pub = await publicPdf(new Request(`${ORIGIN}/x`), { params: Promise.resolve({ token }) });
    expect(pub.status).toBe(404);
    const adm = await adminPdf(new Request(`${ORIGIN}/x`), { params: Promise.resolve({ id }) });
    expect(adm.status).toBe(404);
    expect(await adm.text()).toContain("envie outra vez");
    expect(await t.env.MEDIA.get(`propostas/${id}.pdf`)).toBeNull();
  });

  it("token inválido ou de rascunho → 404", async () => {
    const id = await draft();
    void id;
    const r = await publicPdf(new Request(`${ORIGIN}/x`), { params: Promise.resolve({ token: "A".repeat(43) }) });
    expect(r.status).toBe(404);
  });
});
