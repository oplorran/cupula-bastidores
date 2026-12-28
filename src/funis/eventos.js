'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

async function eventoExiste(eventId) {
  const id = String(eventId || '').trim();
  if (!id) return false;
  if (!temBanco()) return memoria.eventos.some((e) => e.event_id === id);
  const r = await query('SELECT 1 FROM eventos_funil WHERE event_id = $1 LIMIT 1', [id]);
  return r.rows.length > 0;
}

async function registrarEvento(row) {
  if (row.event_id && await eventoExiste(row.event_id)) return { ok: true, dedup: true };
  if (!temBanco()) {
    memoria.eventos.push({ ...row, em: new Date().toISOString() });
    return { ok: true };
  }
  await query(
    `INSERT INTO eventos_funil (visitor_id, funil_id, nome, page_url, event_id, payload)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [row.visitor_id, row.funil_id, row.nome, row.page_url, row.event_id, row.payload || {}]
  );
  return { ok: true };
}

module.exports = { registrarEvento, eventoExiste };
