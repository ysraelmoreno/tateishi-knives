import type { MetadataRoute } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { all } from "@/lib/db";
import { typeSlug } from "@/lib/catalog/types";
import { SITE_URL } from "@/lib/seo/meta";

// Estático; o painel revalida /sitemap.xml ao mudar facas (T14) e páginas (T19).
const STATIC_PAGES = [
  { path: "/", page: "home" },
  { path: "/catalogo", page: "catalogo" },
  { path: "/portfolio", page: "portfolio" },
  { path: "/cuteleiro", page: "cuteleiro" },
  { path: "/orcamento" },
  { path: "/privacidade" },
];

/** URL absoluta da foto na maior largura: seed (/fotos/x.jpg) direto; R2 → /img/fotos/<uuid>/1600.webp. */
function photoUrl(foto: string): string {
  if (foto.startsWith("/fotos/")) return SITE_URL + foto;
  const uuid = foto.match(/fotos\/([0-9a-f-]{36})/i)?.[1];
  return uuid ? `${SITE_URL}/img/fotos/${uuid}/1600.webp` : SITE_URL + foto;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { env } = await getCloudflareContext({ async: true });
  const [pages, knives] = await Promise.all([
    all<{ page: string; updated_at: string }>(
      env.DB,
      "SELECT page, updated_at FROM page_content WHERE state = 'published'",
    ),
    all<{ id: string; tipo: string; updated_at: string; fotos: string }>(
      env.DB,
      "SELECT id, tipo, updated_at, fotos FROM knives WHERE publicado = 1 ORDER BY ordem, id",
    ),
  ]);
  const pageDate = new Map(pages.map((p) => [p.page, p.updated_at]));
  // Página sem conteúdo publicado: data da faca mais recente (a home e o catálogo mostram as facas).
  const newest = knives.reduce((m, k) => (k.updated_at > m ? k.updated_at : m), "");
  const fallback = newest ? new Date(newest) : new Date();

  // Landings de tipo (T25): só tipos com alguma peça publicada (catálogo ou portfólio); data = a mais recente.
  const typeDate = new Map<string, string>();
  for (const k of knives) {
    const slug = typeSlug(k.tipo);
    if (slug && k.updated_at > (typeDate.get(slug) ?? "")) typeDate.set(slug, k.updated_at);
  }

  return [
    ...STATIC_PAGES.map(({ path, page }) => ({
      url: SITE_URL + path,
      lastModified: page && pageDate.has(page) ? new Date(pageDate.get(page)!) : fallback,
    })),
    ...[...typeDate].map(([slug, date]) => ({
      url: `${SITE_URL}/catalogo/${slug}`,
      lastModified: new Date(date),
    })),
    ...knives.map((k) => {
      let fotos: unknown = [];
      try {
        fotos = JSON.parse(k.fotos);
      } catch {}
      return {
        url: `${SITE_URL}/faca/${encodeURIComponent(k.id)}`,
        lastModified: new Date(k.updated_at),
        images: Array.isArray(fotos) ? fotos.filter((f) => typeof f === "string").map(photoUrl) : [],
      };
    }),
  ];
}
