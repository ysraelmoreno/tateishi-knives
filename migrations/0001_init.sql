-- Esquema inicial (PLANO.md, seção 1). Não editar depois de mesclada: crie uma nova migration.

CREATE TABLE knives (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Gyuto','Santoku','Nakiri','Petty','Bunka','Kiritsuke','Yanagiba','Churrasco','Campo','Sob encomenda')),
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
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX knives_publicado_ordem ON knives (publicado, ordem);

CREATE TABLE quotes (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  status TEXT NOT NULL DEFAULT 'novo' CHECK (status IN ('novo','respondido','fechado','perdido')),
  nome TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  cidade TEXT NOT NULL DEFAULT '',
  uf TEXT NOT NULL DEFAULT '',
  tipo TEXT NOT NULL DEFAULT '',
  uso TEXT NOT NULL DEFAULT '',
  comprimento TEXT NOT NULL DEFAULT '',
  aco TEXT NOT NULL DEFAULT '',
  cabo TEXT NOT NULL DEFAULT '',
  personalizacao TEXT NOT NULL DEFAULT '',
  faixa TEXT NOT NULL DEFAULT '',
  prazo TEXT NOT NULL DEFAULT '',
  referencias TEXT NOT NULL DEFAULT '',
  mensagem TEXT NOT NULL DEFAULT '',
  contato_pref TEXT NOT NULL DEFAULT '',
  faca_ref TEXT,
  nota TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX quotes_status_created ON quotes (status, created_at);

-- Sem FK: a faca pode ser excluída. Sem IP (LGPD).
CREATE TABLE interests (
  id INTEGER PRIMARY KEY,
  knife_id TEXT NOT NULL,
  origem TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX interests_created ON interests (created_at);

CREATE TABLE images (
  id TEXT PRIMARY KEY,
  alt TEXT NOT NULL DEFAULT '',
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  sizes TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE page_content (
  page TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('draft','published')),
  json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (page, state)
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE rate_limits (
  key TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);
