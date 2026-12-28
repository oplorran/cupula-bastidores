'use strict';

async function json(url, opts) {
  const res = await fetch(url, opts);
  const text = await res.text();
  let body = text;
  try { body = JSON.parse(text); } catch (e) {}
  return { status: res.status, body };
}

async function main() {
  const gram = await json('http://localhost:3080/api/funil', { headers: { Referer: 'http://localhost:3080/instagram-en/gram/planos.html' } });
  const zap = await json('http://localhost:3080/api/funil', { headers: { Referer: 'http://localhost:3080/whatsapp-en/zap/planos.html' } });
  const vireon = await json('http://localhost:3080/api/funil?funil=vireon-en');
  const cash = await json('http://localhost:3080/api/funil?funil=cash-club-en');
  const ig = await json('http://localhost:3080/api/funil?funil=instagram-en');
  const wa = await json('http://localhost:3080/api/funil?funil=whatsapp-en');

  const loginSemCompra = await json('http://localhost:3080/api/membro/sessao?funil=vireon-en', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'ninguem@teste.local' }),
  });

  const webhook = await json('http://localhost:3080/api/postback/perfectpay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: 'token-local-teste',
      code: 'TESTVR' + Date.now(),
      sale_status_enum: 2,
      sale_amount: 23,
      plan: { code: 'PPU38CQHQEA' },
      product: { code: 'PPU38CQHQEA' },
      customer: { email: 'comprador.vireon@teste.local', full_name: 'Comprador' },
      metadata: { src: 'PPATESTVR01', utm_source: 'fb', fbclid: 'abc' },
    }),
  });

  const loginOk = await fetch('http://localhost:3080/api/membro/sessao?funil=vireon-en', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'comprador.vireon@teste.local' }),
  });
  const cookie = loginOk.headers.get('set-cookie');
  const eu = await json('http://localhost:3080/api/membro/eu?funil=vireon-en', { headers: { cookie: cookie || '' } });

  const webhookCc = await json('http://localhost:3080/api/postback/perfectpay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: 'token-local-teste',
      code: 'TESTCC' + Date.now(),
      sale_status_enum: 2,
      sale_amount: 29.9,
      plan: { code: 'PPU38CQIEA9' },
      product: { code: 'PPU38CQIEA9' },
      customer: { email: 'comprador.cash@teste.local', full_name: 'Cash' },
      metadata: { src: 'PPATESTCC01', utm_source: 'fb', fbclid: 'xyz' },
    }),
  });

  console.log(JSON.stringify({
    gram: { id: gram.body.id, pixel: gram.body.pixel_id, planos: (gram.body.produtos || []).map((p) => p.checkout_codigo) },
    zap: { id: zap.body.id, pixel: zap.body.pixel_id, planos: (zap.body.produtos || []).map((p) => p.checkout_codigo) },
    vireon: { id: vireon.body.id, pixel: vireon.body.pixel_id, n: (vireon.body.produtos || []).length },
    cash: { id: cash.body.id, pixel: cash.body.pixel_id, entrada: cash.body.caminho_entrada },
    regressao: { ig: ig.body.id, wa: wa.body.id },
    loginSemCompra: loginSemCompra.status,
    webhookVireon: webhook.status,
    membro: { status: eu.status, email: eu.body.email, funil: eu.body.funil_id },
    webhookCash: webhookCc.status,
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
