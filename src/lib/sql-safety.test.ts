import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Guarda contra SQL injection: todo valor vai por `?` + bind. Interpolar `${…}` num SQL só é permitido
// para constantes do próprio código (listas de colunas, expressão de data, placeholders). Se este teste
// falhar, troque a interpolação por `?` e passe o valor no bind — não aumente a lista sem ter certeza de
// que o trecho nunca recebe dado de usuário.
const PERMITIDOS = new Set([
  "COLS", // colunas fixas (catalog/admin-repo, categorias)
  "LIST_COLS", // colunas da lista de orçamentos
  "touch", // "updated_at = strftime(...)"
  "SELECT", // SELECT fixo de catalog/queries
  "NOW", // strftime de pages/repo
  "DESDE", // janela de 30 dias do dashboard
  'values.map(() => "?").join(", ")', // placeholders do INSERT de facas
]);

const SQL = /\b(SELECT|INSERT|UPDATE|DELETE)\b[\s\S]*\b(FROM|INTO|SET|WHERE|VALUES)\b/;

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return arquivos(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
  });
}

describe("SQL só com parâmetros", () => {
  it("nenhum SQL interpola valor fora da lista de constantes", () => {
    const ruins: string[] = [];
    for (const f of arquivos("src")) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/`([^`]*)`/g)) {
        if (!SQL.test(m[1])) continue;
        for (const e of m[1].matchAll(/\$\{([^}]*(?:\}[^$`]*?)?)\}/g)) {
          const expr = e[1].trim();
          if (!PERMITIDOS.has(expr)) ruins.push(`${f}: \${${expr}}`);
        }
      }
    }
    expect(ruins).toEqual([]);
  });
});
