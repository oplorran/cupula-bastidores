'use strict';

const { codigoNorm, codigoValido } = require('../afiliados/store');

function corpoDaVenda(vendaOuBody) {
  if (!vendaOuBody || typeof vendaOuBody !== 'object') return {};
  const raw = vendaOuBody.raw_json;
  if (raw && typeof raw === 'object') return raw;
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); } catch (e) { return vendaOuBody; }
  }
  return vendaOuBody;
}

function comissoesDoCorpo(body) {
  return Array.isArray(body && body.commission) ? body.commission : [];
}

function tipoComissao(item) {
  if (!item || typeof item !== 'object') return '';
  return String(item.affiliation_type_enum ?? item.affiliation_type ?? '').trim();
}

function itemAfiliado(vendaOuBody) {
  const body = corpoDaVenda(vendaOuBody);
  return comissoesDoCorpo(body).find((item) => tipoComissao(item) === '5' && item.affiliation_code) || null;
}

function codigosProdutor(vendaOuBody) {
  const body = corpoDaVenda(vendaOuBody);
  return new Set(
    comissoesDoCorpo(body)
      .filter((item) => tipoComissao(item) === '1' && item.affiliation_code)
      .map((item) => codigoNorm(item.affiliation_code))
  );
}

function codigoAfiliadoDaVenda(vendaOuBody) {
  const item = itemAfiliado(vendaOuBody);
  if (item) return codigoNorm(item.affiliation_code);
  const body = corpoDaVenda(vendaOuBody);
  const produtores = codigosProdutor(vendaOuBody);
  const src = (body.metadata && body.metadata.src) || vendaOuBody.src || '';
  if (codigoValido(src) && !produtores.has(codigoNorm(src))) return codigoNorm(src);
  const gravado = vendaOuBody && vendaOuBody.affiliate_code;
  if (!comissoesDoCorpo(body).length && codigoValido(gravado) && !produtores.has(codigoNorm(gravado))) {
    return codigoNorm(gravado);
  }
  return null;
}

function dadosAfiliadoDaVenda(vendaOuBody) {
  const item = itemAfiliado(vendaOuBody);
  const codigo = codigoAfiliadoDaVenda(vendaOuBody);
  if (!codigo) return { codigo: null, email: '', nome: '' };
  return {
    codigo,
    email: item && item.email ? String(item.email).trim().toLowerCase() : '',
    nome: item && item.name ? String(item.name).trim() : '',
  };
}

module.exports = {
  corpoDaVenda,
  tipoComissao,
  itemAfiliado,
  codigoAfiliadoDaVenda,
  dadosAfiliadoDaVenda,
};
