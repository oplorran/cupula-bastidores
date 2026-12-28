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
})();
