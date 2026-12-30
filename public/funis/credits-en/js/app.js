(function () {
  'use strict';
  var P = window.CCPagina;
  var BASE = '/credits/upsell';
  var CHAVE = 'cc_credits_upsell_customer';
  var page = document.body.getAttribute('data-page') || '';
  function porId(id) { return document.getElementById(id); }
  function setText(id, valor) { var el = porId(id); if (el && valor != null) el.textContent = valor; }

  if (page === 'upsell') {
    if (P.organico()) document.documentElement.classList.add('organic');
    else document.documentElement.classList.add('paid');
    var overlay = porId('loadingOverlay');
    var main = porId('mainPage');
    var bar = porId('loBar');
    var pctEl = porId('loPct');
    var steps = document.querySelectorAll('.lo-steps li');
    if (main) main.classList.add('hid');
    var loadingMinDone = false, priceReady = false, revealed = false;
    function revelar() {
      if (revealed || !loadingMinDone || !priceReady) return;
      revealed = true;
      if (overlay) overlay.classList.add('fade');
      if (main) { main.classList.remove('hid'); main.classList.add('rev'); }
      setTimeout(function () { if (overlay) overlay.style.display = 'none'; }, 500);
      try { window.scrollTo(0, 0); } catch (e) {}
    }
    function applyCustomer() {
      try { localStorage.setItem(CHAVE, '1'); } catch (e) {}
      document.documentElement.classList.add('upsell-customer');
      var mainCta = porId('mainCta');
      if (mainCta) mainCta.textContent = '✅ Yes — Add to My Order';
      var sticky = porId('stickyContinue');
      if (sticky) sticky.textContent = 'Add to my order';
      var decline = porId('declineCta');
      if (decline) decline.style.display = 'block';
    }
    var n = 0;
    var tm = setInterval(function () {
      n = Math.min(n + 4, 100);
      if (bar) bar.style.width = n + '%';
      if (pctEl) pctEl.textContent = n + '%';
      var idx = Math.min(Math.floor(n / 25), steps.length - 1);
      for (var k = 0; k < steps.length; k++) {
        steps[k].classList.toggle('on', k === idx);
        steps[k].classList.toggle('ok', k < idx);
      }
      if (n >= 100) {
        clearInterval(tm);
        loadingMinDone = true;
        revelar();
      }
    }, 140);
    if (window.CCUpsellCliente) {
      window.CCUpsellCliente.iniciar({
        chave: CHAVE,
        aplicar: applyCustomer,
        pronto: function () { priceReady = true; revelar(); }
      });
    } else {
      priceReady = true;
    }
    var yes = porId('mainCta'), stickyContinue = porId('stickyContinue'), stickyCta = porId('stickyCta');
    if (stickyContinue && yes) stickyContinue.addEventListener('click', function (e) { e.preventDefault(); yes.click(); });
    if (stickyCta && yes && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { stickyCta.classList.toggle('on', !en.isIntersecting && window.scrollY > 250); });
      }, { threshold: 0 }).observe(yes);
    }
    window.addEventListener('click', function (ev) {
      var alvo = ev.target && ev.target.closest && ev.target.closest('#mainCta, #stickyContinue');
      if (!alvo) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      var lo = porId('payLoading');
      if (lo) lo.style.display = 'flex';
      var paySteps = document.querySelectorAll('#paySteps li');
      var idx = 0;
      var iv = setInterval(function () {
        if (idx < paySteps.length) paySteps[idx].classList.add('active');
        else clearInterval(iv);
        idx += 1;
      }, 700);
      setTimeout(function () {
        if (window.proceedToCheckout) window.proceedToCheckout();
      }, 1800);
    }, true);
    var decline = porId('declineCta');
    if (decline) {
      decline.addEventListener('click', function (ev) {
        ev.preventDefault();
        var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
          ? window.CCUpsellCliente.recusaCompraAgora(CHAVE)
          : true;
        if (recusaCompra) {
          ev.stopImmediatePropagation();
          var mainBtn = porId('mainCta');
          if (mainBtn) mainBtn.click();
          return;
        }
        var href = decline.getAttribute('href') || '';
        if (!href || href === '#checkout') {
          var m = String(location.pathname || '').match(/\/cu([1-7])\//);
          var nUp = m ? Number(m[1]) : 1;
          href = nUp >= 7 ? BASE + '/thankyou/' : BASE + '/cu' + (nUp + 1) + '/';
        }
        P.ir(href);
      });
    }
    var cd = porId('countdown');
    if (cd) {
      var left = 15 * 60;
      setInterval(function () {
        if (left <= 0) { cd.textContent = 'EXPIRED'; return; }
        left--;
        var m = Math.floor(left / 60), s = left % 60;
        cd.textContent = m + ':' + (s < 10 ? '0' : '') + s;
      }, 1000);
    }
  }

  if (page === 'thankyou') {
    setText('year', String(new Date().getFullYear()));
    setText('when', new Date().toLocaleString());
  }
})();
