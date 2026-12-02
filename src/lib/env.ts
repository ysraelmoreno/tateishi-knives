import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Bindings (DB, MEDIA) e segredos do Worker. Tipos em cloudflare-env.d.ts (`npm run cf-typegen`).
 * Só funciona dentro de uma requisição (Server Component, Server Action, route handler).
 */
export function getEnv(): CloudflareEnv {
  return getCloudflareContext().env;
}

export function getDb(): D1Database {
  return getEnv().DB;
}
