# COPY — R. Tateishi — Cutelaria Artesanal (tateishiknives.com)

Data: 02/12/2026. Autor: terminal **copy-tateishi** (pedido do Main, ask 1164296f). Público: Brasil, pt-BR.
Escopo: textos de fábrica (`padrao`) das 4 páginas do page builder, glossário japonês e microcopy. **Nenhum código foi editado**: o Main aplica.
Base: `src/lib/pages/{home,catalogo,portfolio,cuteleiro}/definition.ts`, `src/components/site/Footer.tsx`, `src/lib/whatsapp.ts`, `docs/plano/SEO.md`, Instagram público @tateishi_knives.

---

## 0. Fontes e o que foi confirmado

### 0.1 Instagram (lido sem login em 02/12/2026)
- Nome exibido: **Rafael Tateishi Cutelaria** (@tateishi_knives, selo de verificado). ~3,9 mil seguidores.
- Bio: **"Cutelaria Artesanal Tateishi / Forjando qualidade e tradição desde 2017. / Facas de alta performance feitas à mão"** (pode estar truncada: o "… mais" não abre sem login).
- Destaques (só os títulos): "Japão 3.0", "Afiação", "produção 2.0", "Interação", "Forno térmico", "clientes 👊🏼", "🥩", "🍣", "🎣", "fornecedores 🔥".
- **Não deu para ler:** legendas dos posts, comentários, reels, conteúdo dos destaques. Os alt texts são automáticos do Instagram (ex.: "faca, sushi, pinças"), não do Rafael.

**Fatos confirmados que o texto pode usar:** forja à mão **desde 2017**; "cutelaria artesanal"; "facas … feitas à mão"; oficina em **Sorocaba (SP)**, **não recebe visitas**, **envio para todo o Brasil** (dono, SEO.md); Instagram oficial.
**Conflito encontrado:** o texto atual diz "12+ anos de forja" e uma linha do tempo que começa em 2014. O Instagram diz **desde 2017** (≈ 9 anos). Os textos novos usam 2017.
**Pistas que viram pergunta, não texto:** "Japão 3.0" (viagem? curso? 3ª ida?), "Forno térmico" (tratamento térmico em forno, não só forja a gás?), "Afiação" (serviço de afiação/reafiação?), 🍣 e 🎣 (facas de sushi/peixe e de pesca?). Ver §5.

### 0.2 Termos japoneses: como foram conferidos
Fontes: Wiktionary em inglês (seção Japanese) e Wikipedia "Japanese kitchen knife" e ja.wikipedia "立石" (desambiguação). Kotobank não carregou resultados (busca só no cliente). Só entra no glossário o que alguma dessas fontes confirmou.
**Não confirmados e portanto fora do site:** hamon (刃文), kurouchi (黒打), migaki, nashiji (梨地), wa-handle/和包丁, 焼き入れ. Honyaki foi confirmado (Wikipedia: aço carbono, têmpera diferencial), mas **não usamos** porque não sabemos se o Rafael faz honyaki.

### 0.3 立石 — o que sabemos e o que não
- 立石 (たていし, Tateishi) aparece no Wiktionary **só como sobrenome**. A ja.wikipedia lista sobrenome, nomes de lugares, uma pedra grande na costa de Yokosuka e, com outra leitura (りっせき, risseki), um termo de arqueologia para um tipo de megálito.
- Os kanji, separados: **立** = ficar de pé, erguer-se, levantar (leituras tatsu, tateru); **石** (ishi) = pedra.
- **"Pedra de afiar" é 砥石 (toishi), não 立石.** O texto atual de `nome.texto` ("é também a pedra de afiar") está **errado** e sai.
- **"A pedra que se ergue" não é o significado do sobrenome**: é a leitura dos dois kanji lado a lado. O texto novo diz exatamente isso ("escrito com os kanji de erguer-se e pedra") e assume a imagem como nossa, sem afirmar que é o significado.

---

## 1. Guia de voz

### 1.1 Princípios
0. **Primeira pessoa, do cuteleiro.** (Pedido do dono, 04/12/2026.) O site fala como o Rafael falaria na bancada: "faço", "forjo", "me conta", "a gente conversa". Nunca "o Rafael responde" nem "a oficina oferece". Português do dia a dia, sem conceito japonês para enfeitar (shokunin, monozukuri, ichigo ichie, wabi-sabi saíram do texto), sem fórmula de IA ("Do aço ao fio", "nada é X, nada é Y", dois-pontos explicando tudo). O nome completo só aparece onde é nome: assinatura, título da página do cuteleiro, SEO e dados estruturados. Na mensagem pronta do WhatsApp quem fala é o cliente ("Olá, Rafael!").
0b. **Soar como gente, não como anúncio.** (Revisão de 07/12/2026, lida como um cliente que quer a primeira faca boa.) Evitar: a mesma tríade repetida em várias seções ("geometria, equilíbrio e fio"; "uma de cada vez"); frase de efeito no fim de parágrafo ("Faca bonita é faca que corta bem"); antítese "não X, nem Y" / "não existe X, existe Y"; slogan de título ("A faca que ainda não existe"); número de marketing ("100%"); plural corporativo ("não conseguimos", "podermos"); "investimento" no lugar de "valor". Preferir: o que o cliente quer saber (prazo, se a foto é a faca, como pago), detalhe concreto da bancada (aço laranja, o 立石 gravado na lâmina), "pra" e "me chama" onde é conversa, erros de formulário em tom de conversa ("Faltou o seu nome."). Não inventar história: o que não está confirmado (§0.1) continua fora.
1. **Ofício antes de ornamento.** Falamos como quem está na bancada: aço, fio, geometria, cabo, equilíbrio, tábua, brasa. Verbos concretos (forjar, temperar, desbastar, afiar, encabar). A referência japonesa é o *shokunin* (職人, artesão): seriedade com o trabalho, não exotismo.
2. **O japonês é vocabulário, não fantasia.** Termo japonês só quando nomeia algo real (o perfil da faca, a obra, o artesão), com a tradução em português na primeira vez. Kanji só os confirmados (§2). Nada de samurai, katana, ninja, zen, honra de guerreiro, "segredo milenar". Conceitos da cultura japonesa (monozukuri, wabi-sabi, ichigo ichie…) entram no máximo 2 por página, sempre explicados numa frase (§2.1).
3. **Fato ou nada.** Só dizemos o que o Rafael ou o Instagram confirmam. Número, ano, prêmio, feira ou técnica sem confirmação não entra; vira [CONFIRMAR COM O RAFAEL] aqui e um texto seguro no site.
4. **Para quem cozinha e para quem acende a brasa.** Duas portas de entrada com o mesmo rigor: a cozinha de inspiração japonesa e o churrasco. Usamos as palavras que as pessoas buscam (SEO.md §1).
5. **Frase curta, tom calmo.** Sem exclamação, sem superlativo vazio ("a melhor", "perfeita", "incomparável"). A peça fala; o texto aponta.

### 1.2 Palavras
| Usamos | Evitamos |
|---|---|
| faca de cozinha artesanal, faca de churrasco artesanal, utensílio culinário artesanal | arma, tático, combate, defesa, facão (vetadas pelo SEO.md §1.2) |
| feita à mão, forjada à mão, uma de cada vez, sob encomenda | samurai, katana, ninja, guerreiro, "lâmina mortal", "afiada como navalha de samurai" |
| aço, fio, geometria, perfil, cabo, equilíbrio, tábua, brasa | zen, milenar, ancestral, místico, "segredo japonês" |
| peça, obra (sakuhin), artesão (shokunin), oficina, bancada | perfeição, a melhor, incomparável, premium (como adjetivo solto) |
| inspiração japonesa (para facas feitas no Brasil) | "faca japonesa legítima/original" (a faca é brasileira) |
| Sorocaba (SP), envio para todo o Brasil | rua, endereço, "venha nos visitar" (a oficina não recebe visitas) |

### 1.3 Regras de forma
- Termo japonês em itálico só no Markdown/CMS se o componente aceitar; no texto puro, sem itálico. Romaji sem macron no texto corrido (gyuto, santoku), com macron só no glossário.
- Kanji decorativo fora de campos de texto corrido continua com `aria-hidden` e `lang="ja"` (SEO.md §4.2). Em campos de texto (`sobretitulo`), kanji só curto e acompanhado do português.
- Nenhum texto publicado pode conter "[CONFIRMAR…]": a tabela traz o **texto seguro** para ir ao ar e a versão a completar quando o Rafael responder.

---

## 2. Glossário (só termos confirmados)

| Escrita | Romaji | Significado (fonte) | Uso no site |
|---|---|---|---|
| 職人 | shokunin | artesão, artífice (Wiktionary) | Cuteleiro: sobretítulo e abertura. Home: hero, uma vez. |
| 作品 | sakuhin | uma obra, em especial obra de arte ou de ofício (Wiktionary) | Portfólio: sobretítulo e texto. |
| 刃物 | hamono | lâmina, ferramenta de corte, em geral faca (Wiktionary) | Catálogo: kanji do topo (já existe). |
| 包丁 | hōchō | faca de cozinha (Wiktionary) | Home: categoria "Facas japonesas". |
| 鞘 | saya | bainha; estojo (Wiktionary) | Orçamento/opcionais, só se o Rafael fizer saya [CONFIRMAR #18]. |
| 研ぐ / 研 | togu | afiar, amolar uma lâmina (Wiktionary) | Cuteleiro: kanji da etapa "Afiação" (já existe). |
| 砥石 | toishi | pedra de afiar (Wiktionary) | Guia/afiação. **Não confundir com 立石.** |
| 鍛える / 鍛 | kitaeru | forjar; treinar (Wiktionary) | Cuteleiro: kanji da etapa "Forja" (já existe). |
| 削る / 削 | kezuru | desbastar, aplainar, raspar (Wiktionary) | Cuteleiro: kanji da etapa "Desbaste" (já existe). |
| 図 | zu | desenho, diagrama, figura (Wiktionary) | Cuteleiro: kanji da etapa "Desenho" (já existe). |
| 仕上げ | shiage | acabamento, conclusão (Wiktionary) | Cuteleiro: etapa "Cabo e acabamento" (ver nota do processo). |
| 鋼 | hagane | aço (Wiktionary) | Opcional: título de "Aços e materiais". |
| 刃 | ha | lâmina, fio (Wiktionary) | Não usado por enquanto. |
| 立 / 石 | tate (tatsu, tateru) / ishi | ficar de pé, erguer-se / pedra (Wiktionary) | Cuteleiro: seção "O nome". |
| 立石 | Tateishi | sobrenome (Wiktionary); também nome de lugares (ja.wikipedia) | Marca. Ver §0.3. |
| 牛刀 | gyūtō | "faca de boi"; nome japonês da faca do chef de estilo ocidental (Wikipedia) | Home (categorias, guia), catálogo. |
| 三徳 | santoku | "três virtudes" (Wikipedia) | Home (categorias, guia). |
| 菜切 | nakiri | "cortador de verduras"; lâmina reta, fio duplo (Wikipedia) | Home (guia). |
| 文化 | bunka | "cultural"; variante do santoku com ponta angulada (Wikipedia) | Landing de tipo. |
| 柳刃 | yanagiba | "lâmina de salgueiro"; faca de sashimi, fio de um lado (Wikipedia) | Landing de tipo. |
| — | petty | faca utilitária / de descascar japonesa, 10 a 18 cm (Wikipedia) | Home (guia). |
| — | kiritsuke | faca longa híbrida de ponta angulada (Wikipedia; kanji não confirmado: escrever só em romaji) | Landing de tipo. |
| 壱 弐 参 肆 伍 陸 漆 捌 | ichi … hachi | numerais 1 a 8 na forma 大字 (daiji), usada em documentos (Wiktionary, 壱) | Cuteleiro: números das seções (já existem). |

### 2.1 Cultura japonesa (estética e filosofia)
Pedido do dono (ask b7d67007): referências à cultura japonesa além da cutelaria. Regra: **no máximo 2 conceitos por página**, cada um explicado em uma frase para quem não conhece, nunca como enfeite solto.

| Escrita | Romaji | Significado (fonte) | Frase de explicação para o site | Página |
|---|---|---|---|---|
| ものづくり (物作り) | monozukuri | fazer coisas; usado para a fabricação com o espírito, a técnica e o orgulho do artesão (ja.wiktionary: nuance de 職人気質 e 職人芸; Wikipedia: "sincere attitude towards production with pride, skill, and dedication") | "Os japoneses chamam de monozukuri o fazer com orgulho, técnica e dedicação." | Home |
| 職人気質 | shokunin katagi | temperamento do artesão: busca a própria técnica e não dobra o padrão por dinheiro ou prazo (ja.wikipedia, seção do artigo 職人; leitura **katagi**, não "kishitsu": きしつ é a leitura de 気質 sozinho, "temperamento") | "Shokunin katagi é o temperamento do artesão japonês: não aceitar atalho por pressa nem por preço." | O cuteleiro |
| 侘寂 / 侘び寂び | wabi-sabi | estética que aceita a impermanência e a imperfeição; beleza sóbria, "pátina rústica" (Wikipedia; Wiktionary "wabi-sabi") | "Wabi-sabi é a estética japonesa que vê beleza no que o tempo marca." | O cuteleiro (aço carbono e pátina) |
| 和食 | washoku | culinária japonesa, comida de estilo japonês (Wiktionary) | "Os perfis vêm do washoku, a cozinha japonesa, e servem igual na cozinha brasileira." | Catálogo |
| 一期一会 | ichigo ichie | "uma vida, um encontro": cada encontro deve ser valorizado, porque não se repete (Wiktionary) | "Ichigo ichie: cada encontro acontece uma vez só. Cada peça também." | Portfólio |
| もったいない | mottainai | "que desperdício"; pena de jogar fora o que ainda serve (Wiktionary) | Reserva: guia de cuidados ("faca boa se afia, não se troca"). Fora das 4 páginas. | — |

**Não usar:** **kodawari** (こだわり). Os dicionários consultados só trazem o sentido de apego, fixação (拘泥); o sentido positivo de "capricho, exigência com a qualidade" não foi confirmado em fonte. Até confirmar, fica fora. **Shokunin kishitsu**: leitura não encontrada; usar **shokunin katagi**.

Conta por página: Home = shokunin + monozukuri · Catálogo = washoku · Portfólio = ichigo ichie (o 作品 do sobretítulo é rótulo, já explicado no glossário) · O cuteleiro = shokunin katagi + wabi-sabi.

**Fora do site até haver fonte:** hamon, kurouchi, migaki, nashiji, wa-handle (和), 焼 / 焼き入れ (têmpera). Se o Rafael usar algum desses acabamentos, conferir em fonte (dicionário ou glossário de fabricante japonês) antes de citar.

---

## 3. Textos por página

Coluna **Novo** = texto de fábrica para ir ao ar. Onde há [#n], o texto novo já é a versão segura; a pergunta n está em §5 e, respondida, pode trocar o texto. "=" = manter o atual. Alts de foto não mudam aqui: as fotos de banco serão trocadas (SEO.md §11) e o alt acompanha a foto real.
Limites usados: sobretítulo ≤ 45, título ≤ 40, legenda/item ≤ 50, texto curto ≤ 220, texto longo ≤ 600 caracteres.

### 3.1 Home — `src/lib/pages/home/definition.ts`
Palavras-chave (SEO.md): marca, "cutelaria artesanal", "faca artesanal", "facas artesanais feitas à mão"; região uma vez no texto, nunca no title.

| Key | Atual | Novo |
|---|---|---|
| hero.sobretitulo | Cutelaria artesanal · Brasil | Cutelaria artesanal · desde 2017 |
| hero.titulo | Aço forjado, | = |
| hero.titulo2 | corte | fio feito |
| hero.destaque | silencioso | à mão. |
| hero.texto | Facas de inspiração japonesa e lâminas de churrasco feitas uma a uma, à mão, do bloco de aço ao fio final. Peças únicas para quem cozinha com intenção. | Facas de cozinha de inspiração japonesa e facas de churrasco artesanais, feitas uma a uma por Rafael Tateishi. Do aço ao fio, as mesmas mãos: o que os japoneses chamam de shokunin, o artesão. |
| hero.botao1.texto | Ver as facas | = |
| hero.botao2.texto | Encomenda personalizada | Encomendar a sua |
| hero.numero1 | 12+ | 2017 |
| hero.numero1.legenda | anos de forja | forjando desde |
| hero.numero2 | 60–63 | = [#1] (se não confirmar: trocar por "100%" / "feitas à mão") |
| hero.numero2.legenda | HRC típico | dureza típica (HRC) [#1] |
| hero.numero3 | 1/1 | = |
| hero.numero3.legenda | peças únicas | cada peça é única |
| categorias.titulo | Categorias | Escolha pelo uso |
| categorias.texto | Cada linha nasce de um uso. Escolha pelo que vai à tábua — ou peça algo que ainda não existe. | Cada perfil de lâmina nasceu de um uso. Escolha pelo que vai à tábua ou à brasa, ou encomende a faca que ainda não existe. |
| categorias.cat1.nome | Japonesas | Facas japonesas |
| categorias.cat1.texto | Perfis clássicos, fio fino | Hōchō: perfis clássicos, fio fino |
| categorias.cat2.nome | Santoku | = |
| categorias.cat2.texto | Três virtudes, uso diário | "Três virtudes": a faca do dia a dia |
| categorias.cat3.nome | Gyuto | = |
| categorias.cat3.texto | A faca do chef | A faca do chef japonesa |
| categorias.cat4.nome | Churrasco | Facas de churrasco |
| categorias.cat4.texto | Campo, fogo e brasa | Para a brasa e a tábua de corte |
| categorias.cat5.nome | Sob encomenda | = |
| categorias.cat5.texto | Desenhada para você → | = |
| destaques.titulo | Em destaque | Saídas da bancada |
| destaques.texto | Peças disponíveis ou recém-saídas da bancada. Valores de referência — cada faca é única e o acabamento pode variar. | Facas prontas para envio ou recém-terminadas. Cada uma é única: o desenho do aço e o acabamento variam de peça para peça. |
| processo.titulo | O processo | Do aço ao fio |
| processo.texto | Quatro etapas, dezenas de horas. Nada é estampado, nada é apressado. | Os japoneses chamam de monozukuri o fazer com orgulho, técnica e dedicação. Aqui são quatro etapas e as mesmas mãos: nada é estampado, nada é apressado. |
| processo.passo1.titulo | Forja | = |
| processo.passo1.texto | O aço é aquecido e martelado até ganhar forma, alinhando a estrutura do metal ao longo da lâmina. | = |
| processo.passo2.titulo | Têmpera | Tratamento térmico |
| processo.passo2.texto | Tratamento térmico controlado e revenimento para chegar à dureza ideal — firme no fio, tenaz no corpo. | Têmpera e revenimento controlados para chegar à dureza certa: firme no fio, tenaz no corpo. |
| processo.passo3.titulo | Afiação | = |
| processo.passo3.texto | Desbaste e polimento em pedras de granulação progressiva, até o fio cortar papel sem esforço. | Desbaste, afiação e polimento, até o fio cortar papel sem esforço. [#2: se afia em pedra, voltar "em pedras de granulação progressiva"] |
| processo.passo4.titulo | Acabamento | Cabo e acabamento |
| processo.passo4.texto | Cabo em madeira nativa estabilizada, ajuste fino do equilíbrio e gravação da marca do cuteleiro. | Cabo, ajuste fino do equilíbrio e a marca do cuteleiro. [#3 madeiras, #4 gravação de 立石] |
| processo.link.texto | Ver o processo completo | = |
| sobre.sobretitulo | O cuteleiro | O cuteleiro · shokunin |
| sobre.titulo | Rafael Tateishi, ferreiro de bancada. | Rafael Tateishi, cuteleiro. |
| sobre.citacao | Uma boa faca desaparece na mão. Sobra só o corte. | = [#5: a frase é do Rafael? se não, ocultar o campo ou trocar por frase dele] |
| sobre.texto1 | Comecei forjando facas de churrasco no quintal e me apaixonei pelo rigor da cutelaria japonesa: geometrias finas, aços duros, nenhum excesso. Hoje cada peça sai da minha oficina com o mesmo cuidado — uma de cada vez. | Forjo facas à mão desde 2017: facas de churrasco e facas de cozinha de inspiração japonesa, com o mesmo rigor de geometria, equilíbrio e fio. Cada peça sai da oficina em Sorocaba (SP) uma de cada vez. [#6 como começou] |
| sobre.link.texto | Conheça o cuteleiro | = |
| sobre.assinatura | Rafael Tateishi | = |
| sobre.cargo | Cuteleiro, fundador | = |
| galeria.titulo | Portfólio | Peças com dono |
| galeria.texto | Algumas peças que já foram para novas cozinhas. O portfólio completo conta a história de cada uma. | Algumas facas que já foram para novas cozinhas e churrasqueiras. No portfólio, cada uma tem a sua história. |
| galeria.foto1–6.legenda | (legendas das fotos de banco) | reescrever com as fotos reais |
| galeria.link.texto | Ver portfólio | Ver o portfólio |
| guia.titulo | Qual faca escolher? | = |
| guia.texto | Um guia rápido. Na dúvida, chame no WhatsApp — a gente conversa sobre como você cozinha. | Um guia rápido. Na dúvida, chame no WhatsApp: a gente conversa sobre como você cozinha. |
| guia.item1.pergunta / .faca / .medida | Uma faca para tudo / Santoku / 165–180 mm | = |
| guia.item1.texto | Lâmina larga e ponta baixa. Corta, pica e fatia legumes, carnes e peixes. Ótima primeira faca. | "Três virtudes" no nome: corta, pica e fatia legumes, carnes e peixes. Lâmina larga, ponta baixa. Ótima primeira faca. |
| guia.item2.pergunta / .faca / .medida | Cozinho muito, gosto de precisão / Gyuto / 210–240 mm | = |
| guia.item2.texto | A faca do chef japonês. Perfil mais longo, permite movimento de balanço e cortes grandes. | O nome quer dizer "faca de boi": é a faca do chef no Japão. Perfil longo, aceita o movimento de balanço e cortes grandes. |
| guia.item3.pergunta / .faca / .medida | Muito vegetal na tábua / Nakiri / 160–180 mm | = |
| guia.item3.texto | Lâmina reta e retangular, contato total com a tábua. Cortes limpos em folhas e raízes. | "Cortador de verduras": lâmina reta e retangular, em contato total com a tábua. Cortes limpos em folhas e raízes. |
| guia.item4.* | Trabalhos pequenos e detalhes / Petty / … / 120–150 mm | = |
| guia.item5.pergunta / .faca / .medida | Fogo, brasa e campo / Churrasco / 150–250 mm | = |
| guia.item5.texto | Lâminas robustas para desossar, porcionar e servir. Aço tenaz que aguenta o tranco. | Facas de churrasco robustas para desossar, porcionar e servir. Aço tenaz, que aguenta o tranco da tábua. |
| cta.sobretitulo | Sob encomenda | = |
| cta.titulo | Uma faca desenhada para a sua mão. | = |
| cta.texto | Escolha perfil, aço, comprimento, madeira do cabo e gravação. Você acompanha cada etapa por fotos até a entrega. | Escolha o perfil, o aço, o comprimento e o cabo. O Rafael conversa com você pelo WhatsApp do desenho à entrega. [#13 fotos de cada etapa; #4 gravação] |
| cta.item1 | Conversa inicial e esboço sem custo | Conversa inicial sem custo [#14 esboço] |
| cta.item2 | Prazo médio de 30 a 60 dias | Prazo combinado na conversa [#15: com o prazo real, voltar "Prazo médio de X a Y dias"] |
| cta.item3 | Envio para todo o Brasil | = |
| cta.botao1.texto | Pedir orçamento | = |
| cta.botao2.texto | Começar no WhatsApp | Conversar no WhatsApp |
| rodape.texto | Facas forjadas à mão no Brasil. Inspiração japonesa, alma de fogo de chão.\nOficina em Sorocaba (SP) · Envio para todo o Brasil | Facas forjadas à mão desde 2017. Inspiração japonesa, brasa brasileira.\nOficina em Sorocaba (SP) · Envio para todo o Brasil |
| rodape.email / rodape.email.link | contato@exemplo.com.br | [#19 e-mail real; sem e-mail, ocultar] |
| rodape.horario | Atendimento seg–sex | Atendimento pelo WhatsApp [#18 dias e horário] |
| rodape.copyright | R. Tateishi — Cutelaria Artesanal. Feito à mão. | = |

`rodape.texto` e `rodape.horario` valem também para `FOOTER_DEFAULTS` em `src/components/site/Footer.tsx` (mesma mudança nos dois lugares, ver pitfall 7b0766e7).
SEO (`seo.title`, `seo.description`): **manter** os do SEO.md §4.2.

### 3.2 Catálogo — `src/lib/pages/catalogo/definition.ts`
Palavras-chave: "faca japonesa artesanal", "comprar faca japonesa artesanal", tipos; **sem cidade**.

| Key | Atual | Novo |
|---|---|---|
| topo.sobretitulo | Facas forjadas à mão | Facas japonesas e de churrasco, feitas à mão |
| topo.titulo | Catálogo | = |
| topo.kanji | 刃物 | = (hamono, "lâmina, faca") |
| topo.texto | Peças prontas para envio e modelos feitos sob encomenda. Cada faca é única: o acabamento e o desenho do aço variam de uma para outra. | Facas japonesas artesanais e facas de churrasco prontas para envio, e modelos feitos sob encomenda. Os perfis japoneses vêm do washoku, a cozinha japonesa, e servem igual na cozinha brasileira. Cada faca é única: o desenho do aço, o cabo e o acabamento variam de uma para outra. |
| grade.vazio.titulo | Nenhuma faca com esses filtros | = |
| grade.vazio.texto | Não achou o que procura? Cada peça pode ser feita sob medida: escolha o tipo, o aço e o cabo. | Nada por aqui com esses filtros. Toda faca pode ser feita sob encomenda: você escolhe o perfil, o aço e o cabo. |
| grade.vazio.botao | Pedir um orçamento | = |
| cta.sobretitulo | Sob encomenda | = |
| cta.titulo | Não achou o que procura? | A faca que ainda não existe. |
| cta.texto | Cada peça pode ser feita sob medida: escolha o tipo, o aço e o cabo. | Conte como você cozinha. O Rafael desenha o perfil, escolhe o aço com você e forja a peça sob encomenda. |
| cta.botao | Pedir um orçamento | = |

### 3.3 Portfólio — `src/lib/pages/portfolio/definition.ts`
Palavras-chave: "facas artesanais já entregues", "feitas sob medida", "encomende".

| Key | Atual | Novo |
|---|---|---|
| topo.sobretitulo | Portfólio · 作品 | = (sakuhin, "obra") |
| topo.titulo | Peças que já têm | = |
| topo.destaque | dono | = |
| topo.texto | Facas vendidas e encomendas especiais que saíram da oficina. Cada uma nasceu de uma conversa: para quem era, o que precisava cortar, que madeira pedia o cabo. Aqui ficam registradas como numa galeria. | Facas vendidas e encomendas especiais que saíram da oficina. Cada uma nasceu de uma conversa: para quem era, o que ia cortar, que madeira pedia o cabo. Os japoneses dizem ichigo ichie: cada encontro acontece uma vez só. Cada peça também. |
| pecas.vazio | Nenhuma peça com esses filtros. | = |
| pecas.semHistoria | Peça feita à mão na oficina, do aço bruto ao fio. | = |
| pecas.botao | Quero uma parecida | = |
| cta.sobretitulo | Encomenda | Sob encomenda |
| cta.titulo | Sua peça pode ser a próxima. | = |
| cta.texto | Conte o que você cozinha, como segura a faca e que madeira te agrada. O Rafael responde com um desenho e um orçamento. | Conte o que você cozinha, como segura a faca e que madeira te agrada. O Rafael responde pelo WhatsApp com as opções e um orçamento. [#14 desenho] |
| cta.botao | Pedir orçamento | = |

### 3.4 O cuteleiro — `src/lib/pages/cuteleiro/definition.ts`
Palavras-chave: "Rafael Tateishi", "cuteleiro em Sorocaba", área atendida uma vez ("Sorocaba, Votorantim e região"), "envio para todo o Brasil", "como é feita uma faca artesanal".

| Key | Atual | Novo |
|---|---|---|
| abertura.sobretitulo | O cuteleiro | O cuteleiro · 職人 |
| abertura.titulo | Rafael Tateishi | = |
| abertura.texto | Cuteleiro brasileiro, forja facas de cozinha de inspiração japonesa e lâminas de churrasco, uma de cada vez, numa oficina pequena em Sorocaba (SP), onde cada peça passa pelas mesmas mãos do começo ao fim. | Cuteleiro em Sorocaba (SP), forja à mão desde 2017 facas de cozinha de inspiração japonesa e facas de churrasco, uma de cada vez. Shokunin katagi é o temperamento do artesão japonês: não aceitar atalho por pressa nem por preço. É essa a régua da oficina. [#7] |
| abertura.botao | Encomendar uma faca | = |
| abertura.botao2 | Ver o processo | = |
| historia.numero | 壱 — 01 | = |
| historia.titulo | A história | = |
| historia.texto | Tudo começou com uma faca de churrasco feita no quintal, com uma lima velha, um maçarico e muita teimosia. […] e sai com o nome 立石 gravado na lâmina. | A R. Tateishi forja facas à mão desde 2017. Do churrasco à cozinha de inspiração japonesa, o rigor é o mesmo: geometria, equilíbrio e fio.\n\nA oficina segue pequena de propósito. Cada faca é desenhada, forjada, temperada, afiada e encabada na mesma bancada. [#6 como começou, primeira faca, onde aprendeu; #7; #4] |
| nome.numero | 弐 — 02 | = |
| nome.titulo | 立石, a pedra que se ergue | 立石, o nome da família |
| nome.glifo1.leitura | tate / tatsu | tate (tatsu, tateru) |
| nome.glifo1.sentido | erguer-se, ficar de pé | = |
| nome.glifo2.leitura | ishi | = |
| nome.glifo2.sentido | pedra | = |
| nome.texto | Tateishi, o sobrenome da família, se escreve 立石: "pedra em pé". É a pedra firme no meio do caminho, que não sai do lugar, e é também a pedra de afiar, sem a qual nenhum fio existe. Essa é a marca gravada em cada lâmina. | Tateishi, o sobrenome da família, se escreve 立石: o kanji de erguer-se, ficar de pé, ao lado do kanji de pedra. Gostamos da imagem que os dois formam juntos: uma pedra de pé, firme no lugar. É o nome que assina cada faca. [#4; #20 história do nome na família] |
| filosofia.numero / .titulo / .texto | 参 — 03 / Filosofia de trabalho / Três ideias que guiam cada peça que sai da bancada. | = |
| filosofia.1.titulo / .texto | Uma de cada vez / Nada de produção em série. Cada faca tem começo, meio e fim antes da próxima começar. | = |
| filosofia.2.titulo / .texto | Função antes de enfeite / Geometria, equilíbrio e retenção de fio vêm primeiro. A beleza vem do que funciona bem. | = |
| filosofia.3.titulo | Para a vida toda | Feita para durar |
| filosofia.3.texto | Aços escolhidos para durar, cabos estabilizados e afiação garantida para quem compra. | Aço escolhido para o uso e cabo pensado para a água da cozinha. Bem cuidada, a faca acompanha você por muitos anos. [#8 reafiação; #3] |
| oficina.numero / .titulo | 肆 — 04 / A oficina | = |
| oficina.texto | Uma bigorna, uma forja a gás, pedras de afiar e muita luz natural, em Sorocaba (SP). É ali que o aço vira faca. Atendemos a região de Sorocaba e enviamos para todo o Brasil. | É em Sorocaba (SP) que o aço vira faca: forja, tratamento térmico, afiação e cabo, tudo na mesma oficina. A oficina não recebe visitas; atendemos Sorocaba, Votorantim e região pelo WhatsApp e enviamos para todo o Brasil. [#9 equipamentos] |
| oficina.1–3.legenda / .alt | (fotos de banco) | reescrever com as fotos reais |
| oficina.nota | Fotos ilustrativas de banco de imagens. Substituir por fotos da oficina real. | = até trocar as fotos; depois, esvaziar |
| trajetoria.numero / .titulo | 伍 — 05 / Linha do tempo | = |
| trajetoria.texto | Os marcos da oficina, do quintal até aqui. | Os marcos da oficina, de 2017 até aqui. |
| trajetoria.1.ano / .titulo / .texto | 2014 / A primeira faca / Uma faca de churrasco feita no quintal, de uma lima reaproveitada. | 2017 / Começa a forja / Rafael começa a forjar facas à mão. [#6] |
| trajetoria.2–4.* | 2016 forja a gás · 2019 cutelaria japonesa · 2022 nasce a R. Tateishi | **Ocultar até confirmar** [#10]. Os anos atuais contradizem o "desde 2017" e não têm fonte. |
| trajetoria.5.ano / .titulo / .texto | 2026 / Hoje / Catálogo próprio, peças sob encomenda e envio para todo o Brasil. | 2026 / Hoje / Site próprio, peças prontas e sob encomenda, envio para todo o Brasil. |
| materiais.numero | 陸 — 06 | = |
| materiais.titulo | Aços e materiais | = |
| materiais.texto | Cada aço tem um temperamento. A escolha depende de como a faca vai ser usada e cuidada. | = |
| materiais.1.titulo / .texto | Aços carbono / Fio muito agudo e fácil de afiar. Pedem secar logo após o uso e criam pátina com o tempo. | Aços carbono / Fio muito agudo e fácil de afiar. Pedem secar logo após o uso e escurecem com o tempo, criando pátina. Wabi-sabi é a estética japonesa que vê beleza no que o tempo marca. |
| materiais.1–3.lista | Aogami #2, 1095, 52100, 5160 · AEB-L, VG-10 · 1095/15N20, com faixas de HRC | **Substituir pela lista real** [#11]. Sem resposta: esvaziar o campo `lista` (o texto do grupo fica). |
| materiais.2.titulo / .texto | Aços inox / Menos manutenção, ótimos para o dia a dia na cozinha. | = |
| materiais.3.* | Damasco / Camadas de dois aços soldadas na forja. Cada desenho é único. | = se o Rafael fizer damasco; senão ocultar [#11] |
| materiais.4.titulo / .texto | Cabos / Madeiras estabilizadas para não rachar nem inchar com a água. | = [#3] |
| materiais.4.lista | Madeiras brasileiras … · Ébano e búfalo \| cabos estilo japonês (wa) · Micarta e G10 \| facas de campo | Lista real [#3]. Sem resposta: esvaziar. Se ficar, trocar "estilo japonês (wa)" por "cabo japonês, octogonal ou oval" (o termo "wa" não foi confirmado em fonte). |
| processo.numero / .titulo | 漆 — 07 / O processo, em detalhe | = |
| processo.texto | Da barra de aço à faca pronta: dezenas de horas, seis etapas e nenhum atalho. | Da barra de aço à faca pronta: seis etapas, as mesmas mãos e nenhum atalho. |
| processo.1 (kanji / titulo / texto / tempo) | 図 / Desenho e escolha do aço / Conversa sobre o uso, a mão e o estilo… / 1 a 3 dias | 図 / = / = / tempo [#12] |
| processo.2 | 鍛 / Forja / O aço é aquecido e martelado… / 4 a 8 horas | 鍛 / = / = / tempo [#12] |
| processo.3 | 焼 / Têmpera e revenimento / Normalização, têmpera em óleo e revenimento controlado… / 1 dia | kanji: esvaziar ou confirmar 焼 em fonte (não confirmado) / = / "Normalização, têmpera e revenimento controlados para chegar à dureza certa: firme no fio, tenaz no corpo." [#12 óleo, forno] / tempo [#12] |
| processo.4 | 削 / Desbaste e geometria / … / 6 a 10 horas | 削 / = / = / tempo [#12] |
| processo.5 | 研 / Afiação / Pedras d'água de granulação progressiva… | 研 / = / "Afiação progressiva até o fio cortar papel sem esforço. Por fim, o polimento." [#2] / tempo [#12] |
| processo.6 | 仕 / Cabo e acabamento / Cabo em madeira estabilizada… gravação de 立石 na lâmina. / 1 a 2 dias | 仕 só faz sentido como 仕上げ (acabamento): usar "仕上げ" se o layout couber 3 caracteres, senão esvaziar / = / "Cabo, ajuste fino do equilíbrio e a assinatura do cuteleiro." [#3, #4] / tempo [#12] |
| imprensa.* | Itens de exemplo (feira, matéria, evento) | **Ocultar a seção** até haver itens reais [#17]. Placeholder não vai ao ar. |
| cta.sobretitulo / .titulo | Sob encomenda / Vamos desenhar a sua faca? | = |
| cta.texto | Conte como você cozinha. A gente escolhe junto o perfil, o aço e o cabo, e você acompanha cada etapa por fotos. | Conte como você cozinha. A gente escolhe junto o perfil, o aço e o cabo, e você acompanha a peça pelo WhatsApp até a entrega. [#13] |
| cta.botao / .botao2 | Pedir orçamento / Ver facas prontas | = |

Cronologia: os tempos por etapa ([#12]) somam "dezenas de horas" hoje; sem confirmação, o campo `tempo` pode ficar vazio (o componente deve esconder a linha vazia: **conferir no `S.Processo`**).

---

## 4. Microcopy

| Onde | Texto |
|---|---|
| Botão primário (faca à venda) | Tenho interesse |
| Botão em faca vendida | Quero uma parecida |
| Botão orçamento | Pedir orçamento |
| Botão WhatsApp genérico | Conversar no WhatsApp |
| Preço sem valor (cards e faca) | **Sob consulta** (manter; é o termo que o SEO.md usa) · linha de apoio na página da faca: "O valor depende do acabamento. Pergunte pelo WhatsApp." |
| Faca vendida (selo) | Vendida · agora no portfólio |
| Faca sob encomenda (selo) | Sob encomenda |
| Catálogo vazio (sem nenhuma faca publicada) | Título: "A bancada está trabalhando." Texto: "Nenhuma faca pronta neste momento. Toda peça pode ser feita sob encomenda." Botão: "Pedir orçamento" |
| Portfólio vazio | "O portfólio está começando. As primeiras peças entregues aparecem aqui." |
| 404 | Título: "Esta página não existe." Texto: "Talvez a faca já tenha encontrado dono. Veja o catálogo ou fale com o Rafael." Botões: "Ver o catálogo" · "Conversar no WhatsApp" |
| WhatsApp, interesse na faca (`src/lib/whatsapp.ts`) | atual "Olá! Tenho interesse na faca {nome}. {url}" → **"Olá, Rafael! Tenho interesse na faca {nome}: {url}"** |
| WhatsApp, orçamento (1ª linha) | atual "Olá, Rafael! Quero um orçamento de faca sob encomenda." → = |
| WhatsApp, geral (`GERAL_TEXT`, `src/lib/interests.ts`) | atual "Olá! Vim pelo site." → **"Olá, Rafael! Vim pelo site tateishiknives.com."** |
| Orçamento enviado (sucesso) | Título: "Pedido recebido." Texto: "Obrigado. O Rafael lê cada pedido com calma e responde pelo WhatsApp ou e-mail informado. Enquanto isso, veja as peças do portfólio." Botão: "Ver o portfólio" ([#16] prazo de resposta: se ele quiser, acrescentar "em até X dias úteis") |
| Orçamento, erro de envio | "Não foi possível enviar agora. Tente de novo ou fale direto pelo WhatsApp." |
| Formulário, campo obrigatório | "Preencha este campo." |
| Formulário, ajuda do campo "uso" | "Ex.: cozinho todo dia, muito legume; ou churrasco de fim de semana, peças grandes." |
| Rodapé, área atendida | "Oficina em Sorocaba (SP) · Envio para todo o Brasil" (=) |

---

## 5. [CONFIRMAR COM O RAFAEL] — 20 itens

Cada item tem texto seguro na §3; a resposta só melhora o texto.

1. Dureza típica das facas (60–63 HRC está certo?) — `hero.numero2`
2. Afia em pedras d'água de granulação progressiva? — home `processo.passo3.texto`, cuteleiro `processo.5.texto`
3. Madeiras e materiais de cabo que usa (estabilizadas? quais? búfalo, ébano, micarta, G10?) — home `processo.passo4.texto`, `filosofia.3.texto`, `materiais.4.*`
4. Grava 立石 (ou a marca) na lâmina? — home `processo.passo4`, `cta.texto`, cuteleiro `historia`, `nome.texto`, `processo.6`
5. "Uma boa faca desaparece na mão. Sobra só o corte." é frase dele? — `sobre.citacao`
6. Como começou: primeira faca, onde/com quem aprendeu — `sobre.texto1`, `historia.texto`, `trajetoria.1`
7. Trabalha sozinho (cada faca pelas mesmas mãos do início ao fim)? — `abertura.texto`, `historia.texto`
8. Oferece reafiação/garantia de afiação a clientes? (destaque "Afiação" no Instagram) — `filosofia.3.texto`
9. Equipamentos: forja a gás? forno de tratamento térmico? (destaque "Forno térmico") — `oficina.texto`
10. Marcos da trajetória entre 2017 e 2026 (anos e fatos); o que é o destaque "Japão 3.0" (viagem, curso?) — `trajetoria.2–4`
11. Aços que usa e faixas de HRC; faz damasco? — `materiais.1–3.lista`, `materiais.3`
12. Têmpera em óleo? Tempos reais de cada etapa — `processo.1–6.tempo`, `processo.3.texto`
13. Manda fotos das etapas para quem encomenda? — home `cta.texto`, cuteleiro `cta.texto`
14. Conversa inicial e desenho/esboço sem custo? — home `cta.item1`, portfólio `cta.texto`
15. Prazo médio de encomenda (30 a 60 dias?) — home `cta.item2` e SEO.md §4.2 (description de `/orcamento`, que hoje afirma 30–60 dias)
16. Prazo para responder um pedido de orçamento — sucesso do orçamento
17. Feiras, eventos, imprensa (nomes, datas) — `imprensa.*`
18. Horário de atendimento; faz saya (鞘, bainha) como opcional? — `rodape.horario`, orçamento
19. E-mail de contato real — `rodape.email`
20. Há história do nome 立石 na família que ele queira contar? — `nome.texto`

Perguntas de linha de produto (não bloqueiam texto): faz facas de sushi/peixe (yanagiba) e de pesca? (destaques 🍣 e 🎣). Quer "alta performance" (da bio) no site? Hoje não usamos: soa genérico ao lado de "feita à mão".
