CREATE TABLE IF NOT EXISTS funis (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  canal TEXT NOT NULL,
  idioma TEXT NOT NULL,
  dominio TEXT,
  caminho_entrada TEXT NOT NULL,
  pixel_id TEXT,
  capi_token_env TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS produtos (
  id TEXT PRIMARY KEY,
  funil_id TEXT NOT NULL REFERENCES funis(id),
  codigo_perfectpay TEXT NOT NULL,
  checkout_codigo TEXT NOT NULL,
  checkout_url TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('front', 'upsell')),
  plano TEXT,
  nome TEXT NOT NULL,
  preco NUMERIC(10,2) NOT NULL,
  moeda TEXT NOT NULL DEFAULT 'USD',
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

DROP INDEX IF EXISTS produtos_checkout_uidx;
CREATE UNIQUE INDEX IF NOT EXISTS produtos_funil_checkout_uidx ON produtos (funil_id, checkout_codigo);

CREATE TABLE IF NOT EXISTS afiliados (
  email TEXT PRIMARY KEY,
  nome TEXT,
  removido BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS afiliado_codigos (
  codigo TEXT PRIMARY KEY,
  email TEXT NOT NULL REFERENCES afiliados(email),
  produto_id TEXT NOT NULL REFERENCES produtos(id),
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS afiliado_codigos_email_idx ON afiliado_codigos (email);

CREATE TABLE IF NOT EXISTS jornadas (
  visitor_id TEXT PRIMARY KEY,
  funil_id TEXT REFERENCES funis(id),
  ref TEXT,
  src TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  fbclid TEXT,
  fbc TEXT,
  fbp TEXT,
  landing_url TEXT,
  lead_email TEXT,
  lead_nome TEXT,
  lead_telefone TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS eventos_funil (
  id BIGSERIAL PRIMARY KEY,
  visitor_id TEXT,
  funil_id TEXT,
  nome TEXT NOT NULL,
  page_url TEXT,
  event_id TEXT,
  payload JSONB,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vendas (
  transaction_id TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  status_enum TEXT,
  produto_codigo TEXT,
  plano_codigo TEXT,
  valor NUMERIC(12,2),
  moeda TEXT,
  email_comprador TEXT,
  nome_comprador TEXT,
  telefone_comprador TEXT,
  affiliate_code TEXT,
  src TEXT,
  sck TEXT,
  funil_id TEXT,
  raw_json JSONB,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS capi_envios (
  id BIGSERIAL PRIMARY KEY,
  event_name TEXT NOT NULL,
  event_id TEXT NOT NULL,
  transaction_id TEXT,
  pixel_id TEXT,
  sucesso BOOLEAN NOT NULL DEFAULT FALSE,
  resposta TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS capi_envios_pixel_event_uidx
  ON capi_envios (pixel_id, event_id);

CREATE TABLE IF NOT EXISTS webhook_logs (
  id BIGSERIAL PRIMARY KEY,
  token_ok BOOLEAN NOT NULL,
  corpo JSONB,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE afiliados ADD COLUMN IF NOT EXISTS senha_hash TEXT;
ALTER TABLE afiliados ADD COLUMN IF NOT EXISTS senha_definida_em TIMESTAMPTZ;

ALTER TABLE funis ADD COLUMN IF NOT EXISTS editado_admin BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS editado_admin BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS plano_perfectpay TEXT;
ALTER TABLE produtos ADD COLUMN IF NOT EXISTS marcacao TEXT;

CREATE TABLE IF NOT EXISTS admins (
  email TEXT PRIMARY KEY,
  nome TEXT,
  senha_hash TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessoes (
  id TEXT PRIMARY KEY,
  papel TEXT NOT NULL CHECK (papel IN ('afiliado', 'admin', 'membro')),
  email TEXT NOT NULL,
  expira_em TIMESTAMPTZ NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS sessoes_email_idx ON sessoes (email);
CREATE INDEX IF NOT EXISTS sessoes_expira_idx ON sessoes (expira_em);

CREATE TABLE IF NOT EXISTS funil_segredos (
  funil_id TEXT PRIMARY KEY REFERENCES funis(id),
  capi_token_cif TEXT NOT NULL,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS vendas_funil_status_idx ON vendas (funil_id, status, criado_em DESC);
CREATE INDEX IF NOT EXISTS vendas_affiliate_idx ON vendas (affiliate_code);
CREATE INDEX IF NOT EXISTS eventos_funil_funil_nome_idx ON eventos_funil (funil_id, nome, criado_em DESC);

ALTER TABLE sessoes DROP CONSTRAINT IF EXISTS sessoes_papel_check;
ALTER TABLE sessoes ADD CONSTRAINT sessoes_papel_check CHECK (papel IN ('afiliado', 'admin', 'membro'));
ALTER TABLE sessoes ADD COLUMN IF NOT EXISTS funil_id TEXT;

CREATE TABLE IF NOT EXISTS membros (
  email TEXT NOT NULL,
  funil_id TEXT NOT NULL REFERENCES funis(id),
  nome TEXT,
  status TEXT NOT NULL DEFAULT 'ativo',
  vip BOOLEAN NOT NULL DEFAULT FALSE,
  venda_id TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (email, funil_id)
);

CREATE TABLE IF NOT EXISTS membro_progresso (
  email TEXT NOT NULL,
  funil_id TEXT NOT NULL,
  chave TEXT NOT NULL,
  valor JSONB,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (email, funil_id, chave)
);

CREATE TABLE IF NOT EXISTS cashclub_access_sent (
  email TEXT PRIMARY KEY,
  tx_id TEXT,
  value NUMERIC,
  funil_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cashclub_email_log (
  email TEXT NOT NULL,
  kind TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (email, kind)
);

CREATE TABLE IF NOT EXISTS cashclub_recovery (
  email TEXT NOT NULL,
  product_code TEXT NOT NULL,
  status TEXT,
  tx TEXT,
  name TEXT,
  funil_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email1_at TIMESTAMPTZ,
  email2_at TIMESTAMPTZ,
  recovered_at TIMESTAMPTZ,
  PRIMARY KEY (email, product_code)
);

CREATE TABLE IF NOT EXISTS cashclub_email_suppression (
  email TEXT PRIMARY KEY,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cashclub_signal_history (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL,
  email TEXT,
  symbol TEXT,
  ticker TEXT,
  direction TEXT,
  entry_price NUMERIC,
  exit_price NUMERIC,
  confidence INT,
  agreement TEXT,
  result TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_cashclub_sig_uid ON cashclub_signal_history (uid, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cashclub_sig_created ON cashclub_signal_history (created_at DESC);

CREATE TABLE IF NOT EXISTS cashclub_demo_accounts (
  email TEXT PRIMARY KEY,
  balance NUMERIC NOT NULL DEFAULT 50,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cashclub_demo_trades (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  signal_id INT,
  stake NUMERIC NOT NULL DEFAULT 1,
  result TEXT,
  payout NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS cashclub_push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  email TEXT,
  sub JSONB NOT NULL,
  tz_offset INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cashclub_referrals (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL,
  visitor_id TEXT,
  buyer_email TEXT,
  referrer_email TEXT,
  status TEXT NOT NULL,
  tx TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_cashclub_ref_code ON cashclub_referrals (code, status);
CREATE INDEX IF NOT EXISTS idx_cashclub_ref_buyer ON cashclub_referrals (buyer_email, status);

CREATE TABLE IF NOT EXISTS recuperacao (
  email TEXT NOT NULL,
  funil_id TEXT NOT NULL,

  categoria TEXT NOT NULL,
  status TEXT,
  tx TEXT,
  nome TEXT,
  toques_enviados INT NOT NULL DEFAULT 0,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ultimo_envio_em TIMESTAMPTZ,
  recuperada_em TIMESTAMPTZ,
  PRIMARY KEY (email, funil_id, categoria)
);
CREATE INDEX IF NOT EXISTS idx_recuperacao_pendentes ON recuperacao (recuperada_em, funil_id, categoria);
