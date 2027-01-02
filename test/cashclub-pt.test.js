'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { semearCatalogo, catalogoBase } = require('../src/catalogo/seed');
const memoria = require('../src/catalogo/memoria');
const { ativarMembro } = require('../src/membros/store');
const { temBanco, query } = require('../src/db/pool');
const { migrate } = require('../src/db/migrate');
const { linkDoProduto, linksDoFunil } = require('../src/catalogo/links');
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

describe('cash club pt', () => {
  let servidor;
  let base;
  const email = 'pt.membro@exemplo.com';

  before(async () => {
    await migrate();
    await semearCatalogo();
    if (!temBanco()) {
      memoria.vendas.set('PT-FRONT-1', {
        transaction_id: 'PT-FRONT-1',
        status: 'approved',
        produto_codigo: 'PPU38CQIEA9',
        plano_codigo: 'PPU38CQIEA9',
        email_comprador: email,
        nome_comprador: 'Membro PT',
        funil_id: 'cash-club-pt',
      });
    } else {
      await query(
        `INSERT INTO vendas (transaction_id, status, produto_codigo, plano_codigo, email_comprador, nome_comprador, funil_id)
         VALUES ($1,'approved','PPU38CQIEA9','PPU38CQIEA9',$2,'Membro PT','cash-club-pt')
         ON CONFLICT (transaction_id) DO UPDATE SET status = 'approved', funil_id = 'cash-club-pt'`,
        ['PT-FRONT-1', email]
      );
    }
    await ativarMembro({ email, funilId: 'cash-club-pt', nome: 'Membro PT', vendaId: 'PT-FRONT-1' });
    servidor = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    base = 'http://127.0.0.1:' + servidor.address().port;
  });

  after(async () => {
    if (servidor) await new Promise((resolve) => servidor.close(resolve));
  });

  it('cadastra o funil PT com o mesmo checkout e pixel do EN', () => {
    const { funis, produtos } = catalogoBase();
    const f = funis.find((x) => x.id === 'cash-club-pt');
    const en = funis.find((x) => x.id === 'cash-club-en');
    assert.ok(f);
    assert.equal(f.idioma, 'pt');
    assert.equal(f.caminho_entrada, '/cash-club-pt/pv11/index.html');
    assert.equal(f.capi_token_env, en.capi_token_env);
    assert.equal(f.pixel_id, process.env.PIXEL_CASH_CLUB_PT || en.pixel_id);
    const meus = produtos.filter((p) => p.funil_id === 'cash-club-pt');
    const doEn = produtos.filter((p) => p.funil_id === 'cash-club-en');
    assert.deepEqual(meus.map((p) => p.plano).sort(), ['complete', 'up1', 'up2', 'up3', 'vip'].sort());
    meus.forEach((p) => assert.ok(p.checkout_url.startsWith('https://go.centerpag.com/')));
    for (const plano of ['complete', 'up1', 'up2', 'up3', 'vip']) {
      const pt = meus.find((p) => p.plano === plano);
      const referencia = doEn.find((p) => p.plano === plano);
      assert.equal(pt.checkout_codigo, referencia.checkout_codigo, 'checkout ' + plano);
      assert.equal(pt.checkout_url, referencia.checkout_url, 'url ' + plano);
      assert.equal(pt.codigo_perfectpay, referencia.codigo_perfectpay, 'codigo perfectpay ' + plano);
    }
  });

  it('serve paginas PT e manifest/service worker proprios', async () => {
    const pv = await pedir(base, '/cash-club-pt/pv11/index.html', { headers: { Accept: 'text/html' } });
    assert.equal(pv.status, 200);
    assert.equal(pv.raw.includes('lang="pt-BR"'), true);
    assert.equal(pv.raw.includes('1 licença grátis'), true);
    const redirect = await pedir(base, '/cash-club-pt', { headers: { Accept: 'text/html' } });
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.location, '/cash-club-pt/pv11/index.html');
    const sw = await pedir(base, '/cash-club-pt/app/sw.js', { headers: { Accept: '*/*' } });
    assert.equal(sw.status, 200);
    assert.equal(sw.headers['service-worker-allowed'], '/cash-club-pt/');
    assert.equal(sw.raw.includes('cc-catalogo-pt-v1'), true);
    const man = await pedir(base, '/cash-club-pt/app/manifest.webmanifest');
    assert.equal(man.status, 200);
    assert.equal(man.json.lang, 'pt-BR');
    assert.equal(man.json.start_url, '/cash-club-pt/app/inicio');
  });

  it('resolve o funil PT pela API e pelos links de afiliado', async () => {
    const api = await pedir(base, '/api/funil?caminho=/cash-club-pt/pv11/index.html');
    assert.equal(api.status, 200);
    assert.equal(api.json.id, 'cash-club-pt');
    assert.equal(api.json.idioma, 'pt');
    const link = linkDoProduto({ id: 'cash-club-pt', dominio: 'cashclub.pt' }, { plano: 'up1', tipo: 'upsell' });
    assert.equal(link, 'https://cashclub.pt/cash-club-pt/pay/up1?v=20261230b&cliente=1');
    const links = linksDoFunil({ id: 'cash-club-pt', dominio: 'cashclub.pt' });
    assert.ok(links.some((l) => l.rotulo === 'Entrada' && l.url.includes('/cash-club-pt/pv11')));
  });

  it('autentica comprador PT e entrega conteudo em portugues', async () => {
    const login = await pedir(base, '/api/app/login?funil=cash-club-pt', { method: 'POST', body: { email } });
    assert.equal(login.status, 200);
    assert.equal(login.json.ok, true);
    const cookie = String(login.headers['set-cookie'] || '').split(';')[0];
    const eu = await pedir(base, '/api/membro/eu?funil=cash-club-pt', { headers: { Cookie: cookie } });
    assert.equal(eu.status, 200);
    assert.equal(eu.json.funil_id, 'cash-club-pt');
    const conteudo = await pedir(base, '/api/membro/conteudo?funil=cash-club-pt', { headers: { Cookie: cookie } });
    assert.equal(conteudo.status, 200);
    assert.equal(conteudo.json.aulas[0].titulo, 'Aula 1 – Boas-vindas!');
  });
});
