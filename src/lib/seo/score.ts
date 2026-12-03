// Medidor de SEO do painel (SEO.md §5). Puro. Só orienta: nenhuma nota impede salvar ou publicar.
import { FORBIDDEN_WORDS } from "./meta";

export type Nivel = "verde" | "amarelo" | "vermelho";
export type Nota = { nivel: Nivel; frase: string };

const len = (s: string) => s.trim().length;
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Verde 30–60 com a palavra-chave (sem caixa); amarelo fora da faixa ou sem ela; vermelho vazio ou > 70. */
export function scoreTitle(titulo: string, palavraChave: string): Nota {
  const n = len(titulo);
  if (!n) return { nivel: "vermelho", frase: "Título vazio: escreva um título para o Google." };
  if (n > 70) return { nivel: "vermelho", frase: `Título com ${n} letras: o Google corta depois de 60.` };
  const tem = !palavraChave.trim() || fold(titulo).includes(fold(palavraChave.trim()));
  if (!tem) return { nivel: "amarelo", frase: `Inclua “${palavraChave}” no título: é o que as pessoas buscam.` };
  if (n < 30) return { nivel: "amarelo", frase: `Título curto (${n} letras): o ideal é entre 30 e 60.` };
  if (n > 60) return { nivel: "amarelo", frase: `Título com ${n} letras: o ideal é até 60.` };
  return { nivel: "verde", frase: "Bom título: tamanho certo e com a palavra-chave." };
}

/** Verde 70–155; amarelo 50–69 ou 156–170; vermelho fora disso. */
export function scoreDescription(texto: string): Nota {
  const n = len(texto);
  if (n >= 70 && n <= 155) return { nivel: "verde", frase: "Boa descrição: tamanho certo." };
  if (n >= 50 && n < 70) return { nivel: "amarelo", frase: `Descrição curta (${n} letras): o ideal é entre 70 e 155.` };
  if (n > 155 && n <= 170) return { nivel: "amarelo", frase: `Descrição com ${n} letras: o Google corta depois de 155.` };
  return {
    nivel: "vermelho",
    frase: n < 50 ? `Descrição curta demais (${n} letras): escreva entre 70 e 155.` : `Descrição longa demais (${n} letras): corte para até 155.`,
  };
}

/** Vermelho se algum alt vazio; amarelo se todos iguais ao padrão; senão verde. */
export function scoreAlts(alts: string[], padroes: string[]): Nota {
  if (alts.some((a) => !a.trim()))
    return { nivel: "vermelho", frase: "Há foto sem descrição (alt): o Google e leitores de tela não sabem o que ela mostra." };
  if (alts.length && alts.every((a, i) => a.trim() === (padroes[i] ?? "").trim()))
    return { nivel: "amarelo", frase: "Todas as fotos usam a descrição padrão: descreva o que cada uma mostra." };
  return { nivel: "verde", frase: "Fotos com descrição." };
}

/** Vermelho citando a palavra vetada (palavra inteira, sem caixa); senão verde. */
export function scoreForbidden(texto: string): Nota {
  const t = fold(texto);
  const achada = FORBIDDEN_WORDS.find((w) => new RegExp(`(?<![\\p{L}\\d])${fold(w)}(?![\\p{L}\\d])`, "u").test(t));
  return achada
    ? { nivel: "vermelho", frase: `Tire a palavra “${achada}”: o site não usa esse termo.` }
    : { nivel: "verde", frase: "Nenhuma palavra vetada." };
}

/** Faca sem preço (e não vendida): aviso amarelo; senão nada. */
export const scorePrice = (preco: number | null, status: string): Nota | null =>
  preco == null && status !== "vendida"
    ? { nivel: "amarelo", frase: "Sob consulta: sem preço a faca não aparece com preço no Google" }
    : null;
