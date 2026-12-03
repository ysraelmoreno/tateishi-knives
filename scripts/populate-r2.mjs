// Popula o cache incremental (R2) pela API do wrangler, sem o worker temporário do OpenNext.
// ponytail: contorna "TLS handshake failed" no populate do `opennextjs-cloudflare deploy`; volte ao comando padrão quando ele passar.
import { createHash } from "node:crypto";
import { globSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const base = ".open-next/cache";
for (const rel of globSync("**/*.cache", { cwd: base })) {
  const [buildId, ...parts] = rel.slice(0, -".cache".length).split(path.sep);
  const hash = createHash("sha256").update(`/${parts.join("/")}`).digest("hex");
  const key = `incremental-cache/${buildId}/${hash}.cache`;
  execFileSync("npx", ["wrangler", "r2", "object", "put", `rt-next-cache/${key}`, "--remote", "--file", path.join(base, rel)], { stdio: ["ignore", "ignore", "inherit"] });
  console.log("ok", rel);
}
