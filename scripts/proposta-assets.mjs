// Gera src/lib/proposals/pdf-assets.ts a partir de assets/proposta/ (fontes e logo do PDF da proposta).
// Fontes: subset latino das Google Fonts (OFL) do site, baixadas como TTF com o parâmetro text= da API
// (só ASCII, Latin-1 e – — ‘ ’ “ ” • … € ·). Logo: public/logo-tinta.png reduzido a 300 px.
// Em base64 dentro do código para funcionar igual no Worker, no `next dev` e nos testes, sem fs nem fetch.
// Rodar de novo só se trocar algum arquivo: node scripts/proposta-assets.mjs
import { readFileSync, writeFileSync } from "node:fs";

const files = {
  sans: "Manrope-Regular.ttf",
  sansBold: "Manrope-Bold.ttf",
  serif: "ShipporiMincho-SemiBold.ttf",
  logo: "logo.png",
};
let out = "// Gerado por scripts/proposta-assets.mjs. Não edite à mão.\n";
for (const [k, f] of Object.entries(files))
  out += `export const ${k} = "${readFileSync(new URL(`../assets/proposta/${f}`, import.meta.url)).toString("base64")}";\n`;
writeFileSync(new URL("../src/lib/proposals/pdf-assets.ts", import.meta.url), out);
console.log("ok", Object.keys(files).join(", "));
