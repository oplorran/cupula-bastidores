(function () {
  'use strict';

  var CHAVE = 'cc_jornada';
  var PARAMS = ['ref', 'src', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'sck', 'vid'];
  // Guarda o search da chegada antes de injetar sck/utm, para saber se o
  // comprador veio do checkout com parâmetros.
  var searchOriginal = location.search || '';

  function ppa(v) {
    var s = String(v || '').trim().toUpperCase();
    return /^PPA[A-Z0-9]+$/.test(s) ? s : '';
  }

  function lerSessao() {
    try { return JSON.parse(sessionStorage.getItem(CHAVE) || '{}') || {}; } catch (e) { return {}; }
  }

  function gravarSessao(dados) {
    try { sessionStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) {}
  }

  function visitorId(atual) {
    if (atual.visitor_id) return atual.visitor_id;
    var id = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    return id;
  }

  function capturar() {
    var q = new URLSearchParams(location.search);
    var sessao = lerSessao();
    var codigoUrl = ppa(q.get('ref')) || ppa(q.get('src')) || ppa(q.get('aff')) || ppa(q.get('afiliado')) || ppa(q.get('afil'));
    if (codigoUrl) {
      sessao.ref = codigoUrl;
      sessao.src = codigoUrl;
    }
    PARAMS.forEach(function (k) {
      if (k === 'ref' || k === 'src') return;
      var v = q.get(k);
      if (v) sessao[k] = v;
    });
    sessao.visitor_id = visitorId(sessao);
    if (!sessao.sck) sessao.sck = sessao.visitor_id;
    if (q.get('fbclid') && !sessao.fbc) sessao.fbc = 'fb.1.' + Date.now() + '.' + q.get('fbclid');
    try {
      var fbp = document.cookie.match(/(?:^|; )_fbp=([^;]+)/);
      if (fbp) sessao.fbp = decodeURIComponent(fbp[1]);
      var fbc = document.cookie.match(/(?:^|; )_fbc=([^;]+)/);
      if (fbc) sessao.fbc = decodeURIComponent(fbc[1]);
    } catch (e) {}
    gravarSessao(sessao);
    return sessao;
  }

  function queryDaJornada(sessao) {
    var q = new URLSearchParams();
    if (sessao.ref) q.set('ref', sessao.ref);
    if (sessao.src) q.set('src', sessao.src);
    PARAMS.forEach(function (k) {
      if (k === 'ref' || k === 'src') return;
      if (sessao[k]) q.set(k, sessao[k]);
    });
    return q;
  }

  function aplicarEmUrl(url, sessao) {
    try {
      var u = new URL(url, location.href);
      if (u.origin !== location.origin) return url;
      var jq = queryDaJornada(sessao);
      jq.forEach(function (v, k) {
        if (!u.searchParams.get(k)) u.searchParams.set(k, v);
      });
      return u.pathname + u.search + u.hash;
    } catch (e) {
      return url;
    }
  }

  function reescreverLinks(sessao) {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('javascript:') === 0) return;
      a.setAttribute('href', aplicarEmUrl(href, sessao));
    });
  }

  function persistirServidor(sessao) {
    try {
      fetch('/api/jornada', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: sessao.visitor_id,
          ref: sessao.ref,
          src: sessao.src,
          utm_source: sessao.utm_source,
          utm_medium: sessao.utm_medium,
          utm_campaign: sessao.utm_campaign,
          utm_content: sessao.utm_content,
          utm_term: sessao.utm_term,
          fbclid: sessao.fbclid,
          fbc: sessao.fbc,
          fbp: sessao.fbp,
          landing_url: location.href
        }),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  function patchNavegacao(sessao) {
    var assign = window.location.assign.bind(window.location);
    var replace = window.location.replace.bind(window.location);
    window.location.assign = function (url) { return assign(aplicarEmUrl(url, sessao)); };
    window.location.replace = function (url) { return replace(aplicarEmUrl(url, sessao)); };
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#') return;
      a.setAttribute('href', aplicarEmUrl(href, sessao));
    }, true);
  }

  var sessao = capturar();
  try {
    var atual = new URL(location.href);
    var jq = queryDaJornada(sessao);
    var mudou = false;
    jq.forEach(function (v, k) {
      if (!atual.searchParams.get(k)) {
        atual.searchParams.set(k, v);
        mudou = true;
      }
    });
    if (mudou) history.replaceState(null, '', atual.pathname + atual.search + atual.hash);
  } catch (e) {}
  window.CCJornada = {
    sessao: sessao,
    searchOriginal: searchOriginal,
    query: function () { return queryDaJornada(sessao); },
    aplicarEmUrl: function (url) { return aplicarEmUrl(url, sessao); },
    codigo: function () { return sessao.ref || ''; }
  };

  patchNavegacao(sessao);
  persistirServidor(sessao);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { reescreverLinks(sessao); });
  } else {
    reescreverLinks(sessao);
  }
})();
