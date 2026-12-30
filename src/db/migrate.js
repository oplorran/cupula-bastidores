'use strict';

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { temBanco, query, getPool } = require('./pool');
const { semearCatalogo } = require('../catalogo/seed');

async function migrate() {
  if (!temBanco()) {
    console.log('DATABASE_URL ausente: schema não aplicado. O catálogo sobe em memória.');
    return;
  }
  const sql = fs.readFileSync(path.join(__dirname, '../../sql/schema.sql'), 'utf8');
  await query(sql);
  await query('ALTER TABLE produtos ADD COLUMN IF NOT EXISTS marcacao TEXT');
  await semearCatalogo();
  console.log('Schema e catálogo aplicados.');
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
