'use strict';

// Versão usada nos links copiados no admin (cache-busting).
const VERSAO_SCRIPTS = '20261230b';

function basePublica(funil) {
  const host = funil && funil.dominio
    ? String(funil.dominio).replace(/^https?:\/\//, '').replace(/\/+$/, '')
    : '';
  if (host) return `https://${host}`;
  return String(process.env.PUBLIC_CATALOG_HOST || 'http://localhost:3080').replace(/\/+$/, '');
}

function comVersao(base, caminho) {
  const path = String(caminho || '/');
  const sep = path.includes('?') ? '&' : '?';
  return base + path + sep + 'v=' + encodeURIComponent(VERSAO_SCRIPTS);
}

// Param que ativa o modo cliente nos upsells (esconde preço e troca CTA).
function comCliente(url) {
  const sep = String(url).includes('?') ? '&' : '?';
  return url + sep + 'cliente=1';
}

function ehSlugGram(funil) {
  return funil && funil.id === 'lovetrack-gram-en';
}

function ehSlugZap(funil) {
  return funil && funil.id === 'lovetrack-zap-en';
}

// Caminhos públicos por funil. Usa caminhos curtos (query ?v) que o host
// resolve para o funil de entrada.
function caminhosDoFunil(funil) {
  const id = funil && funil.id;
  const ehCashClub = id === 'cash-club-en' || id === 'cash-club-pt';
  const prefixoCash = id === 'cash-club-pt' ? '/cash-club-pt' : '';
  const up = (n) => {
    if (id === 'vireon-en') return `/up${n}.html`;
    if (ehCashClub) return `${prefixoCash}/pay/up${n}`;
    if (id === 'credits-en') return `/credits/upsell/cu${n}/`;
    if (id === 'instagram-en') return `/instagram-en/upsell/up${n}/`;
    if (id === 'whatsapp-en') return `/whatsapp-en/upsell/up${n}/`;
    return `/upsell/up${n}/`;
  };
  const thankyouCredits = '/credits/upsell/thankyou/';
  const thankyou = id === 'vireon-en'
    ? '/thanks.html'
    : (ehCashClub
      ? `${prefixoCash}/app/login.html`
      : (id === 'credits-en'
        ? thankyouCredits
        : (id === 'instagram-en'
          ? '/instagram-en/upsell/thankyou/'
          : (id === 'whatsapp-en'
            ? '/whatsapp-en/upsell/thankyou/'
            : '/upsell/thankyou/'))));
  const backredirect = id === 'vireon-en'
    ? '/backredirect.html'
    : (ehCashClub
      ? `${prefixoCash}/back`
      : (id === 'instagram-en'
        ? '/instagram-en/backredirect.html'
        : (id === 'whatsapp-en'
          ? '/whatsapp-en/light/backredirect.html'
          : '/backredirect.html')));
  const entrada = id === 'instagram-en'
    ? '/instagram-en/index.html'
    : (id === 'whatsapp-en'
      ? '/whatsapp-en/light/phone.html'
      : (ehCashClub ? `${prefixoCash}/pv11` : (id === 'credits-en' ? '/credits/upsell/cu1/' : '/')));
  const oferta = id === 'vireon-en' ? '/offer.html' : '';
  return { entrada, oferta, up, thankyou, backredirect, ehCashClub, prefixoCash };
}

function linkDoProduto(funil, produto) {
  const base = basePublica(funil);
  const c = caminhosDoFunil(funil);
  const plano = String((produto && produto.plano) || '').toLowerCase();
  const tipo = String((produto && produto.tipo) || '').toLowerCase();
  if (/^up[1-7]$/.test(plano)) return comCliente(comVersao(base, c.up(Number(plano.slice(2)))));
  if (/^cu[1-7]$/.test(plano)) return comCliente(comVersao(base, c.up(Number(plano.slice(2)))));
  if (plano === 'backredirect' || plano === 'discount') return comVersao(base, c.backredirect);
  if (plano === 'vip') return comVersao(base, c.ehCashClub ? `${c.prefixoCash}/app/perfil` : '/app/perfil');
  if (plano === 'essential' && c.oferta) return comVersao(base, c.oferta);
  if (tipo === 'front' || plano === 'complete' || plano === 'basic' || /^front\d+$/.test(plano)) {
    return comVersao(base, c.entrada);
  }
  return comVersao(base, c.entrada);
}

function linksDoFunil(funil) {
  const base = basePublica(funil);
  const c = caminhosDoFunil(funil);
  const lista = [
    { rotulo: 'Entrada', url: comVersao(base, c.entrada) },
  ];
  if (c.oferta) lista.push({ rotulo: 'Oferta', url: comVersao(base, c.oferta) });
  if (funil && (ehSlugGram(funil) || ehSlugZap(funil))) {
    lista.push({ rotulo: 'Planos', url: comVersao(base, '/planos.html') });
  }
  if (funil && funil.id !== 'credits-en') lista.push({ rotulo: 'Backredirect', url: comVersao(base, c.backredirect) });
  for (let n = 1; n <= 7; n += 1) {
    lista.push({ rotulo: 'Upsell ' + n, url: comCliente(comVersao(base, c.up(n))) });
  }
  lista.push({ rotulo: 'Obrigado', url: comVersao(base, c.thankyou) });
  if (c.ehCashClub) {
    lista.push({ rotulo: 'VIP', url: comVersao(base, `${c.prefixoCash}/app/perfil`) });
  }
  return lista;
}

module.exports = {
  VERSAO_SCRIPTS,
  linkDoProduto,
  linksDoFunil,
};
