'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const saude = require('../src/email/saude');
const store = require('../src/email/store');
const memoria = require('../src/catalogo/memoria');

describe('email saude', () => {
  const envAntes = {};

  beforeEach(() => {
    for (const k of ['EMAIL_HEALTH_ENABLED', 'EMAIL_HEALTH_TO', 'EMAIL_HEALTH_DELAY_MS', 'EMAIL_HEALTH_INTERVAL_MS']) {
      envAntes[k] = process.env[k];
    }
    process.env.EMAIL_HEALTH_DELAY_MS = '0';
    process.env.EMAIL_HEALTH_TO = saude.DESTINOS.join(',');
  });

  afterEach(() => {
    for (const [k, v] of Object.entries(envAntes)) {
      if (v == null) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it('monta um e-mail por funil, sem credits-en', () => {
    const lote = saude.listarLote('gvempdigital@gmail.com', new Date('2027-01-02T16:00:00Z'));
    assert.equal(lote.length, 7);
    assert.deepEqual(lote.map((i) => i.funilId), saude.FUNIS);
    assert.equal(lote.some((i) => i.funilId === 'credits-en'), false);
    assert.equal(lote[0].html.includes('Cash Club'), true);
    assert.equal(lote[1].html.includes('Seu acesso'), true);
    assert.equal(lote[2].from.includes('LoveTrack'), true);
    assert.equal(lote[6].from.includes('Vireon'), true);
    for (const item of lote) {
      assert.equal(item.subject.startsWith('[TESTE '), true);
      assert.equal(item.subject.includes(item.funilId), true);
    }
  });

  it('so aceita os dois destinatarios combinados', () => {
    process.env.EMAIL_HEALTH_TO = 'gvempdigital@gmail.com, cliente@exemplo.com, pedroitalodev@gmail.com';
    assert.deepEqual(saude.destinos(), ['gvempdigital@gmail.com', 'pedroitalodev@gmail.com']);
  });

  it('nao dispara se o health check estiver desligado', async () => {
    delete process.env.EMAIL_HEALTH_ENABLED;
    let chamadas = 0;
    const r = await saude.dispararLote({
      enviar: async () => {
        chamadas += 1;
        return { sent: true };
      },
    });
    assert.equal(r.skipped, true);
    assert.equal(chamadas, 0);
  });

  it('envia 7 funis para cada caixa e nao grava log de cliente', async () => {
    process.env.EMAIL_HEALTH_ENABLED = '1';
    memoria.cashclubEmailLog = new Map();
    memoria.cashclubAccess = new Map();
    const enviados = [];
    const r = await saude.dispararLote({
      enviar: async (to, subject, html, from) => {
        enviados.push({ to, subject, html, from });
        return { sent: true };
      },
    });
    assert.equal(r.skipped, false);
    assert.equal(r.enviados, 14);
    assert.equal(r.falhas, 0);
    assert.equal(enviados.length, 14);
    assert.deepEqual([...new Set(enviados.map((e) => e.to))].sort(), [...saude.DESTINOS].sort());
    assert.equal(enviados.every((e) => e.subject.startsWith('[TESTE ')), true);
    assert.equal(await store.acessoJaEnviado('gvempdigital@gmail.com'), false);
    assert.equal(await store.acessoJaEnviado('pedroitalodev@gmail.com'), false);
    const logs = [...(memoria.cashclubEmailLog || new Map()).keys()];
    assert.equal(logs.length, 0);
  });
});
