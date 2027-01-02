'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { tratarEmailLoveTrack, linkConsole } = require('../src/email/fluxo-lovetrack');
const mailer = require('../src/email/mailer');
const { semearCatalogo } = require('../src/catalogo/seed');
const memoria = require('../src/catalogo/memoria');
const store = require('../src/email/store');

describe('email lovetrack', () => {
  it('aponta o acesso para o LoveTrack Console', () => {
    const link = linkConsole('ana@exemplo.com', 'PPU38CQIJ6L', 'instagram-en');
    assert.equal(link.startsWith('https://applovetrack.com/register?'), true);
    assert.equal(link.includes('email=ana%40exemplo.com'), true);
    assert.equal(link.includes('src=access_email'), true);
    const tpl = mailer.accessLoveTrackEmail('Ana', link);
    assert.equal(tpl.subject, 'Your LoveTrack access is ready');
    assert.equal(tpl.html.includes('applovetrack.com/register'), true);
  });

  it('envia um acesso por comprador e funil, sem duplicar', async () => {
    await semearCatalogo();
    memoria.lovetrackAccess = new Map();
    memoria.cashclubSuppression = new Set();
    memoria.cashclubAccess = new Map();
    memoria.cashclubEmailLog = new Map();
    const original = mailer.sendEmail;
    let enviados = 0;
    mailer.sendEmail = async () => { enviados += 1; return { sent: true }; };
    try {
      const r = await tratarEmailLoveTrack({
        funil_id: 'instagram-en',
        email_comprador: 'buyer-lt@exemplo.com',
        nome_comprador: 'Buyer LT',
        plano_codigo: 'PPU38CQIJ6L',
        produto_codigo: 'PPU38CQIJ6L',
        status_enum: '2',
        status: 'approved',
        transaction_id: 'tx-lt-1',
        valor: 47,
      });
      assert.equal(r.sent, true);
      assert.equal(enviados, 1);
      const dup = await tratarEmailLoveTrack({
        funil_id: 'instagram-en',
        email_comprador: 'buyer-lt@exemplo.com',
        plano_codigo: 'PPU38CQIJ6L',
        status_enum: '2',
        status: 'approved',
        transaction_id: 'tx-lt-2',
      });
      assert.equal(dup.skipped, true);
      assert.equal(dup.motivo, 'ja_enviado');
      assert.equal(enviados, 1);
      assert.equal(await store.acessoJaEnviado('buyer-lt@exemplo.com'), false);
    } finally {
      mailer.sendEmail = original;
    }
  });
});
