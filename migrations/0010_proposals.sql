-- Propostas que o cuteleiro monta para o cliente (lib/proposals). Valores em centavos.
-- Cifrados com QUOTES_KEY (AAD "proposal:<id>:<campo>"): nome, whatsapp, email, cidade, itens (JSON), observacoes, token.
-- token_hash = SHA-256 do token do link público /proposta/<token>: quem tiver só o banco não abre o link.
-- "Expirada" não é status gravado: é a enviada com validade < hoje.
CREATE TABLE proposals (
  id TEXT PRIMARY KEY,
  numero INTEGER NOT NULL UNIQUE,
  quote_id TEXT,
  status TEXT NOT NULL DEFAULT 'rascunho' CHECK (status IN ('rascunho','enviada','aceita','recusada')),
  nome TEXT NOT NULL,
  whatsapp TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  cidade TEXT NOT NULL DEFAULT '',
  uf TEXT NOT NULL DEFAULT '',
  itens TEXT NOT NULL,
  frete INTEGER NOT NULL DEFAULT 0,
  desconto INTEGER NOT NULL DEFAULT 0,
  sinal_tipo TEXT NOT NULL DEFAULT 'pct' CHECK (sinal_tipo IN ('pct','valor')),
  sinal INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  prazo TEXT NOT NULL DEFAULT '',
  validade TEXT NOT NULL,
  pagamento TEXT NOT NULL DEFAULT '',
  observacoes TEXT NOT NULL DEFAULT '',
  token TEXT NOT NULL DEFAULT '',
  token_hash TEXT UNIQUE,
  enviada_em TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX proposals_status_created ON proposals (status, created_at);
CREATE INDEX proposals_quote ON proposals (quote_id);
