'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

async function salvarJornada(dados) {
  const visitorId = String(dados.visitor_id || '').trim();
  if (!visitorId) return null;
  const row = {
    visitor_id: visitorId,
    funil_id: dados.funil_id || null,
    ref: dados.ref || null,
    src: dados.src || null,
    utm_source: dados.utm_source || null,
    utm_medium: dados.utm_medium || null,
    utm_campaign: dados.utm_campaign || null,
    utm_content: dados.utm_content || null,
    utm_term: dados.utm_term || null,
    fbclid: dados.fbclid || null,
    fbc: dados.fbc || null,
    fbp: dados.fbp || null,
    landing_url: dados.landing_url || null,
    lead_email: dados.lead_email || null,
    lead_nome: dados.lead_nome || null,
    lead_telefone: dados.lead_telefone || null,
  };

  if (!temBanco()) {
    const atual = memoria.jornadas.get(visitorId) || {};
    memoria.jornadas.set(visitorId, { ...atual, ...row });
    return memoria.jornadas.get(visitorId);
  }

  await query(
    `INSERT INTO jornadas (
        visitor_id, funil_id, ref, src, utm_source, utm_medium, utm_campaign, utm_content, utm_term,
        fbclid, fbc, fbp, landing_url, lead_email, lead_nome, lead_telefone
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
     ON CONFLICT (visitor_id) DO UPDATE SET
        funil_id = COALESCE(EXCLUDED.funil_id, jornadas.funil_id),
        ref = COALESCE(EXCLUDED.ref, jornadas.ref),
        src = COALESCE(EXCLUDED.src, jornadas.src),
        utm_source = COALESCE(EXCLUDED.utm_source, jornadas.utm_source),
        utm_medium = COALESCE(EXCLUDED.utm_medium, jornadas.utm_medium),
        utm_campaign = COALESCE(EXCLUDED.utm_campaign, jornadas.utm_campaign),
        utm_content = COALESCE(EXCLUDED.utm_content, jornadas.utm_content),
        utm_term = COALESCE(EXCLUDED.utm_term, jornadas.utm_term),
        fbclid = COALESCE(EXCLUDED.fbclid, jornadas.fbclid),
        fbc = COALESCE(EXCLUDED.fbc, jornadas.fbc),
        fbp = COALESCE(EXCLUDED.fbp, jornadas.fbp),
        landing_url = COALESCE(jornadas.landing_url, EXCLUDED.landing_url),
        lead_email = COALESCE(EXCLUDED.lead_email, jornadas.lead_email),
        lead_nome = COALESCE(EXCLUDED.lead_nome, jornadas.lead_nome),
        lead_telefone = COALESCE(EXCLUDED.lead_telefone, jornadas.lead_telefone),
        atualizado_em = NOW()`,
    [
      row.visitor_id, row.funil_id, row.ref, row.src, row.utm_source, row.utm_medium,
      row.utm_campaign, row.utm_content, row.utm_term, row.fbclid, row.fbc, row.fbp,
      row.landing_url, row.lead_email, row.lead_nome, row.lead_telefone,
    ]
  );
  return row;
}

async function jornadaPorVisitor(visitorId) {
  if (!visitorId) return null;
  if (!temBanco()) return memoria.jornadas.get(visitorId) || null;
  const r = await query('SELECT * FROM jornadas WHERE visitor_id = $1', [visitorId]);
  return r.rows[0] || null;
}

async function jornadaPorEmail(email) {
  if (!email) return null;
  const e = String(email).trim().toLowerCase();
  if (!temBanco()) {
    return [...memoria.jornadas.values()].find((j) => String(j.lead_email || '').toLowerCase() === e) || null;
  }
  const r = await query(
    'SELECT * FROM jornadas WHERE LOWER(lead_email) = $1 ORDER BY atualizado_em DESC LIMIT 1',
    [e]
  );
  return r.rows[0] || null;
}

module.exports = { salvarJornada, jornadaPorVisitor, jornadaPorEmail };
