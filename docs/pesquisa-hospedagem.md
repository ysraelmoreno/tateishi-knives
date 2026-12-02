# Onde hospedar o site da R. Tateishi — Cutelaria Artesanal

Pesquisa feita em **02/12/2026**. Todos os links foram acessados nessa data, salvo indicação. Valores em US$ convertidos a **US$ 1 = R$ 5,59** (cotação AwesomeAPI de 02/12/2026), sem IOF e sem impostos. Muitos preços de plataformas estão em promoção de Black Friday. O que não consegui verificar em fonte oficial está marcado como **não confirmado**.

---

## 1. Resumo executivo

1. **Fase 1 (catálogo):** manter o código próprio (visual Washi + painel + page builder) e hospedar no **Cloudflare Pages**, que é grátis, permite uso comercial e tem servidor em São Paulo. Trocar o localStorage por **Workers + D1 + R2**, o que dá cerca de **R$ 0 a R$ 28 por mês**, mais o domínio **.com.br por R$ 40/ano**.
2. **Fase 2 (mini loja):** caminho híbrido. O site próprio continua, e o pagamento vai para um **checkout de terceiros**. Quem lidera é o **Mercado Pago** (link ou Checkout Pro: Pix a 0,99%, cartão em até 18x, boleto, sem mensalidade), com frete pelo **Melhor Envio** e nota fiscal pelo **Bling ou Olist ERP** (cerca de R$ 60 a 66 por mês).
3. **Condição para a Fase 2:** antes de integrar o Mercado Pago, é preciso confirmar por escrito que ele aceita facas. **A política dele não pôde ser lida** (o site devolveu erro 403).
4. **Plano B da Fase 2:** a **Nuvemshop** é a única plataforma cuja política **diz literalmente** que facas são permitidas. O custo é perder o visual próprio, ou pagar R$ 161 por mês ou mais para ter acesso ao código.
5. **Maior risco operacional:** o envio. Os Correios aceitam faca **com embalagem protetora**, mas para peças acima de R$ 4.668 é preciso **SEDEX com Valor Declarado**, porque o PAC e a Loggi não cobrem esse valor.

---

## 2. Ponto crítico: políticas sobre facas

### 2.1 Plataformas e gateways de pagamento

| Plataforma | Facas de cozinha, churrasco e campo | Trecho da política | Link |
|---|---|---|---|
| **Nuvemshop** | ✅ **Permitido, de forma explícita** | Seção "Facas e lâminas", em "É permitido": *"Facas e outros tipos de materiais com ponta como sabre, navalha, etc."* Em "Não é permitido": *"Armas de fogo e seus acessórios."* | [Produtos proibidos (atualizada em 08/12/2023)](https://atendimento.nuvemshop.com.br/pt_BR/produtos-proibidos-para-venda-na-nuvemshop) |
| Nuvemshop: frete *Nuvem Envio com Ponto de Postagem* | ⚠️ Ambíguo | Proíbe *"Armamento (réplicas e afins)"* e *"Armas"*, sem citar facas | [Itens não transportados](https://atendimento.nuvemshop.com.br/ponto-de-postagem/quais-produtos-nao-podem-ser-transportados-em-nuvem-envio-com-ponto-de-postagem) |
| **Stripe** | ✅ Facas não aparecem. ⚠️ **Facões** são restritos | Proibido: *"Armas e acessórios ilegais"*. Restrito, com contato com o time de vendas: *"Outras armas não listadas acima (por exemplo, armas de choque, espadas que não sejam réplicas, spray de pimenta, facões)"*. E também: *"Em países onde armas de fogo ou outras armas são ilegais, elas continuarão sendo tratadas como proibidas"* | [Negócios restritos (pt-BR)](https://stripe.com/br/legal/restricted-businesses) |
| **Shopify**, política de uso aceitável (AUP) | ✅ Não trata de armas | O único trecho próximo: *"you can't call for, or threaten, violence against specific people or groups."* | [AUP](https://www.shopify.com/legal/aup) |
| **Shopify Payments** | — Não existe no Brasil | O Brasil não está na lista: *"you need to use a third-party payment provider"*. Nos países onde existe, proíbe *"firearms, holsters, ammunition, or weapons"* | [Países atendidos](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries) · [Elegibilidade](https://help.shopify.com/manual/payments/shopify-payments/eligibility) |
| **Wix Pagamentos Brasil** | ⚠️ Ambíguo, tendendo a permitido | *"Armas e/ou munições de qualquer natureza (controladas pelo Governo)."* Faca de cozinha não é controlada | [Modelos não aceitos](https://support.wix.com/pt/article/wix-pagamentos-brasil-modelos-de-neg%C3%B3cio-n%C3%A3o-aceitos) |
| **Mercado Pago** | ❓ **Não confirmado** | A página retornou 403. A busca mostra apenas *"The use of Mercado Pago for the sale of firearms is forbidden"*, que trata de armas de fogo | [ajuda/3264](https://mercadopago.com.br/ajuda/3264) · [Produtos proibidos](https://www.mercadopago.com.br/ajuda/produtos-e-servicos-proibidos_1888) |
| **Mercado Livre** | ❓ **Não confirmado** | A página retornou 403. Há muitos anúncios ativos de facas, mas anúncio não é política | [Produtos proibidos](https://www.mercadolivre.com.br/ajuda/produtos-proibidos_1028) · [Listagem "armas brancas"](https://lista.mercadolivre.com.br/armas-brancas) |
| **PagBank / PagSeguro** | ❓ **Não confirmado** | Não encontrei a lista oficial | — |
| **Pagar.me** | ❓ **Não confirmado** | Os termos de uso não trazem lista e remetem à política PLD-FTP da Stone | [Termos](https://pagar.me/termos-de-uso/) |
| Loja Integrada, Tray, InfinitePay, Asaas, WooPayments | ❓ **Não confirmado** | Não encontrei a lista | — |
| PayPal Brasil (extra) | ⚠️ Restrito | *"determinadas armas ou armas brancas reguladas ao abrigo da lei aplicável"*. Veio só do resumo da busca: **não confirmado** | — |

**Conclusão:** nenhuma política lida **proíbe** facas de cozinha ou churrasco. As regras miram armas de fogo e "armas controladas". A Nuvemshop é a única com texto expressamente favorável. A Stripe é clara, mas restringe "facões": não use essa palavra em produto da linha "Campo". As políticas de **Mercado Pago, PagBank e Pagar.me** precisam ser confirmadas com o suporte antes de integrar.

**Regras de redação para todo o site e todos os gateways:** descrever como *"faca de cozinha / churrasco / utensílio culinário artesanal"*. Evitar "arma", "tático", "combate", "defesa" e "facão".

### 2.2 Envio pelos Correios e transportadoras

| Transportadora | Facas | Trecho | Seguro ou valor máximo |
|---|---|---|---|
| **Correios** | ✅ Permitido **com embalagem protetora** | Na seção proibida de cortantes: *"Objetos cortantes ou perfurantes sem proteção adequada;"*. A seção de armas restritas só trata de *"armas de fogo, armas de pressão, suas peças e acessórios, simulacros, imitações"* ([Proibições e restrições](https://www.correios.com.br/enviar/proibicoes-e-restricoes/proibicoes-e-restricoes)) | Valor Declarado: **SEDEX até R$ 39.680,48**, **PAC até R$ 4.668,29**. Indenização automática de R$ 25,63, vigente desde 12/04/2026 ([Serviços adicionais](https://www.correios.com.br/enviar/encomendas/servicos-adicionais), [Indenizações](https://www.correios.com.br/receber/encomenda/indenizacoes)) |
| Correios: embalagem | — | Item 2.1.5: *"Embrulhe as pontas e os gumes com plástico-bolha, papel ou jornal. Reforce o embrulho com fita adesiva; Coloque o item dentro de uma caixa de papelão ou outro material resistente a impactos; Preencha os espaços vazios [...]"* ([Guia técnico de embalagens](https://www.correios.com.br/enviar/encomendas/arquivo/nacional/guia-tecnico-embalagens-rpc_v1-1.pdf)) | — |
| **Melhor Envio** | ✅ Permitido | Entre os itens que **podem** ser enviados: *"objetos com pontas, como tesouras e facas"*. Proíbe *"armas e munições"* e remete às regras de cada transportadora ([Guia, 30/04/2026](https://melhorenvio.com.br/blog/frete-e-logistica/o-que-pode-enviar-pelo-melhor-envio/)) | Depende da transportadora |
| **Loggi** | ✅ Não citada. Proíbe *"armas de fogo ou munições"* | Termos, item 4.3 ([Termos Loggi Envios](https://www.loggi.com/termos-condicoes-clientes-loggi-envios/)) | ❌ *"limitada ao valor total de R$ 3.000,00 [...] independentemente do valor do produto declarado"* (item 4.7.1) |
| **J&T Express** | ✅ Não citada. Proíbe *"Armas de fogo e munições"* | Fonte indireta: ajuda da Loja Integrada/Enviali ([link](https://intercom.help/loja-integrada/pt-BR/articles/14599836-quais-sao-os-itens-proibidos-e-restricoes-de-envio-pela-j-t-express-no-enviali)) | Até R$ 10.000 para PJ com NF-e. Até R$ 1.000 para PF |
| **Jadlog (nacional)** | ❓ Não confirmado | Só achei o PDF do serviço internacional | Cerca de R$ 30.000 com NF, segundo fonte secundária: **não confirmado** |
| Total Express, Azul Cargo, LATAM Cargo, Frenet | ❓ Não confirmado | — | — |

**Na prática:** faca acima de R$ 4.668 vai **somente por SEDEX com Valor Declarado igual ao valor da NF-e**. Não usar Loggi para peça acima de R$ 3.000.

### 2.3 Legislação (resumo)

- **Lei de Contravenções Penais (LCP), art. 19**, sobre porte: o **STF, no Tema 857 (ARE 901623, julgamento encerrado em 04/10/2024)**, decidiu que o artigo vale para arma branca, *"cuja potencialidade lesiva deve ser aferida com base nas circunstâncias do caso concreto"* ([STF](https://noticias.stf.jus.br/postsnoticias/stf-valida-punicao-para-porte-de-armas-brancas-prevista-na-lei-de-contravencoes-penais/)). A regra atinge quem **porta** a faca, não quem vende.
- **LCP, art. 18:** fala em vender *"arma"* sem permissão ([Planalto](https://www.planalto.gov.br/ccivil_03/decreto-lei/del3688.htm)). Não existe regulamentação de licença para arma branca, e não achei decisão aplicando o artigo a cutelaria: **não confirmado**.
- **ECA, arts. 81 (inciso I) e 242:** proíbem vender *"arma"* a criança ou adolescente, sem distinguir arma branca ([Planalto](https://www.planalto.gov.br/ccivil_03/leis/l8069.htm)). Por isso a recomendação é **vender só para maiores de 18**: declaração de maioridade no checkout e CPF do comprador na NF-e.
- **RJ, Lei 7.031/2015:** proíbe o porte de lâmina de 10 cm ou mais, com exceção para objeto novo na embalagem original ou com nota fiscal ([Migalhas](https://www.migalhas.com.br/quentes/222650/porte-de-armas-brancas-e-proibido-no-rj)). Vigência atual: **não confirmada**.
- **PL 2053/2019:** restringe a venda de perfurocortantes acima de 20 cm. Tramitação: **não confirmada**.

---

## 3. Tabela comparativa

Exemplo usado nas contas: **faca de R$ 2.000**.

| Critério | **A1. Nuvemshop** | **A2. Shopify** (Basic) | **A3. Loja Integrada / Tray** | **A4. Wix** | **A5. WooCommerce em host BR** | **B. Host tradicional BR** | **C. Stack própria (Cloudflare) + checkout de terceiros** |
|---|---|---|---|---|---|---|---|
| Custo fixo hoje (catálogo) | R$ 0 (Começo) a R$ 67–79 (Essencial) | R$ 89–99 | LI grátis (até 50 produtos) / Tray R$ 59 | R$ 16–32 (Essencial, promo/cheio, anual) | R$ 5,99 (renova a R$ 23,99) e contrato de 48 meses | R$ 5,90–10,09 promocional; renovação ~R$ 24–28 (Hostinger e Locaweb) | **R$ 0** (Pages grátis) a **R$ 28** (Workers Paid, US$ 5) |
| Taxa da plataforma por venda | 0% com Nuvem Pago; +2% com outro gateway (Começo e Essencial) | ~2% extra, porque não há gateway nativo no BR (fonte secundária, **não confirmado**) | LI 0% com Pagali, 0,99% com outros / Tray 1,25% com outros | não confirmado | 0% | 0% | 0% |
| Pagamento: faca de R$ 2.000 | Pix R$ 19,80. Cartão à vista no Essencial 4,19% + R$ 0,35 = **R$ 84,15** (recebe em 30 dias) | gateway externo + ~2% | LI cartão 4,59% = R$ 91,80 / Tray 4,39% + R$ 0,39 = R$ 88,19 | não confirmado | o do plugin | o do gateway | **Mercado Pago**: Pix 0,99% = **R$ 19,80**; cartão 3,99% em 30 dias = **R$ 79,80** (4,98% na hora). **Stripe**: 3,99% + R$ 0,39 = R$ 80,19; Pix 1,19% |
| Pix / boleto / parcelado | ✅ / R$ 2,39 / ✅ (taxa sem juros não publicada) | depende do gateway | ✅ / ✅ / parcelado não confirmado | não confirmado | via plugin | via gateway | MP: ✅ / 3,99% / **até 18x**. Stripe: ✅ / R$ 3,45 / **parcelado no BR não confirmado** |
| Frete (Melhor Envio) | app oficial | app Gadol | Tray nativo / LI não confirmado | parceiro listado | plugin | manual | Painel do Melhor Envio, etiqueta gerada à mão (suficiente para poucas vendas); API depois |
| NF-e (Bling / Olist) | integração não confirmada | não confirmada | não confirmada | não confirmada | plugins | — | Emissão manual no Bling ou Olist; nenhuma integração necessária no começo |
| Política sobre facas | ✅ **explícita** | ✅ (o gateway decide) | ❓ | ⚠️ ambígua | depende do gateway | depende do gateway | MP ❓ · Stripe ✅ (cuidado com facões) |
| Dados no Brasil e latência | não confirmado | não | não confirmado | não | ✅ (KingHost e HostGator com datacenter no BR) | ✅ / ❓ conforme o host | Cloudflare com PoP em São Paulo; D1/R2 com região escolhida pela plataforma (dados no BR **não confirmado**). Supabase tem sa-east-1 |
| Dono opera sozinho | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ | ⭐ (atualizações e segurança) | ⭐⭐ (só arquivos, sem painel) | ⭐⭐⭐ (usa o painel próprio, que já existe), mas precisa de um dev para manutenção |
| Aproveita o protótipo | ⭐ CSS em todos; código do tema **só no Impulso (R$ 161 ou mais)**; page builder perdido | ⭐⭐ tema Liquid próprio **ou** Buy Button no site atual | ⭐ / ⭐⭐ (tema Twig próprio na Tray) | ⭐ | ⭐⭐ (visual sim; painel e page builder perdidos) | ⭐⭐ visual estático; painel precisa de backend PHP | ⭐⭐⭐ **tudo**: visual, painel e page builder |
| Aprisionamento | alto | alto | alto | muito alto (sem export de código) | baixo | baixo | baixo (código próprio; D1 é SQLite; checkout trocável) |
| Domínio .com.br | domínio próprio OK | OK | OK | 1º ano grátis (se vale para .com.br: não confirmado) | Hostinger 1º ano grátis | idem | R$ 40/ano no Registro.br |

**Hospedagem tradicional (B):** Hostinger Single R$ 5,99 (renova a R$ 23,99, contrato de 48 meses); Locaweb Go R$ 5,90 no 1º ciclo (preço "de" R$ 27,90); KingHost R$ 5,99 promocional (*"servidores 100% no Brasil"*); HostGator P R$ 10,09 (contrato de 3 anos, datacenter no BR). Funciona para o site estático, mas não acrescenta nada em relação ao Cloudflare grátis. Além disso, o painel precisaria ser reescrito em PHP, e o preço de renovação passa a pesar depois do primeiro contrato.

**Stack moderna (C), alternativas:**
- **Vercel Hobby proíbe uso comercial:** *"only use the Services under a Hobby plan for your personal or non-commercial use"* ([termos](https://vercel.com/legal/terms)). Ficaria no Pro, a US$ 20 (~R$ 112) por mês, com região gru1.
- **Netlify Free permite uso comercial** ([blog](https://www.netlify.com/blog/introducing-netlify-free-plan/)). Região no BR: não confirmado.
- **AWS CloudFront** tem plano Free (1M de requisições, 100 GB e 5 GB de S3) ([pricing](https://aws.amazon.com/cloudfront/pricing/)). Bom, mas mais complexo de operar.
- **Supabase Free pausa o projeto após 1 semana sem uso.** Isso é ruim para um site de baixo tráfego, e o Pro custa US$ 25 (~R$ 140) ([pricing](https://supabase.com/pricing)).
- **Firebase:** Functions e Storage só no plano Blaze (pago por uso). **Neon:** tem sa-east-1, mas só para o banco.
- **CMS headless:** dispensável, porque o painel e o page builder próprios já cumprem esse papel. O Decap (baseado em git, grátis) e o Payload (self-host, MIT) seriam retrabalho. No Sanity Free os datasets são só públicos.

---

## 4. Recomendação por fase

### Fase 1: catálogo agora

**Stack:** Cloudflare Pages (o HTML atual, sem build) + 1 Worker + D1 + R2, mais o domínio no Registro.br.

| Peça do protótipo | Hoje | Vira |
|---|---|---|
| `rt-catalogo`, `RT_HOME` (page builder) | localStorage | Tabela no D1, lida pela API do Worker. As páginas trocam `localStorage.getItem` por `fetch('/api/...')` com fallback em `RT_CATALOGO_PADRAO` |
| Fotos (o canvas já redimensiona) | dataURL | Upload para o R2 |
| `rt-pedidos` (orçamentos) | localStorage | Gravação no D1 e e-mail de aviso para o dono |
| Login do painel | não existe | Cloudflare Access na rota `/admin` (preço e cota: **não confirmado**), ou login simples no Worker |
| Validação do contrato RT_HOME v2 (lista branca e regex) | no cliente | **Repetir no Worker**, porque é a fronteira de segurança |

- **Custo:** R$ 0 por mês na cota grátis (100 mil requisições/dia; D1 com 5 milhões de leituras/dia; R2 com 10 GB) ([Workers](https://developers.cloudflare.com/workers/platform/pricing/), [R2](https://developers.cloudflare.com/r2/pricing/)). Se passar da cota, R$ 28 por mês. Mais o domínio, R$ 40 por ano.
- **Por que não uma plataforma já agora:** o page builder e o visual Washi são o diferencial do protótipo, e um catálogo com orçamento não precisa de checkout.

### Fase 2: mini loja

**Caminho híbrido:** o site próprio continua e ganha o botão "Comprar". Um Worker cria a preferência de pagamento e redireciona para o **Mercado Pago Checkout Pro**. O webhook muda o `status` da faca para `vendida`. A opção mais simples, sem código, é colar um **link de pagamento do Mercado Pago** em cada faca ([link de pagamento](https://www.mercadopago.com.br/ferramentas-para-vender/link-de-pagamento)).

- **Custo fixo:** continua R$ 0–28 por mês, mais o ERP de NF-e: **Bling Cobalto R$ 60** ([planos](https://www.bling.com.br/planos-e-precos)) ou **Olist ERP Avance R$ 66, "indicado para MEI"** ([planos](https://olist.com/planos/)). Para emitir NF-e é preciso certificado digital A1 ou A3 (preço não pesquisado).
- **Custo por venda (faca de R$ 2.000):** Pix R$ 19,80; cartão à vista R$ 79,80 (recebendo em 30 dias). Parcelar sem juros para o cliente custa de 2,53% (2x) a 24,28% (18x) a mais. Recomendo **parcelamento com juros pagos pelo comprador**, ou no máximo 3x sem juros.
- **Frete:** cotar e gerar a etiqueta no Melhor Envio ou no balcão dos Correios. Peças acima de R$ 4.668 só por SEDEX com Valor Declarado.
- **Gateway alternativo:** Stripe, cuja política é clara e o checkout não tem custo extra ([pricing](https://stripe.com/br/pricing)). Mas **o parcelamento no Brasil não está confirmado** na documentação ([installments](https://docs.stripe.com/payments/installments)), o que pesa para facas de R$ 2.000 a 5.000. InfinitePay tem Pix grátis ([taxas](https://www.infinitepay.io/taxas)), mas a política sobre facas não foi confirmada.
- **Plano B, se o Mercado Pago recusar facas ou o dono quiser zero código:** **Nuvemshop Essencial** (R$ 67 no anual) com Nuvem Pago e Melhor Envio. Para manter o visual Washi, seria preciso o **Impulso (R$ 161 ou mais)**, e o page builder seria perdido ([planos](https://www.nuvemshop.com.br/planos-e-precos), [taxas Nuvem Pago](https://atendimento.nuvemshop.com.br/pt_BR/minha-conta-nuvem-pago/quais-sao-as-taxas-e-tarifas-do-nuvem-pago), [edição de código](https://atendimento.nuvemshop.com.br/pt_BR/personalizacao-avancada-do-layout/como-editar-o-codigo-do-layout-da-minha-loja)).
- **Opção intermediária:** Shopify Basic (R$ 89–99) com o **Buy Button** no site atual. É a única plataforma em que ficou confirmado que dá para usar o checkout dela num site externo ([preços](https://www.shopify.com/br/precos)). A desvantagem é a taxa extra de ~2% por usar gateway de terceiros (**não confirmado** em fonte oficial).

### LGPD

A lei não exige que os dados fiquem no Brasil. A **Resolução CD/ANPD nº 19/2024** permite a transferência internacional por meio de **cláusulas-padrão contratuais**, com prazo de adaptação encerrado em agosto de 2025 ([ANPD](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs), [texto da resolução](https://arq.migalhas.com.br/arquivos/2026/2/DC8DD5485D6EBE_RESOLUCAOCD_ANPDNº19,DE23DEAGO.pdf)).

Medidas: publicar uma política de privacidade, guardar o mínimo de dados no formulário de orçamento (nome, contato, mensagem) e verificar se a Cloudflare, ou a Supabase se for usada, oferecem DPA com as cláusulas da ANPD (**não confirmado**).

---

## 5. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Mercado Pago, PagBank ou Pagar.me classificarem facas como "arma branca" e bloquearem a conta com saldo retido | Alto | Confirmação **por escrito** antes de integrar. Redação "utensílio culinário". Plano B: Nuvemshop (política explícita) ou Stripe |
| Extravio de peça cara com seguro insuficiente (PAC até R$ 4.668; Loggi até R$ 3.000) | Alto | SEDEX com Valor Declarado igual à NF-e; embalagem conforme o guia 2.1.5; fotos da embalagem antes da postagem |
| Venda a menor de idade (ECA, arts. 81 e 242) | Médio | Declaração de maioridade no checkout e CPF na NF-e |
| Limite e enquadramento do MEI: poucas vendas de R$ 2.000 a 5.000 por mês podem passar do teto anual | Médio | Conferir o teto do MEI vigente em 2026 e se "cuteleiro" é ocupação permitida no MEI (**não confirmado**). Falar com um contador antes da Fase 2 |
| Dependência de desenvolvedor na stack própria | Médio | Código pequeno, sem build, documentado em `CONTRATO.md`. Plano B: Nuvemshop |
| Cota grátis ou termos mudarem (por exemplo, o Vercel Hobby já proíbe uso comercial) | Baixo | HTML estático portátil; D1 exporta em SQL |
| Taxas e preços promocionais (Black Friday) | Baixo | Reconferir os preços na hora de contratar |

---

## 6. Próximos passos

1. Registrar o domínio `.com.br` no [Registro.br](https://registro.br/dominio/valores/) (R$ 40/ano) e apontar o DNS para a Cloudflare.
2. Publicar `docs/pages/` como está no Cloudflare Pages: as páginas já são estáticas e todos os links apontam para arquivos.
3. Criar o Worker com D1 e R2 e trocar o localStorage em catálogo, home (RT_HOME), pedidos e fotos, repetindo a validação do RT_HOME v2 no servidor.
4. Proteger `/admin` (Cloudflare Access ou login no Worker) e mandar aviso por e-mail a cada novo orçamento.
5. **Antes da Fase 2:** abrir chamado no Mercado Pago (e, como alternativas, PagBank e Stripe) perguntando, com o link do catálogo, se facas artesanais de cozinha e churrasco são aceitas. Guardar a resposta.
6. Com um contador: definir MEI ou ME, contratar o certificado digital e o Bling ou Olist ERP.
7. Abrir conta no Melhor Envio e fazer um envio teste por SEDEX com Valor Declarado.
8. Confirmar o que ficou **não confirmado**: políticas de Mercado Pago, Mercado Livre, PagBank e Pagar.me; itens proibidos da Jadlog nacional; parcelamento da Stripe no Brasil; taxa extra da Shopify no Brasil; integrações de NF-e por plataforma.

---

## Fontes (acessadas em 02/12/2026)

**Políticas de produtos**
- Nuvemshop, produtos proibidos: https://atendimento.nuvemshop.com.br/pt_BR/produtos-proibidos-para-venda-na-nuvemshop
- Nuvem Envio, itens não transportados: https://atendimento.nuvemshop.com.br/ponto-de-postagem/quais-produtos-nao-podem-ser-transportados-em-nuvem-envio-com-ponto-de-postagem
- Stripe, negócios restritos: https://stripe.com/br/legal/restricted-businesses
- Shopify, AUP: https://www.shopify.com/legal/aup
- Shopify Payments, países e elegibilidade: https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries · https://help.shopify.com/manual/payments/shopify-payments/eligibility
- Wix Pagamentos Brasil: https://support.wix.com/pt/article/wix-pagamentos-brasil-modelos-de-neg%C3%B3cio-n%C3%A3o-aceitos
- Mercado Pago (403): https://mercadopago.com.br/ajuda/3264
- Mercado Livre (403): https://www.mercadolivre.com.br/ajuda/produtos-proibidos_1028
- Pagar.me, termos: https://pagar.me/termos-de-uso/

**Envio**
- Correios, proibições: https://www.correios.com.br/enviar/proibicoes-e-restricoes/proibicoes-e-restricoes
- Correios, guia de embalagens: https://www.correios.com.br/enviar/encomendas/arquivo/nacional/guia-tecnico-embalagens-rpc_v1-1.pdf
- Correios, serviços adicionais e indenizações: https://www.correios.com.br/enviar/encomendas/servicos-adicionais · https://www.correios.com.br/receber/encomenda/indenizacoes
- Loggi, termos: https://www.loggi.com/termos-condicoes-clientes-loggi-envios/
- J&T via Enviali: https://intercom.help/loja-integrada/pt-BR/articles/14599836-quais-sao-os-itens-proibidos-e-restricoes-de-envio-pela-j-t-express-no-enviali
- Melhor Envio: https://melhorenvio.com.br/blog/frete-e-logistica/o-que-pode-enviar-pelo-melhor-envio/

**Legislação**
- LCP: https://www.planalto.gov.br/ccivil_03/decreto-lei/del3688.htm
- STF, Tema 857: https://noticias.stf.jus.br/postsnoticias/stf-valida-punicao-para-porte-de-armas-brancas-prevista-na-lei-de-contravencoes-penais/
- ECA: https://www.planalto.gov.br/ccivil_03/leis/l8069.htm
- Lei RJ 7.031/2015: https://www.migalhas.com.br/quentes/222650/porte-de-armas-brancas-e-proibido-no-rj
- ANPD: https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs

**Preços: plataformas**
- Nuvemshop: https://www.nuvemshop.com.br/planos-e-precos · https://atendimento.nuvemshop.com.br/pt_BR/minha-conta-nuvem-pago/quais-sao-as-taxas-e-tarifas-do-nuvem-pago
- Loja Integrada: https://lojaintegrada.com.br/planos/
- Tray: https://www.tray.com.br/planos/ · https://partners.tray.com.br/themes
- Shopify: https://www.shopify.com/br/precos
- Shopify, taxa no BR (fonte secundária): https://base.com/pt-BR/blog/shopify-pagamentos-brasil/
- Wix: https://pt.wix.com/pricing

**Preços: hospedagem e domínio**
- Hostinger: https://www.hostinger.com/br/hospedagem-de-sites · https://www.hostinger.com.br/hospedagem-wordpress
- Locaweb: https://www.locaweb.com.br/hospedagem-de-sites/
- KingHost: https://king.host/hospedagem-de-sites
- HostGator: https://www.hostgator.com.br/hospedagem-de-sites
- Registro.br: https://registro.br/dominio/valores/

**Preços: stack moderna**
- Vercel: https://vercel.com/legal/terms · https://vercel.com/pricing · https://vercel.com/docs/regions
- Cloudflare: https://developers.cloudflare.com/workers/platform/pricing/ · https://developers.cloudflare.com/r2/pricing/ · https://developers.cloudflare.com/pages/platform/limits/ · https://www.cloudflare.com/network/
- Netlify: https://www.netlify.com/pricing/
- AWS CloudFront: https://aws.amazon.com/cloudfront/pricing/
- Supabase: https://supabase.com/pricing · https://supabase.com/docs/guides/platform/regions
- Firebase: https://firebase.google.com/pricing
- Neon: https://neon.com/pricing · https://neon.com/docs/introduction/regions
- Sanity: https://www.sanity.io/pricing
- Decap CMS: https://decapcms.org/docs/intro/

**Preços: pagamento, frete e nota fiscal**
- Mercado Pago, link de pagamento: https://www.mercadopago.com.br/ferramentas-para-vender/link-de-pagamento
- Stripe: https://stripe.com/br/pricing · https://docs.stripe.com/payments/pix · https://docs.stripe.com/payments/installments
- InfinitePay: https://www.infinitepay.io/taxas
- Pagar.me: https://pagar.me/precos/
- Bling: https://www.bling.com.br/planos-e-precos
- Olist ERP: https://olist.com/planos/
- eNotas: https://enotas.com.br/precos/
- Melhor Envio na Nuvemshop e na Tray: https://www.nuvemshop.com.br/loja-aplicativos-nuvem/melhor-envio · https://melhorenvio.com.br/blog/frete-e-logistica/integracao-nativa-tray-melhor-envio-faq/
