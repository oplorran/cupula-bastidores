'use strict';

const bcrypt = require('bcryptjs');

const CUSTO = 12;

function senhaValida(senha) {
  return String(senha || '').length >= 8;
}

async function hashSenha(senha) {
  return bcrypt.hash(String(senha), CUSTO);
}

async function conferirSenha(senha, hash) {
  if (!senha || !hash) return false;
  return bcrypt.compare(String(senha), String(hash));
}

module.exports = { senhaValida, hashSenha, conferirSenha };
