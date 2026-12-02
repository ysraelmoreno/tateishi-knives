// Lista branca de estilos do page builder: porte fiel de FONTES/COR/MED/PROPS/cssFor do RT_HOME v2
// (docs/pages/opcao-2-washi/index.html). Módulo puro, usado pelo servidor (sanitize/buildCss) e pelo editor.
// Diferença intencional: background-image só aceita fotos do próprio site (/img/fotos/… ou /fotos/…).
import { KEY_RE, type Breakpoint, type StyleDecls, type TargetStyles } from "@/lib/home/types";

export const FONTES: Record<string, string> = {
  "Shippori Mincho": '"Shippori Mincho",var(--serif)',
  Manrope: '"Manrope",var(--sans)',
  serif: "var(--serif)",
  "sans-serif": "var(--sans)",
};

const NUM = "\\d+(?:\\.\\d+)?";
const re = (s: string) => new RegExp(`^${s}$`, "i");
const COR_RES = [
  re("#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})"),
  re("transparent"),
  re(
    "rgba?\\(\\s*\\d{1,3}\\s*,\\s*\\d{1,3}\\s*,\\s*\\d{1,3}\\s*(?:,\\s*(?:0|1|0?\\.\\d+)\\s*)?\\)",
  ),
];
const COR = (v: string) => COR_RES.some((r) => r.test(v));
const MED = re(`(?:0|${NUM}(?:px|rem|em|%|vh))`);
const MED_NEG = re(`-?(?:0|${NUM}(?:px|rem|em|%|vh))`);

type Check = (v: string) => string | null;
const ok =
  (rx: RegExp): Check =>
  (v) =>
    rx.test(v) ? v : null;
const cor: Check = (v) => (COR(v) ? v : null);

/** Só fotos do site: /img/fotos/<uuid>/<w>.webp ou /fotos/<arquivo>. Sem "..", sem data:, sem svg. */
const BG_RE =
  /^url\(\s*(['"]?)(\/img\/fotos\/[\w-]+(?:\/[\w-]+\.webp)?|\/fotos\/[\w-]+\.(?:jpe?g|png|webp|gif))\1\s*\)$/i;

/** Propriedade CSS → validador (devolve o valor CSS final ou null). Nenhuma outra propriedade passa. */
export const PROPS: Record<string, Check> = {
  color: cor,
  "background-color": cor,
  "border-color": cor,
  "background-image": (v) => {
    const m = v.match(BG_RE);
    return m ? `url("${m[2]}")` : null;
  },
  "font-family": (v) =>
    FONTES[
      v
        .replace(/^["']|["']$/g, "")
        .split(",")[0]
        .trim()
    ] ?? null,
  "font-size": ok(MED),
  "line-height": ok(re(`(?:${NUM}|0|${NUM}(?:px|rem|em|%))`)),
  "letter-spacing": ok(MED_NEG),
  "font-weight": ok(/^(?:normal|bold|[1-9]00)$/),
  "font-style": ok(/^(?:normal|italic)$/),
  "text-align": ok(/^(?:left|center|right|justify)$/),
  "text-transform": ok(/^(?:none|uppercase|lowercase|capitalize)$/),
  "padding-top": ok(MED),
  "padding-right": ok(MED),
  "padding-bottom": ok(MED),
  "padding-left": ok(MED),
  "margin-top": ok(MED_NEG),
  "margin-bottom": ok(MED_NEG),
  "border-radius": ok(MED),
  "border-width": ok(MED),
  "border-style": ok(/^(?:none|solid|dashed|dotted|double)$/),
  "max-width": ok(MED),
  "min-height": ok(MED),
  gap: ok(MED),
  opacity: ok(/^(?:0|1|0?\.\d+)$/),
  "object-fit": ok(/^(?:cover|contain|fill|none|scale-down)$/),
  "aspect-ratio": ok(re(`(?:auto|${NUM}\\s*/\\s*${NUM})`)),
};

export const FONT_NAMES = Object.keys(FONTES);
export const STYLE_PROPS = Object.keys(PROPS);
export const BREAKPOINTS: readonly Breakpoint[] = ["desktop", "celular"];
export const FORBIDDEN_KEY_RE = /(?:^|\.)(?:__proto__|constructor|prototype)(?:\.|$)/;

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const hasOwn = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** Valor CSS final de uma declaração, ou null se a propriedade/valor estiver fora da lista branca. */
export function cssValue(prop: string, value: unknown): string | null {
  if (!hasOwn(PROPS, prop)) return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  return PROPS[prop](String(value).trim());
}

/** Filtra `estilos`: mantém só alvos válidos e declarações da lista branca (valor guardado como veio, aparado). */
export function sanitizeStyles(
  estilos: unknown,
  descartados: string[] = [],
): Record<string, TargetStyles> {
  const out: Record<string, TargetStyles> = {};
  if (estilos === undefined) return out;
  if (!isObj(estilos)) {
    descartados.push("estilos");
    return out;
  }
  for (const [alvo, porTela] of Object.entries(estilos)) {
    if (!KEY_RE.test(alvo) || FORBIDDEN_KEY_RE.test(alvo) || !isObj(porTela)) {
      descartados.push(`estilos.${alvo}`);
      continue;
    }
    const alvoOut: TargetStyles = {};
    for (const [tela, decls] of Object.entries(porTela)) {
      if (!(BREAKPOINTS as string[]).includes(tela) || !isObj(decls)) {
        descartados.push(`estilos.${alvo}.${tela}`);
        continue;
      }
      const limpo: StyleDecls = {};
      for (const [p, v] of Object.entries(decls)) {
        if (cssValue(p, v) === null) descartados.push(`estilos.${alvo}.${tela}.${p}`);
        else limpo[p] = String(v).trim();
      }
      if (Object.keys(limpo).length) alvoOut[tela as Breakpoint] = limpo;
    }
    if (Object.keys(alvoOut).length) out[alvo] = alvoOut;
  }
  return out;
}

/**
 * CSS do `<style id="rt-estilos">` (cssFor do protótipo). `isSection(alvo)` diz se o alvo é uma seção ou
 * bloco (seletor `[data-section]`); senão é um campo (`[data-edit]`/`[data-edit-img]`). Revalida tudo.
 */
export function buildCss(estilos: unknown, isSection: (alvo: string) => boolean): string {
  const out: Record<Breakpoint, string[]> = { desktop: [], celular: [] };
  for (const [alvo, porTela] of Object.entries(isObj(estilos) ? estilos : {})) {
    if (!KEY_RE.test(alvo) || FORBIDDEN_KEY_RE.test(alvo) || !isObj(porTela)) continue;
    const sel = isSection(alvo)
      ? `[data-section="${alvo}"]`
      : `[data-edit="${alvo}"],[data-edit-img="${alvo}"]`;
    for (const tela of BREAKPOINTS) {
      const decls = porTela[tela];
      if (!isObj(decls)) continue;
      const decl = Object.entries(decls)
        .map(([p, v]) => [p, cssValue(p, v)] as const)
        .filter(([, v]) => v)
        .map(([p, v]) => `${p}:${v} !important`);
      if (decl.length) out[tela].push(`${sel}{${decl.join(";")}}`);
    }
  }
  return (
    out.desktop.join("\n") +
    (out.celular.length ? `\n@media (max-width:640px){\n${out.celular.join("\n")}\n}` : "")
  );
}
