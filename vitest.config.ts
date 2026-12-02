import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) };

// *.test.ts → node; *.test.tsx (componentes) → jsdom.
export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    globals: true,
    // Testes de D1 sobem um workerd por arquivo e fazem várias idas ao banco: com builds rodando em
    // paralelo na máquina, 5 s (padrão) não bastam.
    testTimeout: 30_000,
    hookTimeout: 60_000,
    projects: [
      {
        extends: true,
        test: { name: "node", environment: "node", include: ["src/**/*.test.ts"] },
      },
      {
        extends: true,
        test: { name: "jsdom", environment: "jsdom", include: ["src/**/*.test.tsx"] },
      },
    ],
  },
});
