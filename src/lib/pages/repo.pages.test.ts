import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { run } from "@/lib/db";
import { openTestEnv } from "@/test/d1";
import { getPage, PageTooLargeError, publish, restoreFactory, saveDraft } from "./repo";
import { MAX_PAGE_BYTES } from "./schema";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
}, 60_000); // workerd demora a subir com a máquina carregada (4 terminais em paralelo)
afterAll(async () => {
  await t?.dispose();
});
beforeEach(async () => {
  await run(t.db, "DELETE FROM page_content");
});

describe("repo de páginas (D1)", () => {
  it("sem conteúdo salvo → null (fábrica)", async () => {
    expect(await getPage(t.db, "home", "published")).toBeNull();
  });

  it("saveDraft grava a versão limpa e lista os descartes", async () => {
    const r = await saveDraft(
      t.db,
      "home",
      {
        valores: { "hero.titulo": "Novo", "hero.foto": "data:image/png;base64,AAAA" },
        estilos: { hero: { desktop: { color: "expression(1)", "font-size": "2rem" } } },
      },
      { fieldTypes: { "hero.foto": "imagem" } },
    );
    expect(r.descartados).toEqual(["valores.hero.foto", "estilos.hero.desktop.color"]);
    const draft = await getPage(t.db, "home", "draft");
    expect(draft?.valores).toEqual({ "hero.titulo": "Novo" });
    expect(draft?.estilos).toEqual({ hero: { desktop: { "font-size": "2rem" } } });
    expect(await getPage(t.db, "home", "published")).toBeNull();
  });

  it("page desconhecida é recusada", async () => {
    await expect(saveDraft(t.db, "x", {})).rejects.toThrow();
    await expect(saveDraft(t.db, "__proto__", {})).rejects.toThrow();
  });

  it("payload > 256 KB é recusado e não apaga o rascunho", async () => {
    await saveDraft(t.db, "home", { valores: { "hero.titulo": "Antes" } });
    await expect(
      saveDraft(t.db, "home", { valores: { "hero.titulo": "x".repeat(MAX_PAGE_BYTES) } }),
    ).rejects.toBeInstanceOf(PageTooLargeError);
    expect((await getPage(t.db, "home", "draft"))?.valores["hero.titulo"]).toBe("Antes");
  });

  it("salvar catalogo não altera home", async () => {
    await saveDraft(t.db, "home", { valores: { "hero.titulo": "Home" } });
    await publish(t.db, "home");
    await saveDraft(t.db, "catalogo", { valores: { "topo.titulo": "Catálogo" } });
    await publish(t.db, "catalogo");
    expect((await getPage(t.db, "home", "published"))?.valores).toEqual({ "hero.titulo": "Home" });
    expect((await getPage(t.db, "home", "draft"))?.valores).toEqual({ "hero.titulo": "Home" });
    expect((await getPage(t.db, "catalogo", "published"))?.valores).toEqual({
      "topo.titulo": "Catálogo",
    });
  });

  it("publish copia o rascunho; sem rascunho não apaga o publicado", async () => {
    expect(await publish(t.db, "cuteleiro")).toBe(false);
    await saveDraft(t.db, "cuteleiro", { ordem: ["b", "a"] });
    expect(await publish(t.db, "cuteleiro")).toBe(true);
    expect((await getPage(t.db, "cuteleiro", "published"))?.ordem).toEqual(["b", "a"]);
    await run(t.db, "DELETE FROM page_content WHERE state = 'draft'");
    expect(await publish(t.db, "cuteleiro")).toBe(false);
    expect((await getPage(t.db, "cuteleiro", "published"))?.ordem).toEqual(["b", "a"]);
  });

  it("restoreFactory apaga rascunho e publicado só da página", async () => {
    await saveDraft(t.db, "portfolio", { ordem: ["x"] });
    await publish(t.db, "portfolio");
    await saveDraft(t.db, "home", { ordem: ["y"] });
    await restoreFactory(t.db, "portfolio");
    expect(await getPage(t.db, "portfolio", "draft")).toBeNull();
    expect(await getPage(t.db, "portfolio", "published")).toBeNull();
    expect((await getPage(t.db, "home", "draft"))?.ordem).toEqual(["y"]);
  });

  it("getPage sanitiza de novo o que está no banco (defesa em profundidade)", async () => {
    await run(
      t.db,
      "INSERT INTO page_content (page, state, json) VALUES ('home', 'published', ?)",
      JSON.stringify({
        versao: 2,
        valores: { "hero.titulo": "ok" },
        estilos: { hero: { desktop: { color: "red;}*{x:y" } } },
        blocos: [{ id: "b-x", tipo: "script", campos: {} }],
      }),
    );
    const page = await getPage(t.db, "home", "published");
    expect(page).toEqual({
      versao: 2,
      ordem: [],
      ocultas: [],
      valores: { "hero.titulo": "ok" },
      estilos: {},
      blocos: [],
    });
    await run(t.db, "UPDATE page_content SET json = '{lixo' WHERE page = 'home'");
    expect((await getPage(t.db, "home", "published"))?.valores).toEqual({});
  });
});
