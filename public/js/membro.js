(function () {
  'use strict';

  function funilAtual() {
    var path = location.pathname || '';
    if (path.indexOf('/vireon-en') === 0) return 'vireon-en';
    if (path.indexOf('/cash-club-en') === 0) return 'cash-club-en';
    return '';
  }

  function loginUrl() {
    return funilAtual() === 'cash-club-en' ? '/cash-club-en/app/login.html' : '/vireon-en/login.html';
  }

  function api(path, opts) {
    return fetch(path, Object.assign({ credentials: 'same-origin', cache: 'no-store' }, opts || {}))
      .then(function (r) { return r.json().then(function (body) { return { ok: r.ok, status: r.status, body: body }; }); });
  }

  function entrar(email) {
    return api('/api/membro/sessao?funil=' + encodeURIComponent(funilAtual()), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email }),
    });
  }

  function eu() {
    return api('/api/membro/eu?funil=' + encodeURIComponent(funilAtual()));
  }

  function conteudo() {
    return api('/api/membro/conteudo?funil=' + encodeURIComponent(funilAtual()));
  }

  function progresso(chave, valor) {
    return api('/api/membro/progresso?funil=' + encodeURIComponent(funilAtual()), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chave: chave, valor: valor }),
    });
  }

  function exigir() {
    return eu().then(function (r) {
      if (!r.ok) {
        location.replace(loginUrl() + (location.search || ''));
        return null;
      }
      return r.body;
    });
  }

  window.CCMembro = {
    funil: funilAtual,
    entrar: entrar,
    eu: eu,
    conteudo: conteudo,
    progresso: progresso,
    exigir: exigir,
    loginUrl: loginUrl,
  };
})();
