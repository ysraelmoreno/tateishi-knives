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
  // T25: /catalogo?tipo=<Tipo> → 308 para a landing /catalogo/<slug>.
  redirects: async () => typeRedirects(),
};

export default nextConfig;

// Bindings (D1, R2) disponíveis no `next dev` via getCloudflareContext().
initOpenNextCloudflareForDev();
