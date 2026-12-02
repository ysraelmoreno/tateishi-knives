import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/meta";

// SEO.md §4.4: /img/ e /_next/ ficam liberados (imagens e CSS precisam ser rastreáveis).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
