import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { typeRedirects } from "./src/lib/catalog/types";

const nextConfig: NextConfig = {
  // Há um pnpm-lock.yaml acima da raiz: fixa a raiz do projeto.
  turbopack: { root: import.meta.dirname },
  // T10: next/image usa o loader próprio (R2 em /img/…, 480/960/1600), sem o otimizador do Next.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/images.ts",
    deviceSizes: [480, 960, 1600],
  },
  // Orçamento com até 5 fotos de 1 MB (lib/quotes/photos.ts) + campos.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  // Proposta pública (/proposta/<token>): fora do Google, sem cache e sem Referer (o token é a chave do link).
  headers: async () => [
    {
      source: "/proposta/:path*",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Cache-Control", value: "private, no-store" },
      ],
    },
  ],
  // T25: /catalogo?tipo=<Tipo> → 308 para a landing /catalogo/<slug>.
  redirects: async () => typeRedirects(),
};

export default nextConfig;

// Bindings (D1, R2) disponíveis no `next dev` via getCloudflareContext().
initOpenNextCloudflareForDev();
