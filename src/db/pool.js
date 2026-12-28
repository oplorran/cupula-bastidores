'use strict';

const { Pool } = require('pg');

let pool = null;

function temBanco() {
  return Boolean(process.env.DATABASE_URL);
}

function getPool() {
  if (!temBanco()) return null;
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pool;
}

async function query(sql, params) {
  const p = getPool();
  if (!p) throw new Error('DATABASE_URL ausente');
  return p.query(sql, params);
}

module.exports = { temBanco, getPool, query };
