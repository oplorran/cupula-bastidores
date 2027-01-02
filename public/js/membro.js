(function () {
  'use strict';

  function funilAtual() {
    var path = location.pathname || '';
    if (path.indexOf('/vireon-en') === 0) return 'vireon-en';
    if (path.indexOf('/cash-club-pt') === 0) return 'cash-club-pt';
    if (path.indexOf('/cash-club-en') === 0) return 'cash-club-en';
    if (path.indexOf('/app') === 0) return 'cash-club-en';
    return '';
  }

  function loginUrl() {
    if (funilAtual() === 'cash-club-pt') return '/cash-club-pt/app/login';
    if (funilAtual() !== 'cash-club-en') return '/vireon-en/login.html';
    return (location.pathname || '').indexOf('/app') === 0 ? '/app/login.html' : '/cash-club-en/app/login.html';
  }

  function api(path, opts) {
    return fetch(path, Object.assign({ credentials: 'same-origin', cache: 'no-store' }, opts || {}))
      .then(function (r) { return r.json().then(function (body) { return { ok: r.ok, status: r.status, body: body }; }); });
  }

  function comFunil(path) {
    return path + (path.indexOf('?') >= 0 ? '&' : '?') + 'funil=' + encodeURIComponent(funilAtual());
  }

  function entrar(email) {
    return api(comFunil('/api/membro/sessao'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email }),
    });
  }

  function eu() {
    return api(comFunil('/api/membro/eu'));
  }

  function conteudo() {
    return api(comFunil('/api/membro/conteudo'));
  }

  function progresso(chave, valor) {
    return api(comFunil('/api/membro/progresso'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chave: chave, valor: valor }),
    });
  }

  function findEmail(name) {
    return api('/api/membro/find-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name }),
    });
  }

  function get(path) {
    return api(comFunil(path));
  }

  function post(path, body) {
    return api(comFunil(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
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
    findEmail: findEmail,
    get: get,
    post: post,
    exigir: exigir,
    loginUrl: loginUrl,
  };
})();
