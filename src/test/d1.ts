import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { getPlatformProxy, unstable_readConfig } from "wrangler";

/**
 * D1/R2 locais para testes. As migrations são aplicadas em .wrangler/test pelo `pretest`/`pretest:db`;
 * cada arquivo de teste trabalha numa cópia própria desse estado. Os arquivos rodam em paralelo e cada
 * getPlatformProxy sobe um workerd: com o mesmo SQLite eles se travariam (SQLITE_BUSY) e veriam as
 * escritas uns dos outros.
 *
 * O proxy usa um config gerado só com os bindings de D1/R2 do wrangler.jsonc. Sem `assets`: o diretório
 * .open-next/assets some enquanto alguém roda um build, e o workerd dos testes não subia.
 */
export const TEST_PERSIST_DIR = ".wrangler/test";
const COPIES_DIR = ".wrangler/test-copies";

export async function openTestEnv() {
  // O wrangler grava registro de workers e logs em ~/Library/Preferences/.wrangler por padrão; em sandbox
  // (agentes do loop) isso dá EPERM e derruba o teste. Mantém tudo dentro do projeto.
  process.env.WRANGLER_REGISTRY_PATH ??= resolve(".wrangler/registry");
  process.env.WRANGLER_LOG_PATH ??= resolve(".wrangler/logs");
  await mkdir(COPIES_DIR, { recursive: true });
  const dir = resolve(await mkdtemp(join(COPIES_DIR, "run-")));
  await cp(join(TEST_PERSIST_DIR, "v3"), join(dir, "v3"), { recursive: true });

  const config = unstable_readConfig({ config: "wrangler.jsonc" });
  const configPath = join(dir, "wrangler.json");
  await writeFile(
    configPath,
    JSON.stringify({
      name: "rt-tests",
      compatibility_date: config.compatibility_date,
      compatibility_flags: config.compatibility_flags,
      d1_databases: config.d1_databases,
      r2_buckets: config.r2_buckets,
    }),
  );

  const proxy = await getPlatformProxy<CloudflareEnv>({
    configPath,
    persist: { path: join(dir, "v3") },
    remoteBindings: false,
  });
  return {
    env: proxy.env,
    db: proxy.env.DB,
    dispose: async () => {
      await proxy.dispose();
      await rm(dir, { recursive: true, force: true });
    },
  };
}
