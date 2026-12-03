// Números do Início do painel (T13). Interesses = cliques no WhatsApp dos últimos 30 dias (SEO.md §9).
import { all, first } from "@/lib/db";
import { decryptRow } from "@/lib/quotes/crypto";

export type Dashboard = {
  publicadas: number;
  rascunhos: number;
  orcamentosNovos: number;
  interessesPorFaca: { knife_id: string; nome: string | null; total: number }[];
  interessesPorOrigem: { origem: string; total: number }[];
  rascunhosRecentes: { id: string; nome: string }[];
  ultimosOrcamentos: { id: string; nome: string; status: string; created_at: string }[];
};

const DESDE = "strftime('%Y-%m-%dT%H:%M:%fZ','now','-30 days')";

export async function getDashboard(db: D1Database, key: CryptoKey | null): Promise<Dashboard> {
  const [counts, interessesPorFaca, interessesPorOrigem, rascunhosRecentes, ultimosOrcamentos] =
    await Promise.all([
      first<{ publicadas: number; rascunhos: number; novos: number }>(
        db,
        `SELECT (SELECT COUNT(*) FROM knives WHERE publicado = 1) AS publicadas,
                (SELECT COUNT(*) FROM knives WHERE publicado = 0) AS rascunhos,
                (SELECT COUNT(*) FROM quotes WHERE status = 'novo') AS novos`,
      ),
      all<Dashboard["interessesPorFaca"][number]>(
        db,
        `SELECT i.knife_id, k.nome, COUNT(*) AS total FROM interests i
         LEFT JOIN knives k ON k.id = i.knife_id
         WHERE i.created_at >= ${DESDE}
         GROUP BY i.knife_id ORDER BY total DESC, k.nome LIMIT 10`,
      ),
      all<Dashboard["interessesPorOrigem"][number]>(
        db,
        `SELECT origem, COUNT(*) AS total FROM interests WHERE created_at >= ${DESDE}
         GROUP BY origem ORDER BY total DESC`,
      ),
      all<Dashboard["rascunhosRecentes"][number]>(
        db,
        "SELECT id, nome FROM knives WHERE publicado = 0 ORDER BY updated_at DESC LIMIT 6",
      ),
      all<Dashboard["ultimosOrcamentos"][number]>(
        db,
        "SELECT id, nome, status, created_at FROM quotes ORDER BY created_at DESC, rowid DESC LIMIT 5",
      ),
    ]);
  return {
    publicadas: counts?.publicadas ?? 0,
    rascunhos: counts?.rascunhos ?? 0,
    orcamentosNovos: counts?.novos ?? 0,
    interessesPorFaca,
    interessesPorOrigem,
    rascunhosRecentes,
    ultimosOrcamentos: await Promise.all(ultimosOrcamentos.map((q) => decryptRow(key, q))),
  };
}
