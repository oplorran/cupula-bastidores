'use strict';

const mailer = require('./mailer');
const store = require('./store');

const RECUPERAVEIS = new Set(['5', '12']);
const APROVADOS = new Set(['2', '8', '10']);

function codigoDaVenda(venda) {
  return String((venda && (venda.plano_codigo || venda.produto_codigo)) || '').toUpperCase();
}

async function tratarEmailCashClub(venda) {
  if (!venda || venda.funil_id !== store.FUNIL) return { skipped: true };
  const email = store.emailNorm(venda.email_comprador);
  if (!email) return { skipped: true, motivo: 'sem_email' };
  const codigo = codigoDaVenda(venda);
  const status = String(venda.status_enum || '');

  if (RECUPERAVEIS.has(status)) {
    await store.enfileirarRecovery({
      email,
      productCode: codigo,
      status,
      tx: venda.transaction_id,
      name: venda.nome_comprador,
    });
    return { queued: 'recovery' };
  }

  if (!APROVADOS.has(status) && venda.status !== 'approved') return { skipped: true };

  await store.marcarRecoveryFeita(email, codigo);

  if (codigo !== 'PPU38CQIEA9') return { skipped: true, motivo: 'nao_front' };
  if (await store.acessoJaEnviado(email)) return { skipped: true, motivo: 'ja_enviado' };

  const first = String(venda.nome_comprador || '').split(/\s+/)[0] || undefined;
  const result = await mailer.sendAccessEmail(email, first);
  if (result.sent) {
    await store.marcarAcessoEnviado(email, venda.transaction_id, venda.valor);
    console.log('[mailer] Access email sent to', email);
  } else {
    console.warn('[mailer] Failed for', email, result.reason);
  }
  return result;
}

module.exports = { tratarEmailCashClub, RECUPERAVEIS };
