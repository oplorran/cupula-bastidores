(function () {
  'use strict';
  var BASE = '/credits/upsell';
  var CHAVE = 'cc_credits_upsell_customer';
  var page = document.body.getAttribute('data-page') || '';
  function porId(id) { return document.getElementById(id); }
  function setText(id, valor) { var el = porId(id); if (el && valor != null) el.textContent = valor; }

  if (page === 'upsell') {
    var P = window.CCPagina;
    var overlay = porId('loadingOverlay');
    var main = porId('mainPage');
    var bar = porId('progressBar');
    var pctEl = porId('progressPct');
    var steps = document.querySelectorAll('.loading-steps .loading-step');
    var revealed = false;
    var mainCta = porId('mainCta');
    var decline = porId('declineCta');

    function aplicarModoCliente() {
      try { localStorage.setItem(CHAVE, '1'); } catch (e) {}
      document.documentElement.classList.add('organic');
      if (mainCta) mainCta.textContent = 'Yes — Add to my order';
      if (decline) decline.style.display = 'block';
    }

    if (P && P.organico && P.organico()) document.documentElement.classList.add('organic');

    function revelar() {
      if (revealed) return;
      revealed = true;
      if (overlay) {
        overlay.classList.add('fade-out');
        setTimeout(function () { overlay.style.display = 'none'; }, 500);
      }
      if (main) {
        main.classList.remove('hidden-content');
        main.classList.add('reveal-content');
      }
      try { window.scrollTo(0, 0); } catch (e) {}
    }

    if (window.CCUpsellCliente && window.CCUpsellCliente.iniciar) {
      window.CCUpsellCliente.iniciar({
        chave: CHAVE,
        aplicar: aplicarModoCliente,
        pronto: function () {}
      });
    }

    var n = 0;
    var tm = setInterval(function () {
      n = Math.min(n + 5, 100);
      if (bar) bar.style.width = n + '%';
      if (pctEl) pctEl.textContent = n + '%';
      var idx = Math.floor((n - 1) / 20);
      for (var k = 0; k < steps.length; k++) {
        steps[k].classList.toggle('active', k === idx && n < 100);
        steps[k].classList.toggle('done', k < idx || n >= 100);
        var icon = steps[k].querySelector('.step-icon');
        if (icon) {
          icon.classList.toggle('check', k < idx || n >= 100);
          icon.classList.remove('pending');
          icon.textContent = (k < idx || n >= 100) ? '✓' : '';
        }
      }
      if (n >= 100) {
        clearInterval(tm);
        setTimeout(revelar, 350);
      }
    }, 90);

    var yearEl = porId('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    function irCheckout() {
      var plano = document.body.getAttribute('data-plan') || undefined;
      if (window.goToCheckout) { window.goToCheckout(plano); return; }
      if (window.proceedToCheckout) { window.proceedToCheckout(); return; }
      var href = mainCta && mainCta.getAttribute('href');
      if (href && href !== '#checkout') window.location.href = href;
    }

    // Captura no window antes do listener do checkout.js para mostrar o
    // overlay de ativacao curto e depois abrir o checkout do catalogo.
    window.addEventListener('click', function (ev) {
      var alvo = ev.target && ev.target.closest && ev.target.closest('#mainCta');
      if (!alvo) return;
      ev.preventDefault();
      ev.stopPropagation();
      var payLoading = porId('payLoading');
      var paySteps = document.querySelectorAll('#paySteps li');
      if (payLoading) payLoading.style.display = 'flex';
      if (paySteps.length) {
        var idx = 0;
        paySteps[0].classList.add('active');
        var iv = setInterval(function () {
          if (idx < paySteps.length) {
            paySteps[idx].classList.remove('active');
            paySteps[idx].classList.add('done');
            idx += 1;
            if (paySteps[idx]) paySteps[idx].classList.add('active');
          } else {
            clearInterval(iv);
          }
        }, 450);
      }
      setTimeout(irCheckout, 1500);
    }, true);

    if (decline) {
      decline.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
          ? window.CCUpsellCliente.recusaCompraAgora(CHAVE)
          : true;
        if (recusaCompra) {
          if (mainCta) mainCta.click();
          return;
        }
        var m = String(location.pathname || '').match(/\/cu([1-7])\//);
        var nUp = m ? Number(m[1]) : 1;
        var next = nUp >= 7 ? BASE + '/thankyou/' : BASE + '/cu' + (nUp + 1) + '/';
        if (P && P.ir) P.ir(next); else window.location.href = next;
      });
    }
  }

  if (page === 'thankyou') {
    setText('year', String(new Date().getFullYear()));
    setText('when', new Date().toLocaleString());
  }
})();
