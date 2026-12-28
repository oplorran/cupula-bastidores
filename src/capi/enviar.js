'use strict';

const crypto = require('crypto');
const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { tokenDoFunil } = require('../catalogo/segredos');

function sha256(valor) {
  if (!valor) return undefined;
  return crypto.createHash('sha256').update(String(valor).trim().toLowerCase()).digest('hex');
}

async function jaEnviado(pixelId, eventId) {
  if (!temBanco()) return memoria.capi.has(`${pixelId}:${eventId}`);
  const r = await query(
    'SELECT 1 FROM capi_envios WHERE pixel_id = $1 AND event_id = $2 AND sucesso = TRUE LIMIT 1',
    [pixelId, eventId]
  );
  return r.rows.length > 0;
}

async function registrarEnvio({ eventName, eventId, transactionId, pixelId, sucesso, resposta }) {
  if (!temBanco()) {
    memoria.capi.set(`${pixelId}:${eventId}`, {
      eventName, eventId, transactionId, pixelId, sucesso, resposta,
      criado_em: new Date().toISOString(),
    });
    return;
  }
  await query(
    `INSERT INTO capi_envios (event_name, event_id, transaction_id, pixel_id, sucesso, resposta)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (pixel_id, event_id) DO UPDATE SET
       sucesso = EXCLUDED.sucesso,
       resposta = EXCLUDED.resposta`,
    [eventName, eventId, transactionId || null, pixelId, sucesso, resposta || null]
  );
}

async function enviarCapi({ funil, eventName, eventId, eventSourceUrl, userData, customData, transactionId }) {
  const pixelId = funil && funil.pixel_id;
  const token = await tokenDoFunil(funil);
  if (!pixelId || !token) {
    return { ok: false, skipped: true, motivo: 'pixel_ou_token_ausente' };
  }
  if (await jaEnviado(pixelId, eventId)) {
    return { ok: true, dedup: true };
  }

  const payload = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        event_source_url: eventSourceUrl,
        action_source: 'website',
        user_data: userData || {},
        custom_data: customData || {},
      },
    ],
  };

  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`;
  let sucesso = false;
  let resposta = '';
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    resposta = await res.text();
    sucesso = res.ok;
  } catch (err) {
    resposta = err.message;
  }

  await registrarEnvio({
    eventName,
    eventId,
    transactionId,
    pixelId,
    sucesso,
    resposta: String(resposta || '').replace(/access_token=[^&\s]+/gi, 'access_token=***').slice(0, 2000),
  });
  return { ok: sucesso, resposta };
}

function userDataDe({ email, phone, nome, cidade, estado, pais, fbc, fbp, ip, ua, externalId }) {
  const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
  const data = {};
  if (email) data.em = [sha256(email)];
  if (phone) data.ph = [sha256(String(phone).replace(/\D/g, ''))];
  if (partes[0]) data.fn = [sha256(partes[0])];
  if (partes.length > 1) data.ln = [sha256(partes[partes.length - 1])];
  if (cidade) data.ct = [sha256(cidade)];
  if (estado) data.st = [sha256(estado)];
  if (pais) data.country = [sha256(pais)];
  if (fbc) data.fbc = fbc;
  if (fbp) data.fbp = fbp;
  if (ip) data.client_ip_address = ip;
  if (ua) data.client_user_agent = ua;
  if (externalId) data.external_id = [sha256(externalId)];
  return data;
}

module.exports = { enviarCapi, userDataDe, tokenDoFunil, sha256 };
