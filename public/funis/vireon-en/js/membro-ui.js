(function () {
  'use strict';

  var LANG_KEY = 'vireon.member.lang';
  var PROGRAM_KEY = 'vireon.member.program';
  var HABITS_KEY = 'vireon.member.habits';
  var DAYS_KEY = 'vireon.member.days';
  var TASKS_KEY = 'vireon.member.tasks';
  var RECENT_KEY = 'vireon.member.recent';
  var READS_KEY = 'vireon.member.reads';
  var SAVED_KEY = 'vireon.member.saved';
  var PROFILE_KEY = 'vireon.member.profile';
  var LOGIN_COPY = {
    en: 'Enter the email from your purchase to open the app. No password.',
    pt: 'Informe o e-mail da compra para abrir o app. Sem senha.',
    es: 'Escribe el correo de la compra para abrir la app. Sin contraseña.',
  };
  var LOGIN_FORM = {
    en: { label: 'Email', cta: 'Sign in', admin: 'Administrator access', title: 'Sign in' },
    pt: { label: 'E-mail', cta: 'Entrar', admin: 'Acesso de administrador', title: 'Entrar' },
    es: { label: 'Correo', cta: 'Entrar', admin: 'Acceso de administrador', title: 'Entrar' },
  };
  var REVIEWS = {
    en: [
      { name: 'Carlos M.', days: '14 days', text: 'In just 2 weeks I noticed real changes. The calculator gave me exactly what I needed.' },
      { name: 'Robert L.', days: '21 days', text: 'Easy to follow, surprising results. The step-by-step is very clear.' },
      { name: 'John P.', days: '7 days', text: 'First week done. More energy and better performance.' },
    ],
    pt: [
      { name: 'Carlos M.', days: '14 dias', text: 'Em apenas 2 semanas notei mudanças reais. A calculadora me deu exatamente o que precisava.' },
      { name: 'Robert L.', days: '21 dias', text: 'Fácil de seguir, resultados surpreendentes. O passo a passo é bem claro.' },
      { name: 'John P.', days: '7 dias', text: 'Primeira semana feita. Mais energia e melhor desempenho.' },
    ],
    es: [
      { name: 'Carlos M.', days: '14 días', text: 'En solo 2 semanas noté cambios reales. La calculadora me dio exactamente lo que necesitaba.' },
      { name: 'Robert L.', days: '21 días', text: 'Fácil de seguir, resultados sorprendentes. El paso a paso es muy claro.' },
      { name: 'John P.', days: '7 días', text: 'Primera semana hecha. Más energía y mejor rendimiento.' },
    ],
  };
  var HABIT_KEYS = ['movement', 'meals', 'sleep', 'pause'];
  var KEGEL = [
    { reps: 10, hold: 3, rest: 3 },
    { reps: 15, hold: 5, rest: 5 },
    { reps: 20, hold: 10, rest: 10 },
  ];
  var DICT = window.VIREON_I18N || { en: {}, pt: {}, es: {} };
  var CONTEUDO = window.VIREON_CONTEUDO || { categorias: [], programas: {} };
  var page = document.body.getAttribute('data-page') || '';
  var membro = document.body.getAttribute('data-membro') === '1';
  var RING = 2 * Math.PI * 42;
  var tagCategoria = 'all';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function ler(chave, fallback) {
    try { return JSON.parse(localStorage.getItem(chave) || 'null') || fallback; } catch (e) { return fallback; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
  }
  function hoje() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function chaveDia(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '').slice(0, 10);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function langAtual() {
    var stored = '';
    try { stored = localStorage.getItem(LANG_KEY) || ''; } catch (e) {}
    return stored === 'pt' || stored === 'es' ? stored : 'en';
  }
  function t(chave, vars) {
    var lang = langAtual();
    var out = (DICT[lang] && DICT[lang][chave]) || (DICT.en && DICT.en[chave]) || chave;
    if (vars) Object.keys(vars).forEach(function (k) { out = out.replace('{' + k + '}', String(vars[k])); });
    return out;
  }
  function loc(valor) {
    if (!valor) return '';
    if (typeof valor === 'string') return valor;
    return valor[langAtual()] || valor.en || '';
  }
  function categoriaPorSlug(slug) {
    return (CONTEUDO.categorias || []).filter(function (c) { return c.slug === slug; })[0] || null;
  }
  function acharItem(cat, slug) {
    var categoria = categoriaPorSlug(cat);
    if (!categoria) return null;
    return (categoria.items || []).filter(function (item) { return item.slug === slug; })[0] || null;
  }
  function rotaDiscover() {
    var m = location.pathname.match(/\/start\/discover\/([^/]+)(?:\/([^/]+))?\/?$/);
    if (!m) return null;
    return { categoria: m[1], slug: m[2] || '' };
  }
  function mapaTextos() {
    var mapa = {};
    ['en', 'pt', 'es'].forEach(function (lang) {
      Object.keys(DICT[lang] || {}).forEach(function (chave) {
        var valor = DICT[lang][chave];
        if (valor && valor.indexOf('{') < 0) mapa[valor] = chave;
      });
    });
    mapa[LOGIN_COPY.en] = 'login.sub';
    mapa[LOGIN_COPY.pt] = 'login.sub';
    mapa[LOGIN_COPY.es] = 'login.sub';
    mapa['Enter any email to open the app. No password.'] = 'login.sub';
    return mapa;
  }
  var TEXTOS = mapaTextos();

  function traduzirNo(no) {
    if (!no) return;
    if (no.nodeType === 3) {
      var bruto = no.nodeValue || '';
      var chave = TEXTOS[bruto.trim()];
      if (!chave) return;
      var traduzido = chave === 'login.sub' ? LOGIN_COPY[langAtual()] : t(chave);
      no.nodeValue = bruto.replace(bruto.trim(), traduzido);
      return;
    }
    if (no.nodeType !== 1) return;
    var tag = no.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE') return;
    ['placeholder', 'aria-label', 'title'].forEach(function (attr) {
      var atual = no.getAttribute(attr);
      if (!atual) return;
      var chave = TEXTOS[atual];
      if (chave) no.setAttribute(attr, chave === 'login.sub' ? LOGIN_COPY[langAtual()] : t(chave));
    });
    Array.prototype.slice.call(no.childNodes).forEach(traduzirNo);
  }

  function marcarIdioma() {
    var lang = langAtual();
    document.documentElement.lang = lang;
    $all('[aria-label="Language"] button, [aria-label="Idioma"] button, [aria-label="Idioma"] button').forEach(function (btn) {
      var codigo = (btn.textContent || '').trim().toLowerCase();
      var ativo = codigo === lang;
      btn.setAttribute('aria-pressed', ativo ? 'true' : 'false');
      btn.className = ativo
        ? 'min-h-11 min-w-11 rounded-full px-2 text-xs font-semibold transition bg-accent text-white'
        : 'min-h-11 min-w-11 rounded-full px-2 text-xs font-semibold transition text-mist hover:text-white';
    });
  }

  function pintarReviews() {
    if (location.pathname.indexOf('/start/trick') < 0) return;
    var lista = REVIEWS[langAtual()] || REVIEWS.en;
    $all('p.font-semibold').forEach(function (nomeEl) {
      var nome = (nomeEl.textContent || '').trim();
      var review = lista.filter(function (r) { return r.name === nome; })[0];
      if (!review) return;
      var linha = nomeEl.parentNode;
      var badge = linha && linha.querySelector('span.rounded-full');
      if (badge) badge.textContent = review.days;
      var body = linha && linha.nextElementSibling;
      if (body && body.tagName === 'P') body.textContent = review.text;
    });
  }

  function traduzirItemPagina() {
    var rota = rotaDiscover();
    if (!rota || !rota.slug) return;
    var item = acharItem(rota.categoria, rota.slug);
    if (!item) return;
    var h1 = document.querySelector('article h1, h1.font-display');
    if (h1) h1.textContent = loc(item.title);
    var intro = document.querySelector('article > p.text-mist, article p.text-sm.leading-6.text-mist');
    if (intro) intro.textContent = loc(item.text);
    var tag = document.querySelector('article p.text-xs.uppercase');
    if (tag) tag.textContent = t('tag.' + item.tag);
    var corpo = document.querySelector('article section.app-card.p-5.text-sm');
    if (corpo && item.body) {
      var paras = loc(item.body) || item.body.en || [];
      corpo.innerHTML = paras.map(function (p, i) {
        return '<p' + (i ? ' class="mt-3"' : '') + '>' + p + '</p>';
      }).join('');
    }
    if (item.nutrition) {
      var linhas = $all('article dl div');
      item.nutrition.forEach(function (row, i) {
        if (!linhas[i]) return;
        var dt = linhas[i].querySelector('dt');
        var dd = linhas[i].querySelector('dd');
        if (dt) dt.textContent = loc(row.label);
        if (dd) dd.textContent = loc(row.value);
      });
    }
    $all('article a.text-cyan').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var m = href.match(/\/discover\/recipes\/([^/]+)/);
      if (!m) return;
      var receita = acharItem('recipes', m[1]);
      if (receita) a.textContent = loc(receita.title);
    });
    pintarSalvo();
  }

  function traduzirCategoria() {
    var rota = rotaDiscover();
    if (!rota || rota.slug) return;
    var categoria = categoriaPorSlug(rota.categoria);
    if (!categoria) return;
    $all('a[href*="/start/discover/' + rota.categoria + '/"]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var m = href.match(/\/discover\/[^/]+\/([^/]+)\/?$/);
      if (!m) return;
      var item = acharItem(rota.categoria, m[1]);
      if (!item) return;
      var h2 = a.querySelector('h2');
      var texto = a.querySelector('p.line-clamp-2, p.text-sm.text-mist');
      var tag = a.querySelector('p.text-xs');
      var img = a.querySelector('img');
      if (h2) h2.textContent = loc(item.title);
      if (texto) texto.textContent = loc(item.text);
      if (tag) tag.textContent = t('tag.' + item.tag);
      if (img) img.setAttribute('alt', loc(item.title));
    });
  }

  function traduzirPrograma() {
    var slug = slugPrograma();
    if (!slug || !CONTEUDO.programas[slug]) return;
    var dias = CONTEUDO.programas[slug].days || [];
    var mDia = location.pathname.match(/\/days\/(\d+)/);
    if (mDia) {
      var dia = dias[Number(mDia[1]) - 1];
      var h1 = document.querySelector('article h1, h1.font-display');
      if (dia && h1) h1.textContent = loc(dia.title);
      return;
    }
    $all('section.app-card.flex.items-center h3').forEach(function (h3, i) {
      if (dias[i]) h3.textContent = loc(dias[i].title);
    });
    $all('h2.font-display').forEach(function (h2) {
      var texto = (h2.textContent || '').trim();
      dias.forEach(function (dia) {
        if (!dia.week) return;
        if (texto.indexOf(dia.week.en) >= 0 || texto.indexOf(dia.week.pt) >= 0 || texto.indexOf(dia.week.es) >= 0) {
          h2.textContent = loc(dia.week);
        }
      });
    });
  }

  function pintarLeituraDiaria() {
    if (page !== 'home') return;
    var pool = [];
    (CONTEUDO.categorias || []).forEach(function (c) {
      (c.items || []).forEach(function (item) { pool.push({ c: c, i: item }); });
    });
    if (!pool.length) return;
    var daily = pool[Math.floor(Date.now() / 86400000) % pool.length];
    var link = $all('a.block').filter(function (a) {
      return /Daily read|Leitura do dia|Lectura del día/i.test(a.textContent || '');
    })[0];
    if (!link) return;
    link.setAttribute('href', '/vireon-en/start/discover/' + daily.c.slug + '/' + daily.i.slug + '/');
    var tag = link.querySelector('p.text-cyan');
    var h2 = link.querySelector('h2');
    var p = link.querySelector('p.text-mist');
    if (tag) tag.textContent = t('home.read.tag');
    if (h2) h2.textContent = loc(daily.i.title);
    if (p) p.textContent = loc(daily.i.text);
  }

  function pintarSalvo() {
    var rota = rotaDiscover();
    if (!rota || !rota.slug) return;
    var btn = $('button.app-btn-ghost');
    if (!btn) return;
    var id = rota.categoria + '/' + rota.slug;
    var salvo = ler(SAVED_KEY, []).indexOf(id) >= 0;
    btn.setAttribute('aria-pressed', salvo ? 'true' : 'false');
    btn.textContent = salvo ? t('discover.saved') : t('discover.save');
  }

  function aplicarIdioma() {
    traduzirNo(document.body);
    marcarIdioma();
    if (page === 'login') {
      var formCopy = LOGIN_FORM[langAtual()];
      var p = document.querySelector('section.app-card > p');
      var h1 = document.querySelector('section.app-card h1');
      var label = document.querySelector('form label span');
      var cta = document.getElementById('loginBtn');
      var admin = document.querySelector('form a');
      if (p) p.textContent = LOGIN_COPY[langAtual()];
      if (h1) h1.textContent = formCopy.title;
      if (label) label.textContent = formCopy.label;
      if (cta) cta.textContent = formCopy.cta;
      if (admin) admin.textContent = formCopy.admin;
    }
    pintarReviews();
    traduzirItemPagina();
    traduzirCategoria();
    traduzirPrograma();
    pintarLeituraDiaria();
    pintarSalvos();
    pintarProgresso();
  }

  function ligarIdioma() {
    $all('[role="group"] button').forEach(function (btn) {
      var codigo = (btn.textContent || '').trim().toLowerCase();
      if (codigo !== 'en' && codigo !== 'pt' && codigo !== 'es') return;
      btn.addEventListener('click', function () {
        try { localStorage.setItem(LANG_KEY, codigo); } catch (e) {}
        aplicarIdioma();
      });
    });
    aplicarIdioma();
  }

  function ligarFaq() {
    $all('button[aria-expanded]').forEach(function (btn) {
      if (btn.closest('[role="group"]')) return;
      btn.addEventListener('click', function () {
        var aberto = btn.getAttribute('aria-expanded') === 'true';
        var card = btn.parentNode;
        $all('button[aria-expanded]', card.parentNode || document).forEach(function (outro) {
          if (outro === btn) return;
          outro.setAttribute('aria-expanded', 'false');
          var extra = outro.parentNode && outro.parentNode.querySelector('[data-faq-a]');
          if (extra) extra.remove();
        });
        var existente = card.querySelector('[data-faq-a]');
        if (aberto) {
          btn.setAttribute('aria-expanded', 'false');
          if (existente) existente.remove();
          return;
        }
        btn.setAttribute('aria-expanded', 'true');
        var pergunta = ((btn.querySelector('span') || btn).textContent || '').trim();
        var n = 0;
        for (var i = 1; i <= 8; i++) {
          if (t('trick.faq.' + i + '.q') === pergunta || (DICT.en['trick.faq.' + i + '.q'] === pergunta)) n = i;
        }
        var resposta = n ? t('trick.faq.' + n + '.a') : '';
        if (!resposta) return;
        var p = document.createElement('p');
        p.setAttribute('data-faq-a', '1');
        p.className = 'mt-3 text-sm leading-6 text-mist';
        p.textContent = resposta;
        card.appendChild(p);
      });
    });
  }

  function doseDe(peso, idade, nivel) {
    var grams = (peso / 10) * 0.5;
    if (idade > 60) grams *= 0.8;
    else if (idade < 25) grams *= 0.9;
    if (nivel === 'beginner') grams *= 0.75;
    else if (nivel === 'intermediate') grams *= 0.9;
    var rounded = Math.round(grams * 10) / 10;
    var spoons = rounded / 4.5;
    var spoon = spoons < 0.5 ? 'trick.spoon.quarter'
      : spoons < 0.75 ? 'trick.spoon.half'
        : spoons < 1.25 ? 'trick.spoon.one'
          : spoons < 1.75 ? 'trick.spoon.oneHalf'
            : 'trick.spoon.two';
    return {
      grams: rounded,
      waterMl: Math.round(Math.max(250, rounded * 100)),
      lemon: rounded > 3 ? 'trick.lemon.half' : 'trick.lemon.third',
      spoon: spoon,
    };
  }

  function ligarCalculadora() {
    var form = $('form');
    if (!form || !/Calculate my dose|Calcular|Calcular mi dosis/i.test(document.body.textContent || '')) return;
    var inputs = $all('input.app-input', form);
    var select = $('select.app-input', form);
    if (inputs.length < 2) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var peso = Number(inputs[0].value);
      var idade = Number(inputs[1].value);
      var nivel = (select && select.value) || 'beginner';
      var antigo = document.getElementById('doseResult');
      if (antigo) antigo.remove();
      $all('[data-dose-err]').forEach(function (el) { el.remove(); });
      var erros = [];
      if (!inputs[0].value.trim() || !isFinite(peso) || peso < 40 || peso > 150) erros.push([inputs[0], t('trick.err.weight')]);
      if (!inputs[1].value.trim() || !isFinite(idade) || idade < 18 || idade > 80) erros.push([inputs[1], t('trick.err.age')]);
      if (erros.length) {
        erros.forEach(function (par) {
          var span = document.createElement('span');
          span.setAttribute('data-dose-err', '1');
          span.setAttribute('role', 'alert');
          span.className = 'mt-1 block text-xs text-danger';
          span.textContent = par[1];
          par[0].parentNode.appendChild(span);
        });
        return;
      }
      var dose = doseDe(peso, idade, nivel);
      var box = document.createElement('div');
      box.id = 'doseResult';
      box.setAttribute('role', 'region');
      box.className = 'mt-4 rounded-2xl border border-cyan/20 bg-cyan/5 p-4';
      box.innerHTML =
        '<p class="text-center text-xs font-semibold uppercase tracking-[0.14em] text-mist">' + t('trick.result.tag') + '</p>' +
        '<div class="mt-3 grid grid-cols-3 gap-2">' +
        '<div class="rounded-2xl bg-night p-3 text-center"><p class="font-display text-2xl text-cyan">' + dose.grams + ' g</p><p class="mt-1 text-xs text-faint">' + t('trick.result.soda') + '</p><p class="text-xs text-cyan">' + t(dose.spoon) + '</p></div>' +
        '<div class="rounded-2xl bg-night p-3 text-center"><p class="font-display text-2xl">' + dose.waterMl + ' ml</p><p class="mt-1 text-xs text-faint">' + t('trick.result.water') + '</p><p class="text-xs text-mist">' + t('trick.result.glass') + '</p></div>' +
        '<div class="rounded-2xl bg-night p-3 text-center"><p class="text-2xl" aria-hidden="true">🍋</p><p class="mt-1 text-xs text-faint">' + t('trick.result.lemon') + '</p><p class="text-xs text-mist">' + t(dose.lemon) + '</p></div>' +
        '</div><p class="mt-3 text-center text-xs text-mist">' + t('trick.timing') + '</p>';
      form.parentNode.appendChild(box);
      var passos = $all('section.space-y-2 .app-card p.text-mist');
      if (passos[0]) passos[0].textContent = t('trick.step.1.body', { ml: dose.waterMl });
      if (passos[1]) passos[1].textContent = t('trick.step.2.body', { spoon: t(dose.spoon), grams: dose.grams });
      if (passos[2]) passos[2].textContent = t('trick.step.3.body', { lemon: t(dose.lemon) });
    });
  }

  function habitosHoje() {
    var todos = ler(HABITS_KEY, {});
    return todos[hoje()] || [];
  }

  function diasAtivos() {
    var ativos = {};
    var habitos = ler(HABITS_KEY, {});
    Object.keys(habitos).forEach(function (dia) { if ((habitos[dia] || []).length) ativos[dia] = 1; });
    var tarefas = ler(TASKS_KEY, {});
    Object.keys(tarefas).forEach(function (id) {
      var at = tarefas[id] && tarefas[id].at;
      if (at) ativos[chaveDia(at)] = 1;
    });
    var dias = ler(DAYS_KEY, {});
    Object.keys(dias).forEach(function (id) {
      if (dias[id]) ativos[chaveDia(dias[id])] = 1;
    });
    return ativos;
  }

  function totalRegistrado() {
    var habitos = ler(HABITS_KEY, {});
    var total = 0;
    Object.keys(habitos).forEach(function (dia) { total += (habitos[dia] || []).length; });
    total += Object.keys(ler(TASKS_KEY, {})).length;
    return total;
  }

  function pintarAnel(percent) {
    var anel = document.querySelector('svg[viewBox="0 0 120 120"]');
    if (!anel) return;
    var circulos = anel.querySelectorAll('circle');
    if (circulos[1]) {
      circulos[1].setAttribute('stroke-dasharray', String(RING));
      circulos[1].setAttribute('stroke-dashoffset', String(RING * (1 - percent / 100)));
    }
    var label = anel.parentNode && anel.parentNode.querySelector('span.font-display');
    if (label) label.textContent = Math.round(percent) + '%';
  }

  function pintarProgresso() {
    if (page !== 'progress') return;
    var slug = '';
    try { slug = localStorage.getItem(PROGRAM_KEY) || ''; } catch (e) {}
    var totalDias = slug === '7-day-starter' ? 7 : 30;
    var feitos = 0;
    var dias = ler(DAYS_KEY, {});
    if (slug) {
      Object.keys(dias).forEach(function (id) { if (id.indexOf(slug + ':') === 0) feitos++; });
    }
    var percent = slug ? Math.round((feitos / totalDias) * 100) : 0;
    pintarAnel(percent);
    var tag = document.querySelector('.app-card .text-cyan');
    var titulo = document.querySelector('.app-card h2');
    var sub = document.querySelector('.app-card p.text-mist');
    var abrir = document.querySelector('.app-card a.text-cyan');
    if (slug) {
      if (tag) tag.textContent = t('progress.current');
      if (titulo) titulo.textContent = t(slug === '7-day-starter' ? 'programs.1.title' : 'programs.2.title');
      if (sub) sub.textContent = t('progress.ofDays', { done: feitos, total: totalDias });
      if (abrir) {
        abrir.textContent = t('home.focus.open');
        abrir.setAttribute('href', '/vireon-en/start/programs/' + slug + '/');
      }
    }
    var atividades = $all('section.app-card p.font-display.text-3xl');
    var recorded = totalRegistrado();
    if (atividades[0]) atividades[0].textContent = String(recorded);
    var last28 = [];
    for (var i = 27; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      last28.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
    }
    var ativos = diasAtivos();
    if (atividades[1]) atividades[1].textContent = String(last28.filter(function (k) { return ativos[k]; }).length);
    if (atividades[2]) atividades[2].textContent = String(slug && feitos === totalDias ? 1 : 0);

    var semana = document.querySelector('[aria-label="Weekly activity"], [aria-label="' + t('progress.weekly') + '"]');
    if (semana) {
      var locale = langAtual() === 'pt' ? 'pt-BR' : langAtual() === 'es' ? 'es' : 'en';
      var tarefas = ler(TASKS_KEY, {});
      var habitos = ler(HABITS_KEY, {});
      var counts = [];
      var cols = $all(':scope > div', semana);
      for (var w = 0; w < 7; w++) {
        var wd = new Date();
        wd.setDate(wd.getDate() - (6 - w));
        var key = wd.getFullYear() + '-' + String(wd.getMonth() + 1).padStart(2, '0') + '-' + String(wd.getDate()).padStart(2, '0');
        var n = (habitos[key] || []).length;
        Object.keys(tarefas).forEach(function (id) {
          if (tarefas[id] && chaveDia(tarefas[id].at) === key) n++;
        });
        counts.push({ key: key, n: n, weekday: wd.toLocaleDateString(locale, { weekday: 'narrow' }) });
      }
      var peak = Math.max.apply(null, [1].concat(counts.map(function (c) { return c.n; })));
      cols.forEach(function (col, idx) {
        var info = counts[idx];
        if (!info) return;
        var barra = col.querySelector('.bg-cyan\\/80, .rounded-t-lg');
        var nums = col.querySelectorAll('p');
        if (barra) barra.style.height = Math.max(6, (info.n / peak) * 100) + '%';
        if (nums[0]) nums[0].textContent = info.weekday;
        if (nums[1]) nums[1].textContent = String(info.n);
      });
    }

    var calendario = document.querySelector('[aria-label="Activity calendar"], [aria-label="' + t('progress.calendarActivity') + '"]');
    if (calendario) {
      calendario.innerHTML = last28.map(function (key) {
        var logged = Boolean(ativos[key]);
        var today = key === hoje();
        var cls = logged ? 'bg-ok/20 text-ok' : today ? 'bg-cyan/15 text-cyan' : 'bg-white/5 text-faint';
        return '<div title="' + key + '" class="grid h-10 place-items-center rounded-xl text-xs ' + cls + '">' + Number(key.slice(8)) + '</div>';
      }).join('');
    }

    var leitura = $all('section.app-card').filter(function (sec) {
      return /Reading history|Histórico de leitura|Historial de lectura/i.test(sec.textContent || '');
    })[0];
    if (leitura) {
      var reads = ler(READS_KEY, []);
      var h2 = leitura.querySelector('h2');
      leitura.innerHTML = '';
      if (h2) leitura.appendChild(h2);
      else {
        h2 = document.createElement('h2');
        h2.className = 'font-display text-xl';
        h2.textContent = t('progress.reading');
        leitura.appendChild(h2);
      }
      if (!reads.length) {
        var vazio = document.createElement('p');
        vazio.className = 'mt-3 text-sm text-mist';
        vazio.textContent = t('progress.readingText');
        leitura.appendChild(vazio);
      } else {
        var ul = document.createElement('ul');
        ul.className = 'mt-3 space-y-2 text-sm';
        reads.forEach(function (entry) {
          var item = acharItem(entry.module, entry.slug);
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '/vireon-en/start/discover/' + entry.module + '/' + entry.slug + '/';
          a.className = 'text-cyan';
          a.textContent = item ? loc(item.title) : entry.title;
          li.appendChild(a);
          ul.appendChild(li);
        });
        leitura.appendChild(ul);
      }
    }

    var salvos = $all('section.app-card').filter(function (sec) {
      var h = sec.querySelector('h2');
      return h && /^(Saved|Salvo|Salvos|Guardados)$/i.test((h.textContent || '').trim());
    })[0];
    if (salvos) {
      var ids = ler(SAVED_KEY, []);
      var hs = salvos.querySelector('h2');
      salvos.innerHTML = '';
      if (hs) salvos.appendChild(hs);
      if (!ids.length) {
        var p = document.createElement('p');
        p.className = 'mt-3 text-sm text-mist';
        p.textContent = t('progress.savedText');
        salvos.appendChild(p);
      } else {
        var lista = document.createElement('ul');
        lista.className = 'mt-3 space-y-2 text-sm';
        ids.forEach(function (id) {
          var partes = id.split('/');
          var item = acharItem(partes[0], partes[1]);
          if (!item) return;
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '/vireon-en/start/discover/' + partes[0] + '/' + partes[1] + '/';
          a.className = 'text-cyan';
          a.textContent = loc(item.title);
          li.appendChild(a);
          lista.appendChild(li);
        });
        salvos.appendChild(lista);
      }
    }

    var vazioAtiv = $all('section.app-card').filter(function (sec) {
      return /No activity yet|Nenhuma atividade|Sin actividad/i.test(sec.textContent || '');
    })[0];
    if (vazioAtiv) vazioAtiv.hidden = recorded > 0;
  }

  function pintarHabitos() {
    var lista = habitosHoje();
    $all('button[aria-pressed]').filter(function (btn) { return btn.querySelector('span[aria-hidden="true"]'); }).forEach(function (btn, idx) {
      var chave = HABIT_KEYS[idx] || String(idx);
      var ativo = lista.indexOf(chave) >= 0;
      btn.setAttribute('aria-pressed', ativo ? 'true' : 'false');
      var marca = btn.querySelector('span[aria-hidden="true"]');
      marca.className = 'grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ' + (ativo ? 'bg-ok text-ink-950' : 'border border-white/20');
      marca.textContent = ativo ? '✓' : '';
    });
    pintarProgresso();
  }

  function ligarHabitos() {
    if (page !== 'progress') return;
    $all('button[aria-pressed]').filter(function (btn) { return btn.querySelector('span[aria-hidden="true"]'); }).forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        var chave = HABIT_KEYS[idx] || String(idx);
        var todos = ler(HABITS_KEY, {});
        var lista = todos[hoje()] || [];
        todos[hoje()] = lista.indexOf(chave) >= 0 ? lista.filter(function (k) { return k !== chave; }) : lista.concat([chave]);
        gravar(HABITS_KEY, todos);
        pintarHabitos();
      });
    });
    pintarHabitos();
  }

  function buscaHub(termo) {
    var lang = langAtual();
    var achados = [];
    (CONTEUDO.categorias || []).forEach(function (c) {
      (c.items || []).forEach(function (item) {
        var blob = (loc(item.title) + ' ' + loc(item.text)).toLowerCase();
        if (blob.indexOf(termo) >= 0) achados.push({ categoria: c.slug, slug: item.slug, title: loc(item.title) });
      });
    });
    return achados;
  }

  function ligarDiscover() {
    var input = $('input.app-input');
    if (!input) return;
    if (page === 'discover') {
      var grade = input.parentNode.querySelector('.grid');
      var caixa = document.createElement('section');
      caixa.className = 'app-card space-y-2 p-4 text-sm';
      caixa.hidden = true;
      input.parentNode.insertBefore(caixa, grade);
      input.addEventListener('input', function () {
        var termo = (input.value || '').trim().toLowerCase();
        caixa.innerHTML = '';
        if (!termo) { caixa.hidden = true; return; }
        caixa.hidden = false;
        var achados = buscaHub(termo);
        if (!achados.length) {
          caixa.innerHTML = '<p class="text-mist">' + t('discover.noMatch') + '</p>';
          return;
        }
        achados.forEach(function (item) {
          var link = document.createElement('a');
          link.href = '/vireon-en/start/discover/' + item.categoria + '/' + item.slug + '/';
          link.className = 'block text-cyan';
          link.textContent = item.title;
          caixa.appendChild(link);
        });
      });
      return;
    }
    var rota = rotaDiscover();
    if (!rota || rota.slug) return;
    var categoria = categoriaPorSlug(rota.categoria);
    if (!categoria) return;
    var botoes = $all('div.overflow-x-auto button');
    function filtrar() {
      var termo = (input.value || '').trim().toLowerCase();
      $all('a[href*="/start/discover/' + rota.categoria + '/"]').forEach(function (a) {
        var href = a.getAttribute('href') || '';
        var m = href.match(/\/discover\/[^/]+\/([^/]+)\/?$/);
        if (!m) return;
        var item = acharItem(rota.categoria, m[1]);
        var okTag = tagCategoria === 'all' || (item && item.tag === tagCategoria);
        var blob = item ? (loc(item.title) + ' ' + loc(item.text)).toLowerCase() : (a.textContent || '').toLowerCase();
        var okBusca = !termo || blob.indexOf(termo) >= 0;
        a.style.display = okTag && okBusca ? '' : 'none';
      });
    }
    botoes.forEach(function (btn, i) {
      var chave = categoria.tags[i];
      if (!chave) return;
      btn.addEventListener('click', function () {
        tagCategoria = chave;
        botoes.forEach(function (outro, j) {
          var ativo = categoria.tags[j] === tagCategoria;
          outro.setAttribute('aria-pressed', ativo ? 'true' : 'false');
          outro.className = 'shrink-0 rounded-full px-3 py-2 text-sm ' + (ativo ? 'bg-accent text-white' : 'border border-white/10 text-mist');
        });
        filtrar();
      });
    });
    input.addEventListener('input', filtrar);
  }

  function ligarSalvar() {
    var rota = rotaDiscover();
    if (!rota || !rota.slug) return;
    var item = acharItem(rota.categoria, rota.slug);
    if (item) {
      var reads = ler(READS_KEY, []).filter(function (entry) {
        return !(entry.module === rota.categoria && entry.slug === rota.slug);
      });
      reads.unshift({ title: loc(item.title), module: rota.categoria, slug: rota.slug, at: new Date().toISOString() });
      gravar(READS_KEY, reads.slice(0, 12));
    }
    var btn = $('button.app-btn-ghost');
    if (!btn) return;
    pintarSalvo();
    btn.addEventListener('click', function () {
      var id = rota.categoria + '/' + rota.slug;
      var atual = ler(SAVED_KEY, []);
      var next = atual.indexOf(id) >= 0 ? atual.filter(function (x) { return x !== id; }) : atual.concat([id]);
      gravar(SAVED_KEY, next);
      pintarSalvo();
    });
  }

  function pintarSalvos() {
    if (page !== 'saved') return;
    var wrap = document.querySelector('main .space-y-4');
    if (!wrap) return;
    var ids = ler(SAVED_KEY, []);
    var h1 = wrap.querySelector('h1');
    wrap.innerHTML = '';
    if (h1) wrap.appendChild(h1);
    else {
      h1 = document.createElement('h1');
      h1.className = 'font-display text-3xl';
      h1.textContent = t('profile.saved');
      wrap.appendChild(h1);
    }
    if (!ids.length) {
      wrap.insertAdjacentHTML('beforeend',
        '<section class="app-card p-5"><p class="font-display text-xl">' + t('saved.empty') + '</p>' +
        '<p class="mt-2 text-sm leading-6 text-mist">' + t('saved.emptyText') + '</p>' +
        '<a class="app-btn mt-4" href="/vireon-en/start/discover/">' + t('discover.title') + '</a></section>');
      return;
    }
    var sec = document.createElement('section');
    sec.className = 'app-card divide-y divide-white/5';
    ids.forEach(function (id) {
      var partes = id.split('/');
      var item = acharItem(partes[0], partes[1]);
      if (!item) return;
      var a = document.createElement('a');
      a.href = '/vireon-en/start/discover/' + partes[0] + '/' + partes[1] + '/';
      a.className = 'block px-5 py-4 hover:bg-white/5';
      a.innerHTML = '<p class="text-[10px] font-bold uppercase tracking-[0.14em] text-faint">' + t('tag.' + item.tag) + '</p>' +
        '<p class="mt-1 text-sm font-semibold">' + loc(item.title) + '</p>';
      sec.appendChild(a);
    });
    wrap.appendChild(sec);
  }

  function slugPrograma() {
    var m = location.pathname.match(/\/start\/programs\/([^/]+)/);
    return m ? m[1] : '';
  }

  function ligarPrograma() {
    var slug = slugPrograma();
    if (!slug || slug === '_') return;
    var start = $all('button').filter(function (b) { return /start program|iniciar programa/i.test(b.textContent || ''); })[0];
    var enrolled = false;
    try { enrolled = localStorage.getItem(PROGRAM_KEY) === slug; } catch (e) {}
    function pintarDias() {
      var dias = ler(DAYS_KEY, {});
      var cards = $all('section.app-card.flex.items-center');
      var feitos = 0;
      cards.forEach(function (card, i) {
        var n = i + 1;
        var id = slug + ':' + n;
        var completo = Boolean(dias[id]);
        if (completo) feitos++;
        var marca = card.querySelector('span.shrink-0');
        var wrap = card.parentNode;
        if (completo && marca) { marca.textContent = t('programs.complete'); marca.className = 'shrink-0 text-sm text-ok'; }
        if (!enrolled) return;
        var atual = 1;
        cards.forEach(function (outro, j) {
          if (dias[slug + ':' + (j + 1)]) atual = j + 2;
        });
        var locked = !completo && n > atual;
        if (locked && marca) { marca.textContent = t('programs.locked'); marca.className = 'shrink-0 text-sm text-faint'; }
        if (!completo && n === atual && marca) { marca.textContent = t('programs.current'); marca.className = 'shrink-0 text-sm text-cyan'; }
        if (locked) return;
        if (wrap.tagName !== 'A') {
          var a = document.createElement('a');
          a.href = '/vireon-en/start/programs/' + slug + '/days/' + n + '/';
          wrap.insertBefore(a, card);
          a.appendChild(card);
        }
      });
      if (start && enrolled) {
        var p = document.createElement('p');
        p.className = 'text-sm text-ok';
        p.textContent = t('programs.percentDone', { percent: Math.round((feitos / Math.max(cards.length, 1)) * 100) });
        start.replaceWith(p);
        start = null;
      }
    }
    if (start) {
      start.addEventListener('click', function () {
        try { localStorage.setItem(PROGRAM_KEY, slug); } catch (e) {}
        enrolled = true;
        pintarDias();
      });
    }
    pintarDias();
    traduzirPrograma();
  }

  function ligarDia() {
    var m = location.pathname.match(/\/start\/programs\/([^/]+)\/days\/(\d+)/);
    if (!m) return;
    var id = m[1] + ':' + m[2];
    var btn = $all('button.app-btn').filter(function (b) { return /mark as completed|marcar como/i.test(b.textContent || ''); })[0];
    var dias = ler(DAYS_KEY, {});
    if (btn && dias[id]) {
      btn.disabled = true;
      btn.textContent = t('programs.completed');
    }
    if (btn) {
      btn.addEventListener('click', function () {
        var atual = ler(DAYS_KEY, {});
        atual[id] = new Date().toISOString();
        gravar(DAYS_KEY, atual);
        btn.disabled = true;
        btn.textContent = t('programs.completed');
      });
    }
    $all('input[type="checkbox"]').forEach(function (box, i) {
      var chave = id + ':' + i;
      var tarefas = ler(TASKS_KEY, {});
      box.checked = Boolean(tarefas[chave]);
      box.addEventListener('change', function () {
        var atual = ler(TASKS_KEY, {});
        if (box.checked) atual[chave] = { at: new Date().toISOString() };
        else delete atual[chave];
        gravar(TASKS_KEY, atual);
      });
    });
  }

  function ligarKegel() {
    if (page !== 'kegel' && location.pathname.indexOf('/start/trick/kegel') < 0) return;
    var niveis = $all('button.app-card');
    var start = $all('button.app-btn').filter(function (b) { return /start session|stop|iniciar|parar/i.test(b.textContent || ''); })[0];
    if (!start || niveis.length < 3) return;
    var nivel = 0;
    var running = false;
    var left = 0;
    var phase = 'hold';
    var rep = 0;
    var timer = null;
    var painel = start.parentNode;
    var relogio = painel.querySelector('.font-display');
    function cfg() { return KEGEL[nivel]; }
    function pintar() {
      if (relogio) relogio.textContent = left + 's';
      start.textContent = running ? t('trick.kegel.stop') : t('trick.kegel.start');
    }
    niveis.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        nivel = i;
        running = false;
        left = 0;
        if (timer) clearInterval(timer);
        niveis.forEach(function (outro, j) {
          outro.setAttribute('aria-pressed', j === i ? 'true' : 'false');
          outro.className = 'app-card block w-full p-4 text-left transition ' + (j === i ? 'border-cyan/50' : 'hover:border-white/20');
        });
        pintar();
      });
    });
    start.addEventListener('click', function () {
      if (running) {
        running = false;
        left = 0;
        if (timer) clearInterval(timer);
        pintar();
        return;
      }
      running = true;
      rep = 0;
      phase = 'hold';
      left = cfg().hold;
      pintar();
      timer = setInterval(function () {
        if (left > 1) { left -= 1; pintar(); return; }
        if (phase === 'hold') {
          phase = 'rest';
          rep += 1;
          left = cfg().rest;
        } else {
          phase = 'hold';
          left = cfg().hold;
        }
        if (rep >= cfg().reps) {
          running = false;
          left = 0;
          clearInterval(timer);
        }
        pintar();
      }, 1000);
    });
  }

  function ligarPerfil(eu) {
    var nome = document.getElementById('perfilNome');
    var email = document.getElementById('perfilEmail');
    var acesso = document.getElementById('perfilAcesso');
    var salvo = ler(PROFILE_KEY, {});
    var mostrado = salvo.first || eu.nome || String(eu.email || '').split('@')[0] || 'Member';
    if (nome) nome.textContent = mostrado;
    if (email) email.textContent = eu.email || '';
    if (acesso) {
      var locale = langAtual() === 'pt' ? 'pt-BR' : langAtual() === 'es' ? 'es-ES' : 'en-US';
      acesso.textContent = t('profile.access', { date: new Date().toLocaleDateString(locale) });
    }
    var h1 = document.querySelector('h1');
    if (h1 && /^Member$/.test((h1.textContent || '').trim())) h1.textContent = mostrado;
  }

  function ligarSettings(eu) {
    if (page !== 'settings') return;
    var form = $('form');
    if (!form) return;
    var inputs = $all('input:not([type="checkbox"])', form);
    var salvo = ler(PROFILE_KEY, {});
    if (inputs[0] && !inputs[0].value) inputs[0].value = salvo.first || eu.nome || '';
    if (inputs[1] && !inputs[1].value) inputs[1].value = salvo.last || '';
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      gravar(PROFILE_KEY, { first: inputs[0] ? inputs[0].value : '', last: inputs[1] ? inputs[1].value : '' });
    });
  }

  function iniciarMembro(eu) {
    ligarFaq();
    ligarCalculadora();
    ligarHabitos();
    ligarDiscover();
    ligarSalvar();
    ligarPrograma();
    ligarDia();
    ligarKegel();
    ligarPerfil(eu);
    ligarSettings(eu);
    pintarSalvos();
    pintarProgresso();
    pintarLeituraDiaria();
  }

  ligarIdioma();
  if (membro && window.CCMembro) {
    window.CCMembro.exigir().then(function (eu) {
      if (!eu) return;
      iniciarMembro(eu);
      aplicarIdioma();
    });
  }
})();
