'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('./memoria');
const { cifrar, decifrar, mascaraToken } = require('../auth/cifra');

async function tokenCifradoDoFunil(funilId) {
  if (!funilId) return '';
  if (!temBanco()) return memoria.segredos.get(funilId) || '';
  const r = await query('SELECT capi_token_cif FROM funil_segredos WHERE funil_id = $1', [funilId]);
  return (r.rows[0] && r.rows[0].capi_token_cif) || '';
}

async function gravarTokenCapi(funilId, token) {
  const cif = cifrar(token);
  if (!temBanco()) {
    memoria.segredos.set(funilId, cif);
    return;
  }
  await query(
    `INSERT INTO funil_segredos (funil_id, capi_token_cif, atualizado_em)
     VALUES ($1,$2,NOW())
     ON CONFLICT (funil_id) DO UPDATE SET capi_token_cif = EXCLUDED.capi_token_cif, atualizado_em = NOW()`,
    [funilId, cif]
  );
}

async function statusTokenCapi(funil) {
  if (!funil) return { capi_configurado: false, capi_origem: 'ausente', capi_mascara: '' };
  const cif = await tokenCifradoDoFunil(funil.id);
  if (cif) {
    const token = decifrar(cif);
    return {
      capi_configurado: Boolean(token),
      capi_origem: token ? 'banco' : 'ausente',
      capi_mascara: token ? mascaraToken(token) : '',
    };
  }
  const envToken = funil.capi_token_env ? (process.env[funil.capi_token_env] || '') : '';
  if (envToken) {
    return { capi_configurado: true, capi_origem: 'env', capi_mascara: mascaraToken(envToken) };
  }
  return { capi_configurado: false, capi_origem: 'ausente', capi_mascara: '' };
}

async function tokenDoFunil(funil) {
  if (!funil) return '';
  const cif = await tokenCifradoDoFunil(funil.id);
  if (cif) {
    const token = decifrar(cif);
    if (token) return token;
  }
  if (!funil.capi_token_env) return '';
  return process.env[funil.capi_token_env] || '';
}

module.exports = { gravarTokenCapi, statusTokenCapi, tokenDoFunil, tokenCifradoDoFunil };
