'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { shortHash } = require('../src/email/uid');
const { accessEmailHtml, recoveryEmail, onboardingEmail, sitePublico } = require('../src/email/mailer');
const { tratarEmailCashClub } = require('../src/email/fluxo');
const store = require('../src/email/store');
const memoria = require('../src/catalogo/memoria');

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
});
