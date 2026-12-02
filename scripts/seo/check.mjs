#!/usr/bin/env node
// npm run seo:check — verificação de SEO (docs/plano/SEO.md §10). Sem dependências: fetch + regex no nosso HTML.
// BASE_URL=http://localhost:8787 (padrão, `npm run preview`) ou https://tateishiknives.com. Erro → exit 1; aviso não falha.
// Com caminhos (`npm run seo:check -- / /privacidade`) confere só essas páginas (+ robots e sitemap), sem os casos fixos.
const BASE = (process.env.BASE_URL || "http://localhost:8787").replace(/\/$/, "");
const PROD = "https://tateishiknives.com";
const FORBIDDEN = ["arma", "tático", "combate", "defesa", "facão"]; // = FORBIDDEN_WORDS de src/lib/seo/meta.ts

let errors = 0;
let warnings = 0;
const err = (where, msg) => (errors++, console.log(`✗ ${where}: ${msg}`));
const warn = (where, msg) => (warnings++, console.log(`! ${where}: ${msg}`));

const toBase = (url) => url.replace(PROD, BASE);
const pathOf = (url) => new URL(url).pathname;
const get = (path, init) => fetch(BASE + path, { redirect: "manual", ...init });
const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1];
const metas = (html, key, value) =>
  [...html.matchAll(/<meta\s[^>]*>/gi)].map((m) => m[0]).filter((t) => attr(t, key) === value);
const metaContent = (html, key, value) => {
  const t = metas(html, key, value)[0];
  return t ? decode(attr(t, "content") ?? "") : undefined;
};
const visibleText = (html) =>
  decode(
    html
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " "),
  );

// 1. robots.txt
async function checkRobots() {
  const res = await get("/robots.txt");
  const txt = await res.text();
  if (res.status !== 200) return err("/robots.txt", `status ${res.status}`);
  for (const line of ["Disallow: /admin", "Disallow: /api/", `Sitemap: ${PROD}/sitemap.xml`])
    if (!txt.includes(line)) err("/robots.txt", `falta "${line}"`);
  if (/Disallow:\s*\/img/i.test(txt)) err("/robots.txt", "bloqueia /img/");
}

// 2. sitemap.xml
async function checkSitemap() {
  const res = await get("/sitemap.xml");
  const xml = await res.text();
  if (res.status !== 200 || !/<urlset[\s>]/.test(xml) || !xml.includes("</urlset>")) {
    err("/sitemap.xml", `inválido (status ${res.status})`);
    return [];
  }
  const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    loc: decode(m[1].match(/<loc>([^<]*)<\/loc>/)?.[1] ?? ""),
    lastmod: m[1].includes("<lastmod>"),
  }));
  if (!urls.length) err("/sitemap.xml", "sem URLs");
  for (const u of urls) {
    if (!u.loc.startsWith(`${PROD}/`)) err("/sitemap.xml", `URL fora de ${PROD}: ${u.loc}`);
    if (!u.lastmod) err("/sitemap.xml", `sem lastmod: ${u.loc}`);
  }
  return urls.map((u) => u.loc).filter((l) => l.startsWith(`${PROD}/`));
}

// 3 e 4. Cada página do sitemap
const seen = { title: new Map(), description: new Map() };
async function checkPage(prodUrl) {
  const path = pathOf(prodUrl);
  const res = await fetch(toBase(prodUrl), { redirect: "manual" });
  if (res.status !== 200) return err(path, `status ${res.status}`);
  const html = await res.text();
  if (!/<html[^>]*\slang="pt-BR"/i.test(html)) err(path, '<html lang="pt-BR"> ausente');

  const titles = [...html.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => decode(m[1]).trim());
  if (titles.length !== 1 || !titles[0]) err(path, `<title>: ${titles.length} (precisa de 1, não vazio)`);
  else {
    if (titles[0].length > 60) warn(path, `title com ${titles[0].length} caracteres (> 60)`);
    if (seen.title.has(titles[0])) err(path, `title duplicado com ${seen.title.get(titles[0])}`);
    seen.title.set(titles[0], path);
  }

  const desc = metaContent(html, "name", "description");
  if (!desc) err(path, "meta description ausente");
  else {
    if (desc.length < 70 || desc.length > 155) warn(path, `description com ${desc.length} caracteres (70–155)`);
    if (seen.description.has(desc)) err(path, `description duplicada com ${seen.description.get(desc)}`);
    seen.description.set(desc, path);
  }

  const h1 = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1 !== 1) err(path, `${h1} <h1> (precisa de exatamente 1)`);

  const canonical = [...html.matchAll(/<link\s[^>]*>/gi)]
    .map((m) => m[0])
    .find((t) => attr(t, "rel") === "canonical");
  const href = canonical && decode(attr(canonical, "href") ?? "");
  const expected = PROD + (path === "/" ? "" : path);
  if (!href) err(path, "canonical ausente");
  else if (href.replace(/\/$/, "") !== expected.replace(/\/$/, "")) err(path, `canonical ${href} ≠ ${expected}`);

  const robots = metaContent(html, "name", "robots") ?? "";
  if (/noindex/i.test(robots)) err(path, "noindex numa URL do sitemap");

  for (const p of ["og:title", "og:description"]) if (!metaContent(html, "property", p)) err(path, `${p} ausente`);
  const ogImage = metaContent(html, "property", "og:image");
  if (!ogImage || !/^https?:\/\//.test(ogImage)) err(path, `og:image ausente ou relativo (${ogImage ?? "—"})`);

  const noAlt = [...html.matchAll(/<img\s[^>]*>/gi)].filter((m) => !/\salt=/i.test(m[0])).length;
  if (noAlt) err(path, `${noAlt} <img> sem alt`);

  const graph = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const json = JSON.parse(m[1]);
      if (!json["@context"]) err(path, "JSON-LD sem @context");
      graph.push(...(json["@graph"] ?? [json]));
    } catch {
      err(path, "JSON-LD não faz JSON.parse");
    }
  }
  const types = graph.map((n) => n["@type"]);
  for (const t of ["Organization", "WebSite"]) if (!types.includes(t)) err(path, `JSON-LD sem ${t}`);
  if (path.startsWith("/faca/")) {
    if (!types.includes("BreadcrumbList")) err(path, "faca sem BreadcrumbList");
    const prod = graph.find((n) => n["@type"] === "Product");
    // Com Product, o Offer tem de ser válido. Sem Product, a faca deve dizer "sob consulta" (ou ser vendida).
    if (prod) {
      const o = prod.offers;
      if (!o || typeof o.price !== "number" || o.priceCurrency !== "BRL" || !/^https:\/\/schema\.org\//.test(o.availability ?? ""))
        err(path, "Product sem Offer válido (price numérico, BRL, availability schema.org)");
    } else if (!/sob consulta|vendida/i.test(visibleText(html))) warn(path, "sem Product e sem \"sob consulta\": a página mostra preço?");
  }
  if (/^\/catalogo\/[^/]+$/.test(path) && !types.includes("BreadcrumbList")) err(path, "landing sem BreadcrumbList");
  if (path === "/cuteleiro" && !types.includes("Person")) err(path, "cuteleiro sem Person");

  const text = visibleText(html).toLowerCase();
  for (const w of FORBIDDEN) if (new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "u").test(text)) warn(path, `palavra vetada: "${w}"`);
}

// 5. Casos fixos
async function checkFixed(sitemapUrls) {
  const r404 = await get("/faca/nao-existe");
  if (r404.status !== 404) err("/faca/nao-existe", `status ${r404.status} (esperado 404)`);

  const admin = await get("/admin");
  if (admin.status >= 300 && admin.status < 400) {
    const loc = admin.headers.get("location") ?? "";
    const login = await fetch(new URL(loc, BASE + "/"), { redirect: "manual" });
    const html = await login.text();
    if (!/noindex/i.test(metaContent(html, "name", "robots") ?? "") && !/noindex/i.test(login.headers.get("x-robots-tag") ?? ""))
      err("/admin", `redireciona para ${loc} sem noindex`);
  } else {
    const html = await admin.text();
    if (!/noindex/i.test(metaContent(html, "name", "robots") ?? "") && !/noindex/i.test(admin.headers.get("x-robots-tag") ?? ""))
      err("/admin", `status ${admin.status} sem noindex`);
  }

  if (sitemapUrls.some((u) => /\/catalogo\/gyuto$/.test(u))) {
    const r = await get("/catalogo?tipo=Gyuto");
    if (r.status !== 308 || !/\/catalogo\/gyuto$/.test(r.headers.get("location") ?? ""))
      err("/catalogo?tipo=Gyuto", `status ${r.status} → ${r.headers.get("location")} (esperado 308 /catalogo/gyuto)`);
  } else warn("/catalogo?tipo=Gyuto", "landings de tipo ainda não existem (T25): redirecionamento não conferido");

  const orc = await get("/orcamento?faca=x");
  if (orc.status === 200) {
    const html = await orc.text();
    const link = [...html.matchAll(/<link\s[^>]*>/gi)].map((m) => m[0]).find((t) => attr(t, "rel") === "canonical");
    if (attr(link ?? "", "href") !== `${PROD}/orcamento`) err("/orcamento?faca=x", "canonical ≠ /orcamento");
  } else warn("/orcamento?faca=x", `status ${orc.status} (página ainda não existe?)`);
}

try {
  await checkRobots();
  const all = await checkSitemap();
  const only = process.argv.slice(2);
  const urls = only.length ? only.map((p) => PROD + p) : all;
  for (const u of only) if (!all.includes(PROD + u)) err(u, "fora do sitemap");
  for (const u of urls) await checkPage(u);
  if (!only.length) await checkFixed(all);
  console.log(`\nseo:check ${BASE}: ${urls.length} páginas, ${errors} erro(s), ${warnings} aviso(s)`);
} catch (e) {
  err(BASE, `sem resposta (${e.cause?.code ?? e.message}). O preview está rodando?`);
}
process.exit(errors ? 1 : 0);
