-- Faixa de preço: preco = mínimo ("de"), preco_max = máximo ("até"). Null = preço único.
ALTER TABLE knives ADD COLUMN preco_max INTEGER;
