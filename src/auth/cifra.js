'use strict';

const crypto = require('crypto');

function chave() {
  const raw = String(process.env.CAPI_CIFRA_CHAVE || '').trim();
  if (!raw) return null;
  return crypto.createHash('sha256').update(raw).digest();
}

function cifrar(texto) {
  const k = chave();
  if (!k) {
    const err = new Error('CAPI_CIFRA_CHAVE ausente');
    err.status = 500;
    throw err;
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', k, iv);
  const enc = Buffer.concat([cipher.update(String(texto), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString('base64');
}

function decifrar(blob) {
  const k = chave();
  if (!k || !blob) return '';
  try {
    const buf = Buffer.from(String(blob), 'base64');
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const enc = buf.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', k, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
  } catch (e) {
    return '';
  }
}

function mascaraToken(token) {
  const t = String(token || '');
  if (!t) return '';
  if (t.length <= 4) return '••••';
  return '••••' + t.slice(-4);
}

module.exports = { cifrar, decifrar, mascaraToken, temChaveCifra: () => Boolean(chave()) };
