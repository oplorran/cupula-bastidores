'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { semearCatalogo } = require('../src/catalogo/seed');
const memoria = require('../src/catalogo/memoria');
const { ativarMembro } = require('../src/membros/store');
const { inserirSinal, gravarResultado } = require('../src/membros/sinais-store');
const { uidDoEmail } = require('../src/membros/comunidade');
const { temBanco, query } = require('../src/db/pool');
const { migrate } = require('../src/db/migrate');
const { app } = require('../server');

function pedir(base, caminho, opts) {
  const url = new URL(caminho, base);
  const headers = Object.assign({ Accept: 'application/json' }, (opts && opts.headers) || {});
  const body = opts && opts.body != null ? JSON.stringify(opts.body) : null;
  if (body) headers['Content-Type'] = 'application/json';
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method: (opts && opts.method) || 'GET', headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(raw); } catch (e) {}
        resolve({ status: res.statusCode, headers: res.headers, raw, json });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

describe('cutover cash club', () => {
  let servidor;
  let base;
  const email = 'cutover.membro@exemplo.com';

  before(async () => {
    await migrate();
    await semearCatalogo();
    if (!temBanco()) {
      memoria.vendas.set('CUTOVER-FRONT-1', {
        transaction_id: 'CUTOVER-FRONT-1',
        status: 'approved',
        produto_codigo: 'PPU38CQIEA9',
        plano_codigo: 'PPLQQR8K0',
        email_comprador: email,
        nome_comprador: 'Cutover Membro',
        funil_id: 'cash-club-en',
      });
    } else {
      await query(
        `INSERT INTO vendas (
            transaction_id, status, produto_codigo, plano_codigo, email_comprador, nome_comprador, funil_id
         ) VALUES ($1,'approved','PPU38CQIEA9','PPLQQR8K0',$2,'Cutover Membro','cash-club-en')
         ON CONFLICT (transaction_id) DO UPDATE SET
           status = 'approved', email_comprador = EXCLUDED.email_comprador, funil_id = 'cash-club-en'`,
        ['CUTOVER-FRONT-1', email]
      );
    }
    await ativarMembro({
      email,
      funilId: 'cash-club-en',
      nome: 'Cutover Membro',
      vendaId: 'CUTOVER-FRONT-1',
    });
    const uid = uidDoEmail(email);
    for (let i = 0; i < 3; i++) {
      const sinal = await inserirSinal({
        uid,
        email,
        symbol: 'BTCUSDT',
        ticker: 'BTC',
        direction: 'BUY',
        entry_price: 100 + i,
        confidence: 80,
        agreement: '2/3',
      });
      await gravarResultado(sinal.id, { exit: 110 + i, result: 'win' });
    }
    servidor = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    base = 'http://127.0.0.1:' + servidor.address().port;
  });

  after(async () => {
    if (servidor) await new Promise((resolve) => servidor.close(resolve));
  });

  it('abre login de producao e a variante .html', async () => {
    const a = await pedir(base, '/app/login');
    const b = await pedir(base, '/app/login.html');
    assert.equal(a.status, 200);
    assert.equal(b.status, 200);
    assert.equal(a.raw.includes('Access my account'), true);
    assert.equal(b.raw.includes('data-page="login"'), true);
  });

  it('autentica comprador migravel no alias de login e recusa quem nao comprou', async () => {
    const ok = await pedir(base, '/api/app/login', { method: 'POST', body: { email } });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.ok, true);
    assert.equal(ok.json.email, email);
    assert.equal(String(ok.headers['set-cookie'] || '').includes('cc_membro='), true);
    const nao = await pedir(base, '/api/app/login', { method: 'POST', body: { email: 'ninguem@exemplo.com' } });
    assert.equal(nao.status, 403);
    assert.equal(nao.json.error, 'not_a_member');
  });

  it('encontra e-mail pelo alias de producao', async () => {
    const r = await pedir(base, '/api/app/find-email', { method: 'POST', body: { name: 'Cutover Membro' } });
    assert.equal(r.status, 200);
    assert.equal(r.json.ok, true);
    assert.equal((r.json.matches || []).length >= 1, true);
    assert.equal(String(r.json.matches[0]).includes(email), false);
  });

  it('abre a tela de trade e a lista de ativos', async () => {
    const tela = await pedir(base, '/app/trade', { headers: { Accept: 'text/html' } });
    assert.equal(tela.status, 200);
    assert.equal(tela.raw.includes('data-page="trade"') || tela.raw.includes('/api/membro/sinais/best') || tela.raw.includes('app.js'), true);
    const assets = await pedir(base, '/api/signals/assets');
    assert.equal(assets.status, 200);
    assert.equal(Array.isArray(assets.json.assets), true);
    assert.equal(assets.json.assets.length > 0, true);
  });

  it('serve ranking e historico pelo uid do PWA antigo', async () => {
    const uid = uidDoEmail(email);
    const ranking = await pedir(base, '/api/signals/ranking?uid=' + uid);
    assert.equal(ranking.status, 200);
    assert.equal(ranking.json.ok, true);
    assert.equal(typeof ranking.json.total, 'number');
    const hist = await pedir(base, '/api/signals/history?uid=' + uid);
    assert.equal(hist.status, 200);
    assert.equal((hist.json.items || []).length >= 3, true);
  });

  it('recusa webhook alias sem token valido', async () => {
    const r = await pedir(base, '/api/webhook/perfectpay', { method: 'POST', body: { code: 'X', token: 'errado' } });
    assert.equal(r.status, 403);
  });

  it('serve service worker e manifest de producao', async () => {
    const sw = await pedir(base, '/app/sw.js', { headers: { Accept: '*/*' } });
    assert.equal(sw.status, 200);
    assert.equal(sw.headers['service-worker-allowed'], '/app/');
    assert.equal(sw.raw.includes('cc-catalogo-v3'), true);
    assert.equal(sw.raw.includes('cc-v6'), false);
    const man = await pedir(base, '/app/manifest.webmanifest');
    assert.equal(man.status, 200);
    assert.equal(man.json.start_url, '/app/inicio');
    assert.equal(man.json.scope, '/app/');
  });

  it('abre o funil pv11 e o checkout interno', async () => {
    const pv = await pedir(base, '/pv11', { headers: { Accept: 'text/html' } });
    const vsl = await pedir(base, '/pv11/vsl', { headers: { Accept: 'text/html' } });
    const pay = await pedir(base, '/pay/up1', { headers: { Accept: 'text/html' } });
    assert.equal(pv.status, 200);
    assert.equal(vsl.status, 200);
    assert.equal(pay.status, 200);
  });
});
