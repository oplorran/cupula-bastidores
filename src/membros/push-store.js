'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

let webpush = null;
try { webpush = require('web-push'); } catch { webpush = null; }

function vapidPronto() {
  return Boolean(webpush && process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

function configurarVapid() {
  if (!vapidPronto()) return false;
  try {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:support@cashclubai.com',
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    return true;
  } catch {
    return false;
  }
}

async function salvarAssinatura({ email, sub, tz }) {
  if (!sub || !sub.endpoint) return false;
  const endpoint = String(sub.endpoint).slice(0, 2000);
  const tzOffset = Math.max(-840, Math.min(840, parseInt(tz, 10) || 0));
  if (!temBanco()) {
    memoria.pushSubs.set(endpoint, { endpoint, email: email || null, sub, tz_offset: tzOffset });
    return true;
  }
  await query(
    `INSERT INTO cashclub_push_subscriptions (endpoint, email, sub, tz_offset)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (endpoint) DO UPDATE SET email = EXCLUDED.email, sub = EXCLUDED.sub, tz_offset = EXCLUDED.tz_offset`,
    [endpoint, email || null, sub, tzOffset]
  );
  return true;
}

async function apagarAssinatura(endpoint) {
  if (!endpoint) return;
  if (!temBanco()) {
    memoria.pushSubs.delete(String(endpoint));
    return;
  }
  await query('DELETE FROM cashclub_push_subscriptions WHERE endpoint = $1', [String(endpoint)]);
}

async function listarAssinaturas(email) {
  if (!temBanco()) {
    const rows = [...memoria.pushSubs.values()];
    return email ? rows.filter((r) => r.email === email) : rows;
  }
  const r = email
    ? await query('SELECT endpoint, email, sub, tz_offset FROM cashclub_push_subscriptions WHERE email = $1', [email])
    : await query('SELECT endpoint, email, sub, tz_offset FROM cashclub_push_subscriptions');
  return r.rows;
}

async function enviarPush(row, payload) {
  if (!configurarVapid()) return false;
  try {
    await webpush.sendNotification(row.sub, JSON.stringify(payload));
    return true;
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) await apagarAssinatura(row.endpoint);
    return false;
  }
}

module.exports = {
  vapidPronto,
  chavePublica: () => process.env.VAPID_PUBLIC_KEY || null,
  salvarAssinatura,
  apagarAssinatura,
  listarAssinaturas,
  enviarPush,
};
