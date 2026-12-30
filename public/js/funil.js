(function () {
  'use strict';

  function qs(nome) {
    try { return new URLSearchParams(location.search).get(nome) || ''; } catch (e) { return ''; }
  }

  function ls(chave) {
    try { return localStorage.getItem(chave) || ''; } catch (e) { return ''; }
  }

  function setLs(chave, valor) {
    try { localStorage.setItem(chave, valor); } catch (e) {}
  }

  function ir(url) {
    var dest = url;
    if (window.CCJornada && window.CCJornada.aplicarEmUrl) dest = window.CCJornada.aplicarEmUrl(url);
    window.location.href = dest;
  }

  function iniciais(nome) {
    return String(nome || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) {
      return p.charAt(0).toUpperCase();
    }).join('') || '?';
  }

  function emailOk(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
  }

  function organico() {
    var q = new URLSearchParams(location.search);
    var sessao = (window.CCJornada && window.CCJornada.sessao) || {};
    return !(q.get('utm_source') || q.get('src') || sessao.utm_source || sessao.src);
  }

  function timer(ids, minutos) {
    var chave = 'cc_expira';
    var fim = parseInt(ls(chave) || '0', 10);
    if (!fim || fim < Date.now()) {
      fim = Date.now() + (minutos || 15) * 60 * 1000;
      setLs(chave, String(fim));
    }
    function tick() {
      var left = Math.max(0, fim - Date.now());
      var m = Math.floor(left / 60000);
      var s = Math.floor((left % 60000) / 1000);
      var txt = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      (ids || []).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = txt;
      });
      setTimeout(tick, 500);
    }
    tick();
  }

  function lead(dados) {
    var sessao = (window.CCJornada && window.CCJornada.sessao) || {};
    return fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitor_id: sessao.visitor_id,
        email: dados.email,
        nome: dados.nome,
        telefone: dados.telefone
      })
    }).catch(function () {});
  }

  function emailCliente() {
    return qs('email') || qs('e') || ls('cc_lead_email') || ls('cc_email') || '';
  }

  function ppayCliente() {
    return qs('ppayId') || qs('ppayid') || '';
  }

  function ehUpsell() {
    var path = String(location.pathname || '');
    var dataUp = document.body && document.body.getAttribute('data-up');
    if (dataUp && /^[1-7]$/.test(String(dataUp))) return true;
    if (document.body && document.body.getAttribute('data-page') === 'upsell') return true;
    return /\/(?:upsell\/|pay\/)?up[1-7](?:\.html|\/|$)/i.test(path);
  }

  function cssCliente() {
    if (document.getElementById('cc-upsell-customer-css')) return;
    var style = document.createElement('style');
    style.id = 'cc-upsell-customer-css';
    style.textContent = 'html.upsell-customer .decline,html.upsell-customer .up-skip{display:block !important;}';
    (document.head || document.documentElement).appendChild(style);
  }

  function possuiParametros() {
    var busca = window.CCJornada && typeof window.CCJornada.searchOriginal === 'string'
      ? window.CCJornada.searchOriginal
      : location.search;
    if (busca.length <= 1) return false;
    try {
      var q = new URLSearchParams(busca);
      q.delete('v'); // versão/cache-busting não indica comprador
      return Array.from(q.keys()).length > 0;
    } catch (e) {
      return true;
    }
  }

  function iniciarUpsellCliente(opts) {
    opts = opts || {};
    var chave = opts.chave || 'cc_upsell_customer';
    var aplicar = typeof opts.aplicar === 'function' ? opts.aplicar : function () {};
    var pronto = typeof opts.pronto === 'function' ? opts.pronto : function () {};
    var revelado = false;
    function revelar() {
      if (revelado) return;
      revelado = true;
      pronto();
    }
    function marcarCliente() {
      try { localStorage.setItem(chave, '1'); } catch (e) {}
      cssCliente();
      document.documentElement.classList.add('upsell-customer');
      aplicar();
      revelar();
    }
    if (!ehUpsell()) {
      revelar();
      return;
    }
    if (ls(chave) === '1') {
      marcarCliente();
      return;
    }
    // Igual ao lovetrack-backend: chegou com parametros na URL (comprador
    // vindo do checkout) esconde o preco e aplica o modo cliente.
    if (possuiParametros()) {
      marcarCliente();
      return;
    }
    var email = emailCliente();
    var ppayId = ppayCliente();
    if (!email && !ppayId) {
      revelar();
      return;
    }
    if (typeof opts.aguardar === 'function') opts.aguardar();
    var started = Date.now();
    var settled = false;
    function consultar() {
      if (settled) return;
      fetch('/api/upsell-mode?email=' + encodeURIComponent(email) + '&ppayId=' + encodeURIComponent(ppayId), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (settled) return;
          if (d && d.mode === 'customer') {
            settled = true;
            marcarCliente();
            return;
          }
          if (d && d.mode === 'review' && !d.pending) {
            settled = true;
            if (typeof opts.restaurar === 'function') opts.restaurar();
            revelar();
            return;
          }
          if (Date.now() - started < 90000) setTimeout(consultar, 1500);
          else {
            settled = true;
            if (typeof opts.restaurar === 'function') opts.restaurar();
            revelar();
          }
        })
        .catch(function () {
          if (settled) return;
          if (Date.now() - started < 90000) setTimeout(consultar, 1500);
          else {
            settled = true;
            if (typeof opts.restaurar === 'function') opts.restaurar();
            revelar();
          }
        });
    }
    consultar();
    setTimeout(function () {
      if (!revelado && typeof opts.restaurar === 'function' && ls(chave) !== '1') opts.restaurar();
      revelar();
    }, 15000);
  }

  function upsellPasso() {
    var dataUp = document.body && document.body.getAttribute('data-up');
    if (dataUp && /^[1-7]$/.test(String(dataUp))) return Number(dataUp);
    var path = String(location.pathname || '');
    var m = path.match(/\/(?:upsell\/|pay\/)?up([1-7])(?:\.html|\/|$)/i);
    return m ? Number(m[1]) : 1;
  }

  // Todo recusar de upsell compra igual ao botão de compra.
  function recusaCompraAgora(chave) {
    return ehUpsell();
  }

  function ehModoCliente(chave) {
    return ls(chave) === '1' || possuiParametros();
  }

  function recusaCompra(chave, decline, mainCta) {
    if (!decline || !mainCta) return;
    decline.addEventListener('click', function (ev) {
      if (!recusaCompraAgora(chave)) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      mainCta.click();
    }, true);
  }

  window.CCPagina = {
    qs: qs,
    ls: ls,
    setLs: setLs,
    ir: ir,
    iniciais: iniciais,
    emailOk: emailOk,
    organico: organico,
    timer: timer,
    lead: lead
  };

  window.CCUpsellCliente = {
    iniciar: iniciarUpsellCliente,
    recusaCompra: recusaCompra,
    recusaCompraAgora: recusaCompraAgora,
    ehModoCliente: ehModoCliente,
    ehCliente: function (chave) { return ls(chave) === '1'; },
    ehUpsell: ehUpsell,
    ehUp1: ehUpsell
  };
})();
