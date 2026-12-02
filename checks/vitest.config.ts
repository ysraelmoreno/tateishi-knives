// Testes de aceitação do loop Collie (Ondas 2–4). Fora do `npm run check`: só os checks do loop rodam isto.
// As tarefas NÃO podem alterar nada em checks/ (o check confere com git diff).
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) } },
  test: {
    globals: true,
    root: fileURLToPath(new URL("..", import.meta.url)),
    include: ["checks/**/*.test.ts", "checks/**/*.test.tsx"],
    environment: "node",
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
