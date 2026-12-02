import { describe, expect, it } from "vitest";
import imageLoader, {
  IMAGE_KEY_RE,
  imageSrc,
  MAX_IMAGE_BYTES,
  sniffImageType,
  uploadForm,
  validateOgUpload,
  validateUpload,
} from "./images";

const ID = "3f1c2b7a-9d4e-4c1a-8b2f-0a1b2c3d4e5f";

const WEBP = new Uint8Array([
  ...Buffer.from("RIFF"),
  0x24,
  0,
  0,
  0,
  ...Buffer.from("WEBPVP8 "),
  0,
  0,
]);
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, ...Buffer.from("JFIF")]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

const file = (bytes: Uint8Array, name = "x.webp", type = "image/webp") =>
  new File([bytes as BlobPart], name, { type });
const big = (n: number) => {
  const b = new Uint8Array(n);
  b.set(WEBP);
  return b;
};

function form(fields: Record<string, string | File>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  return f;
}

const valid = () =>
  form({
    w480: file(WEBP),
    w960: file(WEBP),
    w1600: file(JPEG, "1600.webp"),
    width: "1600",
    height: "1067",
    alt: "  Gyuto na tábua  ",
  });

describe("imageLoader (next/image)", () => {
  const src = imageSrc(ID, 1600);

  it("escolhe a menor largura ≥ pedida", () => {
    expect(imageLoader({ src, width: 100 })).toBe(`/img/fotos/${ID}/480.webp`);
    expect(imageLoader({ src, width: 480 })).toBe(`/img/fotos/${ID}/480.webp`);
    expect(imageLoader({ src, width: 481 })).toBe(`/img/fotos/${ID}/960.webp`);
    expect(imageLoader({ src, width: 1200 })).toBe(`/img/fotos/${ID}/1600.webp`);
    expect(imageLoader({ src, width: 3840 })).toBe(`/img/fotos/${ID}/1600.webp`);
  });

  it("nunca passa da maior largura que a foto tem", () => {
    expect(imageLoader({ src: imageSrc(ID, 960), width: 1600 })).toBe(`/img/fotos/${ID}/960.webp`);
    expect(imageLoader({ src: imageSrc(ID, 480), width: 960 })).toBe(`/img/fotos/${ID}/480.webp`);
  });

  it("fotos do seed e outros caminhos passam como estão", () => {
    expect(imageLoader({ src: "/fotos/gyuto.jpg", width: 960 })).toBe("/fotos/gyuto.jpg");
    expect(imageLoader({ src: `/img/fotos/${ID}/123.webp`, width: 960 })).toBe(
      `/img/fotos/${ID}/123.webp`,
    );
  });
});

describe("IMAGE_KEY_RE (chaves do R2 servidas em /img)", () => {
  it("aceita só fotos/<uuid>/<480|960|1600>.webp", () => {
    expect(IMAGE_KEY_RE.test(`fotos/${ID}/960.webp`)).toBe(true);
    for (const bad of [
      `fotos/${ID}/961.webp`,
      `fotos/${ID}/960.png`,
      `fotos/../${ID}/960.webp`,
      `outra/${ID}/960.webp`,
      `fotos/${ID.toUpperCase()}/960.webp`,
      `fotos/${ID}/960.webp/x`,
      "fotos/x/960.webp",
    ]) {
      expect(IMAGE_KEY_RE.test(bad)).toBe(false);
    }
  });
});

describe("sniffImageType", () => {
  it("reconhece WebP e JPEG pelos bytes", () => {
    expect(sniffImageType(WEBP)).toBe("image/webp");
    expect(sniffImageType(JPEG)).toBe("image/jpeg");
  });
  it("recusa PNG, SVG e lixo", () => {
    expect(sniffImageType(PNG)).toBeNull();
    expect(sniffImageType(new TextEncoder().encode("<svg xmlns='x'/>"))).toBeNull();
    expect(sniffImageType(new Uint8Array([]))).toBeNull();
    expect(sniffImageType(new TextEncoder().encode("RIFF1234WAVE"))).toBeNull();
  });
});

describe("validateUpload", () => {
  it("aceita o upload do navegador (WebP ou JPEG) e limpa o alt", async () => {
    const r = await validateUpload(valid());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.files.map((f) => [f.width, f.type])).toEqual([
      [480, "image/webp"],
      [960, "image/webp"],
      [1600, "image/jpeg"],
    ]);
    expect(r.value).toMatchObject({ width: 1600, height: 1067, alt: "Gyuto na tábua" });
  });

  it("foto pequena: só os tamanhos que existem", async () => {
    const r = await validateUpload(form({ w480: file(WEBP), width: "480", height: "320" }));
    expect(r.ok).toBe(true);
  });

  it("PNG renomeado para .webp → 415", async () => {
    const f = valid();
    f.set("w960", file(PNG, "foto.webp", "image/webp"));
    expect(await validateUpload(f)).toMatchObject({ ok: false, status: 415 });
  });

  it("arquivo de 2 MB → 413; 1,5 MB passa", async () => {
    const f = valid();
    f.set("w1600", file(big(2 * 1024 * 1024)));
    expect(await validateUpload(f)).toMatchObject({ ok: false, status: 413 });
    f.set("w1600", file(big(MAX_IMAGE_BYTES)));
    expect((await validateUpload(f)).ok).toBe(true);
  });

  it.each([
    ["sem foto", { width: "480", height: "320" }],
    ["tamanho pulado (960 sem 480)", { w960: file(WEBP), width: "960", height: "640" }],
    ["largura não confere", { w480: file(WEBP), width: "1600", height: "320" }],
    ["altura inválida", { w480: file(WEBP), width: "480", height: "0" }],
    ["altura absurda", { w480: file(WEBP), width: "480", height: "99999" }],
    ["campo de texto no lugar do arquivo", { w480: "oi", width: "480", height: "320" }],
    ["largura não permitida", { w480: file(WEBP), w800: file(WEBP), width: "480", height: "1" }],
    ["campo estranho", { w480: file(WEBP), width: "480", height: "320", __proto__x: "1" }],
  ])("%s → 400", async (_name, fields) => {
    expect(await validateUpload(form(fields as Record<string, string | File>))).toMatchObject({
      ok: false,
      status: 400,
    });
  });

  it("uploadForm monta o que validateUpload aceita", async () => {
    const f = uploadForm(
      {
        width: 960,
        height: 640,
        blobs: [
          { width: 480, blob: new Blob([WEBP as BlobPart], { type: "image/webp" }) },
          { width: 960, blob: new Blob([WEBP as BlobPart], { type: "image/webp" }) },
        ],
      },
      "Petty",
    );
    expect(await validateUpload(f)).toMatchObject({
      ok: true,
      value: { width: 960, alt: "Petty" },
    });
  });
});

describe("variante og (T15)", () => {
  it("serve fotos/<uuid>/og.jpg e nada parecido", () => {
    expect(IMAGE_KEY_RE.test(`fotos/${ID}/og.jpg`)).toBe(true);
    expect(IMAGE_KEY_RE.test(`fotos/${ID}/og.webp`)).toBe(false);
    expect(IMAGE_KEY_RE.test(`fotos/${ID}/og.jpg/x`)).toBe(false);
  });
  it("aceita só JPEG com uuid válido", async () => {
    expect(await validateOgUpload(form({ id: ID, og: file(JPEG, "og.jpg", "image/jpeg") }))).toMatchObject({ ok: true, id: ID });
    expect(await validateOgUpload(form({ id: ID, og: file(WEBP) }))).toMatchObject({ ok: false, status: 415 });
    expect(await validateOgUpload(form({ id: "../x", og: file(JPEG) }))).toMatchObject({ ok: false, status: 400 });
    expect(await validateOgUpload(form({ id: ID, og: file(JPEG), alt: "x" }))).toMatchObject({ ok: false, status: 400 });
  });
});
