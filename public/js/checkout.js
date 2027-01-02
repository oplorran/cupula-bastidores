(function () {
  'use strict';

  var travado = false;
  var funilPronto = null;

  function carregarFunil() {
    if (window.CCFunil && window.CCFunil.produtos) return Promise.resolve(window.CCFunil);
    if (funilPronto) return funilPronto;
    funilPronto = fetch('/api/funil?caminho=' + encodeURIComponent(location.pathname), { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (funil) {
        window.CCFunil = funil;
        return funil;
      })
      .catch(function () { return window.CCFunil || {}; });
    return funilPronto;
  }

  function planoDaPagina() {
    var path = location.pathname || '';
    var up = path.match(/\/(?:upsell\/|pay\/)?(up[1-7])(?:\.html|\/|$)/);
    if (up) return up[1];
    var cu = path.match(/\/credits\/upsell\/(cu[1-7])(?:\/|$)/i) || path.match(/\/(cu[1-7])(?:\/|$)/i);
    if (cu) return cu[1].toLowerCase();
    if (/backredirect|\/back(?:\/|$)/i.test(path)) return 'backredirect';
    if (/discount/i.test(path)) return 'discount';
    return window.selectedTier || window.checkoutPlan || 'complete';
  }

  function planoDe(funil, nome) {
    var lista = (funil && funil.produtos) || [];
    var pedido = String(nome || planoDaPagina() || 'complete').toLowerCase();
    var achado = lista.find(function (p) { return p.plano === pedido; });
    if (achado) return achado;
    if (/^up[1-7]$/.test(pedido)) return null;
    if (/^cu[1-7]$/.test(pedido)) return null;
    if (pedido === 'backredirect') {
      return lista.find(function (p) { return p.plano === 'backredirect'; })
        || lista.find(function (p) { return p.plano === 'discount'; })
        || lista.find(function (p) { return p.tipo === 'front' && p.plano === 'basic'; })
        || lista.find(function (p) { return p.tipo === 'front'; })
        || null;
    }
    return lista.find(function (p) { return p.tipo === 'front' && p.plano === 'complete'; })
      || lista.find(function (p) { return p.tipo === 'front'; })
      || null;
  }

  function montarCheckout(plano) {
    if (!plano || !plano.checkout_url) return '';
    var u = new URL(plano.checkout_url);
    var sessao = (window.CCJornada && window.CCJornada.sessao) || {};
    if (sessao.ref) {
      u.searchParams.set('ref', sessao.ref);
      u.searchParams.set('src', sessao.ref);
    }
    if (sessao.visitor_id) u.searchParams.set('sck', sessao.visitor_id);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
      if (sessao[k]) u.searchParams.set(k, sessao[k]);
    });
    if (sessao.fbc) u.searchParams.set('fbc', sessao.fbc);
    if (sessao.fbp) u.searchParams.set('fbp', sessao.fbp);
    var email = '';
    try { email = localStorage.getItem('cc_email') || localStorage.getItem('cc_lead_email') || ''; } catch (e) {}
    if (email) u.searchParams.set('email', email);
    u.searchParams.delete('aff');
    return u.toString();
  }

  function proximoPasso() {
    var path = location.pathname || '';
    var gram = path.match(/^(.*\/upsell\/)up([1-7])\//);
    if (gram) {
      var n = Number(gram[2]);
      return n >= 7 ? gram[1] + 'thankyou/' : gram[1] + 'up' + (n + 1) + '/';
    }
    var vireon = path.match(/^\/(vireon-en\/)?up([1-7])(?:\.html|\/|$)/);
    if (vireon) {
      var nv = Number(vireon[2]);
      var baseV = vireon[1] ? '/vireon-en' : '';
      if (nv === 3 || nv >= 7) return baseV + '/thanks.html';
      return baseV + '/up' + (nv + 1) + '.html';
    }
    var cash = path.match(/^(.*\/pay\/)up([1-3])(?:\/|$)/);
    if (cash) {
      var nc = Number(cash[2]);
      var ehPt = path.indexOf('/cash-club-pt/') === 0;
      if (nc >= 3) return ehPt ? '/cash-club-pt/app/login' : '/cash-club-en/app/login.html';
      return cash[1] + 'up' + (nc + 1) + '/';
    }
    var credits = path.match(/^(.*\/credits\/upsell\/)cu([1-7])(?:\/|$)/);
    if (credits) {
      var ncu = Number(credits[2]);
      return ncu >= 3 ? credits[1] + 'thankyou/' : credits[1] + 'cu' + (ncu + 1) + '/';
    }
    return '';
  }

  function destravar() {
    travado = false;
  }

  function ir(planoNome) {
    if (travado) return;
    travado = true;
    carregarFunil().then(function (funil) {
      var plano = planoDe(funil, planoNome || planoDaPagina());
      var url = montarCheckout(plano);
      if (!url) {
        var next = proximoPasso();
        destravar();
        if (next) {
          window.location.href = next + (location.search || '');
          return;
        }
        alert('Nao foi possivel abrir o pagamento.');
        return;
      }
      if (window.CCPixel) window.CCPixel.initiateCheckout(plano);
      try { sessionStorage.setItem('cc_checkout_saindo', '1'); } catch (e) {}
      setTimeout(function () { window.location.href = url; }, 250);
      setTimeout(destravar, 5000);
    }).catch(destravar);
  }

  function assumir() {
    window.proceedToCheckout = function () { ir(planoDaPagina()); };
    window.goToCheckout = function (plano) { ir(plano || planoDaPagina()); };
    window.purchaseTier = function (tier, ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      window.selectedTier = tier || 'complete';
      ir(tier || 'complete');
    };
  }

  function hrefDeCheckout(href) {
    if (!href) return false;
    if (href === '#checkout' || href.indexOf('#checkout') >= 0) return true;
    if (href.indexOf('go.centerpag.com') >= 0 || href.indexOf('go.perfectpay.com.br') >= 0) return true;
    return false;
  }

  assumir();
  carregarFunil();

  document.addEventListener('click', function (ev) {
    var alvo = ev.target && ev.target.closest && ev.target.closest('a[href], button, [data-checkout], #claimBtn, #claimBtn2, #mainCta, #stickyContinue');
    if (!alvo) return;
    var href = alvo.getAttribute && alvo.getAttribute('href');
    var id = alvo.id || '';
    var checkoutBtn = (alvo.hasAttribute && alvo.hasAttribute('data-checkout'))
      || id === 'claimBtn' || id === 'claimBtn2' || id === 'mainCta' || id === 'stickyContinue' || id === 'goComplete' || id === 'exitUnlock'
      || (alvo.classList && (alvo.classList.contains('tier-cta') || alvo.classList.contains('zu-yes') || alvo.classList.contains('exit-cta')))
      || hrefDeCheckout(href);
    if (!checkoutBtn) return;
    if (id === 'declineCta' || (alvo.classList && alvo.classList.contains('decline'))) return;
    ev.preventDefault();
    ev.stopPropagation();
    ir(alvo.getAttribute('data-plan') || planoDaPagina());
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', assumir);
  window.addEventListener('load', assumir);
  window.addEventListener('pageshow', destravar);
  window.addEventListener('pagehide', destravar);
  setTimeout(assumir, 0);
  setTimeout(assumir, 400);
})();
