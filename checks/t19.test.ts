import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { run } from "@/lib/db";
import { getPage } from "@/lib/pages/repo";
import { PAGE_IDS } from "@/lib/pages/schema";
import { openTestEnv } from "@/test/d1";

const h = vi.hoisted(() => ({ db: null as unknown as D1Database, admin: true, paths: [] as string[] }));
vi.mock("@/lib/env", () => ({ getDb: () => h.db, getEnv: () => ({ DB: h.db }) }));
vi.mock("@/lib/auth/guard", () => ({
  requireAdmin: async () => {
    if (!h.admin) throw new Error("NEXT_REDIRECT");
  },
  isAdmin: async () => h.admin,
  requireAdminApi: async () => (h.admin ? null : new Response(null, { status: 401 })),
}));
vi.mock("next/cache", () => ({
  revalidatePath: (p: string) => void h.paths.push(p),
  revalidateTag: () => {},
}));

const { PAGES } = await import("@/lib/pages/registry");
const { cuteleiroDefinition } = await import("@/lib/pages/cuteleiro/definition");
const { publishPage, restorePageFactory, savePageDraft } = await import("@/app/admin/(painel)/pagina/actions");

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
  h.db = t.db;
});
afterAll(async () => {
  await t?.dispose();
});
beforeEach(async () => {
  h.admin = true;
  h.paths = [];
  await run(t.db, "DELETE FROM page_content");
});
const attempt = async <T,>(p: () => Promise<T>) => {
  try {
    return await p();
  } catch {
    return { ok: false } as const;
  }
};

describe("T19 registro", () => {
  it("PAGES cobre as 4 páginas com rota e definição", () => {
    expect(Object.keys(PAGES).sort()).toEqual([...PAGE_IDS].sort());
    expect(PAGES.cuteleiro.rota).toBe("/cuteleiro");
    expect(PAGES.home.rota).toBe("/");
    expect(PAGES.cuteleiro.def).toBe(cuteleiroDefinition);
    expect(PAGES.catalogo.label).toBeTruthy();
  });
});

describe("T19 actions", () => {
  it("payload malicioso vira versão limpa e lista descartes", async () => {
    const json = JSON.stringify({
      valores: { "abertura.titulo": "Ok" },
      estilos: { abertura: { desktop: { color: "expression(alert(1))" } } },
    });
    const r = await savePageDraft("cuteleiro", json);
    expect(r.ok).toBe(true);
    expect(r.descartados).toContain("estilos.abertura.desktop.color");
    const d = await getPage(t.db, "cuteleiro", "draft");
    expect(JSON.stringify(d)).not.toContain("expression");
  });
  it("page desconhecida recusada", async () => {
    const r = await attempt(() => savePageDraft("x", "{}"));
    expect(r.ok).toBe(false);
    expect(await getPage(t.db, "home", "draft")).toBeNull();
  });
  it("sem sessão recusa e não grava", async () => {
    h.admin = false;
    const r = await attempt(() => savePageDraft("home", JSON.stringify({ valores: { "hero.titulo": "X" } })));
    expect(r.ok).toBe(false);
    expect(await getPage(t.db, "home", "draft")).toBeNull();
    await attempt(() => publishPage("home"));
    expect(h.paths).toEqual([]);
  });
  it("publicar cuteleiro revalida só /cuteleiro; sem rascunho não apaga o publicado", async () => {
    await savePageDraft("cuteleiro", JSON.stringify({ valores: { "abertura.titulo": "Publicado" } }));
    h.paths = [];
    expect((await publishPage("cuteleiro")).ok).toBe(true);
    expect(h.paths).toEqual(["/cuteleiro"]);
    await run(t.db, "DELETE FROM page_content WHERE state = 'draft'");
    await attempt(() => publishPage("cuteleiro"));
    expect((await getPage(t.db, "cuteleiro", "published"))?.valores["abertura.titulo"]).toBe("Publicado");
  });
  it("restaurar volta ao de fábrica", async () => {
    await savePageDraft("home", JSON.stringify({ valores: { "hero.titulo": "Mudado" } }));
    await publishPage("home");
    expect((await restorePageFactory("home")).ok).toBe(true);
    expect(await getPage(t.db, "home", "published")).toBeNull();
    expect(h.paths).toContain("/");
  });
});
