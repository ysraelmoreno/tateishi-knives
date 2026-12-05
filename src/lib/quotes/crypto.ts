// Criptografia dos dados pessoais dos orçamentos (LGPD): AES-256-GCM do WebCrypto, campo a campo.
// A chave é o secret QUOTES_KEY do Worker (32 bytes em base64), nunca o banco: quem tiver só o D1
// (backup, export, acesso indevido) vê "enc:v1:…". Perder a chave = perder esses campos; guarde uma cópia.
//
// Formato: "enc:v1:<iv base64>.<cifra base64>". O AAD amarra o valor ao id do orçamento e ao nome do campo:
// copiar a cifra para outra linha ou outro campo faz a decifragem falhar.

export const SENSITIVE = ["nome", "whatsapp", "email", "cidade", "personalizacao", "referencias", "mensagem", "nota"] as const;
export type SensitiveField = (typeof SENSITIVE)[number];

const PREFIX = "enc:v1:";
const enc = new TextEncoder();
const dec = new TextDecoder();

const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** Escopo do AAD: "quote" (orçamentos) ou "proposal" (propostas). Mesmo id e campo em outro escopo não decifra. */
export type CryptoScope = "quote" | "proposal";
const aad = (id: string, field: string, scope: CryptoScope = "quote") => enc.encode(`${scope}:${id}:${field}`);

export const isEncrypted = (v: unknown) => typeof v === "string" && v.startsWith(PREFIX);

/** Chave a partir do secret (base64 de 32 bytes). Inválida ou ausente → null (quem chama falha fechado). */
export async function importQuotesKey(secret: string | undefined): Promise<CryptoKey | null> {
  if (!secret) return null;
  let raw: Uint8Array;
  try {
    raw = unb64(secret.trim());
  } catch {
    return null;
  }
  if (raw.length !== 32) return null;
  return crypto.subtle.importKey("raw", raw as BufferSource, "AES-GCM", false, ["encrypt", "decrypt"]);
}

/** Vazio continua vazio (não há o que proteger e o formulário tem muitos campos opcionais); já cifrado não cifra de novo. */
export async function encryptField(
  key: CryptoKey,
  id: string,
  field: string,
  value: string,
  scope: CryptoScope = "quote",
): Promise<string> {
  if (!value || isEncrypted(value)) return value;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad(id, field, scope) }, key, enc.encode(value));
  return `${PREFIX}${b64(iv)}.${b64(new Uint8Array(ct))}`;
}

/** Texto sem o prefixo (orçamento gravado antes da criptografia) volta como está. */
export async function decryptField(
  key: CryptoKey | null,
  id: string,
  field: string,
  value: string,
  scope: CryptoScope = "quote",
): Promise<string> {
  if (!isEncrypted(value)) return value;
  if (!key) return "🔒 (chave ausente)";
  try {
    const [iv, ct] = value.slice(PREFIX.length).split(".");
    const pt = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: unb64(iv) as BufferSource, additionalData: aad(id, field, scope) },
      key,
      unb64(ct) as BufferSource,
    );
    return dec.decode(pt);
  } catch {
    return "🔒 (não foi possível ler)";
  }
}

/** Cifra os campos sensíveis presentes em `row` (precisa do id). */
export async function encryptRow<T extends Record<string, unknown>>(key: CryptoKey, id: string, row: T): Promise<T> {
  const out: Record<string, unknown> = { ...row };
  for (const f of SENSITIVE) if (typeof out[f] === "string") out[f] = await encryptField(key, id, f, out[f] as string);
  return out as T;
}

/** Decifra os campos sensíveis presentes em `row` (que traz o id). */
export async function decryptRow<T extends { id: string }>(key: CryptoKey | null, row: T): Promise<T> {
  const out: Record<string, unknown> = { ...row };
  for (const f of SENSITIVE) if (typeof out[f] === "string") out[f] = await decryptField(key, row.id, f, out[f] as string);
  return out as T;
}

/** Foto do orçamento (bytes): iv(12) + cifra; AAD amarra ao orçamento e à posição. */
export const encryptBytes = (key: CryptoKey, id: string, n: number, bytes: Uint8Array) =>
  encryptBlob(key, "quote", id, `foto${n}`, bytes);

/** null se a chave não bate ou o arquivo foi trocado. */
export const decryptBytes = (key: CryptoKey, id: string, n: number, data: Uint8Array) =>
  decryptBlob(key, "quote", id, `foto${n}`, data);

/** Arquivo cifrado (iv(12) + cifra), AAD = escopo + id + nome do arquivo. */
export async function encryptBlob(
  key: CryptoKey,
  scope: CryptoScope,
  id: string,
  field: string,
  bytes: Uint8Array,
): Promise<Uint8Array> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad(id, field, scope) }, key, bytes as BufferSource),
  );
  const out = new Uint8Array(12 + ct.length);
  out.set(iv);
  out.set(ct, 12);
  return out;
}

export async function decryptBlob(
  key: CryptoKey,
  scope: CryptoScope,
  id: string,
  field: string,
  data: Uint8Array,
): Promise<Uint8Array | null> {
  try {
    return new Uint8Array(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: data.slice(0, 12), additionalData: aad(id, field, scope) },
        key,
        data.slice(12) as BufferSource,
      ),
    );
  } catch {
    return null;
  }
}
