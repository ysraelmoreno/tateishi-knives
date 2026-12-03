import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { first } from "@/lib/db";
import { IMAGE_KEY_RE } from "@/lib/images";
import { openTestEnv } from "@/test/d1";
import { testQuotesKey } from "@/test/quotes-key";
import { loadQuotePhoto, QUOTE_PHOTO_MAX_BYTES, QUOTE_PHOTOS_MAX, quotePhotoKey } from "./photos";
import { createQuote } from "./submit";

let t: Awaited<ReturnType<typeof openTestEnv>>;
beforeAll(async () => {
  t = await openTestEnv();
});
afterAll(async () => {
  await t?.dispose();
});

const jpeg = (n = 64) => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new Array(n).fill(7)])], "f.jpg", { type: "image/jpeg" });
const raw = {
  tipo: "Gyuto",
  uso: "Doméstico",
  faixa: "R$ 800 – 1.200",
  nome: "Ana",
  whatsapp: "(15) 99999-0000",
  cidade: "Sorocaba",
  uf: "SP",
  lgpd: true,
};
let ip = 0;
const ctx = async (fotos: FormDataEntryValue[]) => ({
  turnstileOk: true,
  ip: `10.9.0.${++ip}`,
  salt: "s",
  key: await testQuotesKey(),
  fotos,
  media: t.env.MEDIA,
});

describe("fotos do orçamento", () => {
  it("grava cifradas no R2 (fora de fotos/), conta no banco e o painel lê de volta", async () => {
    const r = await createQuote(t.db, raw, await ctx([jpeg(), jpeg(10)]));
    expect(r.ok).toBe(true);
    const id = (r as { id: string }).id;
    expect((await first<{ fotos: number }>(t.db, "SELECT fotos FROM quotes WHERE id = ?", id))!.fotos).toBe(2);

    const guardado = new Uint8Array(await (await t.env.MEDIA.get(quotePhotoKey(id, 0)))!.arrayBuffer());
    expect(guardado.slice(0, 3)).not.toEqual(new Uint8Array([0xff, 0xd8, 0xff])); // não é o JPEG em claro
    expect(IMAGE_KEY_RE.test(quotePhotoKey(id, 0))).toBe(false); // a rota pública /img não serve

    const lida = await loadQuotePhoto(t.env.MEDIA, await testQuotesKey(), id, 1);
    expect(lida?.type).toBe("image/jpeg");
    expect(lida?.bytes.length).toBe(14);
    // cifra amarrada ao orçamento: outro id não decifra
    await t.env.MEDIA.put(quotePhotoKey("00000000-0000-4000-8000-000000000000", 0), guardado);
    expect(await loadQuotePhoto(t.env.MEDIA, await testQuotesKey(), "00000000-0000-4000-8000-000000000000", 0)).toBeNull();
  });

  it("recusa foto demais, grande demais ou que não é imagem — sem gravar o pedido", async () => {
    const antes = (await first<{ n: number }>(t.db, "SELECT COUNT(*) AS n FROM quotes"))!.n;
    const casos = [
      Array.from({ length: QUOTE_PHOTOS_MAX + 1 }, () => jpeg()),
      [jpeg(QUOTE_PHOTO_MAX_BYTES)],
      [new File(["<script>alert(1)</script>"], "x.jpg", { type: "image/jpeg" })],
    ];
    for (const fotos of casos) {
      const r = await createQuote(t.db, raw, await ctx(fotos));
      expect(r.ok === false && r.campos?.fotos).toBeTruthy();
    }
    expect((await first<{ n: number }>(t.db, "SELECT COUNT(*) AS n FROM quotes"))!.n).toBe(antes);
  });

  it("sem fotos continua funcionando (fotos = 0)", async () => {
    const r = await createQuote(t.db, raw, await ctx([]));
    expect(r.ok).toBe(true);
    expect((await first<{ fotos: number }>(t.db, "SELECT fotos FROM quotes WHERE id = ?", (r as { id: string }).id))!.fotos).toBe(0);
  });
});
