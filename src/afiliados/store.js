'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

function emailNorm(email) {
  return String(email || '').trim().toLowerCase();
}

function codigoNorm(codigo) {
  return String(codigo || '').trim().toUpperCase();
}

function codigoValido(codigo) {
  return /^PPA[A-Z0-9]+$/.test(codigoNorm(codigo));
}

async function gravarAfiliado({ email, nome, codigo, produtoId }) {
  const e = emailNorm(email);
  const c = codigoNorm(codigo);
  if (!e || !codigoValido(c) || !produtoId) return;
  if (!temBanco()) {
    const atual = memoria.afiliados.get(e) || {};
    memoria.afiliados.set(e, {
      email: e,
      nome: nome || atual.nome || null,
      removido: Boolean(atual.removido),
      senha_hash: atual.senha_hash || null,
      senha_definida_em: atual.senha_definida_em || null,
      criado_em: atual.criado_em || new Date().toISOString(),
    });
    memoria.codigos.set(c, { codigo: c, email: e, produto_id: produtoId, ativo: true });
    return;
  }
  await query(
    `INSERT INTO afiliados (email, nome) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET nome = COALESCE(EXCLUDED.nome, afiliados.nome)`,
    [e, nome || null]
  );
  await query(
    `INSERT INTO afiliado_codigos (codigo, email, produto_id, ativo)
     VALUES ($1, $2, $3, TRUE)
     ON CONFLICT (codigo) DO UPDATE SET email = EXCLUDED.email, produto_id = EXCLUDED.produto_id, ativo = TRUE`,
    [c, e, produtoId]
  );
}

async function buscarPorCodigo(codigo) {
  const c = codigoNorm(codigo);
  if (!temBanco()) return memoria.codigos.get(c) || null;
  const r = await query('SELECT * FROM afiliado_codigos WHERE codigo = $1', [c]);
  return r.rows[0] || null;
}

async function afiliadoPorEmail(email) {
  const e = emailNorm(email);
  if (!temBanco()) return memoria.afiliados.get(e) || null;
  const r = await query('SELECT * FROM afiliados WHERE email = $1', [e]);
  return r.rows[0] || null;
}

async function codigosDoEmail(email) {
  const e = emailNorm(email);
  if (!temBanco()) {
    return [...memoria.codigos.values()].filter((c) => c.email === e && c.ativo);
  }
  const r = await query('SELECT * FROM afiliado_codigos WHERE email = $1 AND ativo = TRUE', [e]);
  return r.rows;
}

function afiliadoPublico(row) {
  if (!row) return null;
  return {
    email: row.email,
    nome: row.nome || '',
    removido: Boolean(row.removido),
    tem_senha: Boolean(row.senha_hash),
    criado_em: row.criado_em || null,
  };
}

async function gravarSenha(email, senhaHash) {
  const e = emailNorm(email);
  const agora = new Date().toISOString();
  if (!temBanco()) {
    const atual = memoria.afiliados.get(e);
    if (!atual) return false;
    memoria.afiliados.set(e, { ...atual, senha_hash: senhaHash, senha_definida_em: agora });
    return true;
  }
  const r = await query(
    'UPDATE afiliados SET senha_hash = $2, senha_definida_em = NOW() WHERE email = $1',
    [e, senhaHash]
  );
  return r.rowCount > 0;
}

async function marcarRemovido(email, removido) {
  const e = emailNorm(email);
  if (!temBanco()) {
    const atual = memoria.afiliados.get(e);
    if (!atual) return false;
    memoria.afiliados.set(e, { ...atual, removido: Boolean(removido) });
    return true;
  }
  const r = await query('UPDATE afiliados SET removido = $2 WHERE email = $1', [e, Boolean(removido)]);
  return r.rowCount > 0;
}

async function atualizarNome(email, nome) {
  const e = emailNorm(email);
  if (!temBanco()) {
    const atual = memoria.afiliados.get(e);
    if (!atual) return false;
    memoria.afiliados.set(e, { ...atual, nome: nome || null });
    return true;
  }
  const r = await query('UPDATE afiliados SET nome = $2 WHERE email = $1', [e, nome || null]);
  return r.rowCount > 0;
}

async function criarAfiliado({ email, nome }) {
  const e = emailNorm(email);
  if (!e) return null;
  if (!temBanco()) {
    const atual = memoria.afiliados.get(e);
    if (atual) {
      memoria.afiliados.set(e, { ...atual, nome: nome || atual.nome || null });
      return memoria.afiliados.get(e);
    }
    const row = {
      email: e,
      nome: nome || null,
      removido: false,
      senha_hash: null,
      senha_definida_em: null,
      criado_em: new Date().toISOString(),
    };
    memoria.afiliados.set(e, row);
    return row;
  }
  await query(
    `INSERT INTO afiliados (email, nome) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET nome = COALESCE(EXCLUDED.nome, afiliados.nome)`,
    [e, nome || null]
  );
  return afiliadoPorEmail(e);
}

async function listarAfiliados() {
  if (!temBanco()) return [...memoria.afiliados.values()];
  const r = await query('SELECT email, nome, removido, senha_hash, senha_definida_em, criado_em FROM afiliados ORDER BY criado_em DESC');
  return r.rows;
}

async function listarCodigosAfiliado() {
  if (!temBanco()) return [...memoria.codigos.values()];
  const r = await query('SELECT codigo, email, produto_id, ativo FROM afiliado_codigos');
  return r.rows;
}

async function mapaAfiliadosPorCodigo() {
  const [afiliados, codigos] = await Promise.all([listarAfiliados(), listarCodigosAfiliado()]);
  const porEmail = new Map(afiliados.map((a) => [emailNorm(a.email), a]));
  const mapa = new Map();
  for (const row of codigos) {
    const codigo = codigoNorm(row.codigo);
    const pessoa = porEmail.get(emailNorm(row.email));
    if (!codigo || !pessoa) continue;
    mapa.set(codigo, {
      email: emailNorm(pessoa.email),
      nome: pessoa.nome || '',
      removido: Boolean(pessoa.removido),
    });
  }
  return mapa;
}

async function gravarCodigo({ codigo, email, produtoId }) {
  const c = codigoNorm(codigo);
  const e = emailNorm(email);
  if (!codigoValido(c) || !e || !produtoId) return false;
  if (!temBanco()) {
    memoria.codigos.set(c, { codigo: c, email: e, produto_id: produtoId, ativo: true });
    return true;
  }
  await query(
    `INSERT INTO afiliado_codigos (codigo, email, produto_id, ativo)
     VALUES ($1, $2, $3, TRUE)
     ON CONFLICT (codigo) DO UPDATE SET email = EXCLUDED.email, produto_id = EXCLUDED.produto_id, ativo = TRUE`,
    [c, e, produtoId]
  );
  return true;
}

module.exports = {
  emailNorm,
  codigoNorm,
  codigoValido,
  gravarAfiliado,
  buscarPorCodigo,
  afiliadoPorEmail,
  codigosDoEmail,
  afiliadoPublico,
  gravarSenha,
  marcarRemovido,
  atualizarNome,
  criarAfiliado,
  listarAfiliados,
  listarCodigosAfiliado,
  mapaAfiliadosPorCodigo,
  gravarCodigo,
};
