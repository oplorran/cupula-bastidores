'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { codigoValido, codigoNorm } = require('../src/afiliados/store');
const { catalogoBase, semearCatalogo } = require('../src/catalogo/seed');
const { funilPorCaminho, funilPorId, entradaDoHost, urlPublicaFunil } = require('../src/catalogo/store');
const { tokensValidos } = require('../src/perfectpay/webhook');
const { senhaValida, hashSenha, conferirSenha } = require('../src/auth/senha');
const { cifrar, decifrar, mascaraToken } = require('../src/auth/cifra');
const { perfilWhatsapp, perfilInstagram } = require('../src/funis/consulta');
const { generoDoNome } = require('../src/funis/genero-nome');
const { registrarEvento } = require('../src/funis/eventos');
const memoria = require('../src/catalogo/memoria');
const fs = require('fs');
const path = require('path');

describe('catalogo', () => {
  it('aceita codigo PPA e recusa outro formato', () => {
    assert.equal(codigoValido('PPA123ABC'), true);
    assert.equal(codigoNorm(' ppa123abc '), 'PPA123ABC');
    assert.equal(codigoValido('AFF123'), false);
  });

  it('separa checkout de WhatsApp e Instagram', () => {
    const { produtos } = catalogoBase();
    const wa = produtos.filter((p) => p.funil_id === 'whatsapp-en').map((p) => p.checkout_codigo);
    const ig = produtos.filter((p) => p.funil_id === 'instagram-en').map((p) => p.checkout_codigo);
    assert.ok(wa.includes('PPU38CQIJ6Q'));
    assert.ok(wa.includes('PPU38CQIJ6R'));
    assert.ok(wa.includes('PPU38CQIE95'));
    assert.ok(ig.includes('PPU38CQIJ6L'));
    assert.ok(ig.includes('PPU38CQIEBA'));
    assert.ok(ig.includes('PPU38CQIEBD'));
    assert.equal(wa.includes('PPU38CQIJ6L'), false);
    assert.equal(ig.includes('PPU38CQIKC2'), false);
    const porCodigo = Object.fromEntries(produtos.map((p) => [p.id, p]));
    assert.equal(porCodigo['whatsapp-en-basic'].preco, 37);
    assert.equal(porCodigo['whatsapp-en-complete'].preco, 47);
    assert.equal(porCodigo['whatsapp-en-up1'].preco, 79.3);
    assert.equal(porCodigo['instagram-en-complete'].checkout_codigo, 'PPU38CQIJ6L');
    assert.equal(porCodigo['instagram-en-complete'].preco, 47);
    assert.equal(porCodigo['instagram-en-basic'].checkout_codigo, 'PPU38CQIJ6K');
    assert.equal(porCodigo['instagram-en-basic'].preco, 37);
    assert.equal(porCodigo['vireon-en-up1'].preco, 47);
    assert.equal(porCodigo['vireon-en-up2'].preco, 64.49);
    assert.equal(porCodigo['vireon-en-up3'].preco, 60.31);
    assert.equal(porCodigo['lovetrack-zap-en-complete'].preco, 47);
    assert.equal(porCodigo['lovetrack-zap-en-backredirect'].preco, 37);
    assert.equal(porCodigo['lovetrack-zap-en-up1'].preco, 79.3);
    assert.equal(porCodigo['cash-club-en-front'].checkout_codigo, 'PPU38CQIEA9');
    assert.equal(porCodigo['cash-club-en-front'].codigo_perfectpay, 'PPPBFSJS');
    assert.equal(porCodigo['cash-club-en-front'].plano_perfectpay, 'PPLQQR8K0');
  });

  it('cadastra Vireon e Cash Club com checkout proprio', () => {
    const { funis, produtos } = catalogoBase();
    assert.ok(funis.some((f) => f.id === 'vireon-en'));
    assert.ok(funis.some((f) => f.id === 'cash-club-en'));
    const vr = produtos.filter((p) => p.funil_id === 'vireon-en').map((p) => p.checkout_codigo);
    const cc = produtos.filter((p) => p.funil_id === 'cash-club-en').map((p) => p.checkout_codigo);
    assert.ok(vr.includes('PPU38CQHQEA'));
    assert.ok(vr.includes('PPU38CQHQEG'));
    assert.ok(vr.includes('PPU38CQHH9E'));
    assert.ok(cc.includes('PPU38CQIEA9'));
    assert.ok(cc.includes('PPU38CQIFIM'));
    const ids = produtos.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const funilId of ['whatsapp-en', 'instagram-en', 'vireon-en', 'cash-club-en', 'lovetrack-gram-en', 'lovetrack-zap-en']) {
      const codigos = produtos.filter((p) => p.funil_id === funilId).map((p) => p.checkout_codigo);
      assert.equal(new Set(codigos).size, codigos.length);
    }
  });

  it('abre Gram e Zap na raiz do dominio compartilhado', async () => {
    await semearCatalogo();
    const insta = await funilPorId('instagram-en');
    const wa = await funilPorId('whatsapp-en');
    assert.equal(await entradaDoHost(insta), '/instagram-en/gram/index.html');
    assert.equal(await entradaDoHost(wa), '/whatsapp-en/zap/index.html');
    insta.dominio = 'lovetrackinsta.com';
    wa.dominio = 'lovetrackzap.com';
    assert.equal(urlPublicaFunil(insta), 'https://lovetrackinsta.com/instagram-en/index.html');
    assert.equal(urlPublicaFunil(wa), 'https://lovetrackzap.com/whatsapp-en/light/phone.html');
  });

  it('reconhece Gram e Zap no caminho curto do dominio compartilhado', async () => {
    await semearCatalogo();
    const gram = await funilPorCaminho('/gram/index.html');
    const zap = await funilPorCaminho('/zap/index.html');
    assert.equal(gram && gram.id, 'lovetrack-gram-en');
    assert.equal(zap && zap.id, 'lovetrack-zap-en');
  });

  it('cadastra LoveTrack Gram e Zap como funis proprios', () => {
    const { funis, produtos } = catalogoBase();
    assert.ok(funis.some((f) => f.id === 'lovetrack-gram-en' && f.nome === 'LoveTrack Gram Inglês'));
    assert.ok(funis.some((f) => f.id === 'lovetrack-zap-en' && f.nome === 'LoveTrack Zap Inglês'));
    const gram = produtos.filter((p) => p.funil_id === 'lovetrack-gram-en').map((p) => p.checkout_codigo);
    const zap = produtos.filter((p) => p.funil_id === 'lovetrack-zap-en').map((p) => p.checkout_codigo);
    assert.ok(gram.includes('PPU38CQIJ6L'));
    assert.ok(gram.includes('PPU38CQIEBA'));
    assert.ok(zap.includes('PPU38CQIJ6R'));
    assert.ok(zap.includes('PPU38CQIJ6Q'));
  });

  it('le lista de tokens do webhook', () => {
    process.env.PERFECTPAY_WEBHOOK_TOKEN = 'aaa';
    process.env.PERFECTPAY_WEBHOOK_TOKEN_EXTRA = 'bbb, ccc';
    assert.deepEqual(tokensValidos(), ['aaa', 'bbb', 'ccc']);
  });

  it('gera hash de senha e confere', async () => {
    assert.equal(senhaValida('1234567'), false);
    assert.equal(senhaValida('12345678'), true);
    const hash = await hashSenha('CatalogoAdmin1');
    assert.equal(await conferirSenha('CatalogoAdmin1', hash), true);
    assert.equal(await conferirSenha('outra', hash), false);
    assert.equal(hash.includes('CatalogoAdmin1'), false);
  });

  it('cifra token CAPI e mascara', () => {
    process.env.CAPI_CIFRA_CHAVE = 'teste-cifra';
    const blob = cifrar('EAAGTOKENEXEMPLO1234');
    assert.equal(blob.includes('EAAGTOKENEXEMPLO1234'), false);
    assert.equal(decifrar(blob), 'EAAGTOKENEXEMPLO1234');
    assert.equal(mascaraToken('EAAGTOKENEXEMPLO1234'), '••••1234');
  });

  it('grava evento uma vez pelo event_id', async () => {
    const eventId = 'ic_teste_' + Date.now();
    await registrarEvento({
      visitor_id: 'v_teste',
      funil_id: 'cash-club-en',
      nome: 'InitiateCheckout',
      page_url: 'http://localhost:3080/cash-club-en/pv11/vsl.html',
      event_id: eventId,
      payload: { custom_data: { value: 29.9, currency: 'USD', content_ids: ['PPU38CQIEA9'] } },
    });
    const segundo = await registrarEvento({
      visitor_id: 'v_teste',
      funil_id: 'cash-club-en',
      nome: 'InitiateCheckout',
      event_id: eventId,
      payload: {},
    });
    assert.equal(segundo.dedup, true);
    assert.equal(memoria.eventos.filter((e) => e.event_id === eventId).length, 1);
  });

  it('consulta de WhatsApp e Instagram aponta foto do alvo e conversas distintas', () => {
    const wa = perfilWhatsapp('5511987654321', 'female');
    const ig = perfilInstagram('teste.perfil', 'male');
    assert.equal(wa.avatar.startsWith('/api/consulta/foto/whatsapp?'), true);
    assert.equal(ig.avatar.startsWith('/api/consulta/foto/instagram?'), true);
    const waFotos = wa.conversas.map((c) => c.avatar);
    const igFotos = ig.conversas.map((c) => c.avatar);
    assert.ok(wa.conversas.length >= 5);
    assert.equal(new Set(waFotos).size, waFotos.length);
    assert.equal(new Set(igFotos).size, igFotos.length);
    ig.conversas.forEach((c) => {
      assert.equal(c.gender, 'female');
      assert.match(c.full_name, /Amanda|Carla|Sofia|Nina|Maya|Elena|Chloe|Laura|Julia|Beatriz|Camila|Larissa/);
      assert.match(c.avatar, /fw\d+|mulher/);
    });
    const igFemale = perfilInstagram('teste.perfil', 'female');
    igFemale.conversas.forEach((c) => {
      assert.equal(c.gender, 'male');
      assert.match(c.avatar, /fm\d+|men\d/);
    });
    assert.ok(wa.galeria.length >= 6);
    assert.ok(ig.galeria.length >= 6);
    assert.equal(wa.avatar.includes('perfil-espionado.jpeg'), false);
  });

  it('replica o modo cliente em todos os upsells', () => {
    const raiz = path.join(__dirname, '..', 'public');
    const funilJs = fs.readFileSync(path.join(raiz, 'js', 'funil.js'), 'utf8');
    assert.match(funilJs, /CCUpsellCliente/);
    assert.match(funilJs, /\/api\/upsell-mode/);
    assert.match(funilJs, /ehUpsell/);
    assert.equal(/if \(!ehUp1\(\)\)/.test(funilJs), false);
    const arquivos = [
      'funis/instagram-en/js/app.js',
      'funis/whatsapp-en/js/app.js',
      'funis/instagram-en/gram/js/app.js',
      'funis/whatsapp-en/zap/js/app.js',
      'funis/vireon-en/js/app.js',
      'funis/cash-club-en/js/app.js',
    ];
    arquivos.forEach((rel) => {
      const src = fs.readFileSync(path.join(raiz, rel), 'utf8');
      assert.match(src, /upsell_customer/);
      assert.equal(/indexOf\('\/up1'\) === -1/.test(src), false);
    });
    const vireon = fs.readFileSync(path.join(raiz, 'funis/vireon-en/js/app.js'), 'utf8');
    assert.match(vireon, /up3-purchase-price/);
    const cash = fs.readFileSync(path.join(raiz, 'funis/cash-club-en/js/app.js'), 'utf8');
    assert.match(cash, /aplicarCashClub/);
    assert.match(cash, /\$24\.90/);
  });

  it('reconhece genero de nomes reais do Instagram', () => {
    assert.equal(generoDoNome('Ana Laura', 'nalauravieira'), 'female');
    assert.equal(generoDoNome('Carlos Roberto Gomes', 'betinho1213'), 'male');
    assert.equal(generoDoNome('Victor Hugo', 'v_goncalves22'), 'male');
    assert.equal(generoDoNome('Douglas  Anjos', 'douglas_anjos01'), 'male');
    assert.equal(generoDoNome('glauberAntunesofc2reserva', 'glauberantunesofc2reserva'), 'male');
    assert.equal(generoDoNome('Gabi Gonçalves', 'gabgons'), 'female');
  });
});
