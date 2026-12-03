-- 1) Tipo Sujihiki: o CHECK de knives.tipo só muda recriando a tabela (SQLite).
-- 2) Catálogo real: sai o seed de simulação (0002, fotos de banco de imagens) e entram as peças com as fotos do
--    Rafael (public/fotos/<tipo>-*.jpg). Aço, medidas, cabo e preço ficam vazios até ele preencher no painel.
--    Os testes recarregam o seed de simulação por src/test/seed.sql (pretest).

CREATE TABLE knives_new (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Gyuto','Santoku','Nakiri','Petty','Bunka','Kiritsuke','Yanagiba','Sujihiki','Churrasco','Campo','Sob encomenda')),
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

DELETE FROM knives WHERE id IN (
  'gyuto-kiri-210','santoku-mori-170','yanagiba-ryu-270','pampa-200','petty-ko-135','campo-damasco-130',
  'gyuto-sumi-240','petty-kumo-120','nakiri-hana-165','bunka-kaze-180','kiritsuke-yoru-240',
  'churrasco-fogo-250','gyuto-ishi-210','santoku-aki-165','campo-serra-110'
);

INSERT INTO knives (id, nome, tipo, status, publicado, destaque, portfolio, descricao, fotos, saya, ordem) VALUES
('gyuto-kurouchi', 'Gyuto kurouchi', 'Gyuto', 'encomenda', 1, 1, 1,
 'Gyuto com acabamento kurouchi, a casca escura da forja, perto da lombada e lâmina polida até o fio. Cabo de madeira e saya de madeira clara.',
 '["/fotos/gyuto-com-saya-1.jpg","/fotos/gyuto-com-saya-2.jpg","/fotos/gyuto-detalhe-cabo-kanji.jpg","/fotos/gyuto-na-caixa.jpg"]', 1, 1),
('gyuto-k-tip', 'Gyuto K-tip', 'Gyuto', 'encomenda', 1, 1, 1,
 'Gyuto com ponta k-tip, reta e angulada, e lâmina polida. Cabo octogonal de madeira com virola escura e saya de madeira clara.',
 '["/fotos/gyuto-k-tip-com-saya-1.jpg","/fotos/gyuto-k-tip-com-saya-2.jpg","/fotos/gyuto-k-tip-detalhe-cabo.jpg","/fotos/gyuto-k-tip-na-saya.jpg"]', 1, 2),
('gyuto-full-tang', 'Gyuto full tang', 'Gyuto', 'encomenda', 1, 0, 1,
 'Gyuto de construção full tang: o aço vai até o fim do cabo, entre as duas talas, em tom azul. Lâmina polida com a marca gravada.',
 '["/fotos/gyuto-full-tang-inteira-1.jpg","/fotos/gyuto-full-tang-inteira-2.jpg","/fotos/gyuto-full-tang-detalhe-cabo.jpg","/fotos/gyuto-full-tang-na-mao.jpg"]', 0, 3),
('bunka-kurouchi', 'Bunka kurouchi', 'Bunka', 'encomenda', 1, 1, 1,
 'Bunka com acabamento kurouchi e o kanji 立石 gravado na lâmina. Cabo de madeira avermelhada e saya de madeira clara. Nas fotos, um par feito junto.',
 '["/fotos/bunka-par-com-saya-1.jpg","/fotos/bunka-par-com-saya-2.jpg","/fotos/bunka-detalhe-kurouchi-kanji.jpg","/fotos/bunka-par-na-saya.jpg"]', 1, 4),
('petty', 'Petty', 'Petty', 'encomenda', 1, 1, 1,
 'Petty de lâmina polida e cabo octogonal de madeira, para os cortes pequenos e de precisão. Nas fotos, um conjunto de quatro peças com madeiras diferentes.',
 '["/fotos/petty-conjunto-1.jpg","/fotos/petty-conjunto-2.jpg","/fotos/petty-conjunto-3.jpg","/fotos/petty-cabos.jpg"]', 0, 5),
('sujihiki', 'Sujihiki', 'Sujihiki', 'encomenda', 1, 1, 1,
 'Sujihiki de lâmina longa e estreita, polida, para fatiar carnes e peixes num só movimento. Cabo de madeira e saya de madeira escura.',
 '["/fotos/sujihiki-com-saya-1.jpg","/fotos/sujihiki-com-saya-2.jpg","/fotos/sujihiki-com-saya-3.jpg","/fotos/sujihiki-na-saya.jpg"]', 1, 6),
('yanagiba', 'Yanagiba', 'Yanagiba', 'encomenda', 1, 1, 1,
 'Yanagiba de fio único para fatiar peixe cru, com cabo octogonal de madeira e saya de madeira clara. Nas fotos, um conjunto de quatro peças.',
 '["/fotos/yanagiba-conjunto-1.jpg","/fotos/yanagiba-conjunto-2.jpg","/fotos/yanagiba-conjunto-3.jpg","/fotos/yanagiba-conjunto-nas-sayas.jpg"]', 1, 7);
