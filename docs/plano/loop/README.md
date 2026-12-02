# Loop Collie — Ondas 2 a 4 (regras comuns a todas as specs)

Cada spec `Txx.md` desta pasta = a tarefa Txx de `docs/plano/PLANO.md` (Objetivo, Toca, SEO, Aceite) **mais** o
contrato que o check do loop testa. Leia a tarefa no PLANO inteira antes de começar; a spec só acrescenta.

Regras (valem para todas):
- Stack: Next.js **16.4.6 fixo** (não atualizar: 16.5 quebra no Worker), `@opennextjs/cloudflare`, D1, R2, zod 4.
- Não alterar `checks/**`, `package.json` (script `check`), `eslint.config.mjs`, `vitest.config.ts`. O check do loop
  confere `checks/` com `git diff`.
- Gate (roda depois do check, igual para todas): `npm run check && npx opennextjs-cloudflare build && bash checks/static.sh`.
  As páginas públicas continuam estáticas: nada de `connection()`/`cookies()`/`headers()`/`searchParams` no layout do
  site ou nas 4 páginas + `/faca/[id]`; draft mode só pela rota de prévia (PLANO §1).
- Testes de D1: sempre `openTestEnv()` de `src/test/d1.ts` (cópia isolada; senão SQLITE_BUSY). Cada tarefa deixa os
  próprios testes em `src/**` (o `npm run check` roda todos).
- A lista branca de estilos do page builder (`src/lib/pages/styles.ts`) é fronteira de segurança: não afrouxar.
  CSS de página sempre escopado em `[data-page=...]`.
- Server Actions: `"use server"`, **primeira linha de cada action exportada é `await requireAdmin()`** (`@/lib/auth/guard`),
  DB por `getDb()` (`@/lib/env`), revalidação por `revalidatePath` (`next/cache`). Um admin só.
- Confirmação sempre inline, nunca `confirm()`/`alert()`.
- Texto: português do Brasil; "faca de cozinha/churrasco artesanal"; nunca "arma", "tático", "combate", "defesa",
  "facão" (`FORBIDDEN_WORDS`). Sem pagamento online (interesse = 302 para o WhatsApp via `/api/interesse/[id]`).
  Fatos sobre o Rafael não confirmados: texto neutro, sem inventar. Oficina não recebe visitas (sem endereço).
- Protótipos: `docs/pages/admin/index.html` (painel e builder), `docs/pages/orcamento/index.html`,
  `docs/pages/opcao-2-washi/index.html` (contrato RT_HOME). Copiar visual e textos de lá.
- SEO: `docs/plano/SEO.md`; textos: `docs/plano/COPY.md`.
- Commit no fim com mensagem `feat(Txx): …`. Não fazer push.
