import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { run } from "@/lib/db";
import { getCategoria } from "@/lib/catalog/categorias";
import { typeContent, TYPE_SLUGS, typeRedirects, typeSlug } from "@/lib/catalog/types";

// Depois das categorias (0005): textos vêm da categoria; vazio → fábrica. Antes eram settings['tipo.<slug>'].
const getTypeContent = async (db: D1Database, slug: string) => {
  const c = await getCategoria(db, slug);
  return c ? typeContent(c) : null;
};
import { FORBIDDEN_WORDS } from "@/lib/seo/meta";
import { openTestEnv } from "@/test/d1";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});
const SLUGS = ["gyuto", "santoku", "nakiri", "petty", "bunka", "kiritsuke", "yanagiba", "sujihiki", "churrasco", "campo"];

describe("T25 tipos", () => {
  it("slug ↔ tipo, sem 'Sob encomenda'", async () => {
    expect(Object.keys(TYPE_SLUGS).sort()).toEqual([...SLUGS].sort());
    expect((await getCategoria(t.db, "gyuto"))!.nome).toBe("Gyuto");
    expect(await getCategoria(t.db, "xyz")).toBeNull();
    expect(typeSlug("Churrasco")).toBe("churrasco");
    expect(typeSlug("Sob encomenda")).toBeNull();
  });
  it("textos de fábrica: intro ≥ 150 palavras e sem palavra vetada", async () => {
    // Categorias que existem (0006 removeu as sem peça real).
    for (const s of SLUGS.filter((x) => ["gyuto", "petty", "bunka", "sujihiki", "yanagiba", "churrasco"].includes(x))) {
      const c = await getTypeContent(t.db, s);
      expect(c, s).not.toBeNull();
      expect(c!.intro.split(/\s+/).filter(Boolean).length, s).toBeGreaterThanOrEqual(150);
      const all = `${c!.titulo} ${c!.descricao} ${c!.intro}`.toLowerCase();
      for (const w of FORBIDDEN_WORDS) expect(all, `${s}: ${w}`).not.toMatch(new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "u"));
    }
    expect(await getTypeContent(t.db, "xyz")).toBeNull();
  });
  it("texto da categoria sobrescreve; vazio volta à fábrica", async () => {
    const fabrica = await getTypeContent(t.db, "gyuto");
    await run(t.db, "UPDATE categorias SET intro = ? WHERE slug = 'gyuto'", "<script>x</script> Texto do dono");
    expect((await getTypeContent(t.db, "gyuto"))!.intro).toBe("<script>x</script> Texto do dono");
    await run(t.db, "UPDATE categorias SET intro = '' WHERE slug = 'gyuto'");
    expect(await getTypeContent(t.db, "gyuto")).toEqual(fabrica);
  });
  it("redirects 308 de /catalogo?tipo=<Tipo>", () => {
    const r = typeRedirects();
    expect(r.length).toBe(SLUGS.length);
    expect(r).toContainEqual({
      source: "/catalogo",
      has: [{ type: "query", key: "tipo", value: "Gyuto" }],
      destination: "/catalogo/gyuto",
      permanent: true,
    });
  });
});
