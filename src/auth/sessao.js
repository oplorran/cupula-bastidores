'use strict';

const crypto = require('crypto');
const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

const HORAS_AFILIADO = 12;
const HORAS_ADMIN = 8;
const HORAS_MEMBRO = 24 * 14;

function cookieNome(papel) {
  if (papel === 'admin') return 'cc_admin';
  if (papel === 'membro') return 'cc_membro';
  return 'cc_sessao';
}

function cookieOpts(papel) {
  const horas = papel === 'admin' ? HORAS_ADMIN : papel === 'membro' ? HORAS_MEMBRO : HORAS_AFILIADO;
  const https = String(process.env.PUBLIC_CATALOG_HOST || '').startsWith('https://');
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: https,
    maxAge: horas * 60 * 60 * 1000,
  };
}

function novoId() {
  return crypto.randomBytes(24).toString('hex');
}

async function criarSessao(papel, email, extra) {
  const id = novoId();
  const horas = papel === 'admin' ? HORAS_ADMIN : papel === 'membro' ? HORAS_MEMBRO : HORAS_AFILIADO;
  const expira = new Date(Date.now() + horas * 60 * 60 * 1000);
  const row = {
    id,
    papel,
    email: String(email).toLowerCase(),
    funil_id: extra && extra.funil_id ? extra.funil_id : null,
    expira_em: expira.toISOString(),
  };
  if (!temBanco()) {
    memoria.sessoes.set(id, row);
    return id;
  }
  await query(
    'INSERT INTO sessoes (id, papel, email, funil_id, expira_em) VALUES ($1,$2,$3,$4,$5)',
    [id, papel, row.email, row.funil_id, expira]
  );
  return id;
}

async function lerSessao(req, papel) {
  const id = req.cookies && req.cookies[cookieNome(papel)];
  if (!id) return null;
  if (!temBanco()) {
    const s = memoria.sessoes.get(id);
    if (!s || s.papel !== papel || new Date(s.expira_em).getTime() < Date.now()) {
      if (s) memoria.sessoes.delete(id);
      return null;
    }
    return s;
  }
  const r = await query(
    'SELECT * FROM sessoes WHERE id = $1 AND papel = $2 AND expira_em > NOW()',
    [id, papel]
  );
  return r.rows[0] || null;
}

async function apagarSessao(req, papel) {
  const id = req.cookies && req.cookies[cookieNome(papel)];
  if (!id) return;
  if (!temBanco()) {
    memoria.sessoes.delete(id);
    return;
  }
  await query('DELETE FROM sessoes WHERE id = $1', [id]);
}

async function apagarSessoesDoEmail(email, papel) {
  const e = String(email || '').toLowerCase();
  if (!temBanco()) {
    for (const [id, s] of memoria.sessoes.entries()) {
      if (s.email === e && (!papel || s.papel === papel)) memoria.sessoes.delete(id);
    }
    return;
  }
  if (papel) {
    await query('DELETE FROM sessoes WHERE email = $1 AND papel = $2', [e, papel]);
    return;
  }
  await query('DELETE FROM sessoes WHERE email = $1', [e]);
}

module.exports = {
  cookieNome,
  cookieOpts,
  criarSessao,
  lerSessao,
  apagarSessao,
  apagarSessoesDoEmail,
};
