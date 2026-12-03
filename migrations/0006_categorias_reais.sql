-- Pedido do dono (03/12/2026): ficam só as categorias com fotos do Rafael ou fichas enviadas por ele
-- (Gyuto, Petty, Bunka, Sujihiki, Yanagiba e Churrasco, pela Picanheira). Saem as que não têm nenhuma peça real.
-- Faca que ainda use um tipo removido (só o seed de simulação dos testes) não impede: knives.tipo não tem FK.
DELETE FROM categorias WHERE slug IN ('santoku', 'nakiri', 'kiritsuke', 'campo');

-- Yanagiba tem fotos: entra no orçamento.
UPDATE categorias SET orcamento = 1 WHERE slug = 'yanagiba';
UPDATE categorias SET ordem = CASE slug
  WHEN 'gyuto' THEN 1 WHEN 'petty' THEN 2 WHEN 'bunka' THEN 3 WHEN 'sujihiki' THEN 4
  WHEN 'yanagiba' THEN 5 WHEN 'churrasco' THEN 6 ELSE ordem END;
