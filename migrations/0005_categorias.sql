-- Categorias (tipos de faca) cadastráveis no painel: fonte única do orçamento, do wizard, do filtro do catálogo,
-- das landings /catalogo/<slug>, do rodapé e do sitemap. Variações (ex.: Gyuto K-tip) em JSON
-- [{"nome","resumo","foto"}]. titulo/descricao/intro vazios = textos de fábrica de src/lib/catalog/types.ts.
-- knives.tipo perde o CHECK (a lista agora é esta tabela; a validação fica no app) e entram 3 peças em rascunho.

CREATE TABLE categorias (
  slug TEXT PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  kanji TEXT NOT NULL DEFAULT '',
  resumo TEXT NOT NULL DEFAULT '',
  foto TEXT,
  orcamento INTEGER NOT NULL DEFAULT 1 CHECK (orcamento IN (0,1)),
  ordem INTEGER NOT NULL DEFAULT 0,
  variacoes TEXT NOT NULL DEFAULT '[]',
  titulo TEXT NOT NULL DEFAULT '',
  descricao TEXT NOT NULL DEFAULT '',
  intro TEXT NOT NULL DEFAULT ''
);

INSERT INTO categorias (slug, nome, kanji, resumo, foto, orcamento, ordem, variacoes) VALUES
  ('gyuto', 'Gyuto', '牛刀', 'A faca do chef · 210–240 mm', '/fotos/gyuto-com-saya-1.jpg', 1, 1,
   '[{"nome":"Tradicional","resumo":"Perfil clássico do chef","foto":"/fotos/gyuto-com-saya-1.jpg"},{"nome":"K-tip","resumo":"Ponta reta, estilo kiritsuke","foto":"/fotos/gyuto-k-tip-com-saya-1.jpg"},{"nome":"Full tang","resumo":"Espiga inteira no cabo","foto":"/fotos/gyuto-full-tang-inteira-1.jpg"},{"nome":"Nobuya style","resumo":"San mai Aogami #2, acabamento kasumi"}]'),
  ('santoku', 'Santoku', '三徳', 'Uma para tudo · 165–180 mm', NULL, 1, 2, '[]'),
  ('nakiri', 'Nakiri', '菜切', 'Vegetais · 160–180 mm', NULL, 1, 3, '[]'),
  ('petty', 'Petty', 'ペティ', 'Detalhes · 120–150 mm', '/fotos/petty-conjunto-1.jpg', 1, 4, '[]'),
  ('bunka', 'Bunka', '文化', 'Ponta k-tip · 165–180 mm', '/fotos/bunka-par-com-saya-1.jpg', 1, 5, '[]'),
  ('sujihiki', 'Sujihiki', '筋引', 'Fatiar carnes · 240–300 mm', '/fotos/sujihiki-com-saya-1.jpg', 1, 6, '[]'),
  ('churrasco', 'Churrasco', '炎', 'Fogo e brasa · 150–250 mm', NULL, 1, 7,
   '[{"nome":"Picanheira","resumo":"Lâmina de 210 mm para a picanha"}]'),
  ('kiritsuke', 'Kiritsuke', '切付', 'Ponta reta · 210–240 mm', NULL, 0, 8, '[]'),
  ('yanagiba', 'Yanagiba', '柳刃', 'Sashimi · 240–300 mm', '/fotos/yanagiba-conjunto-nas-sayas.jpg', 0, 9, '[]'),
  ('campo', 'Campo', '鋼', 'Uso ao ar livre', NULL, 0, 10, '[]');

-- Textos já editados em "Textos dos tipos" (settings['tipo.<slug>']) passam para a categoria.
UPDATE categorias SET
  titulo = coalesce((SELECT json_extract(value, '$.titulo') FROM settings WHERE key = 'tipo.' || categorias.slug), ''),
  descricao = coalesce((SELECT json_extract(value, '$.descricao') FROM settings WHERE key = 'tipo.' || categorias.slug), ''),
  intro = coalesce((SELECT json_extract(value, '$.intro') FROM settings WHERE key = 'tipo.' || categorias.slug), '');
DELETE FROM settings WHERE key LIKE 'tipo.%';

CREATE TABLE knives_new (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL,
  aco TEXT NOT NULL DEFAULT '',
  comprimento_mm INTEGER,
  hrc INTEGER,
  cabo TEXT NOT NULL DEFAULT '',
  preco INTEGER,
  status TEXT NOT NULL DEFAULT 'disponivel' CHECK (status IN ('disponivel','vendida','encomenda')),
  publicado INTEGER NOT NULL DEFAULT 0 CHECK (publicado IN (0,1)),
  destaque INTEGER NOT NULL DEFAULT 0 CHECK (destaque IN (0,1)),
  portfolio INTEGER NOT NULL DEFAULT 0 CHECK (portfolio IN (0,1)),
  descricao TEXT NOT NULL DEFAULT '',
  historia TEXT NOT NULL DEFAULT '',
  ano INTEGER,
  fotos TEXT NOT NULL DEFAULT '[]',
  posicao TEXT,
  peso_g INTEGER,
  espessura_mm REAL,
  chanfro TEXT NOT NULL DEFAULT '',
  saya INTEGER NOT NULL DEFAULT 0 CHECK (saya IN (0,1)),
  ordem INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  seo_title TEXT,
  seo_description TEXT,
  og_image TEXT
);
INSERT INTO knives_new SELECT
  id, nome, tipo, aco, comprimento_mm, hrc, cabo, preco, status, publicado, destaque, portfolio, descricao,
  historia, ano, fotos, posicao, peso_g, espessura_mm, chanfro, saya, ordem, created_at, updated_at,
  seo_title, seo_description, og_image
FROM knives;
DROP TABLE knives;
ALTER TABLE knives_new RENAME TO knives;
CREATE INDEX knives_publicado_ordem ON knives (publicado, ordem);

-- Fichas mandadas pelo Rafael (WhatsApp, 02/12/2026). Rascunho (publicado 0) até ganharem fotos no painel.
INSERT INTO knives (id, nome, tipo, aco, comprimento_mm, hrc, cabo, status, publicado, descricao, espessura_mm, chanfro, saya, ordem) VALUES
  ('gyuto-tradicional-14c28n', 'Gyuto tradicional 14C28N', 'Gyuto', 'Inox 14C28N', 210, NULL,
   'Oitavado em maple canadense estabilizado azul, ferrule em amboyna burl', 'disponivel', 0,
   'Gyuto tradicional de 210 x 55 mm.

• Aço inox 14C28N (Alleima, antiga Sandvik, Suécia): alta dureza e ótima retenção de fio
• 3 mm com distal taper
• Tratamento térmico em forno de temperatura controlada, com sub zero
• Acabamento scotch brite, desbaste flat
• Afiação em pedras de afiar japonesas
• Cabo oitavado em maple canadense estabilizado azul, com detalhe no ferrule em amboyna burl estabilizado
• Acompanha saya (bainha de madeira) em kiri japonesa',
   3, 'Flat', 1, 20),
  ('picanheira-52100', 'Picanheira 52100', 'Churrasco', 'Carbono 52100', 210, NULL,
   'Custom em madeira nobre brasileira', 'disponivel', 0,
   'Picanheira de 210 mm.

• Aço carbono 52100: alta dureza e ótima retenção de fio
• Pede mais cuidado e manutenção, porque o aço carbono pode enferrujar
• 3 mm com distal taper
• Tratamento térmico em forno de temperatura controlada
• Acabamento scotch brite, desbaste flat
• Afiação em pedras de afiar japonesas
• Cabo custom em madeira nobre brasileira
• Saya (bainha de madeira) em kiri japonesa, feita à parte',
   3, 'Flat', 0, 21),
  ('gyuto-nobuya-style', 'Gyuto Nobuya style', 'Gyuto', 'San mai Aogami #2', 210, 62,
   'Oitavado em madeira nobre brasileira', 'disponivel', 0,
   'Gyuto Nobuya style de 210 mm.

• San mai Aogami #2
• Tratamento térmico em forno de temperatura controlada, com têmpera em água
• Dureza de cerca de 62–63 HRC
• Acabamento kasumi feito à mão em pedras de afiar, finalizado em pedras japonesas naturais
• Cabo oitavado em madeira nobre brasileira
• Saya em kiri japonesa com pino de trava em ébano',
   NULL, '', 1, 22);
