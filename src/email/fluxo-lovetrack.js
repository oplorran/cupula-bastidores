'use strict';

const mailer = require('./mailer');
const store = require('./store');
const lt = require('./lovetrack-store');
const { tokenAcesso } = require('./console-token');
const { produtoPorCheckout } = require('../catalogo/store');
const { ehLoveTrack } = require('../catalogo/lovetrack');

const APROVADOS = new Set(['2', '8', '10']);

function consoleRegistroUrl() {
  const base = String(process.env.LOVETRACK_CONSOLE_URL || 'https://applovetrack.com').replace(/\/+$/, '');
  return base + '/register';
}

function linkConsole(email, saleCode, funil) {
  const u = new URL(consoleRegistroUrl());
  u.searchParams.set('email', String(email || '').trim().toLowerCase());
  u.searchParams.set('lang', 'en');
  u.searchParams.set('src', 'access_email');
  const tok = tokenAcesso({ email, saleCode, funnel: funil, lang: 'en' });
  if (tok) u.searchParams.set('tok', tok);
  return u.toString();
}

async function tratarEmailLoveTrack(venda) {
  if (!venda || !ehLoveTrack(venda.funil_id)) return { skipped: true };
  const funil = venda.funil_id;
  const email = store.emailNorm(venda.email_comprador);
  if (!email) return { skipped: true, motivo: 'sem_email' };
  if (!APROVADOS.has(String(venda.status_enum || '')) && venda.status !== 'approved') {
    return { skipped: true, motivo: 'nao_aprovado' };
  }
  const codigoVenda = String((venda.plano_codigo || venda.produto_codigo) || '').toUpperCase();
  const produto = (await produtoPorCheckout(venda.plano_codigo, funil))
    || (await produtoPorCheckout(venda.produto_codigo, funil))
    || (await produtoPorCheckout(codigoVenda));
  const ehFront = produto
    ? produto.funil_id === funil && produto.tipo === 'front'
    : false;
  if (!ehFront) return { skipped: true, motivo: 'nao_front' };

  if (await lt.acessoLoveTrackJaEnviado(email, funil)) return { skipped: true, motivo: 'ja_enviado' };
  if (await store.emailSuprimido(email)) return { skipped: true, motivo: 'suprimido' };

  const first = String(venda.nome_comprador || '').split(/\s+/)[0] || undefined;
  const link = linkConsole(email, codigoVenda || (produto && produto.checkout_codigo), funil);
  const tpl = mailer.accessLoveTrackEmail(first, link);
  const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
  if (r.sent) {
    await lt.marcarAcessoLoveTrackEnviado(email, venda.transaction_id, venda.valor, funil);
    console.log('[mailer] LoveTrack access email sent to', email, funil);
  } else {
    console.warn('[mailer] LoveTrack access failed for', email, r.reason);
  }
  return r;
}

module.exports = { tratarEmailLoveTrack, linkConsole };
