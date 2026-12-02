import type { Knife } from "@/lib/catalog/schema";
import { NUM } from "./format";

/** Linhas da ficha técnica (vazias saem), na ordem do protótipo. */
export function specRows(k: Knife): [string, string][] {
  const rows: [string, string | number | null | false | undefined][] = [
    ["Tipo", k.tipo],
    ["Aço", k.aco],
    ["Dureza", k.hrc && `${k.hrc} HRC`],
    ["Comprimento da lâmina", k.comprimento_mm && `${k.comprimento_mm} mm`],
    ["Cabo", k.cabo],
    ["Peso", k.peso_g && `${NUM.format(k.peso_g)} g`],
    ["Espessura", k.espessura_mm && `${NUM.format(k.espessura_mm)} mm`],
    ["Chanfro", k.chanfro],
    ["Saya (bainha de madeira)", k.saya ? "Acompanha" : "Não acompanha"],
    ["Ano", k.ano],
  ];
  return rows.flatMap(([t, v]) => (v == null || v === "" || v === false ? [] : [[t, String(v)]]));
}

export function KnifeSpecs({ knife }: { knife: Knife }) {
  return (
    <section className="ficha" aria-labelledby="ficha-t">
      <h2 id="ficha-t">Ficha técnica</h2>
      <table>
        <caption className="sr">Ficha técnica de {knife.nome}</caption>
        <tbody>
          {specRows(knife).map(([t, v]) => (
            <tr key={t}>
              <th scope="row">{t}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
