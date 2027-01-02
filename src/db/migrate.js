'use strict';

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { temBanco, query, getPool } = require('./pool');
const { semearCatalogo } = require('../catalogo/seed');

async function migrate() {
  if (!temBanco()) {
    await semearCatalogo();
    const { recalcularCodigosAfiliado } = require('../perfectpay/webhook');
    await recalcularCodigosAfiliado();
    console.log('DATABASE_URL ausente: schema não aplicado. O catálogo sobe em memória.');
    return;
  }
  const sql = fs.readFileSync(path.join(__dirname, '../../sql/schema.sql'), 'utf8');
  await query(sql);
  await query('ALTER TABLE produtos ADD COLUMN IF NOT EXISTS marcacao TEXT');
  await query('ALTER TABLE cashclub_access_sent ADD COLUMN IF NOT EXISTS funil_id TEXT');
  await query('ALTER TABLE cashclub_recovery ADD COLUMN IF NOT EXISTS funil_id TEXT');
  await query(`CREATE TABLE IF NOT EXISTS lovetrack_access_sent (
    email TEXT NOT NULL,
    funil_id TEXT NOT NULL,
    tx_id TEXT,
    value NUMERIC,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (email, funil_id)
  )`);
  await semearCatalogo();
  const { recalcularCodigosAfiliado } = require('../perfectpay/webhook');
  const afiliados = await recalcularCodigosAfiliado();
  console.log('Schema e catálogo aplicados.');
  if (afiliados && afiliados.atualizadas) {
    console.log('Códigos de afiliado recalculados: ' + afiliados.atualizadas);
  }
}

if (require.main === module) {
  migrate()
    .then(() => getPool() && getPool().end())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { migrate };
