-- Fotos de referência enviadas no orçamento: quantas (R2 orcamentos/<id>/<n>, cifradas com QUOTES_KEY).
ALTER TABLE quotes ADD COLUMN fotos INTEGER NOT NULL DEFAULT 0;
