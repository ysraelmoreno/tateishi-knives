// Helpers tipados do D1. Recebem o `db` por parâmetro para os testes passarem o D1 local.
type Param = string | number | null;

export async function first<T>(db: D1Database, sql: string, ...params: Param[]): Promise<T | null> {
  return db
    .prepare(sql)
    .bind(...params)
    .first<T>();
}

export async function all<T>(db: D1Database, sql: string, ...params: Param[]): Promise<T[]> {
  const { results } = await db
    .prepare(sql)
    .bind(...params)
    .all<T>();
  return results;
}

export async function run(db: D1Database, sql: string, ...params: Param[]): Promise<D1Result> {
  return db
    .prepare(sql)
    .bind(...params)
    .run();
}
