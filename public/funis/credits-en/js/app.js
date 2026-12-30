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
    var bar = porId('progressBar') || porId('loBar');
    var pctEl = porId('progressPct') || porId('loPct');
    var steps = document.querySelectorAll('.loading-steps .loading-step');
    if (!steps.length) steps = document.querySelectorAll('.lo-steps li');
    var revealed = false;
    var mainCta = porId('mainCta');
    var decline = porId('declineCta');
    var sticky = porId('stickyCta');
    var stickyBtn = porId('stickyContinue');

    function aplicarModoCliente() {
      try { localStorage.setItem(CHAVE, '1'); } catch (e) {}
      document.documentElement.classList.add('organic');
      if (decline) decline.style.display = 'block';
      var priceBox = porId('price-box');
      if (priceBox) priceBox.style.display = 'none';
    }

    if (P && P.organico && P.organico()) document.documentElement.classList.add('organic');

    function revelar() {
      if (revealed) return;
      revealed = true;
      if (overlay) {
        overlay.classList.add('fade-out');
        overlay.classList.add('fade');
        setTimeout(function () { overlay.style.display = 'none'; }, 500);
      }
      if (main) {
        main.classList.remove('hidden-content');
        main.classList.remove('hid');
        main.classList.add('reveal-content');
        main.classList.add('rev');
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

    if (main) main.classList.add('hid');

    var n = 0;
    var tm = setInterval(function () {
      n = Math.min(n + 5, 100);
      if (bar) bar.style.width = n + '%';
      if (pctEl) pctEl.textContent = n + '%';
      var idx = Math.floor((n - 1) / 20);
      for (var k = 0; k < steps.length; k++) {
        var done = k < idx || n >= 100;
        var active = k === idx && n < 100;
        steps[k].classList.toggle('active', active);
        steps[k].classList.toggle('done', done);
        steps[k].classList.toggle('on', active);
        steps[k].classList.toggle('ok', done);
        var icon = steps[k].querySelector('.step-icon') || steps[k].querySelector('.ic');
        if (icon) {
          icon.classList.toggle('check', done);
          icon.classList.toggle('chk', done);
          icon.classList.toggle('pending', !done);
          icon.classList.toggle('pend', !done);
          icon.textContent = done ? '✓' : '';
        }
      }
      if (n >= 100) {
        clearInterval(tm);
        setTimeout(revelar, 350);
      }
    }, 90);

    var yearEl = porId('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    function iniciarCountdown() {
      var el = porId('countdown');
      if (!el) return;
      var left = 15 * 60;
      function tick() {
        if (left <= 0) {
          el.textContent = 'EXPIRED';
          el.style.color = 'var(--red)';
          return;
        }
        left -= 1;
        var m = Math.floor(left / 60);
        var s = left % 60;
        el.textContent = m + ':' + (s < 10 ? '0' : '') + s;
        if (left < 120) el.style.color = 'var(--red)';
        else if (left < 300) el.style.color = 'var(--gold)';
      }
      setInterval(tick, 1000);
    }
    iniciarCountdown();

    function ligarSticky() {
      if (!sticky || !stickyBtn || !mainCta) return;
      stickyBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        mainCta.click();
      });
      if (window.innerWidth < 768 && 'IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            sticky.classList.toggle('on', !entry.isIntersecting);
          });
        }, { threshold: 0 });
        obs.observe(mainCta);
      } else {
        sticky.style.display = 'none';
      }
    }
    ligarSticky();

    function irCheckout() {
      var plano = document.body.getAttribute('data-plan') || undefined;
      if (window.goToCheckout) { window.goToCheckout(plano); return; }
      if (window.proceedToCheckout) { window.proceedToCheckout(); return; }
      var href = mainCta && mainCta.getAttribute('href');
      if (href && href !== '#checkout') window.location.href = href;
    }

    window.addEventListener('click', function (ev) {
      var alvo = ev.target && ev.target.closest && ev.target.closest('#mainCta, #stickyContinue');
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
        var next = nUp >= 3 ? BASE + '/thankyou/' : BASE + '/cu' + (nUp + 1) + '/';
        if (P && P.ir) P.ir(next); else window.location.href = next;
      });
    }
  }

  if (page === 'thankyou') {
    setText('year', String(new Date().getFullYear()));
    setText('when', new Date().toLocaleString());
  }
})();
