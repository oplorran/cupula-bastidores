'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { codigoValido, codigoNorm } = require('../src/afiliados/store');
const { catalogoBase, semearCatalogo } = require('../src/catalogo/seed');
const { funilPorCaminho, funilPorId, funilPorHost, entradaDoHost, urlPublicaFunil, caminhoInternoDoHost, funilDoCaminhoPublico } = require('../src/catalogo/store');
const { tokensValidos } = require('../src/perfectpay/webhook');
const { senhaValida, hashSenha, conferirSenha } = require('../src/auth/senha');
const { cifrar, decifrar, mascaraToken } = require('../src/auth/cifra');
const { perfilWhatsapp, perfilInstagram, escolherPessoasReais } = require('../src/funis/consulta');
const { generoDoNome, pareceMarca } = require('../src/funis/genero-nome');
const { registrarEvento } = require('../src/funis/eventos');
const memoria = require('../src/catalogo/memoria');
const fs = require('fs');
const path = require('path');
const { linkDoProduto, linksDoFunil } = require('../src/catalogo/links');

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

  it('abre o upsell curto no funil de entrada de cada dominio', async () => {
    await semearCatalogo();
    const insta = await funilPorId('instagram-en');
    const wa = await funilPorId('whatsapp-en');
    const vireon = await funilPorId('vireon-en');
    const cash = await funilPorId('cash-club-en');
    insta.dominio = 'lovetrackinsta.com';
    wa.dominio = 'lovetrackzap.com';
    vireon.dominio = 'vireonmax.com';
    cash.dominio = 'cashclub.example';
    assert.equal(await caminhoInternoDoHost(insta, '/upsell/up1/'), '/instagram-en/gram/upsell/up1/');
    assert.equal(await caminhoInternoDoHost(insta, '/upsell/up2/'), '/instagram-en/gram/upsell/up2/');
    assert.equal(await caminhoInternoDoHost(insta, '/upsell/thankyou/'), '/instagram-en/gram/upsell/thankyou/');
    assert.equal(await caminhoInternoDoHost(insta, '/gram/upsell/up1/'), '/instagram-en/gram/upsell/up1/');
    assert.equal(await caminhoInternoDoHost(insta, '/instagram-en/upsell/up1/'), '/instagram-en/upsell/up1/');
    assert.equal(await caminhoInternoDoHost(wa, '/upsell/up1/'), '/whatsapp-en/zap/upsell/up1/');
    assert.equal(await caminhoInternoDoHost(wa, '/zap/planos.html'), '/whatsapp-en/zap/planos.html');
    assert.equal(await caminhoInternoDoHost(wa, '/whatsapp-en/upsell/up1/'), '/whatsapp-en/upsell/up1/');
    assert.equal(await caminhoInternoDoHost(vireon, '/up1.html'), '/vireon-en/up1.html');
    assert.equal(await caminhoInternoDoHost(vireon, '/up1/'), '/vireon-en/up1.html');
    assert.equal(await caminhoInternoDoHost(vireon, '/up1'), '/vireon-en/up1.html');
    assert.equal(await caminhoInternoDoHost(vireon, '/up7/'), '/vireon-en/up7.html');
    assert.equal(await caminhoInternoDoHost(cash, '/hotwt/up1/'), '/cash-club-en/hotwt/up1/');
    assert.equal((await funilDoCaminhoPublico('/upsell/up1/', 'lovetrackinsta.com')).id, 'lovetrack-gram-en');
    assert.equal((await funilDoCaminhoPublico('/upsell/up1/', 'lovetrackzap.com')).id, 'lovetrack-zap-en');
    assert.equal((await funilDoCaminhoPublico('/up1.html', 'vireonmax.com')).id, 'vireon-en');
    assert.equal((await funilDoCaminhoPublico('/up1/', 'vireonmax.com')).id, 'vireon-en');
    assert.equal((await funilDoCaminhoPublico('/hotwt/up1/', 'cashclub.example')).id, 'cash-club-en');
    assert.equal((await funilDoCaminhoPublico('/instagram-en/cta.html', 'lovetrackinsta.com')).id, 'instagram-en');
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
    assert.equal(wa.name, '');
    assert.equal(wa.nome_fonte, 'telefone');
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
    assert.match(funilJs, /recusaCompraAgora/);
    assert.match(funilJs, /ehModoCliente/);
    assert.match(funilJs, /possuiParametros/);
    assert.equal(/if \(!ehUp1\(\)\)/.test(funilJs), false);
    const arquivos = [
      'funis/instagram-en/js/app.js',
      'funis/whatsapp-en/js/app.js',
      'funis/instagram-en/gram/js/app.js',
      'funis/whatsapp-en/zap/js/app.js',
      'funis/vireon-en/js/app.js',
      'funis/cash-club-en/js/app.js',
      'funis/cash-club-pt/js/app.js',
      'funis/credits-en/js/app.js',
    ];
    arquivos.forEach((rel) => {
      const src = fs.readFileSync(path.join(raiz, rel), 'utf8');
      assert.match(src, /upsell_customer/);
      assert.match(src, /recusaCompraAgora/);
      assert.equal(/indexOf\('\/up1'\) === -1/.test(src), false);
    });
    const vireon = fs.readFileSync(path.join(raiz, 'funis/vireon-en/js/app.js'), 'utf8');
    assert.match(vireon, /up3-purchase-price/);
    const cash = fs.readFileSync(path.join(raiz, 'funis/cash-club-en/js/app.js'), 'utf8');
    assert.match(cash, /aplicarCashClub/);
    assert.match(cash, /\$24\.90/);
    const credits = fs.readFileSync(path.join(raiz, 'funis/credits-en/js/app.js'), 'utf8');
    assert.match(credits, /price-box/);
    assert.match(credits, /CCUpsellCliente\.recusaCompraAgora/);
    for (let n = 1; n <= 7; n += 1) {
      const html = fs.readFileSync(path.join(raiz, `funis/credits-en/upsell/cu${n}/index.html`), 'utf8');
      assert.match(html, /html\.organic \.decline\{display:block;\}/);
      assert.match(html, /html\.upsell-customer #price-box\{display:none;\}/);
    }
  });

  it('monta links de produto com a versao para copiar no admin', () => {
    const gram = { id: 'lovetrack-gram-en', dominio: 'lovetrackinsta.com' };
    const vireon = { id: 'vireon-en', dominio: 'vireonmax.com' };
    const cash = { id: 'cash-club-en', dominio: 'cashclubai.com' };
    assert.equal(linkDoProduto(gram, { plano: 'up1', tipo: 'upsell' }), 'https://lovetrackinsta.com/upsell/up1/?v=20261230b&cliente=1');
    assert.equal(linkDoProduto(gram, { plano: 'basic', tipo: 'front' }), 'https://lovetrackinsta.com/?v=20261230b');
    assert.equal(linkDoProduto(gram, { plano: 'backredirect', tipo: 'front' }), 'https://lovetrackinsta.com/backredirect.html?v=20261230b');
    assert.equal(linkDoProduto(vireon, { plano: 'up2', tipo: 'upsell' }), 'https://vireonmax.com/up2.html?v=20261230b&cliente=1');
    assert.equal(linkDoProduto(vireon, { plano: 'essential', tipo: 'front' }), 'https://vireonmax.com/offer.html?v=20261230b');
    assert.equal(linkDoProduto(cash, { plano: 'up1', tipo: 'upsell' }), 'https://cashclubai.com/pay/up1?v=20261230b&cliente=1');
    assert.equal(linkDoProduto(cash, { plano: 'vip', tipo: 'upsell' }), 'https://cashclubai.com/app/perfil?v=20261230b');
    const links = linksDoFunil(gram);
    assert.ok(links.some((l) => l.rotulo === 'Upsell 1' && l.url.includes('/upsell/up1/?v=20261230b&cliente=1')));
    assert.ok(links.some((l) => l.rotulo === 'Upsell 7' && l.url.includes('/upsell/up7/?v=20261230b&cliente=1')));
    assert.ok(links.some((l) => l.rotulo === 'Obrigado'));
  });

  it('cadastra o funil de creditos com cu1-cu7', async () => {
    await semearCatalogo();
    const f = await funilPorId('credits-en');
    assert.ok(f);
    assert.equal(f.caminho_entrada, '/credits/upsell/cu1/index.html');
    assert.equal((await funilPorCaminho('/credits/upsell/cu1/')).id, 'credits-en');
    assert.equal((await funilPorCaminho('/credits-en/upsell/cu3/')).id, 'credits-en');
    const { produtos } = catalogoBase();
    const cu = produtos.filter((p) => p.funil_id === 'credits-en' && p.tipo === 'upsell').map((p) => p.checkout_codigo);
    assert.deepEqual(cu.sort(), ['PPU38CQIE9S', 'PPU38CQIKR3', 'PPU38CQIKR7'].sort());
    const front = produtos.find((p) => p.id === 'credits-en-front');
    assert.equal(front.checkout_codigo, 'PPU38CQIKR0');
    assert.equal(front.preco, 32.9);
    const urls = produtos.filter((p) => p.funil_id === 'credits-en').map((p) => p.checkout_url);
    urls.forEach((u) => assert.ok(u.startsWith('https://go.centerpag.com/'), u));
    assert.equal(urls.some((u) => /paggins/i.test(u)), false);
    const link = linkDoProduto({ id: 'credits-en', dominio: 'lovetrackinsta.com' }, { plano: 'cu2', tipo: 'upsell' });
    assert.equal(link, 'https://lovetrackinsta.com/credits/upsell/cu2/?v=20261230b&cliente=1');
  });

  it('mantem Gram e Instagram na raiz quando Credits usa o mesmo dominio', async () => {
    await semearCatalogo();
    const insta = await funilPorId('instagram-en');
    const gram = await funilPorId('lovetrack-gram-en');
    const credits = await funilPorId('credits-en');
    insta.dominio = 'lovetrackinsta.com';
    gram.dominio = 'lovetrackinsta.com';
    credits.dominio = 'lovetrackinsta.com';
    assert.equal((await funilPorHost('lovetrackinsta.com')).id, 'instagram-en');
    assert.equal(await entradaDoHost(await funilPorHost('lovetrackinsta.com')), '/instagram-en/gram/index.html');
    assert.equal(urlPublicaFunil(credits), 'https://lovetrackinsta.com/credits/upsell/cu1/index.html');
    assert.equal((await funilDoCaminhoPublico('/', 'lovetrackinsta.com')).id, 'lovetrack-gram-en');
    assert.equal((await funilDoCaminhoPublico('/backredirect.html', 'lovetrackinsta.com')).id, 'lovetrack-gram-en');
    assert.equal((await funilDoCaminhoPublico('/instagram-en/index.html', 'lovetrackinsta.com')).id, 'instagram-en');
    assert.equal((await funilDoCaminhoPublico('/instagram-en/backredirect.html', 'lovetrackinsta.com')).id, 'instagram-en');
    assert.equal((await funilDoCaminhoPublico('/upsell/up1/', 'lovetrackinsta.com')).id, 'lovetrack-gram-en');
    assert.equal((await funilDoCaminhoPublico('/credits/upsell/cu1/', 'lovetrackinsta.com')).id, 'credits-en');
    assert.equal(await caminhoInternoDoHost(await funilPorHost('lovetrackinsta.com'), '/backredirect.html'), '/instagram-en/gram/backredirect.html');
  });

  it('admin so preenche a bolinha da cor marcada', () => {
    const html = fs.readFileSync(path.join(__dirname, '../public/admin/index.html'), 'utf8');
    assert.match(html, /\.marca\.verde\{border-color:#16a34a;background:transparent\}/);
    assert.match(html, /\.marca\.amarelo\{border-color:#eab308;background:transparent\}/);
    assert.match(html, /\.marca\.vermelho\{border-color:#dc2626;background:transparent\}/);
    assert.match(html, /\.marca\.verde\.ativa\{background:#22c55e/);
    assert.match(html, /\.marca\.amarelo\.ativa\{background:#facc15/);
    assert.match(html, /\.marca\.vermelho\.ativa\{background:#ef4444/);
    assert.match(html, /tr\.marcado-verde td/);
    assert.match(html, /tr\.marcado-amarelo td/);
    assert.match(html, /tr\.marcado-vermelho td/);
    assert.match(html, /class="marca-x"/);
    assert.match(html, /<th class="col-marcacao">Marcação<\/th><th>Nome<\/th>/);
    assert.match(html, /\.funil-grid\{display:grid;grid-template-columns:1fr/);
    assert.match(html, /\.funil-grid > \.card-links\{display:flex;flex-direction:column;height:480px;min-height:480px/);
    assert.equal(html.includes('>limpar<'), false);
  });

  it('salva e limpa a marcacao de cor do produto', async () => {
    await semearCatalogo();
    const { atualizarMarcacaoProduto } = require('../src/catalogo/store');
    const marcado = await atualizarMarcacaoProduto('whatsapp-en-basic', 'vermelho');
    assert.equal(marcado.marcacao, 'vermelho');
    const amarelo = await atualizarMarcacaoProduto('whatsapp-en-basic', 'amarelo');
    assert.equal(amarelo.marcacao, 'amarelo');
    const verde = await atualizarMarcacaoProduto('whatsapp-en-basic', 'verde');
    assert.equal(verde.marcacao, 'verde');
    const limpo = await atualizarMarcacaoProduto('whatsapp-en-basic', null);
    assert.equal(limpo.marcacao, null);
  });

  it('monta o player da VSL do quiz depois do elemento existir', () => {
    const html = fs.readFileSync(path.join(__dirname, '../public/funis/vireon-en/quiz.html'), 'utf8');
    const app = fs.readFileSync(path.join(__dirname, '../public/funis/vireon-en/js/app.js'), 'utf8');
    assert.equal(html.includes('players/6af4af893b8119193afcee74/v4/player.js'), false);
    assert.match(app, /function montarVslQuiz/);
    assert.match(app, /if \(stage\.kind === 'vsl'\) montarVslQuiz\(\)/);
  });

  it('reconhece genero de nomes reais do Instagram', () => {
    assert.equal(generoDoNome('Ana Laura', 'nalauravieira'), 'female');
    assert.equal(generoDoNome('Carlos Roberto Gomes', 'betinho1213'), 'male');
    assert.equal(generoDoNome('Victor Hugo', 'v_goncalves22'), 'male');
    assert.equal(generoDoNome('Douglas  Anjos', 'douglas_anjos01'), 'male');
    assert.equal(generoDoNome('glauberAntunesofc2reserva', 'glauberantunesofc2reserva'), 'male');
    assert.equal(generoDoNome('Gabi Gonçalves', 'gabgons'), 'female');
  });

  it('corrige nomes masculinos em -ano/-iano e femininos em -ana', () => {
    assert.equal(generoDoNome('Juliano Silva', 'julianosilva'), 'male');
    assert.equal(generoDoNome('Mariano Costa', 'marianocosta'), 'male');
    assert.equal(generoDoNome('Emiliano Rocha', 'emiliano'), 'male');
    assert.equal(generoDoNome('Fabiano Lima', 'fabiano'), 'male');
    assert.equal(generoDoNome('Luciano Alves', 'lucianoalves'), 'male');
    assert.equal(generoDoNome('Allana Souza', 'allanasouza'), 'female');
    assert.equal(generoDoNome('Jader Pinheiro', 'jaderpinheiro'), 'male');
    assert.equal(generoDoNome('Kaique Rocha', 'kaique.rocha'), 'male');
  });

  it('identifica nomes de marca/pagina', () => {
    assert.equal(pareceMarca({ full_name: 'Loja Store', username: 'loja.store' }), true);
    assert.equal(pareceMarca({ full_name: 'Mariana Silva', username: 'mariana.silva' }), false);
  });

  it('escolhe suspeitos so do genero oposto confirmado e completa com acervo', () => {
    const foto = 'https://cdn.example.com/foto.jpg';
    const lista = [
      { username: 'juliano.silva', full_name: 'Juliano Silva', pic: foto, is_verified: false },
      { username: 'carla.m', full_name: 'Carla Mendes', pic: foto, is_verified: false },
      { username: 'allana.s', full_name: 'Allana Souza', pic: foto, is_verified: false },
      { username: 'loja.store', full_name: 'Loja Store', pic: foto, is_verified: false },
      { username: 'famosa', full_name: 'Mariana Silva', pic: foto, is_verified: true },
      { username: 'semfoto', full_name: 'Pedro Alves', pic: '', is_verified: false },
      { username: 'jader.p', full_name: 'Jader Pinheiro', pic: foto, is_verified: false },
      { username: 'bruna.l', full_name: 'Bruna Lima', pic: foto, is_verified: false },
    ];
    // Alvo mulher: suspeitos devem ser homens (Juliano, Jader) e o resto acervo
    // masculino; Carla/Allana/Bruna (mesmo genero) e a loja ficam de fora.
    const contra = escolherPessoasReais(lista, 'female', 'alvo.mulher', { nomeAlvo: 'Ana Julia', seed: 'alvo.mulher' });
    const nomesContra = contra.map((p) => p.full_name);
    assert.equal(nomesContra.includes('Juliano Silva'), true);
    assert.equal(nomesContra.includes('Jader Pinheiro'), true);
    assert.equal(nomesContra.includes('Carla Mendes'), false);
    assert.equal(nomesContra.includes('Allana Souza'), false);
    assert.equal(nomesContra.includes('Bruna Lima'), false);
    assert.equal(nomesContra.includes('Loja Store'), false);
    assert.equal(contra.length, 12);
    assert.equal(contra.some((p) => p._acervo), true);
    // Alvo homem: suspeitas mulheres (Carla, Allana, Bruna) e acervo feminino.
    const aFavor = escolherPessoasReais(lista, 'male', 'alvo.homem', { nomeAlvo: 'Carlos Silva', seed: 'alvo.homem' });
    const nomesAFavor = aFavor.map((p) => p.full_name);
    assert.equal(nomesAFavor.includes('Carla Mendes'), true);
    assert.equal(nomesAFavor.includes('Allana Souza'), true);
    assert.equal(nomesAFavor.includes('Bruna Lima'), true);
    assert.equal(nomesAFavor.includes('Juliano Silva'), false);
    assert.equal(nomesAFavor.includes('Jader Pinheiro'), false);
    assert.equal(aFavor.length, 12);
  });
});
