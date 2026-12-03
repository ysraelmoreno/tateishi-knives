-- Lista "Todos" do painel ordena por created_at com LIMIT/OFFSET (paginação): índice evita varrer a tabela.
CREATE INDEX IF NOT EXISTS quotes_created ON quotes (created_at);
