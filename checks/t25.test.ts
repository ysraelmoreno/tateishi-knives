import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { run } from "@/lib/db";
import { getTypeContent, TYPE_SLUGS, typeFromSlug, typeRedirects, typeSlug } from "@/lib/catalog/types";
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
  it("slug ↔ tipo, sem 'Sob encomenda'", () => {
    expect(Object.keys(TYPE_SLUGS).sort()).toEqual([...SLUGS].sort());
    expect(typeFromSlug("gyuto")).toBe("Gyuto");
    expect(typeFromSlug("xyz")).toBeNull();
    expect(typeSlug("Churrasco")).toBe("churrasco");
    expect(typeSlug("Sob encomenda")).toBeNull();
  });
  it("textos de fábrica: intro ≥ 150 palavras e sem palavra vetada", async () => {
    for (const s of SLUGS) {
      const c = await getTypeContent(t.db, s);
      expect(c, s).not.toBeNull();
      expect(c!.intro.split(/\s+/).filter(Boolean).length, s).toBeGreaterThanOrEqual(150);
      const all = `${c!.titulo} ${c!.descricao} ${c!.intro}`.toLowerCase();
      for (const w of FORBIDDEN_WORDS) expect(all, `${s}: ${w}`).not.toMatch(new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "u"));
    }
    expect(await getTypeContent(t.db, "xyz")).toBeNull();
  });
  it("settings['tipo.<slug>'] sobrescreve; JSON inválido cai na fábrica", async () => {
    const fabrica = await getTypeContent(t.db, "gyuto");
    await run(t.db, "INSERT OR REPLACE INTO settings (key, value) VALUES ('tipo.gyuto', ?)", JSON.stringify({ intro: "<script>x</script> Texto do dono" }));
    expect((await getTypeContent(t.db, "gyuto"))!.intro).toBe("<script>x</script> Texto do dono");
    await run(t.db, "INSERT OR REPLACE INTO settings (key, value) VALUES ('tipo.gyuto', '{quebrado')");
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
