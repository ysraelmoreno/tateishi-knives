# Contrato do site R. Tateishi (protótipo)

Páginas estáticas, um HTML por pasta, CSS/JS inline, sem build. Visual Washi (copiar tokens, header e rodapé de `opcao-2-washi/index.html`).

## Páginas e links
Todo link entre páginas aponta para o arquivo, nunca para a pasta (a prévia não resolve pastas).

| Página | Arquivo | Dono |
|---|---|---|
| Início | `../opcao-2-washi/index.html` | design-washi |
| Catálogo | `../catalogo/index.html` | design-catalogo |
| Faca (detalhe) | `../faca/index.html?id=<id>` | design-catalogo |
| Portfólio | `../portfolio/index.html` | design-portfolio |
| O cuteleiro | `../cuteleiro/index.html` | design-washi |
| Orçamento | `../orcamento/index.html` (`?faca=<nome>`) | design-washi (só header/rodapé) |
| Painel | `../admin/index.html` | design-admin |

Menu (mesma ordem em todas): Início · Catálogo · Portfólio · O cuteleiro · Orçamento, com botão "Encomendar" levando ao orçamento. Item da página atual com `aria-current="page"`.

## Dados das facas: fonte única
`docs/pages/assets/catalogo.js` define `window.RT_CATALOGO_PADRAO = [...]` (dono: design-catalogo).
Toda página lê assim:

```js
const RT_CATALOGO = JSON.parse(localStorage.getItem('rt-catalogo') || 'null') || window.RT_CATALOGO_PADRAO;
```

O painel publica as alterações gravando o array inteiro em `localStorage['rt-catalogo']`.

Item:
```js
{
  id: 'gyuto-kiri-210',          // slug estável
  nome: 'Gyuto Kiri 210mm',
  tipo: 'Gyuto',                 // Gyuto|Santoku|Nakiri|Petty|Bunka|Kiritsuke|Yanagiba|Churrasco|Campo|Sob encomenda
  aco: 'Aogami #2', comprimento: 210, hrc: 61, cabo: 'Ébano e búfalo',
  preco: 2400,                   // null = "Sob consulta"
  status: 'disponivel',          // disponivel | vendida | encomenda
  publicado: true, destaque: false,
  portfolio: false,              // true = aparece no portfólio mesmo sem estar vendida
  descricao: '...', historia: '',// historia: texto do portfólio (opcional)
  ano: 2025,
  fotos: ['../assets/fotos/gyuto.jpg'],  // a primeira é a capa
  detalhes: { peso: 180, espessura: 2.5, chanfro: '50/50', saya: false }
}
```

- Catálogo: `publicado && status !== 'vendida'`.
- Portfólio: `publicado && (status === 'vendida' || portfolio)`.
- Destaques da home: `publicado && destaque`.
