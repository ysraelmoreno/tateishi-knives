# Arquivos do PDF da proposta

Servidos como estáticos em /pdf/…: o painel baixa por fetch e monta o PDF no navegador do Rafa
(lib/proposals/pdf-browser.ts). O Worker não gera PDF (limite de 10 ms de CPU do plano Free).

- `Manrope-Regular.ttf`, `Manrope-Bold.ttf` — Manrope (The Manrope Project Authors), SIL Open Font License 1.1.
- `ShipporiMincho-SemiBold.ttf` — Shippori Mincho (FONTDASU), SIL Open Font License 1.1.
  Ambas baixadas do Google Fonts como subset latino (ASCII, Latin-1 e – — ‘ ’ “ ” • … € ·), as mesmas fontes do site.
- `logo.png` — `public/logo-tinta.png` reduzido a 300 px (`sips -Z 300`).
