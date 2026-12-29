'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { shortHash } = require('../src/email/uid');
const { accessEmailHtml, recoveryEmail, onboardingEmail, sitePublico } = require('../src/email/mailer');
const { tratarEmailCashClub } = require('../src/email/fluxo');
const store = require('../src/email/store');
const memoria = require('../src/catalogo/memoria');
const { semearCatalogo } = require('../src/catalogo/seed');
const { produtoPorCheckout } = require('../src/catalogo/store');
const { processarPostback } = require('../src/perfectpay/webhook');
const { vendaAprovadaDoFront, membroPorEmail } = require('../src/membros/store');

describe('email cash club', () => {
  it('aponta login e recuperacao para cashclubai.com', () => {
    process.env.PUBLIC_SITE_URL = 'https://cashclubai.com';
    assert.equal(sitePublico(), 'https://cashclubai.com');
    const html = accessEmailHtml('Ana');
    assert.equal(html.includes('https://cashclubai.com/app/login.html'), true);
    const rec = recoveryEmail(1, 'Ana', 'PPU38CQIEA9', '12', 'ana@exemplo.com');
    assert.equal(rec.subject, 'You left before finishing');
    assert.equal(rec.html.includes('https://cashclubai.com/r?src=recovery1'), true);
    const d1 = onboardingEmail('D1', 'Ana', { lessons: 0 });
    assert.equal(d1.html.includes('https://cashclubai.com/app/inicio.html'), true);
  });

  it('gera hash curto estavel para o unsubscribe', () => {
    assert.equal(shortHash('ana@exemplo.com'), shortHash('ana@exemplo.com'));
    assert.notEqual(shortHash('ana@exemplo.com'), shortHash('outra@exemplo.com'));
  });

  it('enfileira recusa e abandono do Cash Club', async () => {
    memoria.cashclubRecovery = new Map();
    memoria.vendas = memoria.vendas || new Map();
    const recusa = await tratarEmailCashClub({
      funil_id: 'cash-club-en',
      email_comprador: 'lead@exemplo.com',
      nome_comprador: 'Lead',
      plano_codigo: 'PPU38CQIEA9',
      status_enum: '5',
      status: 'other',
      transaction_id: 'tx-recusa',
    });
    assert.equal(recusa.queued, 'recovery');
    const fila = memoria.cashclubRecovery.get('lead@exemplo.com|PPU38CQIEA9');
    assert.equal(fila.status, '5');
    const outro = await tratarEmailCashClub({
      funil_id: 'whatsapp-en',
      email_comprador: 'lead@exemplo.com',
      status_enum: '12',
    });
    assert.equal(outro.skipped, true);
  });

  it('nao reenvia acesso se o Resend nao estiver configurado', async () => {
    const chave = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    memoria.cashclubAccess = new Map();
    const r = await tratarEmailCashClub({
      funil_id: 'cash-club-en',
      email_comprador: 'buyer@exemplo.com',
      nome_comprador: 'Buyer',
      plano_codigo: 'PPU38CQIEA9',
      status_enum: '2',
      status: 'approved',
      transaction_id: 'tx-front',
      valor: 29.9,
    });
    assert.equal(r.sent, false);
    assert.equal(r.reason, 'resend_not_configured');
    assert.equal(await store.acessoJaEnviado('buyer@exemplo.com'), false);
    if (chave) process.env.RESEND_API_KEY = chave;
  });

  it('reconhece produto e plano da PerfectPay como o checkout da planilha', async () => {
    await semearCatalogo();
    const porProduto = await produtoPorCheckout('PPPBFSJS', 'cash-club-en');
    const porPlano = await produtoPorCheckout('PPLQQR8K0', 'cash-club-en');
    const porCheckout = await produtoPorCheckout('PPU38CQIEA9', 'cash-club-en');
    assert.equal(porProduto && porProduto.id, 'cash-club-en-front');
    assert.equal(porPlano && porPlano.id, 'cash-club-en-front');
    assert.equal(porCheckout && porCheckout.checkout_codigo, 'PPU38CQIEA9');
    const upsell = await produtoPorCheckout('PPLQQR8KE', 'cash-club-en');
    assert.equal(upsell && upsell.id, 'cash-club-en-up2');
  });

  it('enfileira recuperacao com os codigos reais do webhook', async () => {
    await semearCatalogo();
    memoria.cashclubRecovery = new Map();
    const recusa = await tratarEmailCashClub({
      funil_id: 'cash-club-en',
      email_comprador: 'lead-real@exemplo.com',
      nome_comprador: 'Lead',
      plano_codigo: 'PPLQQR8K0',
      produto_codigo: 'PPPBFSJS',
      status_enum: '12',
      status: 'other',
      transaction_id: 'tx-abandono-real',
    });
    assert.equal(recusa.queued, 'recovery');
    const fila = memoria.cashclubRecovery.get('lead-real@exemplo.com|PPU38CQIEA9');
    assert.equal(Boolean(fila), true);
  });

  it('tenta enviar acesso do front com codigo de plano da PerfectPay', async () => {
    await semearCatalogo();
    const chave = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    memoria.cashclubAccess = new Map();
    const r = await tratarEmailCashClub({
      funil_id: 'cash-club-en',
      email_comprador: 'buyer-real@exemplo.com',
      nome_comprador: 'Buyer',
      plano_codigo: 'PPLQQR8K0',
      produto_codigo: 'PPPBFSJS',
      status_enum: '2',
      status: 'approved',
      transaction_id: 'tx-front-real',
      valor: 29.9,
    });
    assert.equal(r.sent, false);
    assert.equal(r.reason, 'resend_not_configured');
    const upsell = await tratarEmailCashClub({
      funil_id: 'cash-club-en',
      email_comprador: 'buyer-real@exemplo.com',
      plano_codigo: 'PPLQQR8KE',
      produto_codigo: 'PPPBFSK0',
      status_enum: '2',
      status: 'approved',
      transaction_id: 'tx-up-real',
    });
    assert.equal(upsell.skipped, true);
    assert.equal(upsell.motivo, 'nao_front');
    if (chave) process.env.RESEND_API_KEY = chave;
  });

  it('mapeia webhook Hub AI para o funil e libera o membro', async () => {
    await semearCatalogo();
    process.env.PERFECTPAY_WEBHOOK_TOKEN = 'token-teste';
    memoria.vendas = new Map();
    memoria.membros = new Map();
    memoria.cashclubAccess = new Map();
    memoria.cashclubRecovery = new Map();
    const chave = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    const r = await processarPostback({
      token: 'token-teste',
      code: 'PPTESTHUBAI1',
      sale_status_enum: 2,
      sale_amount: 29.9,
      product: { code: 'PPPBFSJS', name: 'Hub AI [EN]' },
      plan: { code: 'PPLQQR8K0', name: 'Hub AI' },
      customer: { email: 'membro-real@exemplo.com', full_name: 'Membro Real' },
      metadata: {},
    });
    assert.equal(r.venda.funil_id, 'cash-club-en');
    const venda = await vendaAprovadaDoFront('membro-real@exemplo.com', 'cash-club-en');
    assert.equal(Boolean(venda), true);
    const membro = await membroPorEmail('membro-real@exemplo.com', 'cash-club-en');
    assert.equal(membro && membro.status, 'ativo');
    if (chave) process.env.RESEND_API_KEY = chave;
  });
});
