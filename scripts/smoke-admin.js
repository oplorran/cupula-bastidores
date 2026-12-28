'use strict';

async function json(url, opts) {
  const res = await fetch(url, opts);
  const text = await res.text();
  let body = text;
  try { body = JSON.parse(text); } catch (e) {}
  return { status: res.status, body, headers: res.headers };
}

function cookieDe(res) {
  const raw = res.headers.get('set-cookie') || '';
  return raw.split(';')[0];
}

async function main() {
  const adminRuim = await json('http://localhost:3080/admin/api/sessao', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@catalogo.local', senha: 'errada' }),
  });
  const adminLogin = await fetch('http://localhost:3080/admin/api/sessao', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@catalogo.local', senha: 'CatalogoAdmin1' }),
  });
  const adminCookie = cookieDe(adminLogin);
  const eu = await json('http://localhost:3080/admin/api/eu', { headers: { cookie: adminCookie } });
  const resumo = await json('http://localhost:3080/admin/api/resumo?periodo=tudo', { headers: { cookie: adminCookie } });
  const funis = await json('http://localhost:3080/admin/api/funis', { headers: { cookie: adminCookie } });
  const afiliados = await json('http://localhost:3080/admin/api/afiliados', { headers: { cookie: adminCookie } });
  const vendas = await json('http://localhost:3080/admin/api/vendas?periodo=tudo', { headers: { cookie: adminCookie } });

  const patch = await json('http://localhost:3080/admin/api/funis/whatsapp-en', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', cookie: adminCookie },
    body: JSON.stringify({ pixel_id: '111111111111111', capi_token: 'token-capi-teste-wa' }),
  });
  const funilWa = await json('http://localhost:3080/api/funil', {
    headers: { Referer: 'http://localhost:3080/whatsapp-en/light/phone.html' },
  });
  const getFunilAdmin = await json('http://localhost:3080/admin/api/funis/whatsapp-en', { headers: { cookie: adminCookie } });

  const afiliadoLogin = await fetch('http://localhost:3080/afiliados/api/sessao', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'afiliado@teste.local', senha: 'AfiliadoLocal1' }),
  });
  const aflCookie = cookieDe(afiliadoLogin);
  const aflNoAdmin = await json('http://localhost:3080/admin/api/eu', { headers: { cookie: aflCookie } });
  const adminNoAfl = await json('http://localhost:3080/afiliados/api/links', { headers: { cookie: adminCookie } });

  const tokenVazado = JSON.stringify(getFunilAdmin.body).includes('token-capi-teste-wa')
    || JSON.stringify(funilWa.body).includes('token-capi-teste-wa')
    || JSON.stringify(funis.body).includes('token-capi-teste-wa');

  console.log(JSON.stringify({
    adminRuim: adminRuim.status,
    adminLogin: adminLogin.status,
    eu: eu.body,
    resumoFunis: (resumo.body.funis || []).map((f) => f.id),
    vendas: (vendas.body.vendas || []).length,
    afiliados: (afiliados.body.afiliados || []).map((a) => a.email),
    patchPixel: patch.body.funil && patch.body.funil.pixel_id,
    patchMascara: patch.body.funil && patch.body.funil.capi_mascara,
    patchTemToken: Boolean(patch.body.funil && patch.body.funil.capi_token),
    funilPublicoPixel: funilWa.body.pixel_id,
    funilPublicoTemToken: Boolean(funilWa.body.capi_token),
    tokenVazado,
    afiliadoNoAdmin: aflNoAdmin.status,
    adminNoAfiliado: adminNoAfl.status,
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
