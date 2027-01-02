'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

function garantirMemoria() {
  if (!memoria.recuperacao) memoria.recuperacao = new Map();
}

function chave(email, funilId, categoria) {
  return [String(email || '').trim().toLowerCase(), funilId, categoria].join('|');
}

async function enfileirar({ email, funilId, categoria, status, tx, nome }) {
  const e = String(email || '').trim().toLowerCase();
  if (!e || !funilId || !categoria) return null;
  if (!temBanco()) {
    garantirMemoria();
    const k = chave(e, funilId, categoria);
    if (memoria.recuperacao.has(k)) return memoria.recuperacao.get(k);
    const row = {
      email: e,
      funil_id: funilId,
      categoria,
      status: status || null,
      tx: tx || null,
      nome: nome || null,
      toques_enviados: 0,
      criado_em: new Date().toISOString(),
      ultimo_envio_em: null,
      recuperada_em: null,
    };
    memoria.recuperacao.set(k, row);
    return row;
  }
  const r = await query(
    `INSERT INTO recuperacao (email, funil_id, categoria, status, tx, nome)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (email, funil_id, categoria) DO UPDATE SET
       status = COALESCE(EXCLUDED.status, recuperacao.status),
       tx = COALESCE(EXCLUDED.tx, recuperacao.tx),
       nome = COALESCE(EXCLUDED.nome, recuperacao.nome)
     RETURNING *`,
    [e, funilId, categoria, status || null, tx || null, nome || null]
  );
  return r.rows[0] || null;
}

async function pendentes() {
  if (!temBanco()) {
    garantirMemoria();
    return [...memoria.recuperacao.values()]
      .filter((r) => !r.recuperada_em)
      .sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
      .slice(0, 200);
  }
  const r = await query(
    `SELECT * FROM recuperacao
     WHERE recuperada_em IS NULL
       AND criado_em > NOW() - INTERVAL '14 days'
       AND toques_enviados < 4
     ORDER BY criado_em ASC
     LIMIT 200`
  );
  return r.rows;
}

async function marcarEnvio(email, funilId, categoria) {
  const e = String(email || '').trim().toLowerCase();
  if (!temBanco()) {
    garantirMemoria();
    const k = chave(e, funilId, categoria);
    const atual = memoria.recuperacao.get(k);
    if (atual) {
      atual.toques_enviados = Number(atual.toques_enviados || 0) + 1;
      atual.ultimo_envio_em = new Date().toISOString();
    }
    return;
  }
  await query(
    `UPDATE recuperacao
     SET toques_enviados = toques_enviados + 1, ultimo_envio_em = NOW()
     WHERE email = $1 AND funil_id = $2 AND categoria = $3`,
    [e, funilId, categoria]
  );
}

async function marcarRecuperada(email, funilId) {
  const e = String(email || '').trim().toLowerCase();
  if (!e || !funilId) return;
  if (!temBanco()) {
    garantirMemoria();
    for (const r of memoria.recuperacao.values()) {
      if (r.email === e && r.funil_id === funilId && !r.recuperada_em) r.recuperada_em = new Date().toISOString();
    }
    return;
  }
  await query(
    `UPDATE recuperacao SET recuperada_em = NOW()
     WHERE email = $1 AND funil_id = $2 AND recuperada_em IS NULL`,
    [e, funilId]
  );
}

module.exports = { enfileirar, pendentes, marcarEnvio, marcarRecuperada };
