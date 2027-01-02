CREATE TABLE IF NOT EXISTS lovetrack_access_sent (
  email TEXT NOT NULL,
  funil_id TEXT NOT NULL,
  tx_id TEXT,
  value NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (email, funil_id)
);
