(function () {
  'use strict';

  var page = document.body.getAttribute('data-recovery-page') || 'instagram';
  var MARCAS = { instagram: 'LoveTrack', gram: 'LoveTrack', zap: 'LoveTrack', whatsapp: 'LoveTrack', vireon: 'Vireon Max' };
  var nomeMarca = MARCAS[page] || 'LoveTrack';
  var qs = new URLSearchParams(location.search);

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function setLs(k, v) { try { if (v) localStorage.setItem(k, v); } catch (e) {} }

  var email = (qs.get('email') || qs.get('e') || '').trim();
  if (!/^[^@\s%{}]+@[^@\s%{}]+\.[a-z]{2,}$/i.test(email)) email = '';
  if (email) setLs('cc_lead_email', email); else email = ls('cc_lead_email');
  if (email) setLs('cc_email', email);

  var user = (qs.get('u') || qs.get('username') || ls('cc_lead_alvo') || '').replace(/^@+/, '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30);
  var ehVireon = page === 'vireon';

  var modo = qs.get('m') || 'report';
  var n = parseInt(qs.get('n') || '0', 10) || 0;
  var cat = qs.get('c') || '';
  var desconto = modo === 'offer' || modo === 'last' || n === 3 || n === 4;

  var cfg;
  if (ehVireon) {
    cfg = (modo === 'retry' || cat === 'sale_cancelled')
      ? { badge: 'Payment declined', cls: 'warn', titulo: 'Your payment did not go through',
          sub: 'Your bank declined the payment, so nothing was charged. Your protocol is saved and you can finish in 30 seconds.', botao: 'Try again', dicas: true }
      : (desconto
        ? { badge: 'Last chance', cls: 'warn', titulo: 'Your protocol is still waiting', sub: 'Your personalized Vireon protocol is still reserved for you. Finish now to unlock it.', botao: 'Unlock my protocol' }
        : { badge: 'Protocol ready', cls: '', titulo: 'Your protocol is ready',
            sub: 'Your personalized Vireon protocol is saved but still locked. Unlock it to get instant access.', botao: 'Unlock my protocol' });
  } else if (modo === 'retry' || cat === 'sale_cancelled') {
    cfg = { badge: 'Payment declined', cls: 'warn', titulo: 'Your payment did not go through',
      sub: 'Your bank declined the payment, so nothing was charged. Your analysis is saved and you can finish in 30 seconds.', botao: 'Try again', dicas: true };
  } else if (desconto) {
    cfg = { badge: 'Special price today', cls: 'ok', titulo: 'Your report at a special price',
      sub: 'We unlocked a private discount so you can see everything the analysis found. Same report, instant access.', botao: 'Unlock at a special price' };
  } else if (cat === 'funnel_abandon' || cat === 'price_abandon' || modo === 'rec') {
    cfg = { badge: 'Your analysis is saved', cls: '', titulo: 'Your report is ready',
      sub: 'The analysis finished and found activity worth looking at. Your results are saved, but still locked.', botao: 'Unlock my report' };
  } else {
    cfg = { badge: 'Checkout still open', cls: '', titulo: 'You were one click away',
      sub: 'You reached the checkout but did not finish. Your analysis is saved — finish now and the full report opens instantly.', botao: 'Finish my access' };
  }

  var yr = document.getElementById('recYear');
  if (yr) yr.textContent = new Date().getFullYear();
  var b = document.getElementById('recBadgeTxt');
  if (b) b.textContent = cfg.badge;
  var badge = document.getElementById('recBadge');
  if (badge && cfg.cls) badge.classList.add(cfg.cls);
  var t = document.getElementById('recTitle');
  if (t) t.textContent = cfg.titulo;
  var s = document.getElementById('recSub');
  if (s) s.textContent = cfg.sub;
  if (cfg.dicas) {
    var tips = document.getElementById('recTips');
    if (tips) tips.style.display = '';
  }
  if (user && !ehVireon) {
    var h = document.getElementById('recHandle');
    if (h) h.textContent = '@' + user;
    var av = document.getElementById('recAvLetter');
    if (av) av.textContent = user.charAt(0).toUpperCase();
  }
  // Plano e preço por funil (normal / desconto), espelhando os checkouts do catálogo
  var PLANO = {
    instagram: { normal: { plano: 'basic', preco: '$37' }, off: { plano: 'front27', preco: '$27' } },
    gram: { normal: { plano: 'basic', preco: '$47' }, off: { plano: 'backredirect', preco: '$39' } },
    zap: { normal: { plano: 'complete', preco: '$47' }, off: { plano: 'backredirect', preco: '$37' } },
    whatsapp: { normal: { plano: 'complete', preco: '$47' }, off: { plano: 'front27', preco: '$27' } },
    vireon: { normal: { plano: 'complete', preco: '$23' }, off: { plano: 'essential', preco: '$14.90' } }
  }[page] || { normal: { plano: 'complete', preco: '$47' }, off: { plano: 'basic', preco: '$37' } };
  var escolhido = desconto ? PLANO.off : PLANO.normal;
  document.querySelectorAll('.rec-btn').forEach(function (el) { el.setAttribute('data-plan', escolhido.plano); });
  var now = document.getElementById('recNowPrice');
  var old = document.getElementById('recOldPrice');
  var tag = document.getElementById('recPriceTag');
  if (now) now.textContent = escolhido.preco;
  if (old) { old.textContent = PLANO.normal.preco; old.style.display = desconto ? '' : 'none'; }
  if (tag) tag.textContent = 'One-time payment · instant access';
  document.querySelectorAll('.rec-btn').forEach(function (el) {
    el.innerHTML = cfg.botao + ' &rarr;';
  });
  document.querySelectorAll('.rec-brand').forEach(function (el) { el.textContent = nomeMarca; });
  document.title = cfg.titulo + ' - ' + nomeMarca;

  var sticky = document.getElementById('recSticky');
  var main = document.getElementById('recCta');
  if (sticky && main && 'IntersectionObserver' in window && window.innerWidth < 768) {
    new IntersectionObserver(function (e) { sticky.style.display = e[0].isIntersecting ? 'none' : ''; }).observe(main);
  }
})();
