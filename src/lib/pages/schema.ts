// Conteúdo do page builder (RT_HOME v2) por página: zod do formato limpo + sanitizePage().
// sanitizePage é a fronteira de segurança do servidor: porte da validação de aplicar()/syncBlocos()/cssFor()
// do protótipo (docs/pages/opcao-2-washi/index.html). Descarta em silêncio o que não passa e lista os descartes.
// Diferença intencional do protótipo: nada de dataURL; imagens só /img/fotos/…, /fotos/… ou https://.
import { z } from "zod";
import {
  BLOCK_ID_RE,
  EMPTY_HOME,
  KEY_RE,
  type HomeBlock,
  type HomeContent,
  type HomeListItem,
  type HomeValue,
} from "@/lib/home/types";
import { isBlockType, TIPOS, videoEmbed, type BlockField, type FieldType } from "./blocks";
import { childIds, MAX_FILHOS, repairTree, treeErrors } from "./layout";
import { cssValue, FORBIDDEN_KEY_RE, sanitizeStyles } from "./styles";

export const PAGE_IDS = ["home", "catalogo", "portfolio", "cuteleiro"] as const;
export const PageIdSchema = z.enum(PAGE_IDS);
export type PageId = z.infer<typeof PageIdSchema>;

/** Tamanho máximo do JSON de uma página (bytes UTF-8). */
export const MAX_PAGE_BYTES = 256 * 1024;
const MAX_IDS = 200; // ordem / ocultas
export const MAX_BLOCKS = 100;
const MAX_LIST = 50; // listas em `valores` de seções (as de bloco usam o máximo do tipo)
const MAX_INDEX = 99; // índice numérico em keys de bloco (`b-x.fotos.3.imagem`)

// ---------- URLs ----------
/** Links: http(s), mailto, tel, âncora, caminho do site (`/…`, nunca `//`) ou query. */
export function safeHref(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s || /[\s\\]/.test(s)) return null;
  return /^(?:https?:\/\/[^/]|mailto:|tel:|#|\/(?!\/)|\?)/i.test(s) ? s : null;
}

const IMG_RE =
  /^(?:\/img\/fotos\/[\w-]+(?:\/[\w-]+\.webp)?|\/fotos\/[\w-]+\.(?:jpe?g|png|webp|gif)|https:\/\/[^\s"'()<>\\]+)$/i;
/** Imagens: /img/fotos/<uuid>[/<w>.webp], /fotos/<arquivo> (seed) ou https://. Sem dataURL nem "..". */
export function safeImageSrc(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return IMG_RE.test(s) ? s : null;
}

const BAD_SCHEME_RE = /^\s*(?:javascript|vbscript|data):/i;
/** Texto de tipo desconhecido: string sem esquema perigoso (o render mostra só como texto). */
const safeText = (v: unknown): string | null =>
  typeof v === "string" && !BAD_SCHEME_RE.test(v) ? v : null;

// ---------- zod do formato limpo ----------
const KeySchema = z
  .string()
  .regex(KEY_RE)
  .refine((k) => !FORBIDDEN_KEY_RE.test(k));
const ListItemSchema = z.record(KeySchema, z.string());
const ValueSchema = z.union([z.string(), z.array(ListItemSchema)]);
/** Declarações CSS: só propriedade e valor da lista branca (styles.ts). */
const DeclsSchema = z
  .record(z.string(), z.string())
  .refine(
    (d) => Object.entries(d).every(([p, v]) => cssValue(p, v) !== null),
    "estilo fora da lista branca",
  );

export const PageContentSchema = z
  .object({
    versao: z.literal(2),
    ordem: z.array(KeySchema).max(MAX_IDS),
    ocultas: z.array(KeySchema).max(MAX_IDS),
    valores: z.record(KeySchema, ValueSchema),
    estilos: z.record(
      KeySchema,
      z.object({ desktop: DeclsSchema.optional(), celular: DeclsSchema.optional() }).strict(),
    ),
    blocos: z
      .array(
        z
          .object({
            id: z.string().regex(BLOCK_ID_RE),
            tipo: z.string().refine(isBlockType),
            campos: z.record(KeySchema, ValueSchema),
            filhos: z.array(z.string().regex(BLOCK_ID_RE)).max(MAX_FILHOS).optional(),
          })
          .strict(),
      )
      .max(MAX_BLOCKS),
  })
  .strict()
  .superRefine((c, ctx) => {
    // Aninhamento (layout.ts): tipos que cada contêiner aceita, profundidade, filhos por contêiner.
    for (const message of treeErrors(c.blocos))
      ctx.addIssue({ code: "custom", path: ["blocos"], message });
    const filhos = childIds(c.blocos);
    c.ordem.forEach((id, i) => {
      if (filhos.has(id))
        ctx.addIssue({ code: "custom", path: ["ordem", i], message: "filho na ordem" });
    });
  });

// ---------- sanitize ----------
export type SanitizeOptions = {
  /** Ids das seções da página (definição): valida a origem da "cópia de seção". */
  sections?: readonly string[];
  /** Tipo de cada key de seção (definição): `imagem` e `link` passam pela regra de URL. */
  fieldTypes?: Readonly<Record<string, FieldType>>;
};

export type SanitizeResult = { content: HomeContent; descartados: string[] };

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const safeKey = (k: unknown): k is string =>
  typeof k === "string" && KEY_RE.test(k) && !FORBIDDEN_KEY_RE.test(k);

function byteSize(v: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(v) ?? "").length;
  } catch {
    return Infinity;
  }
}

function idList(v: unknown, nome: string, descartados: string[]): string[] {
  if (v === undefined) return [];
  if (!Array.isArray(v)) {
    descartados.push(nome);
    return [];
  }
  const out = new Set<string>();
  v.forEach((id, i) => {
    if (safeKey(id) && out.size < MAX_IDS) out.add(id);
    else descartados.push(`${nome}[${i}]`);
  });
  return [...out];
}

/** Valor de um campo de tipo conhecido; null = descartar. */
function fieldValue(
  f: Pick<BlockField, "tipo" | "key" | "opcoes" | "max" | "subcampos">,
  v: unknown,
  ctx: { tipoBloco?: string; sections?: readonly string[]; path: string; descartados: string[] },
): HomeValue | null {
  switch (f.tipo) {
    case "imagem":
      return safeImageSrc(v);
    case "link":
      if (ctx.tipoBloco === "video")
        return typeof v === "string" && videoEmbed(v) ? v.trim() : null;
      return safeHref(v);
    case "opcao":
      if (typeof v !== "string") return null;
      if (ctx.tipoBloco === "copia")
        return safeKey(v) && !BLOCK_ID_RE.test(v) && (!ctx.sections || ctx.sections.includes(v))
          ? v
          : null;
      return f.opcoes?.includes(v) ? v : null;
    case "lista": {
      if (!Array.isArray(v)) return null;
      const max = f.max ?? MAX_LIST;
      if (v.length > max) ctx.descartados.push(`${ctx.path}[${max}…]`);
      return Array.from(v.slice(0, max))
        .map((item) => (item === undefined ? {} : item)) // buracos de setPath (`fotos.5.x`)
        .map((item, i) => {
          if (!isObj(item)) {
            ctx.descartados.push(`${ctx.path}[${i}]`);
            return null;
          }
          const out: HomeListItem = {};
          for (const k of Object.keys(item)) {
            const sub = f.subcampos?.find((c) => c.key === k);
            const sv = sub
              ? fieldValue(sub, item[k], { ...ctx, path: `${ctx.path}[${i}].${k}` })
              : null;
            if (typeof sv === "string") out[k] = sv;
            else ctx.descartados.push(`${ctx.path}[${i}].${k}`);
          }
          return out;
        })
        .filter((item): item is HomeListItem => item !== null);
    }
    default:
      return safeText(v);
  }
}

/** setPath do protótipo, sem __proto__/constructor/prototype e com índice limitado. */
function setPath(obj: Record<string, unknown>, path: string, v: unknown): boolean {
  const ks = path.split(".");
  if (ks.some((k) => /^(?:__proto__|constructor|prototype)$/.test(k) || k === "")) return false;
  if (ks.some((k) => /^\d+$/.test(k) && Number(k) > MAX_INDEX)) return false;
  // Em lista só índice numérico (nada de `fotos.length`).
  const okIn = (o: object, k: string) => !Array.isArray(o) || /^\d+$/.test(k);
  let o: Record<string, unknown> = obj;
  for (let i = 0; i < ks.length - 1; i++) {
    if (!okIn(o, ks[i])) return false;
    const next = Object.prototype.hasOwnProperty.call(o, ks[i])
      ? o[ks[i]]
      : /^\d+$/.test(ks[i + 1])
        ? []
        : {};
    if (typeof next !== "object" || next === null) return false;
    o[ks[i]] = next;
    o = next as Record<string, unknown>;
  }
  if (!okIn(o, ks[ks.length - 1])) return false;
  o[ks[ks.length - 1]] = v;
  return true;
}

function sanitizeBlock(
  raw: Record<string, unknown>,
  i: number,
  ctx: { sections?: readonly string[] },
  descartados: string[],
): HomeBlock | null {
  const tipo = raw.tipo as string;
  const campos: Record<string, HomeValue> = {};
  const brutos = isObj(raw.campos) ? raw.campos : {};
  for (const [k, v] of Object.entries(brutos)) {
    const f = TIPOS[tipo].campos.find((c) => c.key === k);
    const path = `blocos[${i}].campos.${k}`;
    const limpo = f
      ? fieldValue(f, v, { tipoBloco: tipo, sections: ctx.sections, path, descartados })
      : null;
    if (limpo === null) descartados.push(path);
    else campos[k] = limpo;
  }
  if (tipo === "copia" && typeof campos.origem !== "string") {
    descartados.push(`blocos[${i}]`); // cópia sem seção de origem válida não renderiza
    return null;
  }
  return {
    id: raw.id as string,
    tipo,
    campos,
    ...(Array.isArray(raw.filhos) && { filhos: raw.filhos as string[] }),
  };
}

/**
 * Limpa um conteúdo v2 vindo do editor (ou do banco): mantém só o que a lista branca aceita.
 * Payload acima de MAX_PAGE_BYTES ou que não é objeto → conteúdo vazio (fábrica).
 */
export function sanitizePage(input: unknown, opts: SanitizeOptions = {}): SanitizeResult {
  const descartados: string[] = [];
  const vazio = () => ({ content: structuredClone(EMPTY_HOME), descartados });
  if (!isObj(input)) {
    descartados.push("conteúdo");
    return vazio();
  }
  if (byteSize(input) > MAX_PAGE_BYTES) {
    descartados.push(`conteúdo > ${MAX_PAGE_BYTES / 1024} KB`);
    return vazio();
  }
  if (input.versao !== undefined && input.versao !== 2) descartados.push("versao");

  // Blocos: id válido e único, tipo conhecido; campos brutos (validados depois de juntar os valores).
  const brutos: Record<string, unknown>[] = [];
  const ids = new Set<string>();
  if (input.blocos !== undefined && !Array.isArray(input.blocos)) descartados.push("blocos");
  (Array.isArray(input.blocos) ? input.blocos : []).forEach((b, i) => {
    if (
      isObj(b) &&
      typeof b.id === "string" &&
      BLOCK_ID_RE.test(b.id) &&
      !ids.has(b.id) &&
      isBlockType(b.tipo) &&
      brutos.length < MAX_BLOCKS
    ) {
      ids.add(b.id);
      brutos.push({
        id: b.id,
        tipo: b.tipo,
        campos: isObj(b.campos) ? structuredClone(b.campos) : {},
        // Filhos de layout: só lista de ids; quem vale (tipo, pai único, profundidade) é o repairTree.
        ...(b.filhos !== undefined && {
          filhos: Array.isArray(b.filhos)
            ? b.filhos.filter(
                (f, j) =>
                  (typeof f === "string" && BLOCK_ID_RE.test(f)) ||
                  !descartados.push(`blocos[${i}].filhos[${j}]`),
              )
            : (descartados.push(`blocos[${i}].filhos`), []),
        }),
      });
    } else descartados.push(`blocos[${i}]`);
  });

  // Valores: keys `<bloco>.<campo>` de blocos (não cópia) entram nos campos do bloco, como no aplicar().
  const valores: Record<string, HomeValue> = {};
  if (input.valores !== undefined && !isObj(input.valores)) descartados.push("valores");
  for (const [key, v] of Object.entries(isObj(input.valores) ? input.valores : {})) {
    if (v == null) continue;
    if (!safeKey(key)) {
      descartados.push(`valores.${key}`);
      continue;
    }
    const b = brutos.find((x) => key.startsWith(`${x.id}.`) && x.tipo !== "copia");
    if (b) {
      const campos = b.campos as Record<string, unknown>;
      const path = key.slice((b.id as string).length + 1);
      const top = path.split(".")[0];
      if (path.includes(".") && campos[top] === undefined)
        campos[top] = structuredClone(
          TIPOS[b.tipo as string].campos.find((c) => c.key === top)?.padrao ?? {},
        );
      if (!setPath(campos, path, v)) descartados.push(`valores.${key}`);
      continue;
    }
    const tipo = opts.fieldTypes?.[key];
    let limpo: HomeValue | null;
    if (Array.isArray(v)) {
      if (v.length > MAX_LIST) descartados.push(`valores.${key}[${MAX_LIST}…]`);
      limpo = v
        .slice(0, MAX_LIST)
        .filter((item, i) => isObj(item) || !descartados.push(`valores.${key}[${i}]`))
        .map((item: Record<string, unknown>, i) => {
          const out: HomeListItem = {};
          for (const [k, sv] of Object.entries(item))
            if (safeKey(k) && safeText(sv) !== null) out[k] = sv as string;
            else descartados.push(`valores.${key}[${i}].${k}`);
          return out;
        });
    } else if (tipo === "imagem") limpo = safeImageSrc(v);
    else if (tipo === "link") limpo = safeHref(v);
    else limpo = safeText(v);
    if (limpo === null) descartados.push(`valores.${key}`);
    else valores[key] = limpo;
  }

  const blocos = repairTree(
    brutos
      .map((b, i) => sanitizeBlock(b, i, opts, descartados))
      .filter((b): b is HomeBlock => b !== null),
    descartados,
  );
  // Filho é desenhado dentro do pai: não entra na ordem da página.
  const filhos = childIds(blocos);

  return {
    content: {
      versao: 2,
      ordem: idList(input.ordem, "ordem", descartados).filter(
        (id) => !filhos.has(id) || !descartados.push(`ordem.${id}`),
      ),
      ocultas: idList(input.ocultas, "ocultas", descartados),
      valores,
      estilos: sanitizeStyles(input.estilos, descartados),
      blocos,
    },
    descartados,
  };
}

/** JSON (texto) → conteúdo limpo. Texto acima do limite ou inválido → fábrica. */
export function parsePageJson(json: string, opts?: SanitizeOptions): SanitizeResult {
  if (new TextEncoder().encode(json).length > MAX_PAGE_BYTES)
    return { content: structuredClone(EMPTY_HOME), descartados: ["conteúdo > 256 KB"] };
  try {
    return sanitizePage(JSON.parse(json), opts);
  } catch {
    return { content: structuredClone(EMPTY_HOME), descartados: ["conteúdo"] };
  }
}
