'use strict';

// Token HS256 opcional para o /register do LoveTrack Console.
// O console confia no e-mail do token e persiste o sale_code da PerfectPay.
// Sem segredo compartilhado, o link segue com ?email= (fail-open).

const crypto = require('crypto');

function segredo() {
  return String(process.env.LOVETRACK_CLAIM_TOKEN_SECRET || process.env.CLAIM_TOKEN_SECRET || '').trim();
}

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function assinar(payload, secret) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', secret).update(header + '.' + body).digest();
  return header + '.' + body + '.' + b64url(sig);
}

function tokenAcesso({ email, saleCode, funnel, lang }) {
  const secret = segredo();
  const e = String(email || '').trim().toLowerCase();
  if (!secret || !e || e.indexOf('@') < 1) return null;
  const now = Math.floor(Date.now() / 1000);
  try {
    return assinar({
      purpose: 'access',
      email: e,
      saleCode: saleCode ? String(saleCode).slice(0, 120) : undefined,
      funnel: funnel ? String(funnel).slice(0, 20) : undefined,
      lang: lang ? String(lang).slice(0, 8) : undefined,
      iat: now,
      exp: now + 60 * 60 * 24 * 90,
    }, secret);
  } catch (e) {
    return null;
  }
}

module.exports = { tokenAcesso };
