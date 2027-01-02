(function () {
  'use strict';

  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';
  var START = 200;
  var PROFITS = [116.48, -37.52, 125.04];
  var CTA_AT = 19 * 60 + 40;
  var PLAYER_ID = '6aeff6bb1822ce9617291427';
  var AAPL = 'M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z';
  var ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>';
  var LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>';
  var CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>';
  var LESSONS = [
    { id: 1, player: '6af65a1040ab0c1e12e29612', track: 'Aula 1 – Boas-vindas!', minutes: 2 },
    { id: 2, player: '6af65a3dfe9c64e8f3d04262', track: 'Aula 2 – Crie sua conta', minutes: 2 },
    { id: 3, player: '6af65a52316ca0a2a4f3e655', track: 'Aula 3 – Ative a Inteligência Artificial', minutes: 2 },
    { id: 4, player: '6af65a61d5fac6a4f3b454eb', track: 'Aula 4 – Operando na prática', minutes: 2 },
    { id: 5, player: '6af65a74b5baa44d4a416780', track: 'Aula 5 – Multiplicador de renda', minutes: 2 },
  ];
  var STOCK_PATHS = {
    META: 'M12.001 2.002c-5.522 0-9.999 4.477-9.999 9.999 0 4.99 3.656 9.126 8.437 9.879v-6.988h-2.54v-2.891h2.54V9.798c0-2.508 1.493-3.891 3.776-3.891 1.094 0 2.24.195 2.24.195v2.459h-1.264c-1.24 0-1.628.772-1.628 1.563v1.875h2.771l-.443 2.891h-2.328v6.988C18.344 21.129 22 16.992 22 12.001c0-5.522-4.477-9.999-9.999-9.999z',
    AAPL: 'M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z',
    MSFT: 'M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z',
    BABA: 'M14.391 16.22c-.963.044-.865-.459-.302-1.234 1.32-1.768 3.82-4.236 3.906-5.982.151-2.283-2.143-3.026-4.501-3.004-1.645.022-3.344.492-4.501.906C5 8.315 2.489 10.576.909 13.076-.768 15.554-.216 17.923 3.322 18c2.716-.109 4.48-.862 6.32-1.802.01 0-5.086 1.453-6.958.383l-.008-.002c-.193-.11-.404-.264-.457-.683-.012-.885 1.46-1.802 2.283-2.097v-1.533a5.374 5.374 0 0 0 1.955.366 5.378 5.378 0 0 0 3.472-1.265c.037.13.056.278.044.447h.371c.048-.394-.172-.706-.172-.706-.333-.529-.915-.52-.915-.52s.315.137.529.466a4.953 4.953 0 0 1-4.665.932l1.21-1.2-.336-.874c2.435-.852 4.48-1.507 7.812-2.085l-.746-.624.389-.24c2.01.568 3.325.985 3.253 2.051a2.672 2.672 0 0 1-.202.611c-.584 1.158-2.326 3.09-3.029 3.898-.465.535-.92 1.06-1.245 1.562-.335.503-.54.971-.551 1.42.043 3.504 10.334-1.64 12.324-3.003-2.943 1.266-6.113 2.489-9.609 2.718Z',
    AMZN: 'M.045 18.02c.072-.116.187-.124.348-.022 3.636 2.11 7.594 3.166 11.87 3.166 2.852 0 5.668-.533 8.447-1.595l.315-.14c.138-.06.234-.1.293-.13.226-.088.39-.046.493.13.155.263.093.478-.186.645-.093.056-1.155.647-2.27 1.224a23.69 23.69 0 01-7.903 2.347c-4.406.336-8.493-.74-12.26-3.228-.178-.12-.238-.26-.147-.397zm5.842-8.082c0-1.01.252-1.857.756-2.545.504-.687 1.197-1.175 2.08-1.465a9.19 9.19 0 012.983-.436c.298 0 .713.03 1.246.09.533.06.943.12 1.23.18v-.532c0-.71-.173-1.195-.52-1.458-.346-.263-.94-.395-1.782-.395-.84 0-1.715.174-2.625.522-.91.348-1.635.784-2.175 1.307-.216-.268-.378-.565-.486-.89a2.65 2.65 0 01-.162-.926c0-.465.154-.9.462-1.302.308-.403.742-.76 1.302-1.07.56-.31 1.222-.553 1.987-.73.765-.175 1.574-.263 2.428-.263 1.85 0 3.24.42 4.17 1.258.93.84 1.395 2.092 1.395 3.76v6.37c0 .296.09.476.27.54.18.065.495.098.945.098v1.17c-.852.08-1.504.12-1.956.12-.573 0-.993-.133-1.26-.4-.268-.266-.443-.68-.525-1.24-.808.59-1.634 1.03-2.477 1.32-.844.29-1.723.436-2.638.436-1.12 0-2.022-.324-2.708-.973-.687-.65-1.03-1.513-1.03-2.59z',
    NFLX: 'M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z',
    TSLA: 'M12 5.362l2.475-3.026s4.245.09 8.471 2.054c-1.082 1.636-3.231 2.438-3.231 2.438-.146-1.439-1.154-1.79-4.354-1.79L12 24 8.619 5.034c-3.18 0-4.188.354-4.335 1.792 0 0-2.147-.795-3.229-2.43C5.28 2.431 9.525 2.34 9.525 2.34L12 5.362z',
    V: 'M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3c.44 0 .834.289.93.793l.802 4.283 2.005-5.076h2.03zm7.988 5.058c.009-1.97-2.729-2.078-2.71-2.959.007-.268.261-.553.821-.626.278-.036 1.044-.063 1.914.332l.341-1.593a5.24 5.24 0 00-1.816-.333c-1.918 0-3.266 1.02-3.278 2.479-.014 1.08.964 1.682 1.699 2.042.756.368 1.01.604 1.006.933-.006.504-.603.727-1.16.735-.974.016-1.54-.263-1.992-.473l-.352 1.646c.454.208 1.29.39 2.156.399 2.038 0 3.37-1.006 3.377-2.582zm5.066 2.438h1.779L22.4 8.262h-1.642c-.37 0-.68.215-.817.546l-2.879 6.95h2.012l.4-1.104h2.459l.233 1.104zm-2.138-2.619l1.009-2.78.58 2.78h-1.589zm-8.067 2.619l1.6-7.496H11.59l-1.6 7.496h1.97z',
    INTC: 'M20.42 7.345v9.18h1.651v-9.18zM0 7.475v1.737h1.737V7.474zm9.78.352v6.053c0 .513.044.945.13 1.292.087.34.235.618.44.828.203.21.475.359.803.451.334.093.754.136 1.255.136h.216v-1.533c-.24 0-.445-.012-.593-.037a.672.672 0 0 1-.39-.173.693.693 0 0 1-.173-.377 4.002 4.002 0 0 1-.037-.606v-2.182h1.193v-1.416h-1.193V7.827zm-3.505 2.312c-.396 0-.76.08-1.082.241-.327.161-.6.384-.822.668l-.087.117v-.902H2.658v6.256h1.639v-3.214c.018-.588.16-1.02.433-1.299.29-.297.642-.445 1.044-.445.476 0 .841.149 1.082.433.235.284.359.686.359 1.2v3.324h1.663V12.97c.006-.89-.229-1.595-.686-2.09-.458-.495-1.1-.742-1.917-.742zm10.065.006a3.252 3.252 0 0 0-2.306.946c-.29.29-.525.637-.692 1.033a3.145 3.145 0 0 0-.254 1.273c0 .452.08.878.241 1.274.161.395.39.742.674 1.032.284.29.637.526 1.045.693.408.173.86.26 1.342.26 1.397 0 2.262-.637 2.782-1.23l-1.187-.904c-.248.297-.841.699-1.583.699-.464 0-.847-.105-1.138-.321a1.588 1.588 0 0 1-.593-.872l-.019-.056h4.915v-.587c0-.451-.08-.872-.235-1.267a3.393 3.393 0 0 0-.661-1.033 3.013 3.013 0 0 0-1.02-.692 3.345 3.345 0 0 0-1.311-.248zm-16.297.118v6.256h1.651v-6.256zm16.278 1.286c1.132 0 1.664.797 1.664 1.255l-3.32.006c0-.458.525-1.255 1.656-1.261zm7.073 3.814a.606.606 0 0 0-.606.606.606.606 0 0 0 .606.606.606.606 0 0 0 .606-.606.606.606 0 0 0-.606-.606zm-.008.105a.5.5 0 0 1 .002 0 .5.5 0 0 1 .5.501.5.5 0 0 1-.5.5.5.5 0 0 1-.5-.5.5.5 0 0 1 .498-.5zm-.233.155v.699h.13v-.285h.093l.173.285h.136l-.18-.297a.191.191 0 0 0 .118-.056c.03-.03.05-.074.05-.136 0-.068-.02-.117-.063-.154-.037-.038-.105-.056-.185-.056zm.13.099h.154c.019 0 .037.006.056.012a.064.064 0 0 1 .037.031c.013.013.012.031.012.056a.124.124 0 0 1-.012.055.164.164 0 0 1-.037.031c-.019.006-.037.013-.056.013h-.154Z',
  };
  var ROCKET = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.8-.5 5-2c.7-.9.7-2.2-.1-3s-2.1-.8-2.9 0z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 21.6 2.4 12.9 12.9 0 0 1 15.9 12 22 22 0 0 1 12 15z"></path></svg>';
  var INSTALL_ICO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M5 21h14"></path></svg>';
  var STOCKS = [
    { ticker: 'META', name: 'Facebook' },
    { ticker: 'AAPL', name: 'Apple' },
    { ticker: 'MSFT', name: 'Microsoft' },
    { ticker: 'BABA', name: 'Alibaba' },
    { ticker: 'AMZN', name: 'Amazon' },
    { ticker: 'NFLX', name: 'Netflix' },
    { ticker: 'TSLA', name: 'Tesla' },
    { ticker: 'V', name: 'Visa' },
    { ticker: 'INTC', name: 'Intel' },
  ];
  var GOALS = [
    { value: 800, icon: '💵', label: 'US$ 800/mês' },
    { value: 2000, icon: '💰', label: 'US$ 2.000/mês' },
    { value: 4000, icon: '💎', label: 'US$ 4.000/mês' },
    { value: 8000, icon: '🔥', label: 'US$ 8.000/mês' },
    { value: 12000, icon: '🚀', label: 'US$ 12.000+/mês' },
  ];
  var PACES = [
    { id: 'fast', icon: '⚡', label: '1–2 meses', note: 'rápido', weight: 3 },
    { id: 'moderate', icon: '📈', label: '3–5 meses', note: 'moderado', weight: 2 },
    { id: 'gradual', icon: '🎯', label: '6–10 meses', note: 'gradual', weight: 1 },
  ];
  var DEDICATIONS = [
    { id: 'low', icon: '⏱️', label: '15–20 min', note: '3–5 operações', weight: 1 },
    { id: 'mid', icon: '⏳', label: '20–30 min', note: '5–10 operações', weight: 2 },
    { id: 'high', icon: '🔥', label: '30–60 min', note: '10–15 operações', weight: 3 },
  ];
  var POCKET = 'https://u3.shortink.io/register?utm_campaign=873304&utm_source=affiliate&utm_medium=sr&a=YcZvjDSLJIoxsC&al=1826048&ac=teste2&cid=1002823&code=50START';
  var ASSETS = [
    { ticker: 'BTC', name: 'Bitcoin', glyph: '₿', tint: '247,147,26' },
    { ticker: 'ETH', name: 'Ethereum', glyph: 'Ξ', tint: '98,126,234' },
    { ticker: 'SOL', name: 'Solana', glyph: '◎', tint: '153,69,255' },
    { ticker: 'BNB', name: 'BNB', glyph: 'B', tint: '243,186,47' },
    { ticker: 'XRP', name: 'XRP', glyph: 'X', tint: '0,170,230' },
    { ticker: 'ADA', name: 'Cardano', glyph: '₳', tint: '0,51,173' },
    { ticker: 'DOGE', name: 'Dogecoin', glyph: 'Ð', tint: '194,166,76' },
    { ticker: 'AVAX', name: 'Avalanche', glyph: 'A', tint: '232,65,66' },
    { ticker: 'LINK', name: 'Chainlink', glyph: '⬡', tint: '42,90,222' },
  ];
  var HOTWT_HOSTS = ['go.centerpag.com', 'checkout.centerpag.com', 'go.perfectpay.com.br'];

  function money(n) {
    return '$' + Number(n || 0).toFixed(2);
  }

  function usd(v) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
  }

  function saldoAtual() {
    var n = parseFloat(P.ls('cc_cc_balance') || '');
    return n > 0 ? n : 404;
  }

  function ir(url) {
    P.ir(url);
  }

  function emailSalvo() {
    return P.ls('cc_email') || P.ls('cc_lead_email') || '';
  }

  function shortHash(s) {
    var h = 5381;
    var str = String(s || '');
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function pocketUrl(email) {
    return email ? POCKET + '&sub_id1=' + encodeURIComponent(shortHash(email)) : POCKET;
  }

  function appBase() {
    return (location.pathname || '').indexOf('/app') === 0 ? '/app' : '/cash-club-pt/app';
  }

  function ligarPwa() {
    var noApp = (location.pathname || '').indexOf('/app') === 0;
    var man = document.querySelector('link[rel="manifest"]');
    if (!man) {
      man = document.createElement('link');
      man.rel = 'manifest';
      document.head.appendChild(man);
    }
    man.href = noApp ? '/app/manifest.webmanifest' : '/cash-club-pt/manifest.webmanifest';
    if ('serviceWorker' in navigator) {
      if (noApp) navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }).catch(function () {});
      else navigator.serviceWorker.register('/cash-club-pt/sw.js', { scope: '/cash-club-pt/' }).catch(function () {});
    }
  }

  function capturarRef() {
    try {
      var ref = new URLSearchParams(location.search).get('ref') || P.ls('cc_ref');
      if (!ref) return;
      P.setLs('cc_ref', ref);
      var vid = P.ls('cc_vid') || ('v' + Date.now().toString(36));
      P.setLs('cc_vid', vid);
      fetch('/api/membro/ref/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: ref, visitor_id: vid }),
      }).catch(function () {});
    } catch (e) {}
  }

  function ss(chave) {
    try { return sessionStorage.getItem(chave) || ''; } catch (e) { return ''; }
  }

  function setSs(chave, valor) {
    try { sessionStorage.setItem(chave, valor); } catch (e) {}
  }

  function nomeDe(eu) {
    var nome = (eu && eu.nome) || String((eu && eu.email) || '').split('@')[0] || 'Trader';
    return nome.replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function botoesPorTexto(txt) {
    return Array.prototype.filter.call(document.querySelectorAll('button, a'), function (el) {
      return (el.textContent || '').replace(/\s+/g, ' ').indexOf(txt) >= 0;
    });
  }

  function overlayAtivar() {
    var wrap = document.createElement('div');
    wrap.className = 'mc-fade fixed inset-0 z-[9999] flex items-center justify-center bg-[#090909]/95 backdrop-blur-sm';
    wrap.innerHTML =
      '<div class="mx-4 w-full max-w-[280px] rounded-[28px] border border-[#303030] bg-[#111111] p-7 text-center">' +
      '<div class="mx-auto mb-5 h-11 w-11 animate-spin rounded-full border-4 border-[#1b1b1d] border-t-[#a8ff16]"></div>' +
      '<p class="mb-1 text-lg font-bold text-white">Ativando sua sessão</p>' +
      '<p class="text-sm text-[#888888]">Conectando à IA…</p></div>';
    document.body.appendChild(wrap);
  }

  function hostPermitido(raw) {
    try {
      var url = new URL(decodeURIComponent(raw));
      if (url.protocol !== 'https:') return '';
      var host = url.hostname.replace(/^www\./, '');
      var ok = HOTWT_HOSTS.some(function (h) { return host === h || host.slice(-h.length - 1) === '.' + h; });
      return ok ? url.toString() : '';
    } catch (e) {
      return '';
    }
  }

  function irCheckoutFront() {
    fetch('/api/funil?caminho=' + encodeURIComponent(location.pathname), { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (funil) {
        var lista = (funil && funil.produtos) || [];
        var plano = lista.find(function (p) { return p.plano === 'complete'; }) || lista.find(function (p) { return p.tipo === 'front'; });
        if (!plano || !plano.checkout_url) {
          ir('/cash-club-pt/pay/up1/');
          return;
        }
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
        var email = emailSalvo();
        if (email) u.searchParams.set('email', email);
        u.searchParams.delete('aff');
        if (window.CCPixel) window.CCPixel.initiateCheckout(plano);
        ir('/cash-club-pt/hotwt/up1/?to=' + encodeURIComponent(u.toString()));
      })
      .catch(function () { ir('/cash-club-pt/pay/up1/'); });
  }

  capturarRef();
  if (page === 'login' || document.body.getAttribute('data-membro')) ligarPwa();

  if (page === 'pv11') {
    var startBtn = document.querySelector('button.mc-cta');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        if (startBtn.disabled) return;
        startBtn.disabled = true;
        overlayAtivar();
        setTimeout(function () { ir('/cash-club-pt/pv11/trading.html'); }, 1000);
      });
    }
  }

  if (page === 'trading') {
    var stocksEl = document.querySelector('.tabular');
    setInterval(function () {
      if (stocksEl) stocksEl.textContent = String(330 + Math.floor(Math.random() * 180));
    }, 700);

    function renderLive(balance, ops) {
      var settled = ops.filter(function (o) { return o.status !== 'running'; }).length;
      var profit = balance - START;
      var up = profit >= 0;
      var lista = ops.map(function (o) {
        var win = o.status === 'win';
        var running = o.status === 'running';
        return '<div class="mc-pop flex items-center justify-between rounded-[16px] border px-3 py-2.5" style="background:' +
          (running ? '#151b0d' : win ? 'rgba(168,255,22,.07)' : 'rgba(255,107,107,.07)') +
          ';border-color:' + (running ? 'rgba(168,255,22,.35)' : win ? 'rgba(168,255,22,.22)' : 'rgba(255,107,107,.22)') + '">' +
          '<div class="flex min-w-0 items-center gap-2.5"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] text-white" style="background:' +
          (running ? '#1b1b1d' : win ? 'linear-gradient(140deg,#a8ff16,#7ec600)' : 'linear-gradient(140deg,#ff6b6b,#e05555)') + '">' +
          (running
            ? '<svg class="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#888888" stroke-width="2.6" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>'
            : win
              ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#090909" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg>'
              : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6-6 6 6M12 3v18"></path></svg>') +
          '</span><div class="min-w-0"><p class="truncate text-[12.5px] font-semibold leading-tight text-white">Apple Inc. <span class="font-normal text-[#666666]">· AAPL</span></p>' +
          '<p class="mt-0.5 text-[10px] uppercase tracking-wider text-[#666666]">' + (running ? 'IA fazendo análise técnica…' : 'Operação #' + (o.id + 1)) + '</p></div></div>' +
          '<span class="tabular text-[15px] font-bold" style="color:' + (running ? '#888888' : win ? '#a8ff16' : '#ff6b6b') + '">' +
          (running ? '…' : ((o.profit > 0 ? '+' : '-') + '$' + Math.abs(o.profit).toFixed(2))) + '</span></div>';
      }).join('');

      document.body.innerHTML =
        '<main class="mc-shell relative flex min-h-[100svh] flex-col overflow-hidden"><div class="mc-glow"></div>' +
        '<div class="relative z-10 mx-auto flex w-full max-w-[380px] flex-1 flex-col px-4 pb-6 pt-5">' +
        '<div class="mb-4 flex items-center justify-between"><span class="inline-flex items-center gap-1.5 rounded-full border border-[#a8ff16]/30 bg-[#a8ff16]/10 px-2.5 py-1"><span class="relative flex h-1.5 w-1.5"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a8ff16] opacity-70"></span><span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#a8ff16]"></span></span><span class="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a8ff16]">Ao vivo</span></span>' +
        '<div class="flex items-center gap-2"><span class="flex h-7 w-7 items-center justify-center rounded-[10px] bg-[#1b1b1d] text-white"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="' + AAPL + '"></path></svg></span>' +
        '<div class="text-right leading-tight"><p class="text-[12px] font-bold leading-none text-white">Apple Inc.</p><p class="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-[#666666]">AAPL · NASDAQ</p></div></div></div>' +
        '<div class="mb-5 grid grid-cols-3 gap-1.5"><div class="rounded-[14px] border border-[#303030] bg-[#111111] px-1 py-1.5 text-center"><p class="text-[9.5px] font-bold leading-none text-white">GPT</p><p class="mt-0.5 text-[8px] leading-none text-[#666666]">OpenAI</p></div><div class="rounded-[14px] border border-[#303030] bg-[#111111] px-1 py-1.5 text-center"><p class="text-[9.5px] font-bold leading-none text-white">GEMINI</p><p class="mt-0.5 text-[8px] leading-none text-[#666666]">Google</p></div><div class="rounded-[14px] border border-[#303030] bg-[#111111] px-1 py-1.5 text-center"><p class="text-[9.5px] font-bold leading-none text-white">COPILOT</p><p class="mt-0.5 text-[8px] leading-none text-[#666666]">Microsoft</p></div></div>' +
        '<div class="mb-4 rounded-[20px] border p-4 ' + (up ? 'border-[#a8ff16]/25 bg-[#151b0d]' : 'border-[#303030] bg-[#1b1b1d]') + '"><div class="mb-1 flex items-center justify-between"><p class="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#888888]">Saldo atual</p><span class="text-[10px] font-bold uppercase tracking-wider ' + (up ? 'text-[#a8ff16]' : 'text-[#888888]') + '">' + (up ? '↑ +' : '↓ ') + money(Math.abs(profit)) + '</span></div><p class="tabular text-[38px] font-bold leading-none text-white">' + money(balance) + '</p>' +
        '<span class="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#a8ff16]/25 bg-[#a8ff16]/10 px-2.5 py-1"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a8ff16" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 7-8.5 8.5-5-5L2 17"></path><path d="M16 7h6v6"></path></svg><span class="text-[10px] font-semibold uppercase tracking-wide text-[#a8ff16]">Lucro ativo</span></span></div>' +
        '<div class="mb-2 flex items-center justify-between"><p class="flex items-center gap-1.5 text-[13px] font-semibold text-white"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#888888" stroke-width="2.2" stroke-linecap="round"><path d="M3 3v18h18M8 17v-3M13 17V5M18 17V9"></path></svg>Operações concluídas</p><span class="tabular text-[11px] text-[#666666]">' + settled + ' / ' + PROFITS.length + '</span></div>' +
        '<div class="no-scrollbar flex-1 space-y-2 overflow-y-auto">' + lista + '</div></div></main>';
    }

    function mostrarPopup(balance) {
      var profit = balance - START;
      var wrap = document.createElement('div');
      wrap.className = 'mc-fade fixed inset-0 z-[9999] flex items-center justify-center bg-[#090909]/85 px-4';
      wrap.innerHTML =
        '<div class="pv11-pop relative w-full max-w-sm overflow-hidden rounded-[28px] border border-[#303030] bg-[#111111] p-7">' +
        '<div class="pointer-events-none absolute -top-10 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(168,255,22,.2),transparent_70%)]"></div>' +
        '<div class="relative text-center">' +
        '<div class="relative mx-auto mb-5 h-[72px] w-[72px]"><span class="absolute inset-0 rounded-full shadow-[0_0_28px_8px_rgba(168,255,22,.4)]"></span>' +
        '<span class="relative flex h-full w-full items-center justify-center rounded-full bg-[#a8ff16]"><span class="text-[32px] font-bold leading-none text-[#090909]">$</span></span></div>' +
        '<p class="mb-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#a8ff16]">Lucro confirmado</p>' +
        '<h2 class="tabular mb-4 text-[38px] font-bold leading-none text-white">+' + money(profit) + '</h2>' +
        '<span class="inline-flex items-center gap-2 rounded-full bg-[#1b1b1d] px-4 py-2"><span class="text-[13px] text-[#888888]">' + money(START) + '</span><span class="text-[#a8ff16]">→</span><span class="text-[13px] font-semibold text-white">' + money(balance) + '</span><span class="text-[11px] text-[#666666]">em 60s</span></span>' +
        '<div class="mb-6 mt-6 rounded-[20px] border border-[#a8ff16]/30 bg-[#151b0d] p-4"><p class="mb-1 text-[15px] font-bold text-white">PARA SACAR SEU SALDO:</p><p class="text-[13px] leading-snug text-[#a8ff16]">Ative sua conta assistindo ao vídeo de 4 minutos.</p></div>' +
        '<button type="button" id="activateBtn" class="mc-cta flex w-full items-center justify-center gap-2.5 rounded-[18px] py-3.5 text-[15px] font-bold">' +
        '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m10 8 6 4-6 4V8z"></path></svg>' +
        'ATIVAR CONTA</button>' +
        '<p class="mt-3.5 text-[11px] text-[#666666]">4 minutos • Desbloqueie os saques</p></div></div>';
      document.body.appendChild(wrap);
      document.getElementById('activateBtn').addEventListener('click', mostrarEmail);
    }

    function mostrarEmail() {
      var gate = document.createElement('div');
      gate.id = 'emailGate';
      gate.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.82);backdrop-filter:blur(6px);padding:20px';
      gate.innerHTML =
        '<div style="width:100%;max-width:380px;background:#111111;border:1px solid #303030;border-radius:22px;padding:26px 22px;text-align:center">' +
        '<div style="width:52px;height:52px;margin:0 auto 14px;border-radius:50%;background:#a8ff16;display:flex;align-items:center;justify-content:center">' +
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#090909" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-10 5L2 7"></path></svg></div>' +
        '<h2 style="color:#fff;font-size:19px;font-weight:800;margin:0 0 6px">Proteja seu saldo</h2>' +
        '<p style="color:#888888;font-size:13px;line-height:1.5;margin:0 0 16px">Digite seu e-mail para ativar sua conta e desbloquear os saques.</p>' +
        '<input id="email" type="email" placeholder="voce@email.com" style="width:100%;padding:13px 14px;border-radius:13px;border:1px solid #303030;background:#0d0d0d;color:#fff;font-size:15px;outline:none;margin-bottom:12px">' +
        '<p id="emailErr" hidden style="color:#ff6b6b;font-size:12px;margin:0 0 12px">Digite um e-mail válido</p>' +
        '<button id="emailCta" type="button" style="width:100%;padding:14px;border:none;border-radius:14px;background:#a8ff16;color:#090909;font-size:15px;font-weight:800;cursor:pointer">Ativar conta</button>' +
        '<p style="color:#555;font-size:10.5px;margin-top:12px">🔒 Seu e-mail está seguro. Sem spam.</p></div>';
      document.body.appendChild(gate);
      document.getElementById('emailCta').addEventListener('click', function () {
        var email = document.getElementById('email').value.trim();
        if (!P.emailOk(email)) {
          document.getElementById('emailErr').hidden = false;
          return;
        }
        P.setLs('cc_lead_email', email);
        P.setLs('cc_email', email);
        P.lead({ email: email });
        if (P.ls('cc_ref')) {
          fetch('/api/membro/ref/lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: P.ls('cc_ref'), email: email }),
          }).catch(function () {});
        }
        if (window.CCPixel) window.CCPixel.lead();
        ir('/cash-club-pt/pv11/vsl.html');
      });
    }

    setTimeout(function () {
      var balance = START;
      var ops = [];
      var idx = 0;
      renderLive(balance, ops);
      function passo() {
        if (idx >= PROFITS.length) {
          P.setLs('cc_cc_balance', String(balance));
          setTimeout(function () { mostrarPopup(balance); }, 1200);
          return;
        }
        ops = [{ id: idx, profit: PROFITS[idx], status: 'running' }].concat(ops);
        renderLive(balance, ops);
        setTimeout(function () {
          ops = ops.map(function (o) {
            return o.id === idx ? { id: o.id, profit: o.profit, status: PROFITS[idx] > 0 ? 'win' : 'loss' } : o;
          });
          balance += PROFITS[idx];
          idx += 1;
          renderLive(balance, ops);
          setTimeout(passo, 1500);
        }, 1600);
      }
      setTimeout(passo, 1500);
    }, 4600);
  }

  if (page === 'vsl') {
    var saldo = saldoAtual();
    Array.prototype.forEach.call(document.querySelectorAll('.tabular'), function (el) {
      if (/^\$\d/.test((el.textContent || '').trim())) el.textContent = money(saldo);
    });

    var left = 27 * 60 + 40;
    var clockEl = Array.prototype.find.call(document.querySelectorAll('span.tabular'), function (el) {
      return /^\d{2}:\d{2}$/.test((el.textContent || '').trim());
    });
    setInterval(function () {
      left = Math.max(0, left - 1);
      if (clockEl) {
        var m = Math.floor(left / 60);
        var s = left % 60;
        clockEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      }
    }, 1000);

    var watchers = 1243;
    var watchEl = Array.prototype.find.call(document.querySelectorAll('span'), function (el) {
      return /assistindo agora/i.test(el.textContent || '');
    });
    setInterval(function () {
      watchers = Math.max(1180, watchers + Math.round(Math.random() * 18 - 8));
      if (watchEl) watchEl.textContent = watchers.toLocaleString('pt-BR') + ' assistindo agora';
    }, 4200);

    var host = document.querySelector('.aspect-video');
    if (host && !host.querySelector('vturb-smartplayer')) {
      host.innerHTML = '<vturb-smartplayer id="vid-' + PLAYER_ID + '" style="display:block;margin:0 auto;width:100%"><div class="vturb-player-placeholder" style="position:relative;width:100%;padding:56.25% 0 0;z-index:0;background-color:#000"></div></vturb-smartplayer>';
    }

    var watched = 0;
    var cta = document.getElementById('vslCta');
    function atualizarCta() {
      if (!cta) return;
      var unlocked = watched >= CTA_AT;
      var hidden = !unlocked;
      cta.disabled = !unlocked;
      cta.setAttribute('aria-hidden', hidden ? 'true' : 'false');
      cta.style.opacity = hidden ? '0' : '1';
      cta.style.pointerEvents = hidden ? 'none' : 'auto';
      cta.style.paddingTop = hidden ? '0' : '';
      cta.style.paddingBottom = hidden ? '0' : '';
      cta.className = 'w-full py-3 text-[15px] font-extrabold uppercase tracking-wide transition-all ' +
        (unlocked ? 'pv11-cta-pulse bg-[#a8ff16] text-[#090909]' : 'cursor-not-allowed bg-[#1b1b1d] text-[#666666]') +
        (hidden ? ' pointer-events-none opacity-0' : ' opacity-100');
      cta.textContent = unlocked ? 'ATIVAR MEU ACESSO' : ('Continue assistindo · ' + Math.max(0, Math.ceil(CTA_AT - watched)) + 's');
    }
    atualizarCta();
    if (cta) {
      cta.addEventListener('click', function () {
        if (watched < CTA_AT) return;
        irCheckoutFront();
      });
    }

    var player = document.querySelector('vturb-smartplayer');
    var loadingEl = Array.prototype.find.call(document.querySelectorAll('div'), function (el) {
      return /carregando vídeo/i.test(el.textContent || '') && !el.querySelector('vturb-smartplayer') && !!el.querySelector('span');
    });
    function esconderLoading() {
      if (loadingEl) loadingEl.style.display = 'none';
      var wrap = document.querySelector('.aspect-video') && document.querySelector('.aspect-video').parentElement;
      if (wrap) wrap.style.display = '';
    }
    if (player) {
      player.addEventListener('video:timeupdate', function (ev) {
        var t = ev.detail && ev.detail.time;
        if (typeof t === 'number') {
          watched = t;
          atualizarCta();
        }
      });
      player.addEventListener('video:play', esconderLoading);
      player.addEventListener('player:ready', esconderLoading);
    }
    var pronto = setInterval(function () {
      if (player && (player.querySelector('video, img.thumbnail-image, .thumbnail') || player.shadowRoot)) {
        esconderLoading();
        clearInterval(pronto);
      }
    }, 400);

    history.pushState({ vsl: 1 }, '', location.href);
    window.addEventListener('popstate', function () { ir('/cash-club-pt/back.html'); });
  }

  if (page === 'hotwt') {
    var passoHot = (location.pathname.match(/\/hotwt\/(up3a|up[123])/i) || [])[1] || 'up1';
    if (passoHot === 'up3a') passoHot = 'up3';
    var fallback = '/cash-club-pt/pay/' + (passoHot === 'up2' || passoHot === 'up3' ? passoHot : 'up1') + '/';
    var rawTo = '';
    try { rawTo = new URLSearchParams(location.search).get('to') || ''; } catch (e) {}
    var dest = hostPermitido(rawTo) || fallback;
    var externo = /^https?:/i.test(dest);
    var caption = document.querySelector('main p');
    if (caption) caption.textContent = 'Conectando à página de pagamento';
    setTimeout(function () {
      if (externo) window.location.replace(dest);
      else ir(dest);
    }, 1200);
  }

  if (page === 'back') {
    var downBtn = botoesPorTexto('Muito caro')[0];
    if (downBtn) {
      downBtn.addEventListener('click', function () {
        var price = document.querySelector('.text-5xl');
        var label = document.querySelector('.mc-card p');
        var note = document.querySelectorAll('.mc-card p')[2];
        if (label) label.textContent = 'Acesso reduzido';
        if (price) price.innerHTML = '$24.90';
        if (note) note.textContent = 'Ativação reduzida única — só hoje';
        var ctaBack = document.getElementById('claimBtn');
        if (ctaBack) ctaBack.innerHTML = 'Ativar acesso reduzido · US$ 24,90';
        downBtn.style.display = 'none';
      });
    }
  }

  function aplicarCashClub() {
    var upNow = Number(document.body.getAttribute('data-up') || '0');
    if (upNow === 1) {
      var price = document.querySelector('.up-price');
      if (price) {
        price.style.visibility = '';
        price.innerHTML = '<small>COMPLEMENTO INCLUÍDO</small><strong style="font-size:18px">Adicionado ao seu pedido</strong>';
      }
      var plan = document.querySelector('.up-plan');
      if (plan) {
        var intro = plan.querySelector('p');
        if (intro) intro.textContent = 'O Premium está pronto para ser adicionado ao pedido que você acabou de fazer.';
        var save = Array.prototype.filter.call(plan.querySelectorAll('p'), function (p) {
          return /Economize US\$ 60/.test(p.textContent || '');
        })[0];
        if (save) save.style.display = 'none';
      }
      var mainCta = document.getElementById('mainCta');
      if (mainCta && mainCta.childNodes[0]) mainCta.childNodes[0].textContent = 'SIM — ADICIONAR PREMIUM ';
      var skip1 = document.querySelector('.up-skip');
      if (skip1) skip1.innerHTML = 'Não, obrigado, quero ficar no plano básico<strong>Continuar com o pedido atual.</strong>';
    }
    if (upNow === 2) {
      Array.prototype.forEach.call(document.querySelectorAll('p, span'), function (el) {
        if (String(el.textContent || '').trim() === 'US$ 24,90') {
          el.textContent = 'COMPLEMENTO INCLUÍDO';
          el.style.fontSize = '22px';
        }
        if (/Desbloqueie o multiplicador por:|Unlock the multiplier for:/.test(el.textContent || '')) {
          el.textContent = 'Added to your existing order · no extra steps';
        }
      });
      var buy2 = document.getElementById('mainCta');
      if (buy2 && buy2.childNodes[0]) buy2.childNodes[0].textContent = 'SIM — ADICIONAR MULTIPLICADOR ';
    }
    if (upNow === 3) {
      var price3 = document.querySelector('.u3-price');
      if (price3) {
        price3.style.visibility = '';
        price3.innerHTML = '<span class="mr-0.5 align-baseline text-[18px] font-bold text-[#fbbf24]/90">COMPLEMENTO INCLUÍDO</span>';
      }
      var intro3 = Array.prototype.filter.call(document.querySelectorAll('p'), function (p) {
        return /Garanta o acesso vitalício com um pagamento único/.test(p.textContent || '');
      })[0];
      if (intro3) intro3.textContent = 'O acesso vitalício está pronto para ser adicionado ao pedido que você acabou de fazer.';
      var buy3cta = document.getElementById('mainCta');
      var label3 = buy3cta && buy3cta.querySelector('span');
      if (label3) label3.textContent = 'SIM — ADICIONAR ACESSO VITALÍCIO';
    }
  }

  if (page === 'upsell') {
    var up = Number(document.body.getAttribute('data-up') || '0');
    if (up === 1) {
      var skip1 = document.querySelector('.up-skip');
      if (skip1) skip1.addEventListener('click', function (ev) {
        var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
          ? window.CCUpsellCliente.recusaCompraAgora('cc_cash_upsell_customer')
          : true;
        if (recusaCompra) {
          if (ev && ev.preventDefault) ev.preventDefault();
          if (ev && ev.stopImmediatePropagation) ev.stopImmediatePropagation();
          var yes = document.getElementById('mainCta') || document.querySelector('[data-checkout], .up-cta');
          if (yes && yes.click) yes.click();
          return;
        }
        ir('/cash-club-pt/pay/up2/');
      });
    }
    if (up === 2) {
      var step = 0;
      var ICON = {
        alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>',
        wallet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"></path><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path></svg>',
        trend: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>',
        dollar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>',
        zap: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path></svg>',
        shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path></svg>',
        sparkles: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path><path d="M4 17v2"></path><path d="M5 18H3"></path></svg>',
      };
      var QUESTIONS = [
        { q: 'Qual é sua situação financeira atual?', opts: [
          ['APERTADO', 'Tenho dívidas ou problemas urgentes com dinheiro', 'alert'],
          ['ESTÁVEL, MAS LIMITADO', 'Pago minhas contas, mas sobra pouco', 'wallet'],
          ['CONFORTÁVEL', 'Tenho algumas economias e controle das minhas finanças', 'trend'],
          ['MUITO CONFORTÁVEL', 'Tenho uma reserva sólida e quero multiplicar meu patrimônio', 'dollar'],
        ] },
        { q: 'Quanto você quer ganhar por mês?', opts: [
          ['US$ 5.000 - US$ 10.000', '/MÊS'],
          ['US$ 10.000 - US$ 20.000', '/MÊS'],
          ['US$ 20.000 - US$ 35.000', '/MÊS'],
          ['ACIMA DE US$ 35.000', '/MÊS'],
        ] },
        { q: 'Em quanto tempo você quer alcançar isso?', opts: [
          ['MENOS DE 6 MESES', ''],
          ['6-12 MESES', ''],
          ['1-2 ANOS', ''],
        ] },
      ];
      var PITCH = [
        ['Reinveste automaticamente seus lucros diários', 'zap'],
        ['Usa juros compostos para multiplicar seus ganhos', 'trend'],
        ['Gestão de risco com IA protege seu saldo', 'shield'],
        ['Funciona 24/7 enquanto você dorme', 'sparkles'],
      ];

      function ligarSurvey() {
        Array.prototype.forEach.call(document.querySelectorAll('main button'), function (btn) {
          btn.addEventListener('click', avancarSurvey);
        });
      }

      function avancarSurvey() {
        if (step + 1 < QUESTIONS.length) {
          step += 1;
          renderSurvey();
        } else {
          renderReady();
        }
      }

      function renderSurvey() {
        var q = QUESTIONS[step];
        var pct = Math.round(((step + 1) / QUESTIONS.length) * 100);
        document.body.innerHTML =
          '<main class="mc-shell relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-8"><div class="mc-glow"></div><div class="relative z-10 w-full max-w-md">' +
          '<div class="mb-8 w-full"><div class="mc-fade mb-2 flex justify-between text-[11.5px] font-semibold text-[#888888]"><span>Pergunta ' + (step + 1) + ' de ' + QUESTIONS.length + '</span><span class="tabular">' + pct + '%</span></div>' +
          '<div class="h-2 overflow-hidden rounded-full bg-[#1c1c1f]"><div class="h-full rounded-full bg-gradient-to-r from-[#3b9dff] via-[#1f7ae0] to-[#22d3ee] transition-all duration-300" style="width:' + pct + '%"></div></div></div>' +
          '<h1 class="mc-pop mb-8 text-center text-[23px] font-black leading-tight text-white">' + q.q + '</h1><div class="mc-pop space-y-3">' +
          q.opts.map(function (o) {
            return '<button type="button" class="flex w-full items-center gap-4 rounded-[16px] border border-white/10 bg-white/[0.05] p-4 text-left transition-all hover:border-[#3b9dff]/40 hover:bg-white/[0.08] active:scale-[.99]">' +
              (o[2] ? '<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3b9dff]/10 text-[#4da3ff]">' + ICON[o[2]] + '</span>' : '') +
              '<span><span class="block text-[13.5px] font-bold leading-tight text-white">' + o[0] + (o[1] === '/MÊS' ? '<span class="text-[11px] font-semibold text-[#8a8a8a]">/MÊS</span>' : '') + '</span>' + (o[1] && o[1] !== '/MÊS' ? '<span class="mt-0.5 block text-[12px] text-[#8a8a8a]">' + o[1] + '</span>' : '') + '</span></button>';
          }).join('') + '</div></div></main>';
        ligarSurvey();
      }

      function renderReady() {
        document.body.innerHTML =
          '<main class="mc-shell relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-8"><div class="mc-glow"></div><div class="mc-pop relative z-10 w-full max-w-md text-center">' +
          '<div class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#34d399] to-[#059669]"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg></div>' +
          '<h1 class="mb-4 text-[27px] font-black leading-tight text-white">Seu perfil está pronto!</h1>' +
          '<p class="mb-8 text-[13.5px] leading-relaxed text-[#8a8a8a]">Com base nas suas respostas, identificamos a solução perfeita para acelerar seus resultados.</p>' +
          '<button type="button" id="seeResult" class="flex w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-[#3b9dff] to-[#22d3ee] py-4 text-[14.5px] font-bold text-white shadow-[0_18px_40px_-18px_rgba(59,157,255,0.9)]">VER MEU RESULTADO' + ARROW + '</button></div></main>';
        document.getElementById('seeResult').addEventListener('click', renderPitch);
      }

      function renderPitch() {
        document.body.innerHTML =
          '<main class="mc-shell relative flex min-h-[100svh] flex-col items-center overflow-hidden px-4 py-8"><div class="mc-glow"></div><div class="mc-pop relative z-10 w-full max-w-md">' +
          '<div class="mb-8 text-center"><div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#a855f7] to-[#4f46e5] text-white"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg></div>' +
          '<h1 class="mb-3 text-[27px] font-black leading-tight text-white">Multiplicador de IA</h1><p class="text-[13.5px] leading-relaxed text-[#8a8a8a]">A ferramenta que pega seus ganhos do Money Club e os multiplica automaticamente com juros compostos.</p></div>' +
          '<div class="mb-8 space-y-4">' +
          PITCH.map(function (t) {
            return '<div class="flex items-center gap-3 rounded-[12px] border border-white/10 bg-white/[0.05] p-4"><span class="shrink-0 text-[#c084fc]">' + ICON[t[1]] + '</span><span class="text-[12.5px] leading-snug text-[#cccccc]">' + t[0] + '</span></div>';
          }).join('') +
          '</div><button type="button" id="pitchGo" class="flex w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-[#a855f7] to-[#4f46e5] py-4 text-[14.5px] font-bold text-white shadow-[0_18px_40px_-18px_rgba(168,85,247,0.9)]">CONTINUAR' + ARROW + '</button></div></main>';
        document.getElementById('pitchGo').addEventListener('click', renderOffer);
      }

      function renderOffer() {
        document.body.innerHTML =
          '<main class="mc-shell relative flex min-h-[100svh] flex-col items-center overflow-hidden px-4 py-8"><div class="mc-glow"></div><div class="relative z-10 w-full max-w-md">' +
          '<div class="mb-6 text-center"><h1 class="mb-2 text-[23px] font-black leading-tight text-white">Ativar Multiplicador de IA</h1><p class="text-[12.5px] leading-relaxed text-[#8a8a8a]">Multiplique seus ganhos do Money Club automaticamente com juros compostos.</p></div>' +
          '<div class="relative mb-6 rounded-[20px] border-2 border-[#a855f7]/40 bg-gradient-to-br from-[#a855f7]/10 to-[#4f46e5]/5 p-5 text-center shadow-[0_28px_70px_-34px_rgba(168,85,247,0.65)]">' +
          '<span class="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#a855f7] to-[#4f46e5] px-4 py-1.5 text-[10px] font-bold tracking-wider text-white shadow-lg">MULTIPLICADOR DE IA</span>' +
          '<p class="mb-2 mt-4 text-[12.5px] text-[#8a8a8a]">Desbloqueie o multiplicador por:</p>' +
          '<p class="mb-1 flex items-baseline justify-center gap-1"><span class="text-[12px] font-bold text-white/50">US</span><span class="tabular text-[46px] font-black leading-none text-white">$24.90</span></p>' +
          '<p class="mb-6 text-[12px] text-[#6f6f6f]">pagamento único</p>' +
          '<ul class="mb-6 space-y-2 text-left">' +
          ['Reinveste automaticamente seus lucros diários', 'Juros compostos para multiplicar seus ganhos', 'Gestão de risco com IA', 'Funciona 24/7 enquanto você dorme', 'Processamento e suporte prioritários'].map(function (t) {
            return '<li class="flex items-start gap-2"><span class="mt-[2px] shrink-0 text-[#c084fc]">' + CHECK + '</span><span class="text-[12.5px] leading-snug text-[#cccccc]">' + t + '</span></li>';
          }).join('') +
          '</ul>' +
          '<button type="button" id="mainCta" data-checkout data-plan="up2" class="flex w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-[#a855f7] to-[#4f46e5] py-4 text-[15px] font-bold text-white shadow-[0_18px_40px_-18px_rgba(168,85,247,0.9)]">ATIVAR MULTIPLICADOR' + ARROW + '</button></div>' +
          '<p class="mb-4 text-center text-[11px] text-[#6f6f6f]">Garantia de 7 dias · Pagamento único</p>' +
          '<div class="mb-8 text-center"><button type="button" id="declineCta" class="decline text-[12px] text-[#6b6b6b] underline decoration-[#303030] underline-offset-2">Não, quero continuar sem multiplicar</button></div>' +
          '<div class="flex items-center justify-center gap-2 text-[11px] text-[#5f5f5f]">' + LOCK + '<span>Pagamento seguro · Criptografia SSL</span></div></div></main>';
        document.getElementById('declineCta').addEventListener('click', function (ev) {
          var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
            ? window.CCUpsellCliente.recusaCompraAgora('cc_cash_upsell_customer')
            : true;
          if (recusaCompra) {
            if (ev && ev.preventDefault) ev.preventDefault();
            if (ev && ev.stopImmediatePropagation) ev.stopImmediatePropagation();
            var yes = document.getElementById('mainCta') || document.querySelector('[data-checkout], .up-cta');
            if (yes && yes.click) yes.click();
            return;
          }
          ir('/cash-club-pt/pay/up3/');
        });
        if (window.CCUpsellCliente && window.CCUpsellCliente.ehModoCliente && window.CCUpsellCliente.ehModoCliente('cc_cash_upsell_customer')) aplicarCashClub();
      }
      // Oferta up2 e montada depois do quiz; reaplica o modo cliente nesse DOM novo.
      var __renderOfferOld = renderOffer;
      renderOffer = function () {
        __renderOfferOld();
        if (window.CCUpsellCliente && window.CCUpsellCliente.ehModoCliente && window.CCUpsellCliente.ehModoCliente('cc_cash_upsell_customer')) aplicarCashClub();
      };

      ligarSurvey();
    }
    if (up === 3) {
      var buy3 = document.getElementById('mainCta') || botoesPorTexto('ATIVAR ACESSO VITALÍCIO')[0];
      if (buy3) {
        buy3.id = 'mainCta';
        buy3.setAttribute('data-checkout', '');
        buy3.setAttribute('data-plan', 'up3');
      }
      var skip3 = botoesPorTexto('sem o acesso vitalício')[0];
      if (skip3) skip3.addEventListener('click', function (ev) {
        var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
          ? window.CCUpsellCliente.recusaCompraAgora('cc_cash_upsell_customer')
          : true;
        if (recusaCompra) {
          if (ev && ev.preventDefault) ev.preventDefault();
          if (ev && ev.stopImmediatePropagation) ev.stopImmediatePropagation();
          var yes = document.getElementById('mainCta') || document.querySelector('[data-checkout], .up-cta');
          if (yes && yes.click) yes.click();
          return;
        }
        ir(appBase() + (appBase() === '/app' ? '/login' : '/login.html'));
      });
    }
    if (window.CCUpsellCliente) {
      window.CCUpsellCliente.iniciar({
        chave: 'cc_cash_upsell_customer',
        aguardar: function () {
          var price = document.querySelector('.up-price, .u3-price');
          if (price) price.style.visibility = 'hidden';
        },
        restaurar: function () {
          var price = document.querySelector('.up-price, .u3-price');
          if (price) price.style.visibility = '';
        },
        aplicar: aplicarCashClub
      });
    }
  }

  if (page === 'withdraw') {
    var metodo = null;
    var confirmado = false;
    var botoesMetodo = Array.prototype.filter.call(document.querySelectorAll('button'), function (btn) {
      return /Transferência bancária|PayPal/.test(btn.textContent || '');
    });
    var confirma = botoesPorTexto('Confirmo que tenho mais de 18')[0];
    var sacar = botoesPorTexto('SACAR AGORA')[0];

    function pintarMetodo(btn, on) {
      btn.className = 'relative rounded-[20px] border p-3.5 text-center transition-colors ' +
        (on ? 'border-[#a8ff16]/45 bg-[#151b0d]' : 'border-[#303030] bg-[#111111]');
      var radio = btn.querySelector('span.absolute');
      if (!radio) return;
      radio.className = 'absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full border-2 ' +
        (on ? 'border-[#a8ff16]' : 'border-[#303030]');
      radio.innerHTML = on ? '<span class="h-1.5 w-1.5 rounded-full bg-[#a8ff16]"></span>' : '';
    }

    function pintarConfirma() {
      if (!confirma) return;
      var box = confirma.querySelector('span');
      if (!box) return;
      box.className = 'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ' +
        (confirmado ? 'border-[#a8ff16] bg-[#a8ff16]' : 'border-[#303030]');
      box.innerHTML = confirmado
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#090909" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg>'
        : '';
    }

    botoesMetodo.forEach(function (btn) {
      btn.addEventListener('click', function () {
        metodo = /PayPal/.test(btn.textContent || '') ? 'paypal' : 'bank';
        botoesMetodo.forEach(function (b) { pintarMetodo(b, b === btn); });
        if (sacar) sacar.disabled = !metodo;
      });
    });
    if (confirma) {
      confirma.addEventListener('click', function () {
        confirmado = !confirmado;
        pintarConfirma();
        var err = document.getElementById('wdErr');
        if (err) err.remove();
      });
    }
    if (sacar) {
      sacar.addEventListener('click', function () {
        if (!confirmado) {
          if (!document.getElementById('wdErr') && confirma) {
            var aviso = document.createElement('p');
            aviso.id = 'wdErr';
            aviso.className = 'ml-1 mt-1.5 text-[11.5px] text-[#a8ff16]';
            aviso.textContent = 'Você precisa confirmar que tem mais de 18 anos para continuar.';
            confirma.insertAdjacentElement('afterend', aviso);
          }
          return;
        }
        if (!metodo) return;
        var passos = ['Conectando ao seu banco...', 'Verificando dados...', 'Processando transferência...'];
        document.body.innerHTML =
          '<main class="mc-shell relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5"><div class="mc-glow"></div>' +
          '<div class="mc-fade relative z-10 w-full max-w-[340px] text-center">' +
          '<div class="mc-breathe mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#303030] bg-[#111111]">' +
          '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#888888" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></div>' +
          '<p class="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#888888]">Conexão criptografada com seu banco</p>' +
          '<h2 class="mb-2 flex items-center justify-center gap-2 text-[19px] font-bold leading-tight text-white">' +
          '<svg class="animate-spin" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#888888" stroke-width="2.4" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>Processando saque...</h2>' +
          '<p class="mb-5 text-[12.5px] leading-snug text-[#888888]">Estamos enviando <span class="font-semibold text-white">' + money(saldoAtual()) + '</span> para sua conta</p>' +
          '<div class="mb-5 space-y-2 text-left" id="hsList"></div>' +
          '<p class="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#666666]">Protegido por criptografia AES-256</p></div></main>';
        var lista = document.getElementById('hsList');
        function pintarPasso(n) {
          lista.innerHTML = passos.map(function (s, i) {
            var on = i < n;
            return '<div class="flex items-center gap-2.5 rounded-[16px] border px-3 py-2 ' +
              (on ? 'border-[#303030] bg-[#1b1b1d] opacity-100' : 'border-[#292929] opacity-40') + '">' +
              '<span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full ' + (on ? 'bg-[#a8ff16]' : 'bg-[#1b1b1d]') + '">' +
              (on
                ? '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#090909" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg>'
                : '<span class="h-1.5 w-1.5 rounded-full bg-white/60"></span>') +
              '</span><p class="text-[11.5px] font-medium text-[#cccccc]">' + s + '</p></div>';
          }).join('');
        }
        pintarPasso(0);
        passos.forEach(function (_, i) {
          setTimeout(function () { pintarPasso(i + 1); }, 900 * (i + 1));
        });
        setTimeout(function () { ir('/cash-club-pt/pv11/vsl.html'); }, 900 * passos.length + 700);
      });
    }
  }

  if (page === 'login') {
    var email = document.getElementById('email');
    var salvo = emailSalvo();
    if (email && salvo) email.value = salvo;
    var form = document.querySelector('form');
    function erroLogin(texto) {
      var err = document.querySelector('form p.erro-login');
      if (!err) {
        err = document.createElement('p');
        err.className = 'erro-login text-[11.5px] font-medium text-[#ff6b6b]';
        form.appendChild(err);
      }
      err.hidden = false;
      err.textContent = texto;
    }
    function entrar(ev) {
      if (ev) ev.preventDefault();
      var valor = (email && email.value || '').trim();
      if (!P.emailOk(valor)) {
        erroLogin('Digite um e-mail válido para continuar.');
        return;
      }
      window.CCMembro.entrar(valor).then(function (r) {
        if (!r.ok) {
          if (r.status === 400) erroLogin('Digite o e-mail da sua compra.');
          else if (r.status === 401) erroLogin('Não encontramos uma compra aprovada com este e-mail.');
          else if (r.status === 429) erroLogin('Muitas tentativas. Tente de novo em alguns minutos.');
          else erroLogin('Acesso negado.');
          return;
        }
        ir(appBase() + '/inicio.html');
      });
    }
    if (form) form.addEventListener('submit', entrar);
    var loginBtn = document.getElementById('loginBtn');
    if (loginBtn) loginBtn.addEventListener('click', entrar);
    if (form && !document.getElementById('findEmailBtn')) {
      var findBtn = document.createElement('button');
      findBtn.type = 'button';
      findBtn.id = 'findEmailBtn';
      findBtn.className = 'w-full rounded-[16px] border border-[#303030] bg-[#111111] py-3 text-[12.5px] font-semibold text-white';
      findBtn.textContent = 'Não achou seu e-mail? Encontre pelo nome →';
      var box = document.createElement('div');
      box.id = 'findEmailBox';
      box.hidden = true;
      box.className = 'ma-card mt-3 p-4';
      box.innerHTML = '<p class="text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">Encontrar meu e-mail</p>' +
        '<p class="mt-2 text-[11.5px] leading-relaxed text-[#888888]">Digite o nome que você usou na compra ou parte do e-mail. Mostramos uma dica mascarada.</p>' +
        '<input id="findEmailInput" type="text" placeholder="Seu nome ou e-mail usado na compra" class="mt-3 w-full rounded-[18px] border border-[#303030] bg-[#111111] px-4 py-3 text-[14px] text-white placeholder:text-[#666666] focus:border-[#a8ff16]/60 focus:outline-none">' +
        '<p id="findEmailMsg" class="mt-2 text-[11.5px] leading-relaxed text-[#cccccc]" hidden></p>' +
        '<button type="button" id="findEmailGo" class="mt-3 w-full rounded-[16px] border border-[#303030] bg-[#1b1b1d] py-3 text-[12.5px] font-semibold text-white">Encontrar meu e-mail</button>';
      form.appendChild(findBtn);
      form.appendChild(box);
      findBtn.addEventListener('click', function () { box.hidden = !box.hidden; });
      document.getElementById('findEmailGo').addEventListener('click', function () {
        var q = (document.getElementById('findEmailInput').value || '').trim();
        var msg = document.getElementById('findEmailMsg');
        window.CCMembro.findEmail(q).then(function (r) {
          msg.hidden = false;
          if (r.status === 429) msg.textContent = 'Muitas tentativas. Tente de novo mais tarde.';
          else if (!r.ok) msg.textContent = 'Digite o nome da compra ou parte do e-mail.';
          else if (!(r.body.matches || []).length) msg.textContent = 'Nenhuma compra aprovada correspondeu à busca.';
          else msg.textContent = 'E-mails possíveis: ' + r.body.matches.join(', ');
        });
      });
    }
    ligarAlertas();
    ligarInstalar();
  }

  function urlB64ToUint8Array(base64String) {
    var padding = '='.repeat((4 - base64String.length % 4) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function ligarPushCliente() {
    var pedir = window.Notification ? Notification.requestPermission() : Promise.resolve('denied');
    return pedir.then(function (perm) {
      if (perm !== 'granted' || !('serviceWorker' in navigator) || !window.CCMembro) return;
      return navigator.serviceWorker.ready.then(function (reg) {
        return window.CCMembro.get('/api/membro/push/key').then(function (r) {
          if (!r.ok || !r.body.key) return;
          return reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlB64ToUint8Array(r.body.key),
          }).then(function (sub) {
            return window.CCMembro.post('/api/membro/push/subscribe', {
              sub: sub.toJSON(),
              tz: new Date().getTimezoneOffset(),
            });
          });
        });
      });
    }).catch(function () {});
  }

  function ligarAlertas() {
    var btn = document.querySelector('header button[aria-label="Ativar alertas"], header button[aria-label="Alertas ativos"]');
    if (!btn) return;
    var visto = P.ls('cc_alerts_seen') === '1';
    function pintar() {
      btn.setAttribute('aria-label', visto ? 'Alertas ativos' : 'Ativar alertas');
      btn.className = 'relative flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 transition-colors ' +
        (visto ? 'border-[#303030] bg-[#111111] text-[#888888]' : 'border-[#a8ff16]/45 bg-[#a8ff16]/10 text-[#a8ff16]');
      var label = btn.querySelector('span.hidden, span.sm\\:inline') || btn.querySelector('span');
      if (label && /Alertas ativos|Ativar alertas|Alerts on|Turn on alerts/.test(label.textContent || '')) {
        label.textContent = visto ? 'Alerts on' : 'Turn on alerts';
      }
      var dot = btn.querySelector('.cc-alert-dot');
      if (!visto && !dot) {
        dot = document.createElement('span');
        dot.className = 'cc-alert-dot h-1.5 w-1.5 rounded-full bg-[#a8ff16]';
        btn.appendChild(dot);
      }
      if (visto && dot) dot.remove();
    }
    pintar();
    btn.addEventListener('click', function () {
      visto = true;
      P.setLs('cc_alerts_seen', '1');
      pintar();
      ligarPushCliente();
    });
  }

  function instalarPronto() {
    if (window.__ccInstall) return window.__ccInstall;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var opera = /\bOPR\/|\bOpera\b/i.test(navigator.userAgent) || 'opr' in navigator;
    var standalone = false;
    try { standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
    var b = window.__ccInstall = { event: null, canInstall: false, installed: standalone, ios: ios, opera: opera };
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      b.event = e;
      b.canInstall = true;
      window.dispatchEvent(new Event('cc:install-change'));
    });
    window.addEventListener('appinstalled', function () {
      b.event = null;
      b.canInstall = false;
      b.installed = true;
      window.dispatchEvent(new Event('cc:install-change'));
    });
    return b;
  }

  function promptInstall() {
    var b = instalarPronto();
    if (!b.event) return Promise.resolve('unavailable');
    return b.event.prompt().then(function () { return b.event.userChoice; }).then(function (choice) {
      if (choice && choice.outcome === 'accepted') {
        b.event = null;
        b.canInstall = false;
        b.installed = true;
      }
      window.dispatchEvent(new Event('cc:install-change'));
      return (choice && choice.outcome) || 'dismissed';
    });
  }

  function folhaInstalar() {
    var old = document.getElementById('ccInstallSheet');
    if (old) old.remove();
    var b = instalarPronto();
    var passos = b.ios
      ? ['Tap the Share button in Safari.', 'Choose “Add to Home Screen”.', 'Confirm — the icon becomes an app.']
      : ['Click the install icon in the address bar.', 'Or open the browser menu (⋮) → Install Cash Club.', 'Confirm to pin it to the taskbar.'];
    var wrap = document.createElement('div');
    wrap.id = 'ccInstallSheet';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Como instalar o Cash Club');
    wrap.className = 'fixed inset-0 z-[300] flex items-end justify-center overflow-y-auto bg-black/75 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center';
    wrap.innerHTML =
      '<div class="ma-card ma-in max-h-[calc(100dvh-2rem)] w-full max-w-sm shrink-0 overflow-y-auto p-5">' +
      '<div class="mb-3 flex items-start justify-between gap-3"><div class="flex items-center gap-2.5">' +
      '<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#a8ff16]/12 text-[#a8ff16]">' + INSTALL_ICO.replace('width="13" height="13"', 'width="16" height="16"') + '</span>' +
      '<p class="text-[14px] font-bold text-white">Instalar na sua barra de tarefas</p></div>' +
      '<button type="button" id="ccInstallClose" aria-label="Fechar" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#303030] bg-[#111111] text-[#888888]">' +
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"></path></svg></button></div>' +
      '<p class="mb-3 text-[11.5px] leading-relaxed text-[#888888]">O Cash Club abre na própria janela, a um clique — sem precisar digitar o endereço de novo.</p>' +
      '<ol class="space-y-2">' + passos.map(function (step, i) {
        return '<li class="flex items-start gap-2.5 text-[12px] leading-snug text-[#cccccc]"><span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#1b1b1d] text-[10px] font-black text-[#a8ff16]">' + (i + 1) + '</span>' + step + '</li>';
      }).join('') + '</ol>' +
      (b.canInstall ? '<button type="button" id="ccInstallNow" class="mc-cta mt-4 w-full rounded-[14px] py-3 text-[13px] font-bold">Instalar agora</button>' : '') +
      '</div>';
    wrap.addEventListener('click', function () { wrap.remove(); });
    wrap.querySelector('.ma-card').addEventListener('click', function (ev) { ev.stopPropagation(); });
    document.body.appendChild(wrap);
    document.getElementById('ccInstallClose').addEventListener('click', function () { wrap.remove(); });
    var now = document.getElementById('ccInstallNow');
    if (now) now.addEventListener('click', function () { promptInstall().then(function () { wrap.remove(); }); });
  }

  function ligarInstalar() {
    var b = instalarPronto();
    if (b.installed) return;
    var alerts = document.querySelector('header button[aria-label="Ativar alertas"], header button[aria-label="Alertas ativos"]');
    if (alerts && !document.querySelector('header button[aria-label="Instalar Cash Club na sua barra de tarefas"]')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Instalar Cash Club na sua barra de tarefas');
      btn.className = 'mc-cta flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold disabled:opacity-60';
      btn.innerHTML = INSTALL_ICO + 'Instalar';
      btn.addEventListener('click', function () {
        if (b.canInstall) promptInstall().then(function (out) { if (out === 'unavailable') folhaInstalar(); });
        else folhaInstalar();
      });
      alerts.parentNode.insertBefore(btn, alerts);
    }
    if (page === 'inicio' && !document.getElementById('ccInstallCard')) {
      var notifCard = Array.prototype.find.call(document.querySelectorAll('.ma-card'), function (el) {
        return /Ativar notificações|Turn on notifications/.test(el.textContent || '');
      });
      if (notifCard) {
        var card = document.createElement('div');
        card.id = 'ccInstallCard';
        card.className = 'ma-card ma-in mt-3 p-4';
        card.innerHTML =
          '<div class="flex items-start gap-3"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#a8ff16]/12 text-[#a8ff16]">' +
          INSTALL_ICO.replace('width="13" height="13"', 'width="16" height="16"') + '</span><div class="flex-1">' +
          '<p class="text-[13px] font-bold text-white">Instalar na sua barra de tarefas</p>' +
          '<p class="mt-1 text-[11.5px] leading-relaxed text-[#888888]">Mantenha o Cash Club a um clique — ele abre na própria janela, como um app.</p>' +
          '<button type="button" id="ccInstallCardBtn" class="mt-2.5 rounded-full border border-[#303030] bg-[#1b1b1d] px-3 py-1.5 text-[11px] font-bold text-white">Como instalar</button>' +
          '<ol id="ccInstallHelp" hidden class="mt-2.5 space-y-1.5 text-[11.5px] leading-relaxed text-[#888888]"></ol></div></div>';
        notifCard.insertAdjacentElement('afterend', card);
        var cardBtn = document.getElementById('ccInstallCardBtn');
        var help = document.getElementById('ccInstallHelp');
        function pintarCard() {
          if (b.installed) { card.remove(); return; }
          if (b.canInstall) {
            cardBtn.className = 'mc-cta mt-2.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold disabled:opacity-60';
            cardBtn.textContent = 'Instalar app';
          } else {
            cardBtn.className = 'mt-2.5 rounded-full border border-[#303030] bg-[#1b1b1d] px-3 py-1.5 text-[11px] font-bold text-white';
            cardBtn.textContent = help.hidden ? 'Como instalar' : 'Ocultar passos';
          }
        }
        cardBtn.addEventListener('click', function () {
          if (b.canInstall) {
            cardBtn.disabled = true;
            cardBtn.textContent = 'Abrindo…';
            promptInstall().then(function (out) {
              cardBtn.disabled = false;
              if (out === 'unavailable') folhaInstalar();
              pintarCard();
            });
            return;
          }
          help.hidden = !help.hidden;
          if (!help.hidden) {
            var passos = b.ios
              ? ['1. Toque no botão Compartilhar do Safari.', '2. Escolha “Adicionar à Tela de Início”.', '3. Confirme — o ícone aparece como um app.']
              : ['1. Clique no ícone de instalar na barra de endereços.', '2. Ou abra o menu do navegador (⋮) → Instalar Cash Club.', '3. Confirme para fixar na barra de tarefas.'];
            help.innerHTML = passos.map(function (t) { return '<li>' + t + '</li>'; }).join('');
          }
          pintarCard();
        });
        window.addEventListener('cc:install-change', pintarCard);
        pintarCard();
      }
    }
  }

  function ligarInicio(eu) {
    var nome = nomeDe(eu).split(' ')[0];
    var h1 = document.querySelector('h1');
    if (h1) h1.textContent = 'Você entrou, ' + nome + '!';
    var progresso = (eu && eu.progresso) || {};
    var watched = LESSONS.filter(function (l) { return progresso['aula-' + l.id]; }).map(function (l) { return l.id; });
    var artigos = document.querySelectorAll('article.ma-card');
    var aberto = null;
    var playHtml = [];

    function marcarPasso(i) {
      var roadmap = document.querySelectorAll('.ma-card ul li');
      if (!roadmap[i]) return;
      var marca = roadmap[i].querySelector('span');
      if (marca) {
        marca.className = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-black bg-[#a8ff16] text-[#090909]';
        marca.textContent = '✓';
      }
    }

    function atualizarContagem() {
      var p = Array.prototype.find.call(document.querySelectorAll('p'), function (el) {
        return /aulas assistidas/.test(el.textContent || '');
      });
      if (p) p.innerHTML = watched.length + '/5 aulas assistidas. Abra sua conta de corretora com o mesmo e-mail para operar com os sinais.';
      if (watched.length >= 5) marcarPasso(0);
      if (progresso.plano) marcarPasso(1);
      if (progresso.pocket && progresso.pocket.deposit) marcarPasso(2);
    }

    function marcar(id) {
      if (watched.indexOf(id) < 0) watched.push(id);
      window.CCMembro.progresso('aula-' + id, { watched: true });
      var art = artigos[id - 1];
      if (art) {
        var badge = art.querySelector('.rounded-full.border');
        if (badge) {
          badge.className = 'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 border-[#a8ff16]/30 bg-[#a8ff16]/10 text-[#a8ff16]';
          badge.innerHTML = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg><span class="text-[8.5px] font-bold uppercase tracking-[0.12em]">Assistida</span>';
        }
      }
      atualizarContagem();
    }

    function ligarPlay(art, i) {
      var play = art.querySelector('button[aria-label^="Play"]');
      if (!play) return;
      play.addEventListener('click', function () { abrirAula(i); });
    }

    function fecharOutros(exceto) {
      Array.prototype.forEach.call(artigos, function (art, i) {
        if (i === exceto) return;
        var box = art.querySelector('.relative.mx-4');
        if (!box || !box.querySelector('vturb-smartplayer')) return;
        box.innerHTML = playHtml[i] || '';
        ligarPlay(art, i);
      });
    }

    function abrirAula(i) {
      var lesson = LESSONS[i];
      var art = artigos[i];
      if (!lesson || !art) return;
      fecharOutros(i);
      aberto = lesson.id;
      var box = art.querySelector('.relative.mx-4');
      if (!box) return;
      box.innerHTML = '<vturb-smartplayer id="vid-' + lesson.player + '" style="display:block;margin:0 auto;width:100%"><div class="vturb-player-placeholder" style="position:relative;width:100%;padding:56.25% 0 0;z-index:0;background-color:#000"></div></vturb-smartplayer>';
      var s = document.createElement('script');
      s.src = 'https://scripts.converteai.net/d331dfa7-f65a-427e-934f-2c0eb96fde35/players/' + lesson.player + '/v4/player.js';
      s.async = true;
      document.head.appendChild(s);
      var playerEl = box.querySelector('vturb-smartplayer');
      if (playerEl) playerEl.addEventListener('video:play', function () { marcar(lesson.id); });
    }

    Array.prototype.forEach.call(artigos, function (art, i) {
      var lesson = LESSONS[i];
      if (!lesson) return;
      var titulo = art.querySelector('h2');
      if (titulo) titulo.textContent = lesson.track;
      var box = art.querySelector('.relative.mx-4');
      playHtml[i] = box ? box.innerHTML : '';
      if (watched.indexOf(lesson.id) >= 0) marcar(lesson.id);
      ligarPlay(art, i);
    });

    var pocket = Array.prototype.find.call(document.querySelectorAll('a'), function (a) {
      return /Go to Pocket|Ir para a Pocket/.test(a.textContent || '');
    });
    if (pocket) {
      pocket.href = pocketUrl(eu.email);
      pocket.addEventListener('click', function () {
        window.CCMembro.progresso('pocket', Object.assign({}, progresso.pocket || {}, { clicked: true }));
      });
    }
    var pocketCard = pocket && pocket.closest('.ma-card');
    if (pocketCard && !document.getElementById('pocketConfirmBtn')) {
      var hint = document.createElement('p');
      hint.className = 'mt-2 text-center text-[11px] text-[#888888]';
      hint.innerHTML = 'Cupom <b class="text-white">50START</b> aplicado automaticamente';
      pocket.insertAdjacentElement('afterend', hint);
      var confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.id = 'pocketConfirmBtn';
      confirmBtn.className = 'mt-3 w-full rounded-[16px] border border-[#303030] bg-[#1b1b1d] py-3 text-[12.5px] font-semibold text-white';
      confirmBtn.textContent = (progresso.pocket && progresso.pocket.deposit)
        ? 'Depósito na Pocket confirmado'
        : 'Já criei minha conta e depositei';
      confirmBtn.disabled = Boolean(progresso.pocket && progresso.pocket.deposit);
      hint.insertAdjacentElement('afterend', confirmBtn);
      confirmBtn.addEventListener('click', function () {
        window.CCMembro.post('/api/membro/pocket/deposit', {}).then(function (r) {
          if (!r.ok) return;
          progresso.pocket = { clicked: true, deposit: true };
          eu.pro = true;
          confirmBtn.textContent = 'Depósito na Pocket confirmado';
          confirmBtn.disabled = true;
          atualizarContagem();
        });
      });
    }

    var notif = botoesPorTexto('Ativar notificações')[0];
    if (notif) {
      notif.addEventListener('click', function () {
        ligarPushCliente().then(function () {
          P.setLs('cc_push', '1');
          notif.textContent = 'Notificações ativadas';
        });
      });
    }

    if (eu.streak >= 2 && !document.getElementById('ccStreakPill')) {
      var pill = document.createElement('p');
      pill.id = 'ccStreakPill';
      pill.className = 'mt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#a8ff16]';
      pill.textContent = eu.streak + ' dias seguidos';
      var h1s = document.querySelector('h1');
      if (h1s) h1s.insertAdjacentElement('afterend', pill);
    }

    var mainInicio = document.querySelector('main .mx-auto');
    if (mainInicio && !document.getElementById('ccDemoCard')) {
      var demoCard = document.createElement('div');
      demoCard.id = 'ccDemoCard';
      demoCard.className = 'ma-card ma-in mt-3 p-4';
      demoCard.innerHTML = '<p class="text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">Conta demo</p>' +
        '<p class="mt-1 text-[13px] font-bold text-white">Pratique com US$ 50</p>' +
        '<p id="ccDemoBal" class="mt-1 text-[11.5px] text-[#888888]">Abra uma banca virtual e opere o próximo sinal com US$ 1.</p>' +
        '<button type="button" id="ccDemoStart" class="mt-3 rounded-full border border-[#303030] bg-[#1b1b1d] px-3 py-1.5 text-[11px] font-bold text-white">Iniciar demo</button>';
      var roadmapCard = document.querySelector('.ma-card');
      if (roadmapCard) roadmapCard.insertAdjacentElement('afterend', demoCard);
      document.getElementById('ccDemoStart').addEventListener('click', function () {
        window.CCMembro.post('/api/membro/demo/start', {}).then(function (r) {
          if (r.ok && r.body.account) {
            document.getElementById('ccDemoBal').textContent = 'Saldo US$ ' + Number(r.body.account.balance).toFixed(2) + ' · resultados simulados';
          }
        });
      });
      window.CCMembro.get('/api/membro/demo').then(function (r) {
        if (r.ok && r.body.account) {
          document.getElementById('ccDemoBal').textContent = 'Saldo US$ ' + Number(r.body.account.balance).toFixed(2) + ' · resultados simulados';
        }
      });
    }
    if (mainInicio && !document.getElementById('ccBriefCard')) {
      var brief = document.createElement('div');
      brief.id = 'ccBriefCard';
      brief.className = 'ma-card ma-in mt-3 p-4';
      brief.innerHTML = '<p class="text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">Resumo diário</p><p id="ccBriefTxt" class="mt-2 text-[12.5px] leading-relaxed text-[#cccccc]">Carregando mercados ao vivo…</p>';
      var demoEl = document.getElementById('ccDemoCard');
      if (demoEl) demoEl.insertAdjacentElement('afterend', brief);
      window.CCMembro.get('/api/membro/sinais/briefing').then(function (r) {
        var el = document.getElementById('ccBriefTxt');
        if (!el) return;
        if (!r.ok) { el.textContent = 'O resumo de mercado está indisponível agora.'; return; }
        var btc = r.body.btc;
        var top = r.body.top;
        el.textContent = (btc ? ('BTC ' + (btc.change24h > 0 ? '+' : '') + btc.change24h + '% · ') : '') +
          (top ? (top.ticker + ' lidera os mercados gratuitos hoje.') : 'Os mercados de cripto ao vivo estão abertos.');
      });
    }
    if (mainInicio && !document.getElementById('ccFeedCard')) {
      var feed = document.createElement('div');
      feed.id = 'ccFeedCard';
      feed.className = 'ma-card ma-in mt-3 p-4';
      feed.innerHTML = '<p class="text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">Comunidade</p><p class="mt-1 text-[13px] font-bold text-white">Sinais ao vivo</p><ul id="ccFeedList" class="mt-3 space-y-2"></ul>';
      var briefEl = document.getElementById('ccBriefCard');
      if (briefEl) briefEl.insertAdjacentElement('afterend', feed);
      window.CCMembro.get('/api/membro/sinais/feed').then(function (r) {
        var list = document.getElementById('ccFeedList');
        if (!list) return;
        var items = (r.body && r.body.items) || [];
        if (!items.length) {
          list.innerHTML = '<li class="text-[11.5px] text-[#888888]">Os sinais dos membros aparecerão aqui.</li>';
          return;
        }
        list.innerHTML = items.slice(0, 8).map(function (it) {
          return '<li class="flex items-center justify-between text-[12px]"><span class="text-white">' + it.name + ' · ' + it.ticker + ' ' + it.direction + '</span><span class="' + (it.result === 'win' ? 'text-[#a8ff16]' : 'text-[#ff6b6b]') + '">' + String(it.result || '').toUpperCase() + '</span></li>';
        }).join('');
      });
    }

    if (ss('cc_welcome_seen') !== '1') {
      var welcome = document.createElement('div');
      welcome.className = 'fixed inset-0 z-[200] flex items-center justify-center bg-black/80 px-5 backdrop-blur-sm';
      welcome.innerHTML =
        '<div class="ma-card ma-in w-full max-w-sm p-6 text-center">' +
        '<span class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a8ff16]/35 bg-[#a8ff16]/12 p-2"><img alt="Cash Club" width="26" height="26" src="/cash-club-pt/logo-mark.png"/></span>' +
        '<h2 class="text-[19px] font-black leading-tight text-white">Bem-vindo ao Cash Club!</h2>' +
        '<p class="mt-2 text-[12.5px] leading-relaxed text-[#888888]">Este é seu app, onde você ganha usando inteligência artificial.</p>' +
        '<p class="mt-5 text-left text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#666666]">Conclua estas etapas</p>' +
        '<ul class="mt-2.5 space-y-2 text-left">' +
        ['Assista às 5 aulas', 'Use o Acelerador', 'Ative sua Pocket'].map(function (t, i) {
          return '<li class="flex items-center gap-2.5 text-[12px] text-[#cccccc]"><span class="flex h-6 w-6 items-center justify-center rounded-lg bg-[#1b1b1d] text-[10px] font-black text-[#888888]">' + (i + 1) + '</span>' + t + '</li>';
        }).join('') +
        '</ul><p class="mt-3 text-[10.5px] text-[#666666]">Tempo total: ~15 minutos</p>' +
        '<button type="button" id="welcomeGo" class="mc-cta mt-4 w-full rounded-[16px] py-3.5 text-[14px] font-bold">Começar agora</button></div>';
      document.body.appendChild(welcome);
      document.getElementById('welcomeGo').addEventListener('click', function () {
        setSs('cc_welcome_seen', '1');
        welcome.remove();
      });
    }
    atualizarContagem();
  }

  function ligarTrade(eu) {
    var SCAN_MS = 3600;
    var phase = 'idle';
    var signal = null;
    var signalId = null;
    var cursor = 0;
    var active = 0;
    var left = 60;
    var cooldownUntil = Number(P.ls('cc_cd') || 0);
    var grid = document.querySelector('main .grid.grid-cols-3');
    var tiles = document.querySelectorAll('main .grid.grid-cols-3 > div');
    var motores = document.querySelectorAll('main .ma-card .relative.flex.items-start.justify-between > div');
    var stream = document.querySelector('main .ma-card .relative.flex.items-start.justify-between > span:nth-child(2)');
    var status = Array.prototype.find.call(document.querySelectorAll('main p'), function (el) {
      return /Motores sincronizados/.test(el.textContent || '');
    });
    var barra = document.querySelector('main .h-\\[3px\\]') || document.querySelector('main div.mt-2');
    var btn = botoesPorTexto('Gerar sinal')[0] || botoesPorTexto('Gerar sinal com IA')[0];
    var clock = null;
    var lista = eu.pro ? ASSETS.concat([
      { ticker: 'LTC', name: 'Litecoin', glyph: 'Ł', tint: '191,187,187' },
      { ticker: 'DOT', name: 'Polkadot', glyph: '●', tint: '230,0,122' },
      { ticker: 'POL', name: 'Polygon', glyph: '⬟', tint: '130,71,229' },
    ]) : ASSETS;

    Array.prototype.forEach.call(tiles, function (tile, i) {
      var asset = lista[i] || ASSETS[i % ASSETS.length];
      if (!asset) return;
      tile.style.setProperty('--tint', asset.tint);
      var spans = tile.querySelectorAll('span');
      var ico = tile.querySelector('span.relative.z-10.mb-1\\.5') || spans[1];
      if (ico) ico.innerHTML = '<span style="font-size:18px;font-weight:900;color:rgb(' + asset.tint + ')">' + asset.glyph + '</span>';
      if (spans[2]) spans[2].textContent = asset.ticker;
      if (spans[3]) spans[3].textContent = asset.name;
    });
    tiles = document.querySelectorAll('main .grid.grid-cols-3 > div');

    if (!document.getElementById('ccTradeHist')) {
      var hist = document.createElement('div');
      hist.id = 'ccTradeHist';
      hist.className = 'ma-card ma-in mt-4 p-4';
      hist.innerHTML = '<p class="text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">Histórico</p><ul id="ccTradeHistList" class="mt-2 space-y-1.5"></ul>';
      var help = document.querySelector('main a[href*="inicio"]');
      if (help) help.insertAdjacentElement('beforebegin', hist);
      else if (btn) btn.insertAdjacentElement('afterend', hist);
    }
    if (!document.getElementById('ccCooldown')) {
      var cd = document.createElement('p');
      cd.id = 'ccCooldown';
      cd.className = 'mt-2 text-center text-[11px] text-[#888888]';
      cd.hidden = true;
      if (btn) btn.insertAdjacentElement('afterend', cd);
    }
    if (!document.getElementById('ccDemoBanner')) {
      var ban = document.createElement('p');
      ban.id = 'ccDemoBanner';
      ban.className = 'mb-3 text-center text-[11px] text-[#888888]';
      ban.hidden = true;
      var wrap = document.querySelector('main .mx-auto');
      if (wrap) wrap.insertBefore(ban, wrap.firstChild);
    }

    function pintarHistorico() {
      window.CCMembro.get('/api/membro/sinais/history').then(function (r) {
        var list = document.getElementById('ccTradeHistList');
        if (!list) return;
        var items = (r.body && r.body.items) || [];
        if (!items.length) {
          list.innerHTML = '<li class="text-[11.5px] text-[#888888]">Nenhum sinal ainda.</li>';
          return;
        }
        list.innerHTML = items.slice(0, 8).map(function (it) {
          var res = it.result ? String(it.result).toUpperCase() : 'OPEN';
          var cor = it.result === 'win' ? 'text-[#a8ff16]' : it.result === 'loss' ? 'text-[#ff6b6b]' : 'text-[#888888]';
          return '<li class="flex items-center justify-between text-[12px]"><span class="text-white">' + it.ticker + ' ' + it.direction + '</span><span class="' + cor + '">' + res + '</span></li>';
        }).join('');
      });
    }

    function pintarDemo() {
      window.CCMembro.get('/api/membro/demo').then(function (r) {
        var el = document.getElementById('ccDemoBanner');
        if (!el) return;
        if (r.ok && r.body.account) {
          el.hidden = false;
          el.textContent = 'Conta DEMO · saldo US$ ' + Number(r.body.account.balance).toFixed(2) + ' · resultados simulados';
        }
      });
    }

    function tickCooldown() {
      var leftCd = Math.ceil((cooldownUntil - Date.now()) / 1000);
      var el = document.getElementById('ccCooldown');
      if (!btn) return;
      if (!eu.pro && leftCd > 0 && phase === 'idle') {
        btn.disabled = true;
        if (el) { el.hidden = false; el.textContent = 'Próximo sinal em 00:' + String(leftCd).padStart(2, '0'); }
      } else {
        if (el) el.hidden = true;
        if (phase === 'idle') btn.disabled = false;
      }
    }

    function glifo(ticker, size) {
      var asset = lista.find(function (a) { return a.ticker === ticker; }) || { glyph: ticker, tint: '168,255,22' };
      return '<span style="font-size:' + size + 'px;font-weight:900;color:rgb(' + asset.tint + ')">' + asset.glyph + '</span>';
    }

    function countUp(el, to) {
      var start = null;
      function step(now) {
        start = start == null ? now : start;
        var p = Math.min(1, (now - start) / 620);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + '%';
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function pintarMotores() {
      var scanning = phase === 'scanning';
      var kept = (phase === 'idle' || phase === 'signal') && signal;
      if (stream) stream.className = 'absolute left-[16%] right-[16%] top-[26px] h-[2px] rounded-full bg-[linear-gradient(90deg,transparent,#a8ff16,transparent)] ' + (scanning ? 'ma-stream' : 'opacity-0');
      Array.prototype.forEach.call(motores, function (motor, i) {
        var lit = scanning || (kept && i === active);
        var wrap = motor.querySelector('span');
        if (!wrap) return;
        wrap.className = lit ? 'relative' : 'contents';
        Array.prototype.forEach.call(wrap.querySelectorAll('.ma-ring'), function (r) { r.remove(); });
        var orb = wrap.querySelector('span.relative.flex, span.flex');
        if (lit) {
          var r1 = document.createElement('span');
          r1.className = 'ma-ring absolute -inset-[5px] rounded-full border border-[#a8ff16]/60';
          var r2 = document.createElement('span');
          r2.className = 'ma-ring ma-ring-late absolute -inset-[5px] rounded-full border border-[#a8ff16]/30';
          wrap.insertBefore(r2, wrap.firstChild);
          wrap.insertBefore(r1, wrap.firstChild);
        }
        if (orb) {
          orb.style.filter = lit ? 'saturate(1.25) brightness(1.08)' : '';
          orb.style.transform = lit ? 'translateY(-2px) scale(1.04)' : '';
        }
      });
    }

    function pintarTiles() {
      Array.prototype.forEach.call(tiles, function (tile, i) {
        var asset = lista[i] || ASSETS[i % ASSETS.length];
        var on = phase === 'scanning' && i === cursor % tiles.length;
        var locked = phase !== 'scanning' && signal && asset && signal.ticker === asset.ticker;
        tile.className = 'relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border p-3 transition-all ' +
          (on ? 'ma-tile-on ma-tile-hit' : locked ? 'ma-tile-on ma-tile-lock cursor-pointer' : phase === 'scanning' ? 'ma-tile-idle' : 'border-[#303030] bg-[#111111]');
        var ticker = tile.querySelectorAll('span')[2];
        if (ticker) ticker.className = 'relative z-10 text-[11.5px] font-bold ' + (on || locked ? 'text-[#a8ff16]' : 'text-white');
        var flag = tile.querySelector('.ma-tile-flag');
        if (locked && !flag) {
          flag = document.createElement('span');
          flag.className = 'ma-tile-flag absolute right-1.5 top-1.5 z-10 rounded-full bg-[#a8ff16] px-1.5 py-[1px] text-[7.5px] font-black leading-tight tracking-[0.08em] text-[#090909]';
          flag.textContent = 'HIT';
          tile.appendChild(flag);
        }
        if (!locked && flag) flag.remove();
        tile.onclick = locked ? function () { mostrarSinal(); } : null;
      });
      pintarMotores();
    }

    function resolverAtual() {
      if (!signalId) return;
      window.CCMembro.post('/api/membro/sinais/resolve', { id: signalId }).then(function (r) {
        if (r.body && r.body.pending) {
          setTimeout(resolverAtual, r.body.waitMs || 5000);
          return;
        }
        if (r.ok && r.body.result) {
          window.CCMembro.post('/api/membro/demo/resolve', { id: signalId }).catch(function () {});
          pintarHistorico();
          pintarDemo();
        }
      });
    }

    function mostrarSinal() {
      if (!signal) return;
      phase = 'signal';
      left = 60;
      var sell = signal.direction === 'SELL';
      var old = document.getElementById('sinalModal');
      if (old) old.remove();
      var modal = document.createElement('div');
      modal.id = 'sinalModal';
      modal.className = 'ma-overlay fixed inset-0 z-[190] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm';
      modal.innerHTML =
        '<div class="ma-modal-in ma-card relative w-full max-w-sm overflow-hidden"><div class="relative p-4 pb-3">' +
        '<button type="button" id="sinalClose" aria-label="Fechar sinal" class="absolute right-3.5 top-3.5 text-[#666666]">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"></path></svg></button>' +
        '<div class="flex items-center gap-3"><span class="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-[#303030] bg-[#1b1b1d] text-white">' + glifo(signal.ticker, 24) + '</span>' +
        '<div><h2 class="text-[15px] font-bold text-white">' + (signal.name || signal.ticker) + '</h2><p class="text-[10px] uppercase tracking-[0.14em] text-[#666666]">' + signal.ticker + ' · M1</p></div></div></div>' +
        '<div class="ma-hairline mx-4"></div>' +
        '<div class="relative flex flex-col items-center px-6 py-6" style="background:' + (sell ? 'radial-gradient(70% 80%, rgba(255,107,107,.16), transparent 70%)' : 'radial-gradient(70% 80%, rgba(168,255,22,.16), transparent 70%)') + '">' +
        '<span class="relative mb-3 flex h-14 w-14 items-center justify-center"><span class="ma-flash pointer-events-none absolute -inset-6 rounded-full' + (sell ? ' ma-flash-sell' : '') + '"></span>' +
        '<span class="ma-pop relative flex h-14 w-14 items-center justify-center rounded-2xl text-[#090909] ' + (sell ? 'bg-[linear-gradient(160deg,#ff8f8f,#ff6b6b_55%,#c81f1f)] shadow-[0_12px_30px_-8px_rgba(255,107,107,.7)]' : 'bg-[linear-gradient(160deg,#c6ff6b,#a8ff16_55%,#6fbf00)] shadow-[0_12px_30px_-8px_rgba(168,255,22,.7)]') + '">' +
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + (sell ? '<path d="M12 19V5M5 12l7 7 7-7"></path>' : '<path d="M12 5v14M19 12l-7-7-7 7"></path>') + '</svg></span></span>' +
        '<p class="ma-title-in text-[42px] font-black leading-none tracking-tight ' + (sell ? 'text-[#ff6b6b]' : 'text-[#a8ff16]') + '">' + signal.direction + '</p>' +
        '<p class="ma-line-in mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#888888]">' + (signal.timeframe || 'M1 · 1 minuto') + '</p>' +
        '<div class="mt-4 grid w-full grid-cols-3 gap-2">' +
        [['Confiança', signal.confidence, 0], ['Pontuação', signal.score, 90], ['Força', signal.strength, 180]].map(function (m) {
          return '<div class="ma-metric-in rounded-xl border border-[#303030] bg-[#0d0d0d] py-2 text-center" style="animation-delay:' + m[2] + 'ms"><p class="tabular text-[15px] font-bold leading-none text-white" data-count="' + m[1] + '">0%</p><p class="mt-1 text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#666666]">' + m[0] + '</p></div>';
        }).join('') + '</div></div><div class="ma-hairline mx-4"></div><div class="p-4">' +
        '<div class="mb-2.5 flex items-center justify-between"><span class="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#888888]"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>Janela de entrada</span><span class="tabular text-[15px] font-bold text-white" id="sinalClock">00:60</span></div>' +
        '<div class="h-2 overflow-hidden rounded-full bg-[#1b1b1d]"><div id="sinalBar" class="ma-bar h-full rounded-full bg-[linear-gradient(90deg,#a8ff16,#6fbf00)] transition-all duration-1000 ease-linear" style="width:100%"></div></div>' +
        '<a href="' + pocketUrl(eu.email) + '" target="_blank" rel="noreferrer" class="mc-cta mt-3.5 flex w-full items-center justify-center gap-2 rounded-[16px] py-3.5 text-[14.5px] font-bold">Abrir na Pocket</a>' +
        '<button type="button" id="sinalDemo" class="mt-2 w-full rounded-[16px] border border-[#303030] bg-[#1b1b1d] py-3 text-[12.5px] font-semibold text-white">Operar na demo · US$ 1</button>' +
        '<button type="button" id="sinalBack" class="mt-2 w-full py-1 text-center text-[11.5px] text-[#666666] underline decoration-[#303030] underline-offset-4">Voltar à grade</button></div></div>';
      document.body.appendChild(modal);
      function fechar() {
        phase = 'idle';
        if (clock) clearInterval(clock);
        modal.remove();
        if (btn) {
          btn.disabled = false;
          btn.className = btn.className.replace(' mc-cta-busy', '');
          btn.innerHTML = ROCKET + 'Gerar outro sinal';
        }
        if (status) status.innerHTML = '<span class="text-[#a8ff16]">Último sinal · ' + signal.ticker + ' ' + signal.direction + '</span>';
        pintarTiles();
        tickCooldown();
      }
      Array.prototype.forEach.call(modal.querySelectorAll('[data-count]'), function (el) {
        countUp(el, Number(el.getAttribute('data-count') || '0'));
      });
      document.getElementById('sinalClose').addEventListener('click', fechar);
      document.getElementById('sinalBack').addEventListener('click', fechar);
      document.getElementById('sinalDemo').addEventListener('click', function () {
        window.CCMembro.post('/api/membro/demo/start', {}).then(function () {
          return window.CCMembro.post('/api/membro/demo/trade', { id: signalId });
        }).then(function (r) {
          var b = document.getElementById('sinalDemo');
          if (b) b.textContent = r.ok ? 'Operação demo aberta' : 'Não foi possível abrir a operação demo';
          pintarDemo();
        });
      });
      if (clock) clearInterval(clock);
      clock = setInterval(function () {
        left = Math.max(0, left - 1);
        var c = document.getElementById('sinalClock');
        var b = document.getElementById('sinalBar');
        if (c) c.textContent = '00:' + String(left).padStart(2, '0');
        if (b) b.style.width = ((left / 60) * 100) + '%';
        if (left === 0) resolverAtual();
      }, 1000);
      if (btn) {
        btn.disabled = false;
        btn.className = btn.className.replace(' mc-cta-busy', '');
        btn.innerHTML = ROCKET + 'Gerar outro sinal';
      }
    }

    if (btn) {
      btn.addEventListener('click', function () {
        if (phase === 'scanning') return;
        if (!eu.pro && Date.now() < cooldownUntil) return;
        phase = 'scanning';
        signal = null;
        signalId = null;
        cursor = 0;
        btn.disabled = true;
        btn.className = (btn.className || '') + ' mc-cta-busy';
        btn.innerHTML = '<svg class="ma-spin" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.2-8.5"></path></svg>Analisando o mercado…<span class="ma-dots" aria-hidden="true"><span></span><span></span><span></span></span>';
        if (status) status.innerHTML = '<span class="text-[#a8ff16]">Analisando mercados de cripto ao vivo</span>';
        if (barra) {
          barra.className = 'mt-2 h-[3px] overflow-hidden rounded-full bg-[#1b1b1d] transition-opacity opacity-100';
          barra.innerHTML = '<div class="ma-progress h-full rounded-full bg-[linear-gradient(90deg,#6fbf00,#a8ff16)]"></div>';
        }
        if (grid) {
          grid.classList.add('ma-grid-busy');
          if (!grid.querySelector('.ma-sweep')) {
            var sweep = document.createElement('span');
            sweep.className = 'ma-sweep pointer-events-none absolute inset-0 z-20';
            grid.appendChild(sweep);
          }
        }
        var n = 0;
        var tick = setInterval(function () {
          cursor = n % tiles.length;
          pintarTiles();
          n += 1;
        }, Math.round(SCAN_MS / Math.max(1, tiles.length)));
        var pedido = window.CCMembro.get('/api/membro/sinais/best');
        setTimeout(function () {
          clearInterval(tick);
          pedido.then(function (r) {
            if (barra) barra.className = 'mt-2 h-[3px] overflow-hidden rounded-full bg-[#1b1b1d] transition-opacity opacity-0';
            if (grid) {
              grid.classList.remove('ma-grid-busy');
              var sw = grid.querySelector('.ma-sweep');
              if (sw) sw.remove();
            }
            if (!r.ok) {
              phase = 'idle';
              if (btn) {
                btn.disabled = false;
                btn.className = btn.className.replace(' mc-cta-busy', '');
                btn.innerHTML = ROCKET + 'Gerar sinal com IA';
              }
              if (status) status.textContent = r.status === 429 ? 'Aguarde o cooldown terminar.' : 'Dados de mercado indisponíveis agora.';
              if (r.status === 429 && r.body.waitMs) {
                cooldownUntil = Date.now() + r.body.waitMs;
                P.setLs('cc_cd', String(cooldownUntil));
              }
              tickCooldown();
              pintarTiles();
              return;
            }
            signal = r.body.signal;
            signalId = r.body.id;
            cursor = Math.max(0, lista.findIndex(function (s) { return s.ticker === signal.ticker; }));
            active = Math.floor(Math.random() * 3);
            if (!eu.pro) {
              cooldownUntil = Date.now() + 60000;
              P.setLs('cc_cd', String(cooldownUntil));
            }
            var sinais = ((eu && eu.progresso && eu.progresso.sinais) || {});
            var nSinais = Number(sinais.n || 0) + 1;
            if (eu && eu.progresso) eu.progresso.sinais = { n: nSinais, wins: Number(sinais.wins || 0), losses: Number(sinais.losses || 0) };
            window.CCMembro.progresso('sinais', { n: nSinais, wins: Number(sinais.wins || 0), losses: Number(sinais.losses || 0) });
            mostrarSinal();
            pintarHistorico();
          });
        }, SCAN_MS);
      });
    }
    pintarTiles();
    pintarHistorico();
    pintarDemo();
    tickCooldown();
    setInterval(tickCooldown, 1000);
  }

  function ligarAccelerator(eu) {
    var main = document.querySelector('main');
    if (!main) return;
    var stage = 'intro';
    var goal = null;
    var pace = null;
    var time = null;
    var plan = null;
    try { plan = JSON.parse(P.ls('cc_accel') || 'null'); } catch (e) { plan = null; }
    if (!plan && eu.progresso && eu.progresso.plano) plan = eu.progresso.plano;

    function recommendCapital(g, weightPace, weightDedication) {
      var paceFactor = weightPace === 3 ? 1.8 : weightPace === 2 ? 1 : 0.6;
      var timeFactor = weightDedication === 3 ? 0.85 : weightDedication === 2 ? 1 : 1.25;
      var raw = (g / 26) * paceFactor * timeFactor;
      return Math.max(50, Math.round(raw / 25) * 25);
    }
    function projections(capital, g) {
      return [capital * 0.67, capital, capital * 2].map(function (v) {
        var value = Math.max(25, Math.round(v / 25) * 25);
        return { value: value, months: Math.max(1, Math.round(g / (value * 7.5))) };
      });
    }
    function choice(item, on) {
      return '<button type="button" class="ma-choice flex w-full items-center gap-3.5 p-4 text-left ' + (on ? 'ma-choice-on' : '') + '">' +
        '<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#303030] bg-[#1b1b1d] text-[17px]">' + item.icon + '</span>' +
        '<span class="flex-1"><span class="block text-[14.5px] font-semibold text-white">' + item.label + '</span>' +
        (item.note ? '<span class="mt-0.5 block text-[11px] text-[#888888]">' + item.note + '</span>' : '') +
        '</span><svg class="ma-choice-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"></path></svg></button>';
    }
    function segs(atual) {
      var ordem = ['goal', 'pace', 'time'];
      var index = ordem.indexOf(atual);
      return '<div class="flex gap-1.5" aria-hidden="true">' + ordem.map(function (_, i) {
        return '<span class="ma-seg ' + (i <= index ? 'ma-seg-on' : '') + '"></span>';
      }).join('') + '</div>';
    }

    function render() {
      if (stage === 'intro') {
        main.innerHTML = '<div class="mx-auto w-full max-w-md px-4 py-5"><div class="ma-in text-center"><span class="ma-badge mb-4">Acelerador de metas</span><div class="ma-card mt-2 p-6">' +
          '<span class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#a8ff16]/35 bg-[#a8ff16]/12 text-[#a8ff16]"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"></path></svg></span>' +
          '<h1 class="text-[21px] font-black leading-tight text-white">Quer alcançar sua meta financeira mais rápido?</h1>' +
          '<p class="mt-2.5 text-[12.5px] leading-relaxed text-[#888888]">Em três passos rápidos, a IA cria um plano personalizado para você alcançar sua meta mais rápido do que imagina.</p>' +
          (plan ? '<div class="mt-4 rounded-[16px] border border-[#a8ff16]/25 bg-[#151b0d] p-3.5 text-left"><p class="text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#a8ff16]">Última simulação</p><p class="mt-1.5 text-[12.5px] text-[#cccccc]">' + usd(plan.goal) + '<span class="text-[#666666]">/mês</span> · ' + plan.months + ' · ' + usd(plan.capital) + ' recomendado</p></div>' : '') +
          '<button type="button" id="accStart" class="mc-cta mt-5 w-full rounded-[16px] py-3.5 text-[14px] font-bold">Começar agora</button></div></div>' +
          '<p class="ma-in mt-4 text-center text-[11px] leading-relaxed text-[#666666]">Leva 1 minuto. Você pode refazer a simulação quando quiser.</p></div>';
        document.getElementById('accStart').addEventListener('click', function () { stage = 'goal'; render(); });
        return;
      }
      if (stage === 'result' && plan) {
        var rows = projections(plan.capital, plan.goal);
        var fastest = rows[rows.length - 1];
        var planMonths = (rows.find(function (r) { return r.value === plan.capital; }) || rows[1]).months;
        main.innerHTML = '<div class="mx-auto w-full max-w-md px-4 py-5"><div class="ma-in"><span class="ma-badge mb-3">Capital recomendado</span><div class="ma-card p-6 text-center">' +
          '<p class="text-[10px] font-bold uppercase tracking-[0.18em] text-[#666666]">Para alcançar</p><p class="mt-1 text-[13px] font-semibold text-[#cccccc]">' + usd(plan.goal) + '<span class="text-[#888888]">/mês</span> in ' + plan.months + '</p>' +
          '<p class="ma-count mt-4 text-[42px] font-black leading-none tracking-tight text-[#a8ff16]">' + usd(plan.capital) + '</p><p class="mt-1.5 text-[11px] text-[#666666]">capital inicial</p><div class="ma-hairline my-5"></div>' +
          '<p class="mb-2.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#666666]">Projeção</p><ul class="space-y-1.5">' +
          rows.map(function (r) {
            var on = r.value === plan.capital;
            return '<li class="flex items-center justify-between rounded-xl border px-3.5 py-2.5 ' + (on ? 'border-[#a8ff16]/40 bg-[#151b0d]' : 'border-[#303030] bg-[#0d0d0d]') + '"><span class="text-[13px] font-bold ' + (on ? 'text-[#a8ff16]' : 'text-white') + '">' + usd(r.value) + '</span><span class="text-[11.5px] text-[#888888]">' + r.months + ' mês</span></li>';
          }).join('') +
          '</ul><p class="mt-3 text-[11px] leading-relaxed text-[#888888]">Com ' + usd(fastest.value) + ' você chega lá ' + (fastest.months < planMonths ? (Math.round((planMonths / fastest.months) * 10) / 10) + 'x mais rápido' : 'em ' + fastest.months + ' meses') + '.</p></div>' +
          '<a href="' + pocketUrl(eu.email) + '" target="_blank" rel="noreferrer" class="mc-cta mt-4 flex w-full items-center justify-center gap-2 rounded-[16px] py-3.5 text-[14px] font-bold">Ir para a Pocket</a>' +
          '<button type="button" id="accAgain" class="mt-2.5 w-full rounded-[16px] border border-[#303030] bg-[#1b1b1d] py-3 text-[12.5px] font-semibold text-white">Fazer outra simulação</button>' +
          '<a href="/cash-club-pt/app/inicio.html" class="mt-3 block text-center text-[11.5px] text-[#888888] underline decoration-[#303030] underline-offset-4">Precisa de ajuda? Revise a Aula 02 →</a></div></div>';
        document.getElementById('accAgain').addEventListener('click', function () {
          plan = null;
          P.setLs('cc_accel', '');
          goal = pace = time = null;
          stage = 'goal';
          render();
        });
        return;
      }
      var passo = stage === 'goal' ? 1 : stage === 'pace' ? 2 : 3;
      var html = '<div class="mx-auto w-full max-w-md px-4 py-5"><div class="ma-in"><span class="ma-badge mb-3">Acelerador de metas</span><div class="mb-4 flex items-center gap-3">' + segs(stage) +
        '<span class="shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-[#666666]">Passo ' + passo + ' de 3</span></div>';
      if (stage === 'goal') {
        html += '<h1 class="text-[21px] font-black leading-tight text-white">Quanto você quer ganhar por mês?</h1><p class="mt-1.5 text-[12px] text-[#888888]">Escolha sua meta mensal.</p><div class="mt-5 space-y-2.5" id="accOpts">' +
          GOALS.map(function (g) { return choice(g, goal === g.value); }).join('') + '</div>';
      } else if (stage === 'pace') {
        html += '<h1 class="text-[21px] font-black leading-tight text-white">Quão rápido você quer chegar a ' + usd(goal || 0) + '<span class="text-[#888888]">/mês</span>?</h1><p class="mt-1.5 text-[12px] text-[#888888]">Quanto mais rápido a meta, mais capital inicial você precisa.</p><div class="mt-5 space-y-2.5" id="accOpts">' +
          PACES.map(function (p) { return choice(p, pace === p.id); }).join('') + '</div><button type="button" id="accBack" class="mt-4 text-[11.5px] text-[#888888] underline decoration-[#303030] underline-offset-4">Voltar</button>';
      } else {
        html += '<h1 class="text-[21px] font-black leading-tight text-white">Quanto tempo você pode dedicar por dia?</h1><p class="mt-1.5 text-[12px] text-[#888888]">Isso define quantas operações você faz.</p><div class="mt-5 space-y-2.5" id="accOpts">' +
          DEDICATIONS.map(function (d) { return choice(d, time === d.id); }).join('') + '</div><button type="button" id="accBack" class="mt-4 text-[11.5px] text-[#888888] underline decoration-[#303030] underline-offset-4">Voltar</button>';
      }
      html += '</div></div>';
      main.innerHTML = html;
      var opts = document.querySelectorAll('#accOpts button');
      Array.prototype.forEach.call(opts, function (btn, i) {
        btn.addEventListener('click', function () {
          if (stage === 'goal') { goal = GOALS[i].value; stage = 'pace'; render(); }
          else if (stage === 'pace') { pace = PACES[i].id; stage = 'time'; render(); }
          else {
            time = DEDICATIONS[i].id;
            var paceOpt = PACES.find(function (p) { return p.id === pace; });
            var timeOpt = DEDICATIONS[i];
            plan = { goal: goal, months: paceOpt.label, dedicated: timeOpt.label, capital: recommendCapital(goal, paceOpt.weight, timeOpt.weight) };
            P.setLs('cc_accel', JSON.stringify(plan));
            window.CCMembro.progresso('plano', plan);
            stage = 'result';
            render();
          }
        });
      });
      var back = document.getElementById('accBack');
      if (back) back.addEventListener('click', function () { stage = stage === 'time' ? 'pace' : 'goal'; render(); });
    }

    var start = botoesPorTexto('Começar agora')[0];
    if (start) start.addEventListener('click', function () { stage = 'goal'; render(); });
    if (plan) render();
  }

  function ligarRanking(eu) {
    var nome = nomeDe(eu);
    var card = document.querySelector('main .ma-card');
    if (!card) return;
    var inicial = card.querySelector('span');
    if (inicial) inicial.textContent = nome.slice(0, 1).toUpperCase();
    var titulo = card.querySelector('p');
    if (titulo) titulo.innerHTML = nome + ' <span class="font-medium text-[#666666]">(você)</span>';
    var sub = card.querySelectorAll('p')[1];
    if (sub) sub.textContent = 'Sua taxa de acerto semanal';
    var lead = Array.prototype.find.call(document.querySelectorAll('main p'), function (el) {
      return /Principais usuários deste mês/.test(el.textContent || '');
    });
    if (lead) lead.textContent = 'Maior taxa de acerto desta semana.';
    window.CCMembro.get('/api/membro/sinais/ranking').then(function (r) {
      if (!r.ok) return;
      var me = r.body.me || {};
      var pos = card.querySelector('.tabular');
      var of = card.querySelectorAll('p')[card.querySelectorAll('p').length - 1];
      if (pos) pos.textContent = me.position ? ('#' + me.position) : '—';
      if (of) of.textContent = me.position ? ('de ' + (r.body.total || 0)) : ((me.need || 0) + ' sinais resolvidos para entrar');
      var ul = document.querySelector('main ul');
      if (!ul) return;
      var top = r.body.top || [];
      if (!top.length) {
        ul.innerHTML = '<li class="ma-card-flat p-3 text-[12px] text-[#888888]">O ranking semanal é preenchido após os membros resolverem pelo menos 3 sinais.</li>';
        return;
      }
      ul.innerHTML = top.map(function (row, i) {
        var medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(row.position);
        return '<li class="ma-card-flat flex items-center gap-3 p-3"><span class="w-5 shrink-0 text-center text-[11.5px] font-bold text-[#666666]">' + medal + '</span>' +
          '<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-black ' + (row.you ? 'bg-[#a8ff16] text-[#090909]' : 'border border-[#303030] bg-[#1b1b1d] text-white') + '">' + String(row.name || 'M').slice(0, 1) + '</span>' +
          '<div class="min-w-0 flex-1"><p class="truncate text-[12.5px] font-semibold text-white">' + row.name + (row.you ? ' (você)' : '') + '</p>' +
          '<p class="text-[9px] font-bold uppercase tracking-[0.14em] text-[#666666]">' + row.wins + 'W · ' + row.losses + 'L</p></div>' +
          '<span class="tabular text-[12.5px] font-bold text-[#a8ff16]">' + row.winRate + '%</span></li>';
      }).join('');
      var more = Array.prototype.find.call(document.querySelectorAll('main p'), function (el) {
        return /mais usuários/.test(el.textContent || '');
      });
      if (more) more.textContent = (r.body.total || top.length) + ' membros no quadro desta semana';
    });
  }

  function ligarPerfil(eu) {
    var nome = nomeDe(eu).split(' ')[0];
    var id = document.querySelector('.mf-id');
    if (id) {
      var ps = id.querySelectorAll('p');
      if (ps[0]) ps[0].textContent = nome;
      if (ps[1]) ps[1].textContent = eu.email || '';
    }
    var loading = Array.prototype.find.call(document.querySelectorAll('p'), function (el) {
      return (el.textContent || '').trim() === 'Carregando…' || (el.textContent || '').trim() === 'Loading…';
    });
    if (loading) loading.remove();
    var sw = document.querySelector('.mf-switch');
    var nota = Array.prototype.find.call(document.querySelectorAll('p'), function (el) {
      return /Ativadas neste dispositivo|Desativadas neste dispositivo|On this device|Off on this device/.test(el.textContent || '');
    });
    function pintarPush() {
      var on = P.ls('cc_push') === '1';
      if (sw) {
        sw.setAttribute('aria-checked', on ? 'true' : 'false');
        sw.className = 'mf-switch ' + (on ? 'mf-switch-on' : '');
      }
      if (nota) nota.textContent = on ? 'Ativadas neste dispositivo.' : 'Desativadas neste dispositivo.';
    }
    pintarPush();
    if (sw) {
      sw.addEventListener('click', function () {
        var ligar = P.ls('cc_push') !== '1';
        P.setLs('cc_push', ligar ? '1' : '0');
        pintarPush();
        if (ligar) ligarPushCliente();
        else if (navigator.serviceWorker) {
          navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
            if (!sub) return;
            window.CCMembro.post('/api/membro/push/unsubscribe', { endpoint: sub.endpoint });
            return sub.unsubscribe();
          }).catch(function () {});
        }
      });
    }
    var rankTxt = Array.prototype.find.call(document.querySelectorAll('p, span'), function (el) {
      return /^Sua posição:/.test((el.textContent || '').trim());
    });
    if (rankTxt) rankTxt.textContent = 'Dias seguidos: ' + (eu.streak || 1);
    var mainPerfil = document.querySelector('main .mx-auto') || document.querySelector('main');
    if (mainPerfil && !document.getElementById('ccRefCard')) {
      var refCard = document.createElement('div');
      refCard.id = 'ccRefCard';
      refCard.className = 'ma-card mt-3 p-4';
      refCard.innerHTML = '<p class="text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">Convide amigos · ganhe Pro</p>' +
        '<p class="mt-1 text-[13px] font-bold text-white">7 dias de Pro por amigo</p>' +
        '<p id="ccRefLink" class="mt-2 break-all text-[11.5px] text-[#888888]">cashclubai.com/?ref=…</p>' +
        '<button type="button" id="ccRefCopy" class="mt-3 rounded-full border border-[#303030] bg-[#1b1b1d] px-3 py-1.5 text-[11px] font-bold text-white">Copiar link</button>';
      mainPerfil.appendChild(refCard);
      window.CCMembro.get('/api/membro/ref').then(function (r) {
        if (!r.ok) return;
        var link = r.body.link || ('https://cashclubai.com/?ref=' + r.body.code);
        document.getElementById('ccRefLink').textContent = link.replace(/^https?:\/\//, '');
        document.getElementById('ccRefCopy').addEventListener('click', function () {
          if (navigator.clipboard) navigator.clipboard.writeText(link);
        });
      });
    }
    var install = document.querySelector('.mf-row-app');
    if (install) {
      install.addEventListener('click', function () {
        var b = instalarPronto();
        if (b.canInstall) promptInstall();
        else ir(appBase() + (appBase() === '/app' ? '/inicio' : '/inicio.html'));
      });
    }
    if (eu.vip) {
      var vip = document.querySelector('.mf-vip');
      if (vip) vip.style.display = 'none';
    }
  }

  if (document.body.getAttribute('data-membro')) {
    window.CCMembro.exigir().then(function (eu) {
      if (!eu) return;
      ligarAlertas();
      ligarInstalar();
      if (page === 'inicio') ligarInicio(eu);
      if (page === 'trade') ligarTrade(eu);
      if (page === 'accelerator') ligarAccelerator(eu);
      if (page === 'ranking') ligarRanking(eu);
      if (page === 'perfil') ligarPerfil(eu);
      var sair = document.querySelector('.mf-btn-out');
      if (sair) {
        sair.addEventListener('click', function () {
          fetch('/api/membro/sair', { method: 'POST', credentials: 'same-origin' }).finally(function () {
            ir(appBase() + '/login.html');
          });
        });
      }
    });
  }
})();
