# SEO — R. Tateishi — Cutelaria Artesanal (tateishiknives.com)

Data: 02/12/2026. Responsável: terminal **seo-tateishi** (revisa cada entrega sob a ótica de SEO). Público: Brasil, pt-BR. Fase 1 sem pagamento: a conversão é **clique no WhatsApp** e **orçamento enviado**.
Dados do negócio (dono, 02/12/2026): cidade oficial **Sorocaba (SP)** (NAP: nome, Sorocaba/SP, WhatsApp, iguais no site, no JSON-LD e no Perfil da Empresa); Votorantim e "região de Sorocaba" só como área atendida e termo secundário; atende o Brasil todo; Instagram **https://www.instagram.com/tateishi_knives/**; sem YouTube por enquanto; a oficina **não recebe visitas** (decisão do dono).
Base: `docs/plano/PLANO.md` (rev. 2), protótipos `docs/pages/*`, regras de redação de `docs/pesquisa-hospedagem.md` §2.1.

## 0. As decisões que mandam (resumo)

1. **Uma intenção, uma URL.** Cada termo tem dono (tabela §1.3). Tipos de faca ganham landing própria (`/catalogo/<tipo>`), filtros por query string nunca são indexáveis (canonical sem query).
2. **Páginas públicas estáticas, com cache e revalidação sob demanda.** No plano grátis do Worker a CPU é de 10 ms por requisição: renderizar React a cada visita é risco de erro e de LCP ruim. A prévia do builder passa de `?preview=draft` (que tornaria as 4 páginas dinâmicas para todo mundo) para `draftMode()` do Next. Sem `next/og` (ver §4.3).
3. **Dados estruturados só verdadeiros e só onde rendem.** `Product` + `Offer` apenas com preço real; "Sob consulta" não leva `Product` (evita erro no Search Console). Sem `FAQPage` como aposta de rich result (o Google aposentou), sem avaliações autoatribuídas. **`Organization` definitivo** (a oficina não recebe visitas): sem `LocalBusiness`, sem horário, sem rua.
4. **O dono edita o que importa** (título, descrição, slug antes de publicar, alt das fotos, imagem de compartilhamento) com padrões automáticos bons e um medidor de 3 cores. Ninguém é obrigado a preencher nada.
5. **Medição sem cookie:** Search Console + Cloudflare Web Analytics; conversões contadas no próprio D1 (`interests` e `quotes`), sem script de terceiros.

---

## 1. Palavras-chave (Brasil)

### 1.1 Sobre os volumes
Não encontrei fonte pública verificável de volume mensal no Brasil para esses termos (busca feita em 02/12/2026; nenhum resultado trouxe números). **Todos os níveis abaixo são estimativa** (Alto / Médio / Baixo, relativo entre si, pelo tamanho da categoria e pela concorrência visível na SERP: marketplaces, Fast Shop, Zwilling/Miyabi, my-best). Para números: Google Keyword Planner (conta Google Ads grátis, local Brasil, idioma português) e Google Trends. Tarefa do dono/dev depois do deploy, registrada no checklist (§8).

Leitura da SERP: os termos genéricos ("faca japonesa", "santoku") são dominados por marketplaces e importadoras. O espaço que um cuteleiro pequeno ganha é **"artesanal / feita à mão / sob encomenda / personalizada"**, o **nome próprio** (marca e cuteleiro), a **cauda longa por tipo + aço + tamanho** e o **conteúdo de guia**.

### 1.2 Regras de redação (valem para título, descrição, alt e texto)
"faca de cozinha artesanal", "faca de churrasco artesanal", "utensílio culinário artesanal". **Nunca** "arma", "tático", "combate", "defesa", "facão" (o script de verificação avisa). A linha **Campo** é descrita como "faca utilitária para camping e preparo de alimentos ao ar livre".

### 1.3 Mapa termo → página (sem canibalização)

| Intenção | Termos (cauda curta → longa) | Nível (estimativa) | Página dona |
|---|---|---|---|
| Marca | r. tateishi, tateishi facas, tateishi knives | Baixo, mas conversão alta | `/` |
| Pessoa | rafael tateishi, rafael tateishi cuteleiro | Baixo | `/cuteleiro` |
| Comercial amplo | cutelaria artesanal, faca artesanal, facas artesanais feitas à mão | Médio | `/` |
| Comprar japonesa | faca japonesa artesanal, comprar faca japonesa artesanal, faca japonesa feita à mão, faca japonesa brasileira | Médio | `/catalogo` |
| Tipo | gyuto, faca gyuto, faca do chef japonesa, gyuto artesanal 210/240 mm | Médio | `/catalogo/gyuto` |
| Tipo | santoku, faca santoku artesanal | Médio | `/catalogo/santoku` |
| Tipo | nakiri, faca nakiri (faca para legumes japonesa) | Baixo–Médio | `/catalogo/nakiri` |
| Tipo | petty, faca petty, faca utilitária japonesa | Baixo | `/catalogo/petty` |
| Tipo | bunka, kiritsuke | Baixo | `/catalogo/bunka`, `/catalogo/kiritsuke` |
| Tipo | yanagiba, faca de sushi, faca para sashimi | Baixo–Médio | `/catalogo/yanagiba` |
| Tipo | faca de churrasco artesanal, faca de churrasco feita à mão, faca para churrasco personalizada, faca de churrasco 8 polegadas | Médio–Alto | `/catalogo/churrasco` |
| Tipo | faca para camping artesanal, faca outdoor artesanal | Baixo | `/catalogo/campo` |
| Encomenda | faca sob encomenda, faca personalizada com gravação, faca de presente personalizada, faca artesanal personalizada | Médio | `/orcamento` |
| Local (principal) | cuteleiro Sorocaba, cuteleiro em Sorocaba, cuteleiro artesanal Sorocaba, cutelaria Sorocaba | Baixo, intenção alta | `/cuteleiro` (+ Perfil da Empresa no Google) |
| Local (secundário: área atendida) | cuteleiro Votorantim, cutelaria Votorantim, cutelaria artesanal região de Sorocaba | Baixo | `/cuteleiro` (citados uma vez no texto, como área atendida; nunca no title nem no endereço) |
| Local + produto | facas artesanais Sorocaba, faca de churrasco artesanal Sorocaba, faca japonesa Sorocaba | Baixo | `/cuteleiro` (dona do local; catálogo e landings **não** citam a cidade no title, para não disputar) |
| Local amplo | cuteleiro artesanal SP, cutelaria artesanal interior de SP | Baixo | `/cuteleiro` |
| Produto exato | gyuto aogami 210 mm, santoku damasco 170 mm… | Baixo, muitos | `/faca/<slug>` (cada peça) |
| Informacional | como escolher faca japonesa; tipos de facas japonesas | Médio | `/guia/como-escolher-faca-japonesa` (hub) |
| Informacional | gyuto ou santoku | Baixo–Médio | `/guia/gyuto-ou-santoku` |
| Informacional | como afiar faca japonesa; pedra de afiar granulação | Médio–Alto | `/guia/como-afiar-faca-japonesa` |
| Informacional | aço carbono ou inox; faca enferrujou; pátina | Médio | `/guia/aco-carbono-ou-inox` |
| Informacional | aço aogami, aço shirogami, VG10, aço damasco | Baixo–Médio | `/guia/acos-para-facas` |
| Informacional | dureza HRC faca | Baixo | `/guia/acos-para-facas` (seção) |
| Informacional | qual a melhor faca para churrasco; tamanho de faca de churrasco | Médio | `/guia/como-escolher-faca-de-churrasco` |
| Informacional | quanto custa uma faca artesanal; por que faca artesanal é cara | Baixo | `/guia/preco-faca-artesanal` |
| Informacional | como é feita uma faca artesanal; forja de faca | Baixo–Médio | `/cuteleiro` (seção processo; sem guia separado) |

Termos locais: **todos** vão para `/cuteleiro`, que traz no texto visível "oficina em Sorocaba (SP)", uma frase de área atendida ("atendemos Sorocaba, Votorantim e região, e enviamos para todo o Brasil") e "envio para todo o Brasil". O rodapé de todas as páginas repete uma vez "Oficina em Sorocaba (SP) · Envio para todo o Brasil" (sinal de localidade sem canibalizar). A home pode citar a região uma vez no texto, nunca no title. Para essas buscas, quem mais pesa é o Perfil da Empresa no Google (§8).

Regras de desempate: landing de tipo = intenção de **comprar** ("faca gyuto artesanal"); guia = intenção de **aprender** ("gyuto ou santoku"). O guia linka para a landing; a landing linka para o guia uma vez. Página de faca nunca mira termo genérico: mira o nome da peça + tipo + aço + tamanho.

---

## 2. URLs, links internos e breadcrumbs

### 2.1 Arquitetura
| URL | Indexa | Observação |
|---|---|---|
| `/` | sim | home (builder) |
| `/catalogo` | sim | todas à venda/encomenda; filtros de aço/preço/status em query string → `canonical` = `/catalogo` |
| `/catalogo/<tipo>` | sim, **se** houver ≥ 1 faca do tipo (catálogo ou portfólio) | `gyuto`, `santoku`, `nakiri`, `petty`, `bunka`, `kiritsuke`, `yanagiba`, `churrasco`, `campo`. Tipo sem peça → `noindex` e fora do sitemap. "Sob encomenda" não vira landing (é o `/orcamento`). `/catalogo?tipo=Gyuto` → 308 para `/catalogo/gyuto` |
| `/faca/<slug>` | sim, se publicada (inclui vendidas: viram peça de portfólio com "Encomende parecida") | não publicada/inexistente → 404 real |
| `/portfolio` | sim | |
| `/cuteleiro` | sim | |
| `/orcamento` | sim | `?faca=` → canonical `/orcamento` |
| `/privacidade` | sim (baixa prioridade) | |
| `/guia`, `/guia/<slug>` | sim | fase 1.5 (§7) |
| `/admin/*`, `/api/*` | não | robots + `noindex` |
| `/img/*` | **sim** (não bloquear) | imagens precisam ser rastreáveis |

**Slugs:** minúsculas, sem acento, `[a-z0-9-]`, ≤ 60 caracteres, tipo + nome + tamanho (`gyuto-kiri-210`). O slug é o `id` da faca: **fica livre até a 1ª publicação e trava depois** (o painel mostra "o endereço não muda depois de publicada, para não quebrar links"). Assim não precisa de tabela de redirecionamentos. Precisando mesmo trocar: duplicar a faca e despublicar a antiga (o 404 é aceitável para uma peça única).
`www` → raiz e `http` → `https` com 301 (já na T22). Sem barra final (padrão do Next).

### 2.2 Links internos (todos `<a href>` reais, nunca só `onClick`)
- Header (T03): Início · Catálogo · Portfólio · O cuteleiro · Orçamento (já previsto).
- Rodapé: links para as landings de tipo com peça (Gyuto, Santoku, Nakiri, Churrasco…) e para o guia quando existir.
- Home: seção **categorias** e cada item da seção **guia** ("Qual faca escolher?") apontam para `/catalogo/<tipo>`.
- Catálogo: chips de tipo são links para `/catalogo/<tipo>` (funciona sem JS, e é o link que o Google segue).
- Faca: breadcrumb, link para a landing do tipo, "Outras facas <tipo>" (até 3, mesmo tipo, à venda primeiro) e, vendida, "Encomende uma parecida" → `/orcamento?faca=`.
- Portfólio: cada peça linka para `/faca/<slug>`.
- Interesse no WhatsApp: `/api/interesse/...` com `rel="nofollow"` (já no plano).

### 2.3 Breadcrumbs (visíveis + `BreadcrumbList`)
- Faca à venda: Início › Catálogo › Gyuto › Gyuto Kiri 210mm
- Faca vendida: Início › Portfólio › Gyuto Ishi 210mm
- Landing: Início › Catálogo › Gyuto
- Guia: Início › Guia › <título>
Home, catálogo, portfólio, cuteleiro e orçamento: sem breadcrumb visível (1 nível), sem `BreadcrumbList`.

---

## 3. Dados estruturados (JSON-LD)

Um `<script type="application/ld+json">` por página, gerado no servidor por `lib/seo/jsonld.ts` (funções puras, testadas), com `@graph` e `@id` estáveis (`https://tateishiknives.com/#org`, `/#site`, `/cuteleiro#rafael`). Texto do JSON-LD = texto visível na página (regra do Google).

| Página | Tipos |
|---|---|
| todas (layout) | `Organization` (`#org`) + `WebSite` (`#site`) |
| `/` | as do layout |
| `/catalogo`, `/catalogo/<tipo>` | `BreadcrumbList` (só na landing); `CollectionPage` opcional, sem `ItemList` de rich result (carrossel não se aplica a loja pequena) |
| `/faca/<slug>` | `BreadcrumbList` + `Product` (regras abaixo) |
| `/cuteleiro` | `AboutPage` com `mainEntity` = `Person` (`#rafael`) |
| `/guia/<slug>` | `Article` (`author` = `#rafael`) + `BreadcrumbList` |

**Organization** (`#org`): `name` "R. Tateishi — Cutelaria Artesanal", `alternateName` "R. Tateishi", `url`, `logo` (PNG quadrado ≥ 112 px, servido de `/logo-claro.png` ou versão quadrada), `founder` → `#rafael`, `sameAs` ["https://www.instagram.com/tateishi_knives/"] (YouTube e Perfil da Empresa entram quando existirem), `contactPoint` { `contactType` "sales", `telephone` (número de `settings.whatsapp`), `availableLanguage` "pt-BR" }, `address` { `@type: PostalAddress`, `addressLocality`: "Sorocaba", `addressRegion`: "SP", `addressCountry`: "BR" } **sem rua nem CEP**; `areaServed` { `@type: Country`, `name`: "Brasil" }. Cidade oficial = Sorocaba (confirmada pelo dono), igual à do Perfil da Empresa no Google. Votorantim não entra em `address`; se quiser, `areaServed` vira lista [Country Brasil, City Sorocaba, City Votorantim] (opcional, sem efeito de rich result).
**LocalBusiness: não (definitivo).** O dono decidiu que a oficina não recebe visitas. `LocalBusiness` pede endereço completo e serve a quem atende no local; publicar rua ou horário seria informação falsa ou exposição desnecessária. Fica `Organization`, sem `openingHoursSpecification`, sem `geo`, sem `streetAddress`/`postalCode`. Só reabrir se um dia houver loja ou atendimento presencial.

**WebSite** (`#site`): `name` "R. Tateishi", `alternateName` "R. Tateishi — Cutelaria Artesanal", `url`, `inLanguage` "pt-BR", `publisher` → `#org`. Sem `SearchAction` (a caixa de busca de sitelinks foi descontinuada pelo Google em 2024).

**Person** (`#rafael`): `name` "Rafael Tateishi", `jobTitle` "Cuteleiro", `worksFor` → `#org`, `image` (foto da página), `sameAs` só se houver perfil pessoal do Rafael (o @tateishi_knives é da marca e fica no `#org`), `knowsAbout` ["facas japonesas", "facas de churrasco", "forja"].

**Product** (`/faca/<slug>`), conforme as diretrizes de Product/merchant listing do Google ([merchant listing](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing), [Product](https://developers.google.com/search/docs/advanced/structured-data/product)):
- Sempre: `name`, `image` (as URLs das fotos, maior largura), `description`, `sku` = slug, `brand` { `@type: Brand`, `name`: "R. Tateishi" }, `material` (aço), `category` (tipo), `additionalProperty` (comprimento mm, HRC, cabo).
- **Com preço** (`preco != null`): `offers` { `@type: Offer`, `price` (número), `priceCurrency: "BRL"`, `availability`, `itemCondition: NewCondition`, `url`, `seller` → `#org` }.
  - `disponivel` → `https://schema.org/InStock`
  - `encomenda` → `https://schema.org/MadeToOrder` (**conferir no Rich Results Test na T26**; se não aceito, `PreOrder`)
  - `vendida` → `https://schema.org/SoldOut` (mantém o último preço; é verdade e o Google aceita)
- **"Sob consulta"** (`preco == null`): **não emitir `Product`** (só `BreadcrumbList`). Motivo: o Google exige `offers`, `review` ou `aggregateRating` em Product; `Offer` sem `price` gera erro no relatório de produtos. Nunca inventar preço nem usar "a partir de". O medidor do painel avisa: "Com preço, a faca pode aparecer com preço no Google".
- Sem `aggregateRating`/`review` até haver avaliações reais publicadas na própria página (depoimento escolhido pelo dono não conta: avaliação autoatribuída é vetada).
- `shippingDetails` e `hasMerchantReturnPolicy`: só quando houver política escrita (fase 2, com checkout). Até lá são apenas avisos, não erros.

**FAQPage:** o Google restringiu em 2023 e encerrou os rich results de FAQ em 2026 ([doc](https://developers.google.com/search/docs/appearance/structured-data/faqpage), [SEJ](https://www.searchenginejournal.com/google-drops-faq-rich-results-from-search/574429/)). O bloco FAQ do builder continua (é bom conteúdo para pessoas e para buscadores de IA), renderizado como `<details>/<summary>` em HTML semântico, **sem** JSON-LD FAQPage. Não vale o código.

**ImageObject:** não como entidade solta. As fotos entram em `Product.image`; `Organization.logo` e `Person.image` como URL. Metadados de licença (`creditText`, `copyrightNotice`) só se o dono quiser o selo "Licenciável" nas imagens (YAGNI).

Validação: Rich Results Test e Schema Markup Validator manualmente na T26; o script `seo:check` (§9) valida estrutura mínima em toda página.

---

## 4. Metadados

### 4.1 Padrões (Next `metadata`/`generateMetadata`)
- Raiz (`app/layout.tsx`, T24): `metadataBase: new URL('https://tateishiknives.com')`, `title: { default, template: '%s | R. Tateishi' }`, `openGraph` padrão (`siteName: 'R. Tateishi'`, `locale: 'pt_BR'`, `type: 'website'`, imagem `/og-padrao.jpg` 1200×630), `twitter: { card: 'summary_large_image' }`, `<html lang="pt-BR">`.
- Toda página: `alternates.canonical` = caminho sem query (absoluto via `metadataBase`).
- Título > 60 caracteres: tira o sufixo " | R. Tateishi" antes de cortar texto (`title.absolute`).
- Descrição: 70–155 caracteres, termina com chamada ("Fale no WhatsApp", "Peça um orçamento").

### 4.2 Templates (padrão de fábrica; o dono pode sobrescrever, §5)

| Página | Title (≤ 60) | Description (≤ 155) |
|---|---|---|
| `/` | Facas japonesas e de churrasco artesanais \| R. Tateishi | Facas de cozinha de inspiração japonesa e de churrasco feitas uma a uma, à mão, por Rafael Tateishi. Peças prontas e sob encomenda. |
| `/catalogo` | Catálogo de facas japonesas artesanais \| R. Tateishi | Gyuto, santoku, nakiri, petty e facas de churrasco artesanais, prontas para entrega. Veja aço, medidas e preço e fale no WhatsApp. |
| `/catalogo/<tipo>` | Faca {Tipo} artesanal feita à mão \| R. Tateishi · churrasco: Faca de churrasco artesanal feita à mão \| R. Tateishi | {1ª frase do texto do tipo}. {n} peças à venda ou sob encomenda. Fale no WhatsApp. |
| `/faca/<slug>` | {nome}: faca {tipo} artesanal em {aço} (encurta: `{nome} em {aço}` → `{nome}`) | {tipo} artesanal, aço {aço}, {comprimento} mm, {hrc} HRC, cabo {cabo}. {preço formatado \| "Preço sob consulta" \| "Peça vendida: encomende uma parecida"}. |
| `/portfolio` | Portfólio: facas artesanais já entregues \| R. Tateishi | Facas feitas sob medida para cozinheiros e churrasqueiros de todo o Brasil, com a história de cada peça. Encomende a sua. |
| `/cuteleiro` | Rafael Tateishi, cuteleiro em Sorocaba (SP) \| R. Tateishi | Rafael Tateishi forja facas japonesas e de churrasco à mão em sua oficina em Sorocaba (SP). Encomendas para todo o Brasil. |
| `/orcamento` | Faca artesanal sob encomenda: peça um orçamento | Escolha perfil, aço, comprimento, cabo e gravação. Conversa inicial e esboço sem custo, prazo médio de 30 a 60 dias. |
| `/privacidade` | Política de privacidade \| R. Tateishi | Como tratamos os dados do pedido de orçamento. |

H1 continua sendo o texto editorial do builder (ex.: "Catálogo 刃物"); o `<title>` carrega a palavra-chave. **Exatamente um `<h1>` por página**: a seção que o contém (hero/topo) vira `fixa` (pode mover e editar, não ocultar nem excluir). Kanji decorativo fica com `aria-hidden` e `lang="ja"` (já no protótipo).

### 4.3 Imagem de compartilhamento (OG) — sem `next/og`
`next/og` (Satori + resvg em WASM) no OpenNext: o pacote `@vercel/og` adiciona ~1,4 MiB de `resvg.wasm` ao Worker, o OpenNext resolve a entrada Node (que instancia WASM em tempo de execução, proibido no workerd) e há issues abertos sobre isso ([#1376](https://github.com/opennextjs/opennextjs-cloudflare/issues/1376), [PR #1437](https://github.com/opennextjs/opennextjs-cloudflare/pull/1437), [relato](https://dev.to/jdgamble555/using-og-image-outside-of-node-22f)). Mesmo funcionando, gerar PNG custa dezenas de ms de CPU, contra 10 ms do plano grátis. **Não confirmado que funcione; não usar.**
**Decisão:** a imagem OG da faca é a **capa recortada em 1200×630 JPEG (q 0,85)**, gerada **no navegador** pelo mesmo canvas do upload (T10/T15), gravada em `fotos/<uuid>/og.jpg`. JPEG e não WebP porque WhatsApp/Facebook/LinkedIn mostram JPEG sem surpresa. O dono pode escolher outra foto como imagem de compartilhamento (T26). Páginas do builder: imagem escolhida no painel de SEO (mesmo recorte) ou `/og-padrao.jpg` (logo sobre papel washi, arquivo estático feito uma vez).
`og:type` = `website` (o Next não tem `product`; não faz falta). `og:image:alt` = alt da capa.

### 4.4 Robots e sitemap
- `robots.ts`: `Allow: /`, `Disallow: /admin`, `Disallow: /api/`, `Sitemap: https://tateishiknives.com/sitemap.xml`. **Não** bloquear `/img/`, `/_next/`.
- `/admin` também com `robots: { index: false }` no layout do painel (camada dupla).
- `?preview`/draft mode: `noindex` e `Cache-Control: private, no-store`.
- `sitemap.ts`: URLs absolutas `https://tateishiknives.com`; `lastModified` = `updated_at` da faca / da página publicada (`page_content.updated_at`); `images` = fotos da faca (URLs absolutas de `/img/...` na largura 1600) — o tipo `MetadataRoute.Sitemap` aceita `images` (Next 16.4.6 instalado; **conferir**; se não, gerar `sitemap.xml` em route handler com `image:image`). Sem `changefreq`/`priority` (o Google ignora). Incluir landings de tipo com peça e guias quando existirem.
- **hreflang: não agora.** Site só em pt-BR, público no Brasil: `lang="pt-BR"` e `og:locale` bastam. Preparar nada (YAGNI); se um dia houver versão em inglês, entra `alternates.languages` no `generateMetadata`, sem mudar URLs atuais.

---

## 5. Campos de SEO editáveis pelo dono

| Onde | Campo | Limite | Padrão (se vazio) |
|---|---|---|---|
| Cadastro da faca (wizard, passo "Google e redes sociais", recolhido por padrão) | Título no Google | 60 | template §4.2 |
| | Descrição no Google | 155 | template §4.2 |
| | Endereço (slug) | 60, `[a-z0-9-]`, único | gerado do nome; **trava após publicar** |
| | Texto alternativo de cada foto | 125 | "{nome}, faca {tipo} artesanal — foto {n}" (1ª foto: "…, vista lateral") |
| | Imagem de compartilhamento | uma das fotos | capa |
| Page builder (cada uma das 4 páginas, painel "Google e redes sociais") | Título, descrição, imagem de compartilhamento | 60 / 155 | template §4.2 / `og-padrao.jpg` |
| | Alt das imagens das seções e blocos | 125 | obrigatório no campo de imagem; vazio só com "imagem decorativa" marcado |
| Painel → Catálogo → "Textos dos tipos" | Por tipo: título, descrição, texto de introdução (2–3 parágrafos) | 60 / 155 / 1500 | textos do guia da home (protótipo) |

Armazenamento (sem tabela nova): faca → colunas `seo_title`, `seo_description`, `og_image` em `knives` (migration `0003_seo.sql`, T26) e `images.alt` (já existe); páginas → chaves `seo.title`, `seo.description`, `seo.image` dentro de `valores` do JSON v2 (mesmo fluxo rascunho/publicar e mesmo `sanitizePage`); tipos → `settings` com chave `tipo.<slug>` (JSON validado com zod).

**Medidor** (`lib/seo/score.ts`, função pura, a mesma no painel e no `seo:check`): por campo, verde/amarelo/vermelho e uma frase.
- Título: verde 30–60 e contém o tipo da faca (ou a palavra-chave da página); amarelo fora da faixa ou sem o tipo; vermelho vazio após padrão (não acontece) ou > 70.
- Descrição: verde 70–155; amarelo 50–69 ou 156–170; vermelho fora disso.
- Fotos: vermelho se alguma sem alt; amarelo se alt igual ao padrão em todas.
- Preço: amarelo "Sob consulta: sem preço a faca não aparece com preço no Google".
- Palavra vetada (§1.2): vermelho com a palavra destacada.
Prévia "Como aparece no Google" (título azul, URL, descrição, cortes com "…") ao lado dos campos. Nenhum campo é obrigatório para publicar.

---

## 6. Performance e Core Web Vitals

**Metas** (campo, p75, celular 4G): **LCP < 2,5 s**, **CLS < 0,1**, **INP < 200 ms**; laboratório: Lighthouse Performance ≥ 90 e SEO = 100 em `/`, `/catalogo`, `/faca/<slug>`.

**Renderização e cache (o ponto que mais pesa):**
- As 4 páginas do builder, landings de tipo e `/faca/<slug>` são **estáticas** (SSG + `generateStaticParams` das publicadas) e invalidadas por `revalidatePath`/`revalidateTag` nas mutações do painel (o plano já chama `revalidatePath`). Nada de `searchParams` no Server Component dessas páginas: filtros secundários do catálogo leem a URL no cliente.
- **Hoje o `(site)/layout.tsx` chama `connection()`** (PLANO §7: lê `getWhatsapp()` do D1 para o botão flutuante e o rodapé), o que deixa **todas** as páginas do site dinâmicas. Correção (T24): o flutuante e o rodapé passam a apontar para `/api/interesse/geral?origem=flutuante|rodape` (que já lê o número no D1 e redireciona); o layout não lê mais o banco e o `connection()` sai. Mata dois coelhos: páginas estáticas e todo clique no WhatsApp contado (§9).
- **Prévia do builder com `draftMode()`**, não `?preview=draft`: rota `GET /api/admin/preview?p=<página>` (exige sessão) liga o draft mode e redireciona; a página lê o rascunho só se `draftMode().isEnabled` **e** a sessão for válida. Ler `searchParams` tornaria a página dinâmica para todos os visitantes.
- OpenNext: `incrementalCache` no R2 (bucket `MEDIA` com prefixo ou bucket próprio), `tagCache` no D1 (para a revalidação sob demanda) e **cache interception** ligado (serve a página em cache sem carregar o servidor Next: menos CPU). Sem fila (não usamos revalidação por tempo). **Conferir nomes exatos na versão instalada do `@opennextjs/cloudflare`.**
- Medir no deploy (T22): CPU por requisição no painel do Worker (p50/p99) com as páginas em cache; se passar de 10 ms com frequência, é o sinal para o plano pago (US$ 5) antes de divulgar.

**Imagens:** loader R2 do plano (480/960/1600 WebP 0,82). `width`/`height` sempre (vêm de `images`); `sizes` real por contexto (card: `(max-width:640px) 100vw, 33vw`; galeria da faca: `(max-width:900px) 100vw, 60vw`); **`preload` (Next 16; antigo `priority`) só na imagem LCP** (hero da home, topo das páginas do builder se tiver foto, capa da faca); o resto `loading="lazy"`. AVIF: **não** — o canvas não gera AVIF de forma confiável nos navegadores; WebP já corta ~30% do JPEG. `object-position` (`posicao`) mantido.
**Fontes:** `next/font` (self-host, sem chamada ao Google): Manrope variável `subsets: ['latin']`, `display: 'swap'`; Shippori Mincho só 2 pesos, `subsets: ['latin']`, `display: 'swap'`, `adjustFontFallback`. Os kanji decorativos caem na fonte do sistema (Hiragino/Noto CJK) — baixar uma fonte CJK inteira por 10 caracteres não compensa (o logo 立石 já é imagem). Revisar na entrega da T03.
**JS mínimo:** Server Components por padrão; cliente só em menu mobile, filtros do catálogo, galeria/lightbox da faca, formulário de orçamento e Turnstile (só em `/orcamento`). `PreviewBridge` e `edit-mode` carregados por `import()` dinâmico **apenas** em draft mode: não entram no bundle de visitante. Vídeo YouTube/Vimeo como **fachada** (miniatura + botão; o iframe nocookie só no clique). Revelação `.rv` sem esconder conteúdo sem JS (plano) e sem deslocar layout (só `opacity`/`transform`: CLS zero).
**Rede:** HTTP/3 e Brotli já vêm da Cloudflare; `/img` com `immutable` (plano). Cloudflare **Crawler Hints** ligado (IndexNow grátis para Bing/Yandex).

---

## 7. Conteúdo: Guia (blog)

O protótipo já tem a seção "Qual faca escolher?" na home. Proposta: `/guia` (lista) e `/guia/<slug>` (artigo), autor Rafael (E-E-A-T: experiência de quem forja), 800–1500 palavras, fotos próprias da oficina, links para as landings de tipo e para o orçamento.

Pautas priorizadas (intenção × chance de ranquear × proximidade da venda):
1. Como escolher sua primeira faca japonesa (hub; linka todas as landings)
2. Gyuto ou santoku: qual comprar
3. Como escolher faca de churrasco: tamanho, aço e perfil
4. Aço carbono ou inox: o que muda no dia a dia (pátina, ferrugem, cuidado)
5. Como afiar faca japonesa em pedra (com vídeo do Rafael)
6. Aços para facas: Aogami, Shirogami, VG10, damasco e o que é HRC
7. Como cuidar da sua faca artesanal (lavar, secar, guardar, tábua certa)
8. Quanto custa uma faca artesanal e por quê
9. Faca de presente: como escolher e personalizar (gravação, cabo, saya) — puxa `/orcamento`
10. Do aço à entrega: como nasce uma faca sob encomenda (processo com fotos; linka `/cuteleiro`)

**Quando:** depois do lançamento (fase 1.5, T27). Antes do lançamento, o conteúdo de maior valor vai nas **landings de tipo** (T25), que reaproveitam os textos do guia da home. Motivo: o guia precisa de texto do Rafael e de modelo de dados/edição próprio; sem conteúdo real, publicar guia vazio não ajuda. Ritmo sugerido: 1 artigo a cada 2 semanas, começando pelos itens 1–3.

---

## 8. SEO local e fora do site — checklist do dono

1. **Google Search Console:** propriedade de **domínio** `tateishiknives.com`, verificada por registro TXT no DNS da Cloudflare (o dev faz em 2 minutos). Enviar `https://tateishiknives.com/sitemap.xml`. Pedir indexação da home, catálogo e 3 facas principais.
2. **Bing Webmaster Tools:** importar do Search Console (1 clique). Ligar **Crawler Hints** na Cloudflare.
3. **Perfil da Empresa no Google** (Google Business Profile) como **empresa de área de atendimento, sem endereço público**: no cadastro, responder que **não** atende clientes no endereço; o endereço informado serve só para a verificação e fica oculto; áreas de atendimento: Sorocaba, Votorantim e região (o Google limita a ~20 áreas e recomenda um raio de até ~2 h de carro; o envio para o Brasil todo vai na descrição, não nas áreas); **sem horário de funcionamento** no local (pode deixar "atendimento pelo WhatsApp" na descrição). Nome "R. Tateishi — Cutelaria Artesanal" (igual ao site), categoria mais próxima de cutelaria/fabricante de facas disponível na lista, telefone/WhatsApp, link `https://tateishiknives.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp`, 10+ fotos reais (oficina, forja, peças), descrição com "facas japonesas e de churrasco artesanais". A verificação pode pedir vídeo da oficina.
4. **Avaliações:** pedir a cada cliente, depois da entrega, uma avaliação no Perfil da Empresa (link curto do próprio GBP). Nunca oferecer desconto em troca, nunca escrever avaliação própria. Responder todas.
5. **Instagram** (@tateishi_knives): link da bio para o site com `?utm_source=instagram`; cada post de peça nova com o link da faca nos stories. Mesmo nome e mesma foto de perfil em todo lugar.
6. **YouTube** (não existe ainda; opcional, alto valor): vídeos curtos de forja e afiação; o melhor vira embed no artigo do guia. Título com o termo ("como afiar faca japonesa na pedra").
7. **Menções e links:** grupos e fóruns de churrasco e de cozinha, chefs que usam as facas, imprensa local, eventos/feiras de cutelaria. Um link de um chef ou de um site de churrasco vale mais que 50 diretórios (não comprar links).
8. **Dados confirmados:** cidade oficial **Sorocaba (SP)**; oficina **não recebe visitas** → `Organization` e Perfil da Empresa como área de atendimento. Nada pendente aqui.
9. **Keyword Planner** (opcional): conferir os volumes estimados da §1 e ajustar títulos.
10. **Google Merchant Center / listagens gratuitas:** **não na fase 1** (exige compra no site; fica para a fase 2 com checkout).

---

## 9. Medição

- **Search Console:** impressões, cliques e posição por consulta e por página; relatórios de Produtos e Breadcrumbs (erros de JSON-LD); Core Web Vitals de campo (quando houver tráfego).
- **Cloudflare Web Analytics** (grátis, sem cookie, sem dado pessoal: não precisa de banner pela LGPD): script beacon com o token em `NEXT_PUBLIC_CF_BEACON_TOKEN`, só renderizado se o token existir (fora de dev e do painel). Dá visitas, páginas, referências e Web Vitals reais (LCP/INP/CLS).
- **Conversões, sem script:** já são gravadas no D1.
  - **Clique no WhatsApp** = linha em `interests` (T09). Para contar todos, **todo** link de WhatsApp do site passa por `/api/interesse/<id|geral>?origem=` — incluindo o botão flutuante, rodapé, cuteleiro e portfólio. `origem` ∈ `home`, `catalogo`, `tipo`, `faca`, `portfolio`, `cuteleiro`, `flutuante`, `rodape`, `outro`.
  - **Orçamento enviado** = linha em `quotes` (T12).
  - Início do painel (T13) mostra interesses por faca **e por origem** nos últimos 30 dias, e orçamentos no mês.
- Rotina mensal (5 min, o dono): Search Console → Desempenho → 10 consultas com mais impressões; se uma consulta boa tem posição 8–20, reforçar a página dona (título, texto, link interno).

---

## 10. Verificação automática: `npm run seo:check`

`scripts/seo/check.mjs` (Node, sem dependência nova; `fetch` + regex sobre o nosso próprio HTML). Roda contra `npm run preview` (`BASE_URL=http://localhost:8787`, padrão) ou produção (`BASE_URL=https://tateishiknives.com`). Sai com código 1 em erro; avisos não falham.
1. `/robots.txt`: tem `Disallow: /admin`, `Disallow: /api/`, `Sitemap: https://tateishiknives.com/sitemap.xml`; não bloqueia `/img/`.
2. `/sitemap.xml`: XML válido, só URLs `https://tateishiknives.com/...`, cada URL (reescrita para `BASE_URL`) responde 200, tem `lastmod`; faca não publicada não aparece.
3. Para cada URL do sitemap: `<html lang="pt-BR">`; 1 `<title>` (erro se vazio ou duplicado entre páginas; aviso se > 60); `meta description` (erro se ausente/duplicada; aviso fora de 70–155); **exatamente 1 `<h1>`**; `link rel=canonical` = a própria URL de produção sem query; sem `noindex`; `og:title`, `og:description`, `og:image` absoluto; **todo `<img>` com atributo `alt`**; cada `application/ld+json` faz `JSON.parse` e tem `@context`; regras por rota: layout → `Organization` + `WebSite`; `/faca/*` → `BreadcrumbList` e, se a página mostra preço, `Product.offers.price` numérico + `priceCurrency: "BRL"` + `availability` URL schema.org; sem preço → nenhum `Product`; `/catalogo/<tipo>` → `BreadcrumbList`; `/cuteleiro` → `Person`.
4. Texto visível sem palavras vetadas (§1.2) → aviso.
5. `/faca/nao-existe` → 404; `/admin` → `noindex` ou redirecionamento ao login com `noindex`; `/catalogo?tipo=Gyuto` → 308 para `/catalogo/gyuto`; `/orcamento?faca=x` → canonical `/orcamento`.
6. Opcional `SEO_LH=1`: `npx -y @lhci/cli autorun` em `/`, `/catalogo` e uma faca (Performance ≥ 0,9, SEO = 1). Fora do `npm run check` (precisa de Chrome; não é dependência do projeto).

Em produção (depois da T22): PageSpeed Insights das mesmas 3 URLs e o Rich Results Test de 1 faca com preço, 1 sem preço e 1 vendida.

---

## 11. Riscos de SEO
- **Conteúdo fino:** 15 facas e landings com 1 peça. Mitigação: landing só indexa com ≥ 1 peça e com texto de introdução de verdade (≥ 150 palavras); vendidas continuam indexáveis no portfólio.
- **Fotos de simulação** (`docs/pages/assets/fotos/CREDITOS.md`) não podem ir ao ar indexadas: trocar antes de enviar o sitemap (checklist do PLANO, item 7).
- **CPU de 10 ms** do plano grátis: se o cache não segurar, páginas dão erro 1102 → queda de rastreamento. Medir na T22.
- **Dono troca o H1/oculta seção:** a seção com H1 é `fixa`; o `seo:check` pega H1 ausente/duplicado.
- **Slug trocado depois de publicar:** bloqueado no painel (§2.1).

---

## 12. Contrato de `lib/seo` (T24 cria; T06, T07, T25, T26 importam assumindo estas assinaturas)

```ts
// src/lib/seo/meta.ts — puro
export const SITE_URL = 'https://tateishiknives.com';
export const BRAND = 'R. Tateishi';
export function fitTitle(title: string): string;            // tira " | R. Tateishi" e depois corta em 60 com "…"
export function fitDescription(text: string): string;      // corta em 155 na última palavra
export function pageMetadata(o: {
  title: string; description: string; path: string;         // path sem query, ex. '/catalogo/gyuto'
  image?: { url: string; alt: string }; noindex?: boolean;
}): Metadata;                                               // title absolute, canonical, openGraph, twitter
export function knifeTitle(k: Knife): string;               // template §4.2
export function knifeDescription(k: Knife): string;         // template §4.2
export const FORBIDDEN_WORDS: string[];                     // §1.2

// src/lib/seo/jsonld.ts — puro, devolve objetos (sem @context; o JsonLd põe)
export const BUSINESS = { city: 'Sorocaba', region: 'SP', country: 'BR', areaServed: 'Brasil',
  sameAs: ['https://www.instagram.com/tateishi_knives/'] } as const;
export function organization(o: { whatsapp: string }): object;  // usa BUSINESS: address sem rua, areaServed Country Brasil, sameAs
export function website(): object;
export function breadcrumbs(items: { name: string; path: string }[]): object;
export function product(k: Knife, imageUrls: string[]): object | null; // null se preco == null
export function person(o: { image?: string; sameAs?: string[] }): object;

// src/components/seo/JsonLd.tsx — Server Component
// <script type="application/ld+json"> com {"@context":"https://schema.org","@graph":[...]}
// Única exceção permitida a dangerouslySetInnerHTML: JSON.stringify(...).replace(/</g, '\\u003c')
export function JsonLd({ data }: { data: object | object[] }): JSX.Element;

// src/components/seo/Breadcrumbs.tsx — Server Component: <nav aria-label="Você está em"> + JsonLd(breadcrumbs)
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }): JSX.Element;
```
`src/lib/seo/score.ts` (T26): `scoreSeo(input) → { campo, nivel: 'ok'|'atencao'|'ruim', mensagem }[]`, usado no painel e no `seo:check`.

**Textos de fábrica a corrigir (dados do dono, 02/12/2026):** `FOOTER_DEFAULTS` em `src/components/site/Footer.tsx` (e o `padrao` de `rodape.*` na definição da home, T05): `instagram` "@tateishi_knives", `instagramLink` "https://www.instagram.com/tateishi_knives/", `texto` acrescenta "Oficina em Sorocaba (SP) · Envio para todo o Brasil". Página `/cuteleiro` (T07): o texto de fábrica cita a oficina em Sorocaba (SP), a área atendida (Sorocaba, Votorantim e região) e o envio para todo o Brasil.
