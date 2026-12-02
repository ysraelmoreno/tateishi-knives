# Plano de implementação — R. Tateishi — Cutelaria Artesanal

Data: 02/12/2026 (revisão 2: respostas do dono às perguntas abertas). Domínio: **https://tateishiknives.com** (já comprado pelo dono). Fonte da verdade visual e de comportamento: `docs/pages/*` (protótipos aprovados) e `docs/pages/CONTRATO.md`. Estratégia de SEO: `docs/plano/SEO.md` (critérios "SEO:" de cada tarefa vêm de lá; o terminal seo-tateishi revisa as entregas). Contrato do page builder: `window.RT_HOME` v2 em `docs/pages/opcao-2-washi/index.html` (validação de estilos, blocos e `aplicar`) e o editor em `docs/pages/admin/index.html`.

Decisões fixas (não reabrir): Next.js App Router + TypeScript na raiz; Cloudflare Workers via `@opennextjs/cloudflare`; D1 + R2; plano grátis; sem pagamento (interesse → WhatsApp); painel em `/admin` com login de **um único usuário** (sessão própria, sem tabela de usuários); Turnstile + limite por IP no formulário; fotos redimensionadas no upload + loader próprio (sem Cloudflare Images); page builder = JSON no D1 validado com zod no servidor, para **Home, Catálogo, Portfólio e O cuteleiro**; sem aviso automático de orçamento novo (o dono vê os novos no painel); telas em português, código em inglês.

---

## 1. Arquitetura (1 página)

### Pastas
```
/                         Next.js (raiz). docs/ fica como está (protótipos + plano).
migrations/               SQL do D1, numerado (0001_init.sql, 0002_seed.sql …)
public/fotos/             fotos de exemplo copiadas de docs/pages/assets/fotos (seed)
public/logo-claro.png     (logo-escuro.png NÃO entra na página: memória do projeto)
scripts/smoke/            scripts curl contra `npm run preview` (wrangler, porta 8787)
scripts/seo/check.mjs     `npm run seo:check` (T24; SEO.md §10)
src/
  app/
    (site)/layout.tsx     header + rodapé Washi
    (site)/page.tsx       home       ┐ as 4 páginas editáveis renderizam
    (site)/catalogo/page.tsx         │ <PageRenderer def=… content=… data=…/>
    (site)/portfolio/page.tsx        │
    (site)/cuteleiro/page.tsx        ┘
    (site)/catalogo/[tipo]/page.tsx   landing por tipo (T25)
    (site)/faca/[id]/page.tsx · orcamento/page.tsx (?faca=) · privacidade/page.tsx (fora do builder)
    admin/login/page.tsx
    admin/(painel)/layout.tsx         guarda de sessão + menu lateral
    admin/(painel)/page.tsx           Início (resumo)
    admin/(painel)/catalogo/…         lista · nova · [id]/editar (wizard)
    admin/(painel)/orcamentos/…       lista · [id]
    admin/(painel)/pagina/page.tsx    page builder (?p=home|catalogo|portfolio|cuteleiro; Básico | Avançado)
    api/interesse/[id]/route.ts       GET: grava interesse e 302 para wa.me
    api/admin/upload/route.ts         POST: foto já redimensionada → R2
    img/[...key]/route.ts             GET: serve objeto do R2 com cache imutável
    api/admin/preview/route.ts        GET: liga draftMode (com sessão) e redireciona para a página (T17)
    robots.ts · sitemap.ts
  components/site/        Header, Footer, KnifeCard, FloatWhatsApp…
  components/seo/         JsonLd.tsx, Breadcrumbs.tsx (T24)
  components/pages/       PageRenderer.tsx (genérico), blocks/*.tsx (blocos v2), PreviewBridge.tsx, edit-mode/*,
                          home/ catalogo/ portfolio/ cuteleiro/  → sections/*.tsx de cada página
  components/admin/       Shell, KnifeWizard/*, QuoteList…, builder/basic/*, builder/advanced/*
  lib/
    env.ts                getEnv(): { DB, MEDIA, segredos } via getCloudflareContext()
    db.ts                 helpers D1 (first/all/run tipados)
    catalog/              schema.ts (zod Knife), rules.ts (catálogo/portfólio/destaques), queries.ts, admin-repo.ts, upsert.ts
    quotes/               schema.ts (zod Quote), repo.ts, admin-repo.ts
    home/types.ts         formato v2 (criado na T04; vale para as 4 páginas; não renomear)
    pages/                schema.ts (zod v2 + sanitize), styles.ts (lista branca + buildCss), blocks.ts, repo.ts,
                          registry.ts (página → definição, rota, rótulo), <página>/definition.ts (seções, padrao, ordemPadrao)
    auth/                 password.ts (PBKDF2), session.ts (cookie assinado), guard.ts
    seo/                  meta.ts, jsonld.ts (T24), score.ts (T26): contrato em SEO.md §12
    rate-limit.ts · turnstile.ts · whatsapp.ts · images.ts (loader + chaves R2) · settings.ts
  styles/tokens.css       tokens Washi (cores, fontes, espaçamentos) · globals.css
```

### Rotas públicas
Editáveis pelo builder: `/`, `/catalogo`, `/portfolio`, `/cuteleiro`. Todas: `/` · `/catalogo` (filtros por query string, como no protótipo; lidos no cliente, canonical sem query) · `/catalogo/<tipo>` (landing por tipo, T25; `?tipo=` → 308) · `/faca/[id]` (o `?id=` do protótipo vira segmento) · `/portfolio` · `/cuteleiro` · `/orcamento?faca=<nome>` · `/privacidade`. Regras do CONTRATO: catálogo = `publicado && status !== 'vendida'`; portfólio = `publicado && (status === 'vendida' || portfolio)`; destaques = `publicado && destaque` (máx. 6).

### Esquema D1 (`migrations/0001_init.sql`)
| Tabela | Colunas |
|---|---|
| `knives` | `id TEXT PK` (slug), `nome`, `tipo` (CHECK na lista do contrato), `aco`, `comprimento_mm INT`, `hrc INT`, `cabo`, `preco INT NULL` (reais; NULL = "Sob consulta"), `status` CHECK(`disponivel`,`vendida`,`encomenda`), `publicado INT`, `destaque INT`, `portfolio INT`, `descricao`, `historia`, `ano INT`, `fotos TEXT` (JSON: array de chaves R2 ou `/fotos/…`; a 1ª é a capa), `posicao TEXT NULL` (object-position), `peso_g INT`, `espessura_mm REAL`, `chanfro`, `saya INT`, `ordem INT`, `created_at`, `updated_at` |
| `quotes` | `id TEXT PK` (uuid), `created_at`, `status` CHECK(`novo`,`respondido`,`fechado`,`perdido`) default `novo`, os 16 campos do formulário (`nome, whatsapp, email, cidade, uf, tipo, uso, comprimento, aco, cabo, personalizacao, faixa, prazo, referencias, mensagem, contato_pref`), `faca_ref TEXT NULL` (?faca=), `nota TEXT` (anotação do dono), `updated_at` |
| `interests` | `id INTEGER PK`, `knife_id TEXT` (sem FK: faca pode ser excluída), `origem TEXT` (`home`/`catalogo`/`tipo`/`faca`/`portfolio`/`cuteleiro`/`flutuante`/`rodape`/`outro`; texto livre, sem CHECK: lista validada no código da T09), `created_at`. Sem IP (LGPD: não precisa) |
| `images` | `id TEXT PK` (uuid), `alt`, `width INT`, `height INT`, `sizes TEXT` (JSON, ex. `[480,960,1600]`), `created_at` |
| `page_content` | `page TEXT`, `state TEXT` CHECK(`draft`,`published`), `json TEXT`, `updated_at`; PK(`page`,`state`). `page` ∈ `home`, `catalogo`, `portfolio`, `cuteleiro` (validado no zod; a coluna já existe na 0001, sem migration nova) |
| `settings` | `key TEXT PK`, `value TEXT` — ex. `whatsapp` (número com DDI, fonte única para todos os links wa.me) |
| `rate_limits` | `key TEXT` (ex. `quote:<hash ip>`, `login:<hash ip>`), `window_start INT`, `count INT`; PK(`key`,`window_start`) |

IPs só entram como `SHA-256(ip + RATE_LIMIT_SALT)`; linhas velhas são apagadas no próprio `hit()` (sem cron).

### Server Actions e rotas de API
- **Público:** `submitQuote(formData)` (Server Action: Turnstile → limite por IP → zod → insert); `GET /api/interesse/[id]?origem=` (insert em `interests` e 302 para `https://wa.me/<settings.whatsapp>?text=<mensagem com nome e link da faca>`; links com `rel="nofollow"`, `<a>` simples, nunca `next/link` para não haver prefetch; `/api/` bloqueado no robots).
- **Admin (todas chamam `requireAdmin()` na 1ª linha):** `login`, `logout`; catálogo `setKnifeStatus`, `togglePublished`, `toggleFeatured`, `duplicateKnife`, `deleteKnife`, `saveKnife` (criar/editar); orçamentos `setQuoteStatus`, `saveQuoteNote`; páginas `savePageDraft(page, json)`, `publishPage(page)`, `restorePageFactory(page)`; `saveSettings` (WhatsApp). `POST /api/admin/upload` (route handler, porque o arquivo passa do limite de corpo das Server Actions): sessão + `Origin` igual ao host.
- Server Actions já têm checagem de origem do Next (CSRF). Cada mutação chama `revalidatePath` das páginas públicas afetadas.

### Auth — recomendação: sessão própria (senha + cookie httpOnly)
Um único usuário (o dono), **confirmado**: sem tabela de usuários. `ADMIN_PASSWORD_HASH` (PBKDF2-SHA256, 210 mil iterações, WebCrypto, gerado por `npm run hash-password`) e `SESSION_SECRET` como **secrets do Worker**, nunca no repositório (`.dev.vars` local no `.gitignore`). Login bem-sucedido emite cookie `rt_session` = `exp.assinaturaHMAC`, `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7d`. Login limitado a 5 tentativas / 15 min por IP (`rate_limits`). Comparação em tempo constante. Logout apaga o cookie; trocar `SESSION_SECRET` derruba todas as sessões. Guarda em `admin/(painel)/layout.tsx` **e** em cada Server Action/route (layout sozinho não protege actions).
Por que não Cloudflare Access agora: exige domínio configurado e um "bypass" em dev, que é onde costuma nascer falha de segurança; a sessão própria é testável no `wrangler dev`. Access (grátis até 50 usuários) pode ser posto **na frente** depois, sem mudar código.

### Upload de fotos no R2
1. Admin escolhe a foto → no navegador, canvas gera WebP 0,82 em 3 larguras (480, 960, 1600; nunca amplia) — padrão já usado no protótipo.
2. `POST /api/admin/upload` (multipart): valida sessão, tipo (`image/webp`/`image/jpeg`, conferindo bytes mágicos), máx. 1,5 MB por arquivo, larguras permitidas; grava `fotos/<uuid>/<w>.webp` no bucket `MEDIA` e a linha em `images`; devolve `{ id, sizes, width, height }`.
3. `GET /img/fotos/<uuid>/<w>.webp` lê o R2 e responde com `Cache-Control: public, max-age=31536000, immutable` (chave nunca é reaproveitada).
4. `next/image` com `loader` próprio (`lib/images.ts`): `(src, width)` → `/img/fotos/<uuid>/<menor tamanho ≥ width>.webp`; caminhos `/fotos/…` (seed) passam direto. `images.unoptimized` desligado só para esse loader.
5. Excluir faca não apaga do R2 nesta fase (ver riscos).

### Page builder: salvar e renderizar
- **Formato** = RT_HOME v2, igual para as 4 páginas: `{ versao: 2, ordem: string[], ocultas: string[], valores: Record<key, string|lista>, estilos: Record<alvo, {desktop?, celular?}>, blocos: {id, tipo, campos}[] }`, gravado por `page`. Valores de fábrica (`padrao`) e `ordemPadrao` ficam no código, um arquivo por página (`lib/pages/<página>/definition.ts`), não no banco.
- **Definição de página** (`PageDefinition`): `{ page, rota, label, sections: [{ id, label, Component, fields: {key, label, tipo, padrao}[], fixa?: boolean }], ordemPadrao }`. Seção `fixa` (a que lista facas) pode ser movida e ter os textos editados, mas não ocultada nem excluída.
- **Renderer genérico** `PageRenderer({ def, content, data })`: aplica ordem, ocultas, valores, blocos e estilos; cada seção recebe `v(key)` (valor salvo ou de fábrica) e `data` (facas). **Os dados das facas continuam vindo do catálogo**, fora do builder: o builder controla textos, fotos, seções e blocos ao redor deles.
- **Seções por página:** home = hero, categorias, destaques (ocultável, como no protótipo), processo, sobre, galeria, guia, cta, rodape; catálogo = topo, grade+filtros (**fixa**), cta; portfólio = topo, lista de peças (**fixa**), cta; cuteleiro = as seções do protótipo `docs/pages/cuteleiro`. Os textos do rodapé (`rodape.*`) são editados só pela home, como no protótipo.
- **Salvar:** `savePageDraft(page, json)` → `PageContentSchema` (zod) → `sanitizePage()` (descarta em silêncio o que não estiver na lista branca, igual ao cliente: propriedades CSS fixas, regex por tipo, `KEY_RE`, `BLOCK_ID_RE`, tipos de bloco fixos, listas cortadas no máximo, vídeo só YouTube/Vimeo, `__proto__` recusado, tamanho total ≤ 256 KB) → upsert `draft` da página. `publishPage(page)` copia `draft` → `published` e chama `revalidatePath(rota)`. Restaurar original = apagar as duas linhas, com confirmação inline (nunca `confirm()`).
- **Diferença intencional do protótipo:** imagens não são mais dataURL. O servidor só aceita `/img/fotos/…`, `/fotos/…` ou `https://`; `background-image` só `url(/img/fotos/…)` ou `url(/fotos/…)`.
- **Renderizar:** cada página (Server Component) lê o seu `published`, roda `sanitizePage()` de novo (defesa em profundidade) e gera o CSS com `buildCss()` em `<style id="rt-estilos">` (`@media (max-width:640px)` para celular). Texto só como texto React (nunca `dangerouslySetInnerHTML`, `\n` → `<br>`).
- **Prévia:** o editor tem seletor de página (Home · Catálogo · Portfólio · O cuteleiro) e abre `/api/admin/preview?p=<página>` num iframe (exige sessão, liga o `draftMode()` do Next e redireciona para a rota; **não** usar `?preview=draft`: ler `searchParams` deixaria as páginas dinâmicas para todo visitante, SEO.md §6); só com `draftMode().isEnabled` **e** sessão admin a página lê o `draft` e monta o `PreviewBridge` (client, por `import()` dinâmico), que aceita `postMessage` `rt-home-preview` / `rt-home-modo` / `rt-home-selecionar` **somente** de `location.origin` e com formato validado pelo mesmo zod; o iframe devolve `rt-home-selecao` / `rt-home-edit` / `rt-home-acao`.
- Os nomes das mensagens continuam `rt-home-*` (compatível com o protótipo) e valem para todas as páginas.
- `lib/pages/styles.ts` e `lib/pages/schema.ts` são módulos puros compartilhados entre servidor e cliente (uma lista branca só).

### Carrinho (ponto de extensão)
Só um comentário em `components/site/KnifeCard.tsx` (T03) e `app/(site)/faca/[id]/page.tsx`: `// cart: fase 2 troca o link de interesse por "Comprar" (checkout de terceiros)`. Nenhum código.

---

## 2. Regras para os terminais
- Cada tarefa só edita os arquivos listados em "Toca". Precisa de outro? Pede ao Main.
- Dependências npm só na T01 (`zod`, `@opennextjs/cloudflare`, `wrangler`, `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `jsdom`, `eslint`, `prettier`). Nova dependência = pedir ao Main.
- Migrations têm número reservado por tarefa (abaixo). Ninguém edita migration já mesclada.
- Toda regra de negócio ou validação nova sai com teste Vitest (`src/**/*.test.ts`). `npm test -- <nome>` filtra pelo nome do arquivo.
- Comando padrão de verificação de qualquer tarefa inclui `npm run check` (= `tsc --noEmit && eslint . && vitest run`).
- Nada de segredo em arquivo versionado. `.dev.vars` (local) e `.dev.vars.example` (sem valores reais).
- Visual: copiar do protótipo correspondente; textos em português iguais aos do protótipo.
- SEO (rev. 3, terminal seo-tateishi): cada tarefa abaixo pode ter uma linha **SEO:** com critérios extras de aceite; vale como parte do Aceite. Toda página pública nova passa no `npm run seo:check` (com `npm run preview` rodando) a partir da mesclagem da T24.
- T01–T04 estão em execução e não mudaram nesta revisão. O arquivo `lib/home/types.ts` (T04) é o formato de todas as páginas; nenhuma tarefa o renomeia.

---

## 3. Tarefas

### Onda 0 — Fundação (1 terminal, sequencial)

**T01 — Scaffold Next.js + OpenNext + qualidade**
- Objetivo: projeto Next 15 (App Router, TS strict, `src/`) na raiz, rodando em `next dev` e em `opennextjs-cloudflare preview`; ESLint + Prettier; Vitest (node + jsdom); scripts `dev`, `build`, `preview`, `deploy`, `typecheck`, `lint`, `test`, `check`, `cf-typegen`.
- Toca: `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `open-next.config.ts`, `wrangler.jsonc` (nome, `compatibility_date`, `nodejs_compat`, assets), `eslint.config.mjs`, `.prettierrc`, `vitest.config.ts`, `.gitignore`, `.dev.vars.example`, `src/app/layout.tsx`, `src/app/page.tsx` (provisório), `src/lib/smoke.test.ts`.
- Depende de: —
- Aceite: `npm run check` verde; `npm run preview` serve `/` com 200; `.dev.vars` e `.wrangler/` no `.gitignore`; `git init` feito com primeiro commit.
- Verificação: `npm run check && npm run build && (npm run preview & sleep 25; curl -fsS -o /dev/null -w '%{http_code}\n' http://localhost:8787/; kill %1)`

**T02 — D1 + R2 locais, migrations e seed**
- Objetivo: bindings `DB` (D1 `rt-db`) e `MEDIA` (R2 `rt-media`) no `wrangler.jsonc`; `migrations/0001_init.sql` com o esquema da seção 1; `0002_seed.sql` com as 15 facas de `docs/pages/assets/catalogo.js` (fotos → `/fotos/<arquivo>`) e `settings.whatsapp`; copiar fotos para `public/fotos/`; `lib/env.ts` (tipos do `cloudflare-env.d.ts` via `cf-typegen`) e `lib/db.ts`; harness de teste com `getPlatformProxy` (persistência em `.wrangler/test`, migrations aplicadas no `pretest:db`).
- Toca: `wrangler.jsonc` (bindings), `migrations/0001_init.sql`, `migrations/0002_seed.sql`, `public/fotos/*`, `src/lib/env.ts`, `src/lib/db.ts`, `src/test/d1.ts`, `src/lib/db.test.ts`, `package.json` (scripts `db:migrate:local`, `test:db`), `cloudflare-env.d.ts`.
- Depende de: T01
- Aceite: `npm run db:migrate:local` cria as tabelas; `SELECT count(*) FROM knives` = 15; CHECKs recusam `status='x'`; teste lê o D1 local.
- Verificação: `npm run db:migrate:local && npx wrangler d1 execute rt-db --local --command "select count(*) n from knives" | grep -q 15 && npm run test:db -- db`

**T03 — Tokens Washi + layout do site**
- Objetivo: `styles/tokens.css` com as variáveis da Washi (cores, `--serif` Shippori Mincho, `--sans` Manrope via `next/font`, espaços, sombras) e `globals.css` (reset, `.wrap`, `.btn`, `.rv` com revelação que não esconde conteúdo sem JS); `Header` (menu Início · Catálogo · Portfólio · O cuteleiro · Orçamento, botão "Encomendar", `aria-current="page"`, menu mobile com Esc) e `Footer`; botão flutuante do WhatsApp; `KnifeCard` (usado na home e no catálogo); `(site)/layout.tsx`.
- Toca: `src/styles/*`, `src/components/site/Header.tsx`, `Footer.tsx`, `FloatWhatsApp.tsx`, `KnifeCard.tsx` (card do protótipo; recebe `href` de interesse por prop, sem ler o banco), `src/app/(site)/layout.tsx`, `public/logo-claro.png`, `src/components/site/Header.test.tsx`.
- Depende de: T01
- Aceite: visual igual ao de `docs/pages/opcao-2-washi/index.html` no header/rodapé (desktop e 390px); item atual com `aria-current`; teste do menu (abre/fecha, Esc).
- Verificação: `npm run check && npm test -- Header`

**T04 — Tipos e regras compartilhados (catálogo, orçamento, WhatsApp, tipos do RT_HOME)**
- Objetivo: zod `KnifeSchema` e `QuoteInputSchema` (limites do formulário: nome 2–80, WhatsApp `(DD) 9XXXX-XXXX`, cidade ≤ 60, UF da lista, personalização ≤ 60, mensagem ≤ 1000, enums de tipo/uso/faixa/prazo/contato iguais ao protótipo, `lgpd` obrigatório); `catalog/rules.ts` (catálogo, portfólio, destaques, filtros e ordenação do protótipo); `catalog/queries.ts` (leitura pública: `listCatalog`, `getKnife`, `listPortfolio`, `listFeatured`); `whatsapp.ts` (`waLink(numero, texto)`, `interestHref(knife, origem)`, `quoteWaText(quote)`); `settings.ts` (`getWhatsapp`); `home/types.ts` (tipos TS do formato v2, `KEY_RE`, `BLOCK_ID_RE`).
- Toca: `src/lib/catalog/schema.ts`, `rules.ts`, `queries.ts`, `src/lib/quotes/schema.ts`, `src/lib/whatsapp.ts`, `src/lib/settings.ts`, `src/lib/home/types.ts` e os `*.test.ts` desses.
- Depende de: T02
- Aceite: testes cobrem as 3 regras do CONTRATO (inclui vendida fora do catálogo, `portfolio:true` no portfólio), filtros, mensagem do WhatsApp com caracteres especiais codificados, recusa de cada campo inválido do orçamento.
- Verificação: `npm run check && npm run test:db -- catalog quotes whatsapp`

### Onda 1 — Front público + núcleo do back (4 terminais)

| Terminal | Papel | Tarefas |
|---|---|---|
| F1 | front | T05 → T24 |
| F2 | front | T06 → T07 |
| B1 | back | T08 → T10 |
| B2 | back | T11 → T09 |

**T05 — Renderer genérico + Home**
- Objetivo: tipo `PageDefinition` e `PageRenderer({ def, content, data })` genérico, aplicando `ordem`, `ocultas` (exceto seções `fixa`) e `valores` (estilos e blocos chegam na T17); portar as seções de `opcao-2-washi` para `components/pages/home/sections/*` (uma por `data-section`), cada campo lido por `v(key)`; `lib/pages/home/definition.ts` com `padrao` de cada key e `ordemPadrao` (mesmas keys do protótipo); destaques com `KnifeCard` via `data` (link de interesse via `interestHref`, "Encomendar parecida" → `/orcamento?faca=`). Nesta onda as páginas renderizam com `content={null}` (fábrica); a leitura do D1 entra na T17.
- Toca: `src/lib/pages/definition.ts` (tipo), `src/components/pages/PageRenderer.tsx`, `src/components/pages/home/*`, `src/lib/pages/home/definition.ts`, `src/app/(site)/page.tsx`, `src/components/pages/PageRenderer.test.tsx`.
- Depende de: Onda 0
- Aceite: home igual ao protótipo sem conteúdo salvo; teste: `ordem` reordena, `ocultas` esconde (e não esconde seção `fixa`), valor salvo substitui o de fábrica, valor com `<script>` aparece como texto; a definição da home tem as mesmas keys do `schema()` do protótipo (lista conferida no teste).
- Verificação: `npm run check && npm test -- PageRenderer && curl -fsS http://localhost:8787/ | grep -q 'data-section="hero"'` (com `npm run preview` rodando)
- SEO: a seção `hero` (contém o único `<h1>`) vira `fixa`; a definição tem `seo: { title, description }` de fábrica (textos de SEO.md §4.2) e as chaves `seo.title`, `seo.description`, `seo.image` não são seções (o `PageRenderer` as ignora); `generateMetadata` da home usa `pageMetadata()` (SEO.md §12); imagem do hero com `preload` e `width`/`height`; itens de **categorias** e do **guia** linkam para `/catalogo/<tipo>`; teste: a home renderiza exatamente 1 `<h1>`.
- Nota para T06/T07: o tipo `PageDefinition` e o `PageRenderer` são da T05. Até a mesclagem, T06/T07 importam de `@/lib/pages/definition` e `@/components/pages/PageRenderer` assumindo a assinatura acima (o Main mescla a T05 primeiro). Do mesmo jeito, importam `@/lib/seo/*` e `@/components/seo/*` (T24) pela assinatura de `docs/plano/SEO.md` §12.

**T06 — Catálogo (editável) e página da faca**
- Objetivo: `/catalogo` como página do builder: `lib/pages/catalogo/definition.ts` + `components/pages/catalogo/sections/*` (topo com textos/foto, grade+filtros **fixa** com os filtros e a ordenação do protótipo via query string, drawer no celular, estado vazio; CTA), renderizada pelo `PageRenderer` com as facas em `data`; e `/faca/[id]` (fora do builder) (galeria, especificações, "Consultar no WhatsApp" pelo link de interesse, "Encomendar parecida", 404 para inexistente ou não publicada; `generateMetadata`).
- Toca: `src/app/(site)/catalogo/*`, `src/app/(site)/faca/*`, `src/components/pages/catalogo/*`, `src/lib/pages/catalogo/definition.ts`, `src/components/catalog/*` (galeria e specs da faca).
- Depende de: Onda 0, T05 (tipo e renderer)
- Aceite: textos do topo e do CTA vêm de `v(key)` com padrão igual ao protótipo; vendidas não aparecem; filtro por tipo funciona sem JS (link) e com JS; `/faca/nao-existe` → 404; botão WhatsApp aponta para `/api/interesse/<id>?origem=faca`.
- SEO: `/catalogo` e `/faca/[id]` estáticas (`generateStaticParams` das publicadas; nenhum `searchParams` no Server Component: filtros secundários lidos no cliente); `topo` do catálogo `fixa` (1 `<h1>`); chips de tipo são `<a href="/catalogo/<slug>">`; canonical sem query; faca: `generateMetadata` com `knifeTitle`/`knifeDescription`, OG = `og.jpg` da capa (ou a capa), `Breadcrumbs` (à venda: Início › Catálogo › Tipo › Nome; vendida: Início › Portfólio › Nome), JSON-LD `product()` (só com preço; `disponivel`→InStock, `encomenda`→MadeToOrder, `vendida`→SoldOut), vendida publicada responde 200 com "Encomende uma parecida", "Outras facas <tipo>" (até 3), capa com `preload`, `alt` em toda foto.
- Verificação: `npm run check && bash scripts/smoke/t06.sh` (curl: `/catalogo` 200 sem "Gyuto Ishi", `/faca/gyuto-kiri-210` 200, `/faca/x` 404) `&& npm run seo:check` (depois da T24)

**T07 — Portfólio e O cuteleiro (editáveis)**
- Objetivo: portar `docs/pages/portfolio` e `docs/pages/cuteleiro` como páginas do builder: `lib/pages/{portfolio,cuteleiro}/definition.ts` e `components/pages/{portfolio,cuteleiro}/sections/*` (uma seção por bloco visual do protótipo; textos e fotos viram campos com `padrao` igual ao protótipo); a lista de peças do portfólio (história de cada faca) é seção **fixa** alimentada por `data`.
- Toca: `src/app/(site)/portfolio/*`, `src/app/(site)/cuteleiro/*`, `src/components/pages/portfolio/*`, `src/components/pages/cuteleiro/*`, `src/lib/pages/portfolio/definition.ts`, `src/lib/pages/cuteleiro/definition.ts`, testes.
- Depende de: Onda 0, T05
- Aceite: as duas páginas iguais aos protótipos sem conteúdo salvo; portfólio mostra vendidas e `portfolio:true`; teste: valor salvo troca um texto do cuteleiro; keys únicas dentro de cada página.
- SEO: seções de topo `fixa` (1 `<h1>` por página); `generateMetadata` com `pageMetadata()` e os textos de SEO.md §4.2; `/cuteleiro` com JSON-LD `AboutPage` + `person()`; cada peça do portfólio linka para `/faca/<id>`; links de WhatsApp via `/api/interesse/...?origem=portfolio|cuteleiro`.
- Verificação: `npm run check && npm test -- definition && bash scripts/smoke/t07.sh && npm run seo:check` (depois da T24)

**T24 — Privacidade e SEO base (tateishiknives.com)**
- Objetivo: `/privacidade` (política curta: dados do orçamento só para responder, pedido de exclusão pelo WhatsApp), `metadataBase = new URL('https://tateishiknives.com')`, `title.template` `'%s | R. Tateishi'`, Open Graph/Twitter padrão (`/og-padrao.jpg` 1200×630, `locale pt_BR`), `robots.ts` (bloqueia `/admin` e `/api/`, não bloqueia `/img/`, aponta o sitemap), `sitemap.ts` (4 páginas editáveis, orçamento, privacidade, facas publicadas e, quando existirem, landings de tipo com peça; `lastModified` de `updated_at`; `images` das facas; base `https://tateishiknives.com`); `lib/seo/meta.ts` e `lib/seo/jsonld.ts` + `components/seo/JsonLd.tsx` e `Breadcrumbs.tsx` (contrato em SEO.md §12); JSON-LD `organization()` + `website()` no `(site)/layout.tsx` (**`Organization` definitivo, sem `LocalBusiness`**: a oficina não recebe visitas; sem endereço de rua); **tirar o `connection()` do `(site)/layout.tsx`**: flutuante e rodapé passam a usar `/api/interesse/geral?origem=flutuante|rodape` (o layout não lê mais o D1, páginas podem ser estáticas); cache do OpenNext para páginas estáticas com revalidação sob demanda (`incrementalCache` R2, `tagCache` D1, cache interception; sem fila); beacon do Cloudflare Web Analytics só se `NEXT_PUBLIC_CF_BEACON_TOKEN` existir; `scripts/seo/check.mjs` (SEO.md §10) e script `seo:check` no `package.json`.
- Toca: `src/app/(site)/privacidade/*`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/layout.tsx` (só `metadata`/`metadataBase`), `src/app/(site)/layout.tsx` (JsonLd, beacon, href do WhatsApp; sem `connection()`), `src/lib/seo/meta.ts`, `src/lib/seo/jsonld.ts`, `src/components/seo/*`, `public/og-padrao.jpg`, `open-next.config.ts` (bloco de cache), `wrangler.jsonc` (bindings do cache), `package.json` (só o script `seo:check`), `scripts/seo/check.mjs`, `scripts/smoke/t24.sh`, testes de `lib/seo`.
- Depende de: Onda 0; T09 (rota `geral`; até a mesclagem o link aponta para ela assumindo o contrato da T09)
- Aceite: sitemap só com URLs `https://tateishiknives.com/...` e `/faca/<id>` só das publicadas; robots com `Disallow: /admin` e `Sitemap: https://tateishiknives.com/sitemap.xml`; `JsonLd` escapa `<` (teste com nome de faca contendo `</script>`); `product()` devolve `null` sem preço e o `availability` certo por status; `fitTitle`/`fitDescription` respeitam 60/155; no `npm run build` as rotas públicas sem parâmetro saem estáticas (não `ƒ`); `seo:check` verde em `/`.
- Verificação: `npm run check && npm test -- seo && bash scripts/smoke/t24.sh && npm run seo:check` (com `npm run preview` rodando)

**T08 — Auth do painel + limitador por IP**
- Objetivo: `lib/rate-limit.ts` (`hit(db, key, limite, janelaSeg)` com IP em hash e limpeza das janelas velhas); `lib/auth/password.ts` (PBKDF2 hash/verify), `session.ts` (assinar/verificar cookie, expiração), `guard.ts` (`requireAdmin()` para layout, actions e routes; redireciona para `/admin/login`); página `/admin/login` (visual do painel) com actions `login`/`logout`; script `npm run hash-password`; `admin/(painel)/layout.tsx` mínimo só com a guarda.
- Toca: `src/lib/rate-limit.ts`, `src/lib/auth/*`, `src/app/admin/login/*`, `src/app/admin/(painel)/layout.tsx`, `scripts/hash-password.mjs`, testes desses, `.dev.vars.example` (chaves `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `RATE_LIMIT_SALT`).
- Depende de: Onda 0
- Aceite: testes de senha certa/errada, cookie adulterado/expirado recusado, 6ª tentativa em 15 min bloqueada, janela vira e libera; `/admin` sem cookie → 307 para `/admin/login`.
- Verificação: `npm run check && npm run test:db -- auth rate-limit && bash scripts/smoke/t08.sh`

**T09 — Interesse no WhatsApp**
- Objetivo: `GET /api/interesse/[id]?origem=` grava em `interests` e responde 302 para o wa.me com a mensagem "Olá! Tenho interesse na faca <nome>. <url>"; faca inexistente → 302 para o WhatsApp genérico (nunca erro para o cliente); `id` = `geral` → mensagem genérica ("Olá! Vim pelo site."), sem faca; `origem` ∈ `home`, `catalogo`, `tipo`, `faca`, `portfolio`, `cuteleiro`, `flutuante`, `rodape` (fora da lista vira `outro`); `Cache-Control: no-store`; `X-Robots-Tag: noindex`.
- Toca: `src/app/api/interesse/*`, `src/lib/interests.ts` (+ teste).
- Depende de: T04
- Aceite: cada GET cria 1 linha; `Location` contém o número de `settings` e o nome codificado.
- Verificação: `npm run check && bash scripts/smoke/t09.sh` (curl `-o /dev/null -w '%{redirect_url}'` + contagem no D1 local)

**T10 — Fotos: upload no R2, serviço e loader**
- Objetivo: `POST /api/admin/upload` e `GET /img/[...key]` conforme a seção 1; `lib/images.ts` (loader do `next/image`, `resizeInBrowser(file) → Blob[]` com canvas, validação de bytes mágicos); `next.config.ts` só no bloco `images` (único trecho deste arquivo que a tarefa pode mudar).
- Toca: `src/app/api/admin/upload/*`, `src/app/img/*`, `src/lib/images.ts`, `next.config.ts` (bloco `images`), testes.
- Depende de: T08 (mesmo terminal, logo depois)
- SEO: o upload aceita também a variante `og` (JPEG 1200×630, gravada como `fotos/<uuid>/og.jpg`) gerada no navegador por `resizeInBrowser(file, { og: true })` (recorte central; sem `next/og`, SEO.md §4.3); `images.alt` gravado.
- Aceite: sem sessão → 401; `Origin` diferente → 403; PNG renomeado para .webp → 415; 2 MB → 413; upload válido grava 3 objetos e 1 linha; GET devolve `immutable`; loader escolhe a largura certa.
- Verificação: `npm run check && npm test -- images && bash scripts/smoke/t10.sh`

**T11 — RT_HOME v2 no servidor, por página: schema, lista branca, CSS e repositório**
- Objetivo: `lib/pages/schema.ts` (`PageId` = `home|catalogo|portfolio|cuteleiro`, zod do formato v2 + `sanitizePage`), `styles.ts` (porte fiel de `PROPS`, `FONTES`, `COR`, `MED`… do protótipo + `buildCss`), `blocks.ts` (TIPOS com campos, máximos e `videoEmbed`), `repo.ts` (`getPage(page, state)`, `saveDraft(page, …)`, `publish(page)`, `restoreFactory(page)`). Regras de imagem da seção 1. Usa os tipos de `lib/home/types.ts` (T04).
- Toca: `src/lib/pages/schema.ts`, `styles.ts`, `blocks.ts`, `repo.ts` e testes.
- Depende de: T04
- Aceite: testes com tabela de casos maliciosos (`expression()`, `url(javascript:)`, `}` para fugir do seletor, `data:image/svg+xml`, `../` em `url`, `__proto__` em key, bloco de tipo desconhecido, vídeo de outro domínio, payload > 256 KB, `page` desconhecida) todos descartados; salvar `catalogo` não altera `home`; casos válidos do protótipo mantidos; `buildCss` gera `@media (max-width:640px)` só quando há celular; chaves `seo.title` (≤ 70), `seo.description` (≤ 170) e `seo.image` (mesma regra de imagem) são mantidas em qualquer página e cortadas no máximo.
- Verificação: `npm run check && npm run test:db -- pages`

### Onda 2 — Admin, orçamento e landings por tipo (4 terminais)

| Terminal | Papel | Tarefas |
|---|---|---|
| A1 | front | T13 → T16 |
| A2 | back + front | T14 |
| A3 | front | T15 → T25 |
| B1 | back | T12 |

**T12 — Formulário de orçamento (público)**
- Objetivo: `/orcamento` com as etapas do protótipo, `?faca=` preenchendo a referência, Turnstile (widget por script oficial, sem lib), action `submitQuote`: Turnstile (`siteverify` com `TURNSTILE_SECRET_KEY`) → `hit('quote:'+ip, 5, 3600)` → `QuoteInputSchema` → insert; tela de sucesso com resumo e link do WhatsApp (`quoteWaText`). Campo de fotos de referência vira "Tenho fotos para enviar pelo WhatsApp" (sem upload público).
- Toca: `src/app/(site)/orcamento/*`, `src/lib/turnstile.ts`, `src/lib/quotes/repo.ts`, testes, `.dev.vars.example` (chaves de teste do Turnstile).
- Depende de: T08 (rate-limit), T04
- SEO: `/orcamento` indexável com `pageMetadata()` (SEO.md §4.2), canonical `/orcamento` mesmo com `?faca=`; script do Turnstile só nesta rota.
- Aceite: token Turnstile inválido → erro amigável, nada gravado; 6º envio na hora → "muitos pedidos, tente mais tarde"; campos inválidos voltam com mensagem por campo; envio válido cria `quotes` com `status='novo'`.
- Verificação: `npm run check && npm run test:db -- quotes turnstile && bash scripts/smoke/t12.sh` (usa a chave de teste `1x0000000000000000000000000000000AA` / segredo que sempre passa e o que sempre falha)

**T13 — Shell do painel e Início**
- Objetivo: layout do admin igual ao protótipo (menu lateral: Início, Catálogo, Orçamentos, Página; topo com título; toast; celular), Início com saudação, contagens (publicadas, rascunhos, orçamentos novos, interesses dos últimos 30 dias por faca), "Rascunhos para terminar" e "Últimos orçamentos"; configuração do WhatsApp (`saveSettings`, valida DDI + número).
- Toca: `src/app/admin/(painel)/layout.tsx` (só o visual, mantendo a guarda da T08), `src/app/admin/(painel)/page.tsx`, `src/components/admin/Shell*.tsx`, `src/components/admin/Toast.tsx`, `src/app/admin/(painel)/actions/settings.ts`.
- Depende de: T08
- SEO: interesses dos últimos 30 dias também por `origem` (é a métrica de conversão, SEO.md §9).
- Aceite: contagens batem com o D1 local; número inválido recusado no servidor.
- Verificação: `npm run check && npm test -- settings && bash scripts/smoke/admin-login.sh /admin`

**T14 — Catálogo do painel (lista e ações)**
- Objetivo: lista com busca, filtros e selos do protótipo; ações publicar/despublicar, destaque, marcar vendida (com a pergunta inline "Quer contar a história dela no portfólio?"), duplicar, excluir (confirmação inline), "Ver no site".
- Toca: `src/app/admin/(painel)/catalogo/page.tsx`, `src/app/admin/(painel)/catalogo/actions.ts`, `src/lib/catalog/admin-repo.ts`, `src/components/admin/catalog/*` (exceto `KnifeWizard`), testes.
- Depende de: T08, T04
- Aceite: cada ação muda o D1 e revalida `/`, `/catalogo`, `/catalogo/<tipo>`, `/portfolio`, `/faca/<id>` e `/sitemap.xml`; duplicar gera slug único (`-copia`, `-copia-2`); action sem sessão → recusada.
- Verificação: `npm run check && npm run test:db -- admin-repo`

**T15 — Wizard Nova/Editar faca**
- Objetivo: wizard do protótipo (O essencial → Fotos da faca → Venda e publicação, mais "Mais detalhes": história, ano, portfólio, detalhes), slug gerado do nome, aço fora da lista aceito como texto livre (limitação conhecida do protótipo: não tratar como bug), fotos com `resizeInBrowser` + upload (T10), reordenar e escolher capa, `saveKnife` com `KnifeSchema` no servidor.
- Toca: `src/app/admin/(painel)/catalogo/nova/*`, `src/app/admin/(painel)/catalogo/[id]/*`, `src/components/admin/KnifeWizard/*`, `src/lib/catalog/upsert.ts`, testes.
- Depende de: T10, T04
- SEO: slug editável só até a 1ª publicação, depois travado com a frase "o endereço não muda depois de publicada" (sem tabela de redirecionamento); alt por foto com padrão "{nome}, faca {tipo} artesanal — foto {n}"; ao escolher a capa, gera e envia a variante `og` (T10).
- Aceite: criar e editar refletem no site; preço vazio = "Sob consulta"; slug repetido recusado com mensagem; foto que falha no upload não salva URL quebrada.
- Verificação: `npm run check && npm run test:db -- upsert && npm test -- KnifeWizard`

**T25 — Landing por tipo `/catalogo/<tipo>`**
- Objetivo: página estática por tipo (`gyuto`, `santoku`, `nakiri`, `petty`, `bunka`, `kiritsuke`, `yanagiba`, `churrasco`, `campo`; "Sob encomenda" não tem landing) com `<h1>` "Faca {Tipo} artesanal", texto de introdução (≥ 150 palavras; padrão vem do guia da home + texto do SEO, sobrescrito por `settings['tipo.<slug>']` se existir), grade com `KnifeCard` das facas do tipo à venda/encomenda, faixa "Já entregues" com as vendidas do tipo (links para `/faca/<id>`), link para o guia quando houver, CTA de orçamento; `Breadcrumbs` (Início › Catálogo › Tipo); `generateMetadata` (SEO.md §4.2); tipo sem nenhuma peça → `noindex` e fora do sitemap; `?tipo=<Tipo>` em `/catalogo` → 308 para a landing (`redirects` no `next.config.ts`, uma regra por tipo); links das landings no rodapé.
- Toca: `src/app/(site)/catalogo/[tipo]/*`, `src/lib/catalog/types.ts` (slug ↔ tipo, textos de fábrica, `getTypeContent(db, slug)`), `src/components/catalog/TypeIntro.tsx`, `src/app/sitemap.ts` (só acrescentar as landings), `next.config.ts` (só o bloco `redirects`), `src/components/site/Footer.tsx` (só a lista de links de tipo), `scripts/smoke/t25.sh`, testes.
- Depende de: T06 (catálogo e componentes), T24 (`lib/seo`)
- Aceite: `/catalogo/gyuto` 200 com 1 `<h1>`, só gyutos e canonical próprio; `/catalogo/xyz` 404; `/catalogo?tipo=Gyuto` → 308; landing sem peça tem `noindex` e não está no sitemap; texto salvo em `settings` substitui o de fábrica; texto com `<script>` aparece como texto.
- Verificação: `npm run check && npm test -- types && bash scripts/smoke/t25.sh && npm run seo:check`

**T16 — Orçamentos do painel**
- Objetivo: lista com filtros por status (Novo, Respondido, Fechado, Perdido) e contagens, detalhe com os 16 campos em 2 colunas, botão "Responder no WhatsApp" (número do cliente), mudar status, nota interna.
- Toca: `src/app/admin/(painel)/orcamentos/*`, `src/lib/quotes/admin-repo.ts`, `src/components/admin/quotes/*`, testes.
- Depende de: T13
- Aceite: orçamento enviado pelo site (T12 ou seed de teste) aparece como Novo no topo; troca de status persiste; texto do cliente com HTML aparece escapado.
- Verificação: `npm run check && npm run test:db -- quotes-admin`

### Onda 3 — Page builder básico (3 terminais)

| Terminal | Papel | Tarefas |
|---|---|---|
| F1 | front (site) | T17 |
| A1 | front (admin) | T18 |
| B1 | back | T19 |

**T17 — As 4 páginas renderizam o v2 inteiro + ponte de prévia**
- Objetivo: `PageRenderer` passa a aplicar `estilos` (`buildCss`) e `blocos` (componentes em `components/pages/blocks/*` para texto, texto-imagem, imagem, galeria, citação, CTA, FAQ, vídeo, espaço, divisor, cópia de seção da mesma página); as 4 rotas leem o `published` da sua página (ou o `draft` com `draftMode()` ligado e sessão; rota `/api/admin/preview?p=` liga o modo e redireciona); `PreviewBridge` genérico (mensagens da seção 1, origem checada, formato validado com o zod da T11).
- Toca: `src/components/pages/PageRenderer.tsx`, `src/components/pages/blocks/*`, `src/components/pages/PreviewBridge.tsx`, `src/lib/pages/load.ts` (`loadPageContent(page)`, lê `draftMode()`), `src/app/api/admin/preview/route.ts`, e nas 4 rotas `src/app/(site)/{page,catalogo/page,portfolio/page,cuteleiro/page}.tsx` só a troca de `content={null}` por `loadPageContent`, testes.
- Depende de: T05, T06, T07, T11
- SEO: as 4 rotas continuam estáticas no `npm run build`; `PreviewBridge`/`edit-mode` só por `import()` dinâmico em draft mode (fora do bundle do visitante); draft mode responde com `noindex` e `Cache-Control: private, no-store`; bloco de vídeo como fachada (miniatura + clique carrega o iframe nocookie); bloco FAQ em `<details>/<summary>`, sem JSON-LD FAQPage; imagem de bloco sem alt só se marcada decorativa (`alt=""`); blocos não criam `<h1>` (títulos de bloco são `<h2>`/`<h3>`).
- Aceite: conteúdo de exemplo com todos os blocos renderiza em qualquer das 4 páginas; estilo celular só no `@media`; mensagem de outra origem ignorada; sem sessão a rota de prévia recusa e a página mostra o publicado; rascunho do catálogo não aparece na home; seções com revelação não ficam em branco.
- Verificação: `npm run check && npm test -- PageRenderer PreviewBridge`

**T18 — Page builder Básico (admin)**
- Objetivo: `/admin/pagina` modo Básico do protótipo, com **seletor de página** (Home · Catálogo · Portfólio · O cuteleiro, em `?p=`; trocar com alterações não salvas pede confirmação inline) e iframe em `/api/admin/preview?p=<página>`: lista de seções (seções `fixa` sem ocultar/excluir) (subir/descer, ocultar), formulário de campos por seção (texto, texto longo, link, imagem com upload), prévia ao vivo no iframe via `postMessage`, "Salvar rascunho", "Publicar", "Restaurar página original" (confirmação inline), aviso de alterações não salvas; erro de salvamento nunca mostra "publicada".
- Toca: `src/app/admin/(painel)/pagina/page.tsx`, `src/components/admin/builder/basic/*`, `src/components/admin/builder/usePreview.ts`, testes.
- Depende de: T13, T17 (contrato de mensagens), T19 (actions e registro)
- SEO: campo de imagem sempre com campo de alt (ou "imagem decorativa").
- Aceite: editar → prévia muda na hora; publicar a página escolhida → só a rota dela muda; restaurar → volta ao de fábrica; falha da action → toast de erro e estado continua "não salvo".
- Verificação: `npm run check && npm test -- builder-basic && bash scripts/smoke/t18.sh` (publica home e catálogo via action e confere `/` e `/catalogo`)

**T19 — Actions e registro de páginas do builder**
- Objetivo: `lib/pages/registry.ts` (`PAGES: Record<PageId, { def, rota, label }>`, importando as 4 definições); `savePageDraft(page, json)`, `publishPage(page)`, `restorePageFactory(page)` (com `requireAdmin`, `page` validado contra o registro, `sanitizePage`, `revalidatePath(rota)`), devolvendo também o que foi descartado (`{ ok, descartados: string[] }`) para o editor avisar.
- Toca: `src/lib/pages/registry.ts`, `src/app/admin/(painel)/pagina/actions.ts`, testes.
- Depende de: T11, T08, T05, T06, T07
- Aceite: payload malicioso salvo vira versão limpa e lista os descartes; `page='x'` recusada; sem sessão recusa; publicar sem rascunho não apaga o publicado; publicar `cuteleiro` revalida só `/cuteleiro`.
- Verificação: `npm run check && npm run test:db -- pagina-actions`

> T19 é curta (≈1 h): o terminal B1 a entrega primeiro; T18 começa pela UI e liga as actions quando a T19 for mesclada.

### Onda 4 — Page builder avançado + SEO editável (3 terminais)

| Terminal | Papel | Tarefas |
|---|---|---|
| F1 | front (site) | T20 |
| A1 | front (admin) | T21 |
| A2 | front + back | T26 |

**T20 — Modo de edição dentro das páginas (iframe)**
- Objetivo: com `rt-home-modo {avancado:true}`, qualquer das 4 páginas mostra caixa de hover/seleção, barra (subir, descer, duplicar, ocultar, excluir), edição de texto inline (`contenteditable` só em texto, colado como texto puro) e envia `rt-home-selecao`/`rt-home-edit`/`rt-home-acao`. Regras do protótipo: excluir seção original só oculta; duplicar cria bloco `copia` com o conteúdo atual; seção `fixa` não oferece ocultar/excluir/duplicar.
- Toca: `src/components/pages/edit-mode/*`, `src/components/pages/PreviewBridge.tsx` (só para montar o edit-mode).
- Depende de: T17
- Aceite: seleção acompanha scroll/resize; Esc cancela edição; nenhum HTML entra pelo colar; testes das regras de excluir/duplicar.
- Verificação: `npm run check && npm test -- edit-mode`

**T21 — Painel do modo Avançado (admin)**
- Objetivo: alternância Básico/Avançado (só desktop; celular mostra "Use um computador para o modo avançado"), painel de estilos por alvo com abas Desktop/Celular gerado da lista branca da T11 (cor, fonte, tamanhos, espaçamentos, borda, alinhamento…), biblioteca de blocos (`tiposDeBloco`, com as opções de "cópia de seção" vindas da definição da página selecionada) para inserir, painel de campos do bloco selecionado; funciona nas 4 páginas do seletor da T18.
- Toca: `src/components/admin/builder/advanced/*`, `src/app/admin/(painel)/pagina/page.tsx` (só a alternância de modo).
- Depende de: T18, T20 (mensagens)
- Aceite: valor fora da lista branca não é oferecido nem salvo; estilo celular não afeta desktop na prévia; inserir/remover bloco persiste após publicar.
- Verificação: `npm run check && npm test -- builder-advanced`

**T26 — Campos de SEO editáveis e medidor**
- Objetivo: `migrations/0003_seo.sql` (`knives`: `seo_title TEXT NULL`, `seo_description TEXT NULL`, `og_image TEXT NULL`); `KnifeSchema` com os três campos opcionais (60/155 + regra de imagem); passo recolhido "Google e redes sociais" no wizard (título, descrição, alt de cada foto, escolha da imagem de compartilhamento, slug com a trava da T15, prévia "Como aparece no Google"); painel "Google e redes sociais" no builder Básico para as 4 páginas (chaves `seo.title`, `seo.description`, `seo.image` em `valores`, mesmo fluxo rascunho/publicar); tela "Textos dos tipos" no catálogo do painel (título, descrição e introdução por tipo em `settings['tipo.<slug>']`, zod, revalida a landing); `lib/seo/score.ts` (medidor de SEO.md §5: tamanhos, tipo no título, alt das fotos, sem preço, palavras vetadas) usado no painel; `generateMetadata` das 4 páginas do builder e da faca usando o valor salvo e, se vazio, o template.
- Toca: `migrations/0003_seo.sql`, `src/lib/catalog/schema.ts` (só os 3 campos), `src/lib/catalog/upsert.ts` (só os 3 campos), `src/components/admin/KnifeWizard/SeoStep.tsx` (+ 1 linha no wizard para montá-lo), `src/components/admin/builder/basic/SeoPanel.tsx` (+ 1 linha no painel Básico para montá-lo), `src/app/admin/(painel)/catalogo/tipos/*`, `src/lib/seo/score.ts`, `generateMetadata` em `src/app/(site)/{page,catalogo/page,portfolio/page,cuteleiro/page}.tsx` e `src/app/(site)/faca/[id]/page.tsx` (só essa função), testes.
- Depende de: T15, T18, T19, T25
- Aceite: título salvo aparece no `<title>` e no `og:title` depois de publicar; vazio volta ao template; `score.ts` testado (faixas, tipo ausente, alt faltando, palavra vetada); o medidor nunca impede publicar; Rich Results Test manual em 1 faca com preço, 1 sem preço e 1 vendida sem erros (registrar o resultado e se `MadeToOrder` foi aceito).
- Verificação: `npm run check && npm run test:db -- upsert && npm test -- score SeoStep SeoPanel && npm run seo:check`

### Onda 5 — Deploy (1 terminal)

**T22 — Deploy na Cloudflare**
- Objetivo: criar D1 e R2 remotos, colar os ids no `wrangler.jsonc`, `wrangler d1 migrations apply rt-db --remote`, `wrangler secret put` (`ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `RATE_LIMIT_SALT`, `TURNSTILE_SECRET_KEY`) e var pública `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; `npm run deploy` (conferir `Total Upload` < 64 MiB); domínio (já do dono, zona ativa na Cloudflare) no Worker como **Custom Domain**: `"routes": [{ "pattern": "tateishiknives.com", "custom_domain": true }]`; **www → raiz**: registro DNS `www` com proxy (AAAA `100::`) + Redirect Rule `https://www.tateishiknives.com/*` → `https://tateishiknives.com/${1}` (301, preserva a query); `scripts/smoke/prod.sh` (todas as páginas 200, `www` → 301 para a raiz, `/admin` → login, interesse 302, `robots.txt` e `sitemap.xml` com a base `https://tateishiknives.com`); `docs/plano/OPERACAO.md` curto (deploy, rollback com `wrangler rollback`, backup com `wrangler d1 export`, trocar senha).
- Toca: `wrangler.jsonc` (ids e rota), `scripts/smoke/prod.sh`, `docs/plano/OPERACAO.md`.
- Dados no build: a home, o layout e o sitemap leem o D1 durante o build. Com o build padrão, os dados vêm do D1 LOCAL. No deploy: fazer o build com bindings remotos (wrangler/OpenNext com remote bindings) OU, logo após o deploy, disparar a revalidação de todas as páginas públicas (rota `/api/admin/revalidate` protegida, ou publicar pelo painel).
- Depende de: todas; e do checklist do dono abaixo.
- SEO: `BASE_URL=https://tateishiknives.com npm run seo:check` verde; propriedade de domínio no Search Console (TXT no DNS) com o sitemap enviado; Bing importado; Crawler Hints ligado; token do Web Analytics em `NEXT_PUBLIC_CF_BEACON_TOKEN`; CPU por requisição medida no painel do Worker (p50/p99) com páginas em cache, registrada no PLANO §7 (passou de 10 ms com frequência → plano pago antes de divulgar); fotos de simulação fora antes de enviar o sitemap.
- Aceite: smoke de produção verde; login funciona no domínio; um orçamento de teste chega ao painel e o orçamento é apagado depois. Nenhum texto de exemplo sobre o Rafael publicado (o dono confirma). Aceite extra: depois do deploy, a home mostra os dados do D1 remoto, e não o seed local.
- Verificação: `BASE_URL=https://tateishiknives.com bash scripts/smoke/prod.sh`

### Onda 6 — Depois do lançamento (fase 1.5)

**T27 — Guia (blog)**
- Objetivo: `/guia` e `/guia/<slug>` com artigos do Rafael (SEO.md §7: 10 pautas priorizadas), JSON-LD `Article` (autor `#rafael`) + `BreadcrumbList`, links para landings de tipo e orçamento, sitemap; edição no painel reaproveitando os blocos do builder (texto, imagem, galeria, vídeo, citação, CTA). Modelo de dados e editor detalhados quando a tarefa for aberta (provável `migrations/0004_guia.sql`).
- Depende de: T22 e de texto real do Rafael para os 3 primeiros artigos.
- Aceite (prévio): artigo publicado entra no sitemap com `lastmod`, passa no `seo:check` e é linkado pela landing do tipo.

---

## 4. Resumo das ondas

| Onda | Tarefas | Terminais | Papéis |
|---|---|---|---|
| 0 Fundação | T01 → T02 → T03 → T04 | 1 | full-stack (sequencial) |
| 1 Público + núcleo back | T05→T24; T06→T07; T08→T10; T11→T09 | 4 | 2 front, 2 back |
| 2 Admin + orçamento + landings | T13→T16; T14; T15→T25; T12 | 4 | 2 front, 1 back+front, 1 back |
| 3 Builder básico | T17; T18; T19 | 3 | 2 front, 1 back |
| 4 Builder avançado + SEO editável | T20; T21; T26 | 3 | 2 front, 1 front+back |
| 5 Deploy | T22 | 1 | back |
| 6 Pós-lançamento | T27 | 1 | front+back |

Arquivos que mais de uma tarefa toca (sempre em ondas diferentes ou com trecho reservado): `wrangler.jsonc` (T01, T02, T24 bindings do cache, T22), `open-next.config.ts` (T01; T24 bloco de cache), `(site)/layout.tsx` (T03; T24 JsonLd/beacon/href do WhatsApp), `Footer.tsx` (T03; T25 links de tipo), `sitemap.ts` (T24; T25 acrescenta landings), `package.json` (T01, T02; T24 só `seo:check`), `lib/catalog/schema.ts` (T04; T26 campos de SEO), `upsert.ts` e `KnifeWizard` (T15; T26 só o passo de SEO), builder Básico (T18; T26 só o `SeoPanel`), `generateMetadata` das rotas públicas (T05/T06/T07 criam; T26 só essa função), `next.config.ts` (T01; T10 só bloco `images`; T25 só bloco `redirects`), `admin/(painel)/layout.tsx` (T08 guarda, T13 visual), `PageRenderer.tsx` (T05, T17), as 4 rotas editáveis (T05/T06/T07 criam; T17 só troca a carga do conteúdo), `PreviewBridge.tsx` (T17, T20), `pagina/page.tsx` (T18, T21), `src/app/layout.tsx` (T01; T24 só `metadata`), `.dev.vars.example` (T01, T08, T12 — só acrescentar linhas).

Ordem de mesclagem na Onda 1: T05 primeiro (tipo `PageDefinition` e `PageRenderer`), depois T24 (`lib/seo`, `seo:check`) e T09 (rota `geral`), depois T06/T07.

Migrations reservadas: `0003_seo.sql` (T26), `0004_guia.sql` (T27).

---

## 5. Checklist manual do dono (antes da T22)
1. Criar conta na Cloudflare (plano Free) e dar ao dev acesso (ou rodar `wrangler login` com ele).
2. O domínio **tateishiknives.com** já é do dono (sem compra nem custo novo). Adicionar o site na Cloudflare (plano Free) e, no registrador atual, trocar os nameservers para os dois que a Cloudflare indicar; esperar o status "Active". Transferir o registro para a Cloudflare Registrar é opcional e fica para depois (só é possível 60 dias após a compra).
3. Criar o widget do Turnstile (Cloudflare → Turnstile) para o domínio; passar ao dev a site key e a secret key (a secret só por canal privado).
4. Informar o número real do WhatsApp com DDI (ex. 5511999999999) para os links do site; depois pode trocar no painel.
5. Escolher a senha do painel e rodar `npm run hash-password` junto com o dev (a senha não fica escrita em lugar nenhum).
6. Enviar as fotos reais de cada faca e os textos de Catálogo, Portfólio e O cuteleiro (ou editar depois pelo page builder); as fotos de simulação (`docs/pages/assets/fotos/CREDITOS.md`) saem antes de divulgar.
7. Revisar a política de privacidade (`/privacidade`).
8. **SEO (detalhes em `docs/plano/SEO.md` §8):** cidade (Sorocaba/SP), Instagram (@tateishi_knives) e "oficina sem visitas" já informados; criar o **Perfil da Empresa no Google** como **empresa de área de atendimento, sem endereço público e sem horário** (áreas: Sorocaba, Votorantim e região; mesmo nome do site; fotos reais); depois do deploy, aceitar o acesso ao **Search Console** e ao **Bing**; pedir avaliação no Google a cada cliente após a entrega; se possível, uma foto quadrada do logo e uma foto do Rafael na oficina.
9. Trocar TODOS os textos provisórios sobre o Rafael (história, linha do tempo, imprensa/feiras, 'desde quando', significado de 立石) pelo texto real, pelo page builder, antes de divulgar o site. Esses textos foram escritos como exemplo e não são fatos.

---

## 6. Riscos, padrões assumidos e perguntas abertas

**Padrões assumidos (o plano segue com eles; mudar é barato):**
- Seções que listam facas (grade do catálogo, lista do portfólio) são `fixa`: movem e têm textos editáveis, mas não somem. Destaques da home seguem o protótipo (ocultável).
- Cópia de seção só copia seções da mesma página.
- Rodapé e header continuam no layout, editáveis só pela home (chaves `rodape.*`), como no protótipo.
- Sem aviso automático de orçamento novo (fora do escopo): o painel mostra o selo "Novo" e a contagem no Início.
- A oficina não recebe visitas: JSON-LD `Organization` (sem `LocalBusiness`) e Perfil da Empresa no Google como área de atendimento, sem endereço público.
- Limite do formulário: 5 envios por IP por hora; login: 5 tentativas por IP a cada 15 min.
- Fotos de referência do orçamento **não** são enviadas ao site (evita upload público anônimo no R2); o cliente manda pelo WhatsApp.
- Excluir faca não apaga as fotos do R2 (10 GB grátis dá folga). Limpeza de órfãos fica para quando incomodar.
- Preço em reais inteiros (como no protótipo), sem centavos.
- `/faca/[id]` no lugar de `?id=`; os protótipos não estão publicados, então não há link antigo a redirecionar.
- Interesse não guarda IP nem dados do visitante.

**Riscos:**
- Tamanho do Worker: desde 04/09/2026 o limite é **64 MiB descomprimido em todos os planos**, sem limite comprimido ([changelog](https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/)). Risco baixo para OpenNext; a T22 confere o `Total Upload` do wrangler.
- CPU de 10 ms por requisição no plano grátis: PBKDF2 com 210 mil iterações pode passar disso no login. Medir na T08; se passar, baixar para 100 mil e compensar com o limite de tentativas (registrar a decisão).
- `getPlatformProxy` nos testes de D1 depende do wrangler local; se ficar instável, os repositórios recebem `D1Database` por parâmetro e os testes usam o Miniflare direto.
- Divergência entre a lista branca do protótipo e a do servidor: a T11 porta o código e testa os mesmos casos; o editor (T18/T21) importa a mesma lista, nunca uma cópia.
- Prévia do builder em iframe da mesma origem: `X-Frame-Options`/CSP precisam permitir `frame-ancestors 'self'` só nas 4 rotas editáveis; nada de embed de terceiros além de YouTube/Vimeo (nocookie).
- SEO/CPU: página renderizada a cada visita no plano grátis (10 ms de CPU) arrisca erro 1102 e LCP ruim. Mitigação: páginas estáticas com revalidação sob demanda e cache interception (T24), prévia por `draftMode()` (T17), medição na T22.
- Revelação por animação deixa seções em branco em captura de página inteira (lição dos protótipos): o CSS da T03 só esconde `.rv` quando o JS está ativo.

**Perguntas abertas (não bloqueiam):** nenhuma no momento.

---

## 7. Medições (Onda 0, 02/12/2026)

**Versões:** Next.js **16.4.6** · `@opennextjs/cloudflare` **1.20.19** · React 19.3 · Wrangler 4.170 · Node 24 · zod 4 · Vitest 5 · ESLint 9 · TypeScript 6.
- Next 16.5.0 (a mais nova, dentro do intervalo aceito pelo OpenNext: `>=16.4.5`) compila, mas o Worker responde 500 em `/`: `Dynamic require of "/.next/server/functions-config-manifest.json" is not supported` (o `getMiddlewareConfig()` novo do 16.5 faz `require()` de um manifest que o OpenNext 1.20.19 não intercepta). Fixado em 16.4.6; subir quando o OpenNext cobrir o 16.5.

**Tamanho do Worker** (`wrangler deploy --dry-run --outdir .build/dry`):
- T01 (página provisória): 3.960 KiB / gzip 836 KiB.
- Fim da Onda 0 (layout do site + D1): 4.561 KiB / gzip 966 KiB.
- Limite atual: 64 MiB descomprimido em todos os planos (changelog Cloudflare 09/2026), não mais 3 MB → folga grande. O risco da seção 6 deixa de valer; continuar medindo a cada onda.

**Ajustes nos comandos de verificação:**
- T01: `sleep 25` não basta (o `preview` faz o build do OpenNext antes, ~25–30 s) e `kill %1` deixa `wrangler`/`workerd` órfãos na porta 8787 (o próximo preview serve o build antigo). Comando usado:
  `npm run check && npm run build && (npm run preview & for i in $(seq 60); do sleep 2; curl -fsS -o /dev/null -w '%{http_code}\n' http://localhost:8787/ 2>/dev/null && break; done; kill %1); pkill -f opennextjs-cloudflare; pkill -f "wrangler dev"; pkill -f workerd`
- T02: `npm run test:db -- db` roda como está. `pretest` e `pretest:db` aplicam as migrations em `.wrangler/test` (banco só dos testes); `npm test`/`npm run check` também rodam os testes de D1.
- T03/T04: rodam como estão.

**Desvios do plano (Onda 0):**
- Sem commit: o Main ainda não autorizou (o aceite da T01 pedia "primeiro commit").
- Dependências além da lista da T01, exigidas pelas que estão nela: `next`, `react`, `react-dom`, `typescript`, `@types/{node,react,react-dom}` e `eslint-config-next` (parser TS/TSX e regras do Next para o ESLint).
- `package.json` com `"type": "module"` (o Vitest avisava ao carregar `vitest.config.ts` como CommonJS).
- Testes: `*.test.ts` rodam em node e `*.test.tsx` em jsdom (projetos no `vitest.config.ts`). O harness `src/test/d1.ts` dá a cada arquivo de teste uma cópia própria do D1 migrado (`.wrangler/test-copies/`, apagada no fim): com o banco compartilhado os workerd de arquivos paralelos davam `SQLITE_BUSY`. Use `openTestEnv()`; pode gravar à vontade.
- T03 tocou `src/app/layout.tsx` (T01) para aplicar as fontes (`next/font`, em `src/styles/fonts.ts`) e `tokens.css` no `<html>`. `globals.css` entra só pelo `(site)/layout.tsx`, para o painel ter base própria.
- T03 moveu a home provisória de `src/app/page.tsx` para `src/app/(site)/page.tsx`. A T05 substitui esse arquivo.
- `(site)/layout.tsx` usa `getWhatsapp()` (`lib/settings.ts`) e `waLink()` (`lib/whatsapp.ts`), que são da T04: as duas foram escritas junto com a T03. Ele chama `connection()`, então as páginas do site são dinâmicas.
- A revelação `.rv` (IntersectionObserver) fica no `Header.tsx`, sem arquivo novo. O CSS só esconde `.rv` com `html.js`, marcado por um script inline no layout do site.
- O ícone do WhatsApp é exportado por `FloatWhatsApp.tsx` (`WhatsAppIcon`) e usado no card e no rodapé.
- `Footer` recebe `texts?: Partial<FooterTexts>` com os textos de fábrica de `rodape.*`, para o page builder ligar depois.
- `wrangler.jsonc`: `database_id` do D1 é placeholder (`00000000-…`) até a T22.
- `.dev.vars` (local, ignorado pelo git): `SESSION_SECRET` aleatório e as chaves de teste do Turnstile. `.dev.vars.example` só com os nomes.
- `cloudflare-env.d.ts` é gerado por `npm run cf-typegen` e lê os nomes (não os valores) do `.dev.vars`. Rode de novo ao mudar bindings ou variáveis.

**Contratos para as próximas ondas:**
- `Knife` (`lib/catalog/schema.ts`) usa os nomes das colunas (`comprimento_mm`, `peso_g`…) com booleanos e `fotos: string[]`. `rowToKnife()` converte a linha do D1.
- As queries recebem o `db` por parâmetro (`listCatalog(db)`…). No servidor, use `getDb()` de `lib/env.ts`.
- `KnifeCard` recebe `knife`, `interestHref` (de `interestHref(knife, origem)`) e `highlight`. `KANJI` e `STATUS_LABEL` são exportados de lá.

### Onda 1 — B1 (T08, T10), 02/12/2026

**PBKDF2 / CPU do login (T08):**
- Medido num Worker mínimo no workerd local (wrangler 4.170, Mac ARM), só o `deriveBits` PBKDF2-SHA256: **100 mil iterações ≈ 13–15 ms**, **210 mil ≈ 26 ms**. A requisição de login inteira (D1 + PBKDF2 + render) levou 18–35 ms de parede no `wrangler dev`.
- As 210 mil rodaram sem erro no workerd local: o teto de 100 mil citado antes **não se confirmou localmente** (pode valer só em produção; conferir na T22).
- Decisão (aprovada pelo Main): **100 mil iterações**, numa constante (`PBKDF2_ITERATIONS` em `lib/auth/password.ts` e `ITERATIONS` em `scripts/hash-password.mjs`) e gravadas no próprio hash (`pbkdf2-sha256$100000$<sal>$<hash>`). Dá para subir depois sem invalidar a senha atual. O limite de 5 tentativas / 15 min por IP compensa.
- Risco que continua: mesmo com 100 mil, o login deve passar dos 10 ms de CPU do plano grátis. É uma requisição rara (só o dono), mas a Cloudflare pode cortá-la. Medir o CPU real em produção na T22 (Observability → CPU time). Se o Worker for cortado, baixar para 50 mil ou usar o plano pago.

**Ajustes e decisões (T08/T10):**
- Com aprovação do Main: script `hash-password` no `package.json` (só essa linha) e `src/app/admin/(painel)/page.tsx` provisório (`<h1>Painel</h1>`; a T13 substitui).
- `scripts/smoke/t08.sh` e `t10.sh` esperam um preview já rodando (`npx opennextjs-cloudflare build && npx opennextjs-cloudflare preview --port 8788`; `BASE_URL` muda o alvo).
  - O t08 faz o login pelo formulário sem JS, com a senha de dev da linha `# … ADMIN_DEV_PASSWORD=…` do `.dev.vars` (só local).
  - O t10 assina a sessão com o `SESSION_SECRET` do `.dev.vars`, para não gastar o limite de tentativas.
- Login: o limite conta **toda** tentativa (inclusive a certa e a que já foi bloqueada); o login certo zera o contador do IP. Faltando `SESSION_SECRET` (≥ 32 caracteres), `ADMIN_PASSWORD_HASH` ou `RATE_LIMIT_SALT`, o login recusa com "O painel ainda não foi configurado" (falha fechada).
- `requireAdmin()` (layout e Server Actions, redireciona para o login) e `requireAdminApi()` (routes, devolve 401) ficam em `lib/auth/guard.ts`. Os segredos são lidos com `authEnv()`, sem mexer no `cloudflare-env.d.ts`. Para tipá-los lá, rode `npm run cf-typegen` com o `.dev.vars` completo.
- Upload: o navegador tenta WebP e cai para JPEG quando o canvas não gera WebP (Safari antigo). A chave no R2 é sempre `fotos/<uuid>/<w>.webp`, e o tipo real fica no `contentType` do objeto (o GET responde com ele).
  - A foto precisa ter pelo menos 480 px de largura (o sistema nunca amplia).
  - O `src` guardado na faca/página é `/img/fotos/<uuid>/<maior largura>.webp`, que já casa com o `PHOTO_RE` da T04; o loader nunca passa dessa largura.
- `GET /img/...` também responde 304 a `If-None-Match`. Um `..` no caminho é normalizado pela URL antes da rota (não escapa de `fotos/<uuid>/`).
- `next.config.ts` (bloco `images`): `loader: "custom"`, `loaderFile: "./src/lib/images.ts"`, `deviceSizes: [480, 960, 1600]`.
- Testes de D1 (correção do `npm run check`, 02/12/2026). Corrigi duas falhas que vinham de terminais em paralelo na mesma pasta:
  - `src/test/d1.ts` sobe o `getPlatformProxy` com um config gerado só com os bindings de D1/R2 do `wrangler.jsonc` (lidos por `unstable_readConfig`). Antes ele usava o `wrangler.jsonc` inteiro, e o workerd não subia quando outro terminal estava no meio de um build sem `.open-next/assets` ("Directory named assets:storage… not found").
  - `vitest.config.ts`: `testTimeout` de 30 s e `hookTimeout` de 60 s. Com builds rodando ao mesmo tempo, os testes de D1 passavam dos 5 s padrão.
