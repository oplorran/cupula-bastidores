'use strict';

const mailer = require('./mailer');
const store = require('./store');
const { produtoPorCheckout } = require('../catalogo/store');
const { ehCashClub } = require('../catalogo/cashclub');

const RECUPERAVEIS = new Set(['5', '12']);
const APROVADOS = new Set(['2', '8', '10']);

function codigoDaVenda(venda) {
  return String((venda && (venda.plano_codigo || venda.produto_codigo)) || '').toUpperCase();
}

async function produtoDaVenda(venda, funil) {
  return (await produtoPorCheckout(venda && venda.plano_codigo, funil))
    || (await produtoPorCheckout(venda && venda.produto_codigo, funil))
    || (await produtoPorCheckout(codigoDaVenda(venda)));
}

async function tratarEmailCashClub(venda) {
  if (!venda || !ehCashClub(venda.funil_id)) return { skipped: true };
  const funil = venda.funil_id;
  const email = store.emailNorm(venda.email_comprador);
  if (!email) return { skipped: true, motivo: 'sem_email' };
  const produto = await produtoDaVenda(venda, funil);
  const codigo = String((produto && produto.checkout_codigo) || codigoDaVenda(venda)).toUpperCase();
  const status = String(venda.status_enum || '');

  if (RECUPERAVEIS.has(status)) {
    await store.enfileirarRecovery({
      email,
      productCode: codigo,
      status,
      tx: venda.transaction_id,
      name: venda.nome_comprador,
      funil,
    });
    return { queued: 'recovery' };
  }

  if (!APROVADOS.has(status) && venda.status !== 'approved') return { skipped: true };

  await store.marcarRecoveryFeita(email, codigo, funil);
  if (codigoDaVenda(venda) && codigoDaVenda(venda) !== codigo) {
    await store.marcarRecoveryFeita(email, codigoDaVenda(venda), funil);
  }

  const fallbackFront = funil === 'cash-club-pt'
    ? ['PPU38CQIEA9', 'PPPBFSJS', 'PPLQQR8K0']
    : ['PPU38CQIEA9', 'PPPBFSJS', 'PPLQQR8K0'];
  const ehFront = produto
    ? produto.funil_id === funil && produto.tipo === 'front'
    : fallbackFront.includes(codigoDaVenda(venda));
  if (!ehFront) return { skipped: true, motivo: 'nao_front' };
  if (await store.acessoJaEnviado(email, funil)) return { skipped: true, motivo: 'ja_enviado' };

  const first = String(venda.nome_comprador || '').split(/\s+/)[0] || undefined;
  const result = await mailer.sendAccessEmail(email, first, funil);
  if (result.sent) {
    await store.marcarAcessoEnviado(email, venda.transaction_id, venda.valor, funil);
    console.log('[mailer] Access email sent to', email, funil);
  } else {
    console.warn('[mailer] Failed for', email, result.reason);
  }
  return result;
}

module.exports = { tratarEmailCashClub, RECUPERAVEIS };
