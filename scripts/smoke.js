'use strict';

async function json(url, opts) {
  const res = await fetch(url, opts);
  const text = await res.text();
  let body = text;
  try { body = JSON.parse(text); } catch (e) {}
  return { status: res.status, body, headers: res.headers };
}

async function main() {
  const saude = await json('http://localhost:3080/api/saude');
  const funilWa = await json('http://localhost:3080/api/funil', { headers: { Referer: 'http://localhost:3080/whatsapp-en/light/phone.html' } });
  const funilIg = await json('http://localhost:3080/api/funil', { headers: { Referer: 'http://localhost:3080/instagram-en/cta.html' } });

  const loginRuim = await json('http://localhost:3080/afiliados/api/sessao', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'afiliado@teste.local', senha: 'senha-errada' }),
  });

  const login = await fetch('http://localhost:3080/afiliados/api/sessao', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'afiliado@teste.local', senha: 'AfiliadoLocal1' }),
  });
  const cookie = login.headers.get('set-cookie');
  const links = await json('http://localhost:3080/afiliados/api/links', { headers: { cookie: cookie || '' } });

  const webhook403 = await json('http://localhost:3080/api/postback/perfectpay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: 'errado', code: 'X1', sale_status_enum: 2 }),
  });

  const webhookOk = await json('http://localhost:3080/api/postback/perfectpay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: 'token-local-teste',
      code: 'PPTESTE1',
      sale_amount: 47,
      sale_status_enum: 2,
      product: { code: 'PPU38CQIJ6R', name: 'WA' },
      plan: { code: 'PPU38CQIJ6R' },
      customer: { email: 'lead@teste.local', full_name: 'Lead Teste' },
      metadata: { src: 'PPATESTWA01', utm_source: 'fb', fbclid: 'XYZ' },
      commission: [{ affiliation_code: 'PPATESTWA01', email: 'afiliado@teste.local', name: 'Afiliado Teste' }],
    }),
  });

  const webhookDup = await json('http://localhost:3080/api/postback/perfectpay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: 'token-local-teste',
      code: 'PPTESTE1',
      sale_amount: 47,
      sale_status_enum: 10,
      product: { code: 'PPU38CQIJ6R', name: 'WA' },
      plan: { code: 'PPU38CQIJ6R' },
      customer: { email: 'lead@teste.local', full_name: 'Lead Teste' },
      metadata: { src: 'PPATESTWA01', utm_source: 'fb', fbclid: 'XYZ' },
    }),
  });

  console.log(JSON.stringify({
    saude,
    funilWa,
    funilIg,
    loginRuim,
    login: { status: login.status, cookie: Boolean(cookie) },
    links,
    webhook403,
    webhookOk,
    webhookDup,
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
