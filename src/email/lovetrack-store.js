'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

function emailNorm(email) {
  return String(email || '').trim().toLowerCase();
}

function garantirMemoria() {
  if (!memoria.lovetrackAccess) memoria.lovetrackAccess = new Map();
}

async function acessoLoveTrackJaEnviado(email, funil) {
  const e = emailNorm(email);
  const f = String(funil || '').trim();
  if (!e || !f) return false;
  if (!temBanco()) {
    garantirMemoria();
    return memoria.lovetrackAccess.has(e + '|' + f);
  }
  const r = await query('SELECT 1 FROM lovetrack_access_sent WHERE email = $1 AND funil_id = $2', [e, f]);
  return r.rows.length > 0;
}

async function marcarAcessoLoveTrackEnviado(email, tx, valor, funil) {
  const e = emailNorm(email);
  const f = String(funil || '').trim();
  if (!e || !f) return;
  if (!temBanco()) {
    garantirMemoria();
    memoria.lovetrackAccess.set(e + '|' + f, {
      email: e, funil_id: f, tx_id: tx, value: valor, created_at: new Date().toISOString(),
    });
    return;
  }
  await query(
    `INSERT INTO lovetrack_access_sent (email, funil_id, tx_id, value) VALUES ($1,$2,$3,$4)
     ON CONFLICT (email, funil_id) DO NOTHING`,
    [e, f, tx || null, valor || null]
  );
}

module.exports = { acessoLoveTrackJaEnviado, marcarAcessoLoveTrackEnviado };
