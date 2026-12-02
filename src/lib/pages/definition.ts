// Contrato do page builder por página (T05). Catálogo, portfólio e cuteleiro (T06/T07) usam o mesmo tipo:
// mudar esta assinatura exige avisar o Main.
import type { ComponentType } from "react";
import type { FieldType } from "./blocks";
import type { HomeValue } from "@/lib/home/types";
import type { PageId } from "./schema";

/** Campo editável de uma seção: `key` igual ao data-edit* do protótipo, `padrao` = valor de fábrica. */
export type FieldDef = { key: string; label: string; tipo: FieldType; padrao: HomeValue };

/** O que cada seção recebe do PageRenderer. */
export type SectionProps<D = unknown> = {
  /** Valor salvo (texto) ou o de fábrica. Key desconhecida → "". */
  v: (key: string) => string;
  /** Dados de fora do builder (facas do catálogo…), os mesmos passados ao PageRenderer. */
  data: D;
};

export type SectionDef<D = unknown> = {
  /** `data-section` (único na página). */
  id: string;
  label: string;
  /** null = a seção é desenhada fora do PageRenderer (ex.: rodapé no layout); só fornece campos. */
  Component: ComponentType<SectionProps<D>> | null;
  fields: FieldDef[];
  /** Pode mover e editar textos, não pode ocultar nem excluir (seção com o <h1> ou a lista de facas). */
  fixa?: boolean;
};

export type PageDefinition<D = unknown> = {
  page: PageId;
  /** Caminho público, ex. "/catalogo". */
  rota: string;
  /** Nome no seletor do editor, ex. "Catálogo". */
  label: string;
  sections: SectionDef<D>[];
  /** Ordem de fábrica (ids de `sections` com Component). */
  ordemPadrao: string[];
  /**
   * Seções ocultas de fábrica (ex.: Imprensa, sem dados reais ainda). Vale enquanto a página não tem
   * conteúdo salvo; o editor deve partir desta lista ao abrir/restaurar a página. Nunca seção `fixa`.
   */
  ocultasPadrao?: string[];
  /** Título e descrição de fábrica (SEO.md §4.2). Chaves `seo.*` em `valores` sobrescrevem (T26). */
  seo: { title: string; description: string };
};

/** Valores de fábrica de todas as keys da página. */
export const defaultValues = <D>(def: PageDefinition<D>): Record<string, HomeValue> =>
  Object.fromEntries(def.sections.flatMap((s) => s.fields.map((f) => [f.key, f.padrao])));
