#!/usr/bin/env node
// Gera o ADMIN_PASSWORD_HASH do painel. Uso: npm run hash-password (pede a senha sem mostrar na tela).
// Produção: npm run -s hash-password | npx wrangler secret put ADMIN_PASSWORD_HASH --name rafa-website
// Local: cole a saída no .dev.vars.
// Mesmo formato e iterações de src/lib/auth/password.ts.
import { createInterface } from "node:readline";

const ITERATIONS = 100_000;
const b64 = (bytes) => Buffer.from(bytes).toString("base64");

function ask(question) {
  return new Promise((resolve) => {
    // Pergunta vai para o stderr: o stdout tem só o hash, para poder ir direto no `| wrangler secret put`.
    const rl = createInterface({ input: process.stdin, output: process.stderr, terminal: true });
    rl._writeToOutput = (s) => {
      if (s.startsWith(question)) process.stderr.write(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stderr.write("\n");
      resolve(answer);
    });
  });
}

const password = process.stdin.isTTY
  ? await ask("Senha do painel: ")
  : (await new Response(process.stdin).text()).replace(/\r?\n$/, "");
if (password.length < 10) {
  console.error("Use pelo menos 10 caracteres.");
  process.exit(1);
}
const salt = crypto.getRandomValues(new Uint8Array(16));
const key = await crypto.subtle.importKey(
  "raw",
  new TextEncoder().encode(password),
  "PBKDF2",
  false,
  ["deriveBits"],
);
const bits = await crypto.subtle.deriveBits(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
  key,
  256,
);
console.log(`pbkdf2-sha256$${ITERATIONS}$${b64(salt)}$${b64(new Uint8Array(bits))}`);
