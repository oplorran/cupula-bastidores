(function () {
  'use strict';
  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';
  (function aplicarTema() {
    var tema = P.qs('theme') || '';
    try {
      if (localStorage.getItem('zsTheme') === 'wa') localStorage.removeItem('zsTheme');
    } catch (e) {}
    if (!tema) {
      try { tema = localStorage.getItem('zsTheme') || ''; } catch (e2) {}
    }
    if (!tema) return;
    document.documentElement.setAttribute('data-theme', tema);
    try { localStorage.setItem('zsTheme', tema); } catch (e3) {}
    if (tema === 'wa') {
      document.documentElement.classList.add('theme-dark');
      if (document.body) document.body.classList.add('theme-dark');
    }
  })();

  function phone() {
    return P.qs('phone') || P.ls('cc_wa_phone');
  }
  function gender() {
    return P.qs('gender') || P.ls('cc_wa_gender') || 'male';
  }
  function qExtra() {
    var p = phone();
    var g = gender();
    return (p ? 'phone=' + encodeURIComponent(p) : '') + (g ? (p ? '&' : '') + 'gender=' + encodeURIComponent(g) : '');
  }
  function consultaUrl() {
    return '/api/consulta/whatsapp?phone=' + encodeURIComponent(phone() || '') + '&gender=' + encodeURIComponent(gender());
  }
  function porId(id) {
    return document.getElementById(id);
  }
  function setText(id, valor) {
    var el = porId(id);
    if (el && valor != null) el.textContent = valor;
  }
  function setHtml(id, valor) {
    var el = porId(id);
    if (el && valor != null) el.innerHTML = valor;
  }
  function setSrc(id, src) {
    var el = porId(id);
    if (el && src) el.src = src;
  }
  function show(id) {
    document.querySelectorAll('.screen').forEach(function (el) { el.classList.remove('active'); });
    var alvo = porId(id);
    if (alvo) alvo.classList.add('active');
  }
  function mask(p) {
    var d = String(p || '').replace(/\D/g, '');
    if (d.length < 6) return p || '';
    var cc = P.ls('cc_wa_cc') || (d.indexOf('55') === 0 ? '55' : d.charAt(0) === '1' ? '1' : d.slice(0, Math.max(1, d.length - 10)));
    return '+' + cc + ' ••• ••• ' + d.slice(-4);
  }
  function formatarNumero(p) {
    var d = String(p || '').replace(/\D/g, '');
    var cc = P.ls('cc_wa_cc') || (d.indexOf('55') === 0 ? '55' : '1');
    var local = d.indexOf(cc) === 0 ? d.slice(cc.length) : d;
    if (cc === '1' && local.length === 10) return '+1 (' + local.slice(0, 3) + ') ' + local.slice(3, 6) + '-' + local.slice(6);
    if (cc === '55' && local.length === 11) return '+55 (' + local.slice(0, 2) + ') ' + local.slice(2, 7) + '-' + local.slice(7);
    if (cc === '55' && local.length === 10) return '+55 (' + local.slice(0, 2) + ') ' + local.slice(2, 6) + '-' + local.slice(6);
    return '+' + cc + ' ' + local;
  }
  function buscarGeo() {
    return fetch('/api/geo?lang=en').then(function (r) { return r.json(); }).catch(function () { return { success: false }; });
  }
  function gravarCidade(geo) {
    if (!geo || !geo.success || !geo.city) return '';
    var label = geo.city + (geo.state ? ', ' + geo.state : '');
    P.setLs('cc_wa_city', label);
    P.setLs('cc_wa_city_nome', geo.city);
    if (geo.state) P.setLs('cc_wa_state', geo.state);
    return label;
  }
  function irCta() {
    if (!P.ls('cc_lead_email')) P.ir('account.html?next=cta&' + qExtra());
    else P.ir('cta-unified.html?' + qExtra());
  }
  function agora() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function hex(n) {
    var s = '';
    for (var i = 0; i < n; i += 1) s += '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16));
    return s.match(/.{1,2}/g).join(':');
  }
  function barraUrgencia() {
    var paginas = { landing: 1, phone: 1, conversas: 1, chat: 1, cta: 1, login: 1, dashboard: 1, quiz: 1, bridge: 1 };
    if (!paginas[page] || document.querySelector('.urgency-bar')) return;
    var chave = 'cc_expira';
    var fim = parseInt(P.ls(chave) || '0', 10);
    if (!fim || fim < Date.now()) {
      fim = Date.now() + 15 * 60 * 1000;
      P.setLs(chave, String(fim));
      P.setLs('cc_slots', String(Math.floor(Math.random() * 3) + 2));
    }
    var slots = parseInt(P.ls('cc_slots') || '3', 10) || 3;
    var css = document.createElement('style');
    css.textContent = [
      '.urgency-bar{position:fixed;top:0;left:0;right:0;z-index:99999;background:linear-gradient(135deg,#0a0a0a 0%,#1a1a1a 100%);border-bottom:1px solid rgba(233,30,99,.2);padding:8px 16px;display:flex;align-items:center;justify-content:center;gap:12px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;animation:ub-slide .4s ease;}',
      '@keyframes ub-slide{from{transform:translateY(-100%)}to{transform:translateY(0)}}',
      '@keyframes ub-pulse{0%,100%{opacity:1}50%{opacity:.3}}',
      '@keyframes ub-flash{0%,100%{opacity:1}50%{opacity:.6}}',
      '.ub-dot{width:6px;height:6px;border-radius:50%;background:#22c55e;animation:ub-pulse 1.5s ease infinite;flex-shrink:0;}',
      '.ub-label{font-size:11px;font-weight:600;color:rgba(255,255,255,.6);text-transform:uppercase;letter-spacing:1px;white-space:nowrap;}',
      '.ub-timer{font-size:16px;font-weight:900;color:#e91e63;font-variant-numeric:tabular-nums;letter-spacing:1px;white-space:nowrap;}',
      '.ub-timer.ub-urgent{color:#ef4444;animation:ub-flash 1s ease infinite;}',
      '.ub-sep{width:1px;height:16px;background:rgba(255,255,255,.1);flex-shrink:0;}',
      '.ub-slots{font-size:11px;color:rgba(255,255,255,.5);white-space:nowrap;}',
      '.ub-slots strong{color:#ef4444;font-weight:700;}',
      '@media(max-width:400px){.ub-label{font-size:10px;letter-spacing:.5px;}.ub-timer{font-size:14px;}.ub-slots{display:none;}}'
    ].join('');
    document.head.appendChild(css);
    var bar = document.createElement('div');
    bar.className = 'urgency-bar';
    bar.innerHTML = '<span class="ub-dot"></span><span class="ub-label">Access expires in</span><span class="ub-timer" id="ubTimer">--:--</span><span class="ub-sep"></span><span class="ub-slots"><strong>' + slots + '</strong> slots remaining</span>';
    document.body.insertBefore(bar, document.body.firstChild);
    var barH = bar.offsetHeight || 36;
    var pad = parseInt(window.getComputedStyle(document.body).paddingTop, 10) || 0;
    document.body.style.paddingTop = (pad + barH) + 'px';
    document.querySelectorAll('.live-counter-bar, .timer-bar').forEach(function (el) {
      var s = window.getComputedStyle(el);
      if (s.position === 'fixed' && parseInt(s.top, 10) === 0) el.style.top = barH + 'px';
    });
    function tick() {
      var left = Math.max(0, fim - Date.now());
      var m = Math.floor(left / 60000);
      var s = Math.floor((left % 60000) / 1000);
      var timerEl = porId('ubTimer');
      setText('ubTimer', (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s);
      if (timerEl) timerEl.classList.toggle('ub-urgent', m < 5 && left > 0);
      if (left > 0) setTimeout(tick, 1000);
      else {
        setText('ubTimer', '00:00');
        var dot = bar.querySelector('.ub-dot');
        if (dot) dot.style.background = '#ef4444';
        var label = bar.querySelector('.ub-label');
        if (label) { label.style.color = '#ef4444'; label.textContent = 'Access expired'; }
        bar.style.background = 'linear-gradient(135deg,#1a0a0a 0%,#2a1010 100%)';
        bar.style.borderBottom = '1px solid rgba(239,68,68,0.4)';
      }
    }
    tick();
  }
  barraUrgencia();

  if (page === 'index') {
    P.ir('phone.html' + (location.search || ''));
    return;
  }

  if (page === 'landing') {
    var selected = '';
    function marcar(g) {
      selected = g;
      P.setLs('cc_wa_gender', g);
      var male = porId('btnMale');
      var female = porId('btnFemale');
      if (male) male.classList.toggle('selected', g === 'male');
      if (female) female.classList.toggle('selected', g === 'female');
      var cta = porId('ctaButton');
      if (cta) cta.classList.add('active');
    }
    if (porId('btnMale')) porId('btnMale').addEventListener('click', function () { marcar('male'); });
    if (porId('btnFemale')) porId('btnFemale').addEventListener('click', function () { marcar('female'); });
    if (porId('ctaButton')) porId('ctaButton').addEventListener('click', function () {
      if (!selected) {
        var box = document.querySelector('.gender-buttons');
        if (box) {
          box.style.animation = 'shake 0.5s';
          setTimeout(function () { box.style.animation = ''; }, 500);
        }
        return;
      }
      P.ir('phone.html?gender=' + encodeURIComponent(selected));
    });
    var shake = document.createElement('style');
    shake.textContent = '@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}';
    document.head.appendChild(shake);
    var sc = porId('scanCount');
    if (sc) {
      var base = 2400 + Math.floor(Math.random() * 800);
      sc.textContent = base.toLocaleString();
      setInterval(function () {
        base += Math.floor(Math.random() * 2) + 1;
        sc.textContent = base.toLocaleString();
      }, 8000 + Math.floor(Math.random() * 7000));
    }
    var testimonials = [
      '"I found <strong>47 deleted messages</strong> in less than 2 minutes. Now I know the truth." — Sarah M.',
      '"He had been deleting conversations for <strong>3 months</strong>. This tool showed me everything." — Jessica R.',
      '"I was skeptical, but it actually recovered <strong>deleted photos</strong> I never expected to see." — Amanda K.',
      '"Within minutes I found <strong>23 hidden contacts</strong> and late-night messages." — Rachel T.'
    ];
    var mt = document.querySelector('.micro-testimonial');
    if (mt) mt.innerHTML = testimonials[Math.floor(Math.random() * testimonials.length)];
    var uc = document.querySelector('.users-counter strong');
    if (uc) uc.textContent = (11000 + Math.floor(Math.random() * 3000)).toLocaleString();
  }

  if (page === 'phone') {
    var chosen = P.qs('gender') || P.ls('cc_wa_gender') || '';
    var igState = { step: 'idle', profile: null, fails: 0 };
    function mostrarNumero() {
      if (porId('s1Gender')) porId('s1Gender').style.display = 'none';
      if (porId('s1Number')) porId('s1Number').style.display = 'block';
    }
    if (chosen) mostrarNumero();
    document.querySelectorAll('#genderPick .gender-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        chosen = btn.getAttribute('data-gender');
        P.setLs('cc_wa_gender', chosen);
        document.querySelectorAll('#genderPick .gender-opt').forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        mostrarNumero();
      });
    });
    function voltarGenero() {
      if (porId('s1Number')) porId('s1Number').style.display = 'none';
      if (porId('s1Gender')) porId('s1Gender').style.display = 'block';
    }
    window.backToGender = voltarGenero;
    var backGender = porId('backGender') || document.querySelector('#s1Number > button');
    if (backGender) backGender.addEventListener('click', voltarGenero);

    function preencherConfirmacao(perfil, full) {
      P.setLs('cc_wa_nome', perfil.name || '');
      P.setLs('cc_wa_about', perfil.about || '');
      P.setLs('cc_wa_foto', perfil.avatar_fonte || 'acervo');
      setText('profileNumber', formatarNumero(full));
      if (porId('profileName')) porId('profileName').style.display = 'none';
      if (porId('deletedCount')) {
        porId('deletedCount').innerHTML = 'Scanning...';
        porId('deletedCount').style.fontSize = '14px';
      }
      var av = porId('profileAvatar');
      if (av) {
        av.src = perfil.avatar || '/whatsapp-en/imagens/perfil-sem-foto.jpeg';
        av.classList.toggle('blurred', perfil.avatar_fonte !== 'real');
      }
      if (perfil.about && porId('profileAbout')) {
        porId('profileAbout').textContent = '"' + perfil.about + '"';
        porId('profileAbout').style.display = '';
      }
      var cidade = P.ls('cc_wa_city');
      if (cidade && porId('profileCity') && porId('profileCityText')) {
        porId('profileCityText').textContent = cidade;
        porId('profileCity').style.display = '';
      } else {
        buscarGeo().then(function (geo) {
          var label = gravarCidade(geo);
          if (label && porId('profileCity') && porId('profileCityText')) {
            porId('profileCityText').textContent = label;
            porId('profileCity').style.display = '';
          }
        });
      }
      if (perfil.avatar_fonte !== 'real' && porId('profileHiddenBadge')) {
        porId('profileHiddenBadge').style.display = 'inline-block';
      }
      show('screen2');
    }

    function iniciarSpy() {
      var code = (porId('countryCode') && porId('countryCode').value) || '+1';
      var num = ((porId('phoneInput') && porId('phoneInput').value) || '').replace(/\D/g, '');
      if (!chosen) chosen = P.ls('cc_wa_gender');
      if (!chosen) { alert('Please select who you want to check'); return; }
      if (num.length < 8) {
        var phoneError = porId('phoneError');
        var phoneInput = porId('phoneInput');
        if (phoneInput) {
          phoneInput.style.borderColor = '#ef4444';
          phoneInput.style.animation = 'bfShake 0.4s ease';
        }
        if (phoneError) {
          phoneError.textContent = num.length === 0 ? 'Please enter the WhatsApp number' : 'That number looks incomplete — check the digits.';
          phoneError.style.display = 'block';
        }
        setTimeout(function () {
          if (phoneInput) { phoneInput.style.borderColor = ''; phoneInput.style.animation = ''; }
          if (phoneError) phoneError.style.display = 'none';
        }, 3000);
        return;
      }
      var full = (String(code).replace(/\D/g, '') + num);
      P.setLs('cc_wa_cc', String(code).replace(/\D/g, '') || '1');
      P.setLs('cc_wa_phone', full);
      show('screenLoading');
      setText('loadingPhone', formatarNumero(full));
      buscarGeo().then(gravarCidade);
      var consultaPronta = null;
      fetch('/api/consulta/whatsapp?phone=' + encodeURIComponent(full) + '&gender=' + encodeURIComponent(chosen || gender()))
        .then(function (r) { return r.json(); })
        .then(function (perfil) { consultaPronta = perfil; })
        .catch(function () { consultaPronta = { avatar: '/whatsapp-en/imagens/perfil-sem-foto.jpeg', avatar_fonte: 'acervo' }; });
      var steps = [
        { text: 'Connecting to WhatsApp servers...', progress: 8, stepId: 'step1' },
        { text: 'Verifying phone number...', progress: 16, stepId: 'step2' },
        { text: 'Checking WhatsApp registration...', progress: 24, stepId: 'step2' },
        { text: 'Analyzing connection level...', progress: 35, stepId: 'step3' },
        { text: 'Connection verified ✓', progress: 48, stepId: 'step3' },
        { text: 'Fetching profile data...', progress: 56, stepId: 'step4' },
        { text: 'Loading profile picture...', progress: 64, stepId: 'step4' },
        { text: 'Scanning cross-platform databases...', progress: 72, stepId: 'step4' },
        { text: 'Checking data breach records...', progress: 80, stepId: 'step5' },
        { text: 'Running reverse image analysis...', progress: 88, stepId: 'step5' },
        { text: 'Preparing access...', progress: 95, stepId: 'step5' },
        { text: 'Complete!', progress: 100, stepId: null }
      ];
      var last = null;
      var i = 0;
      function passo() {
        var step = steps[i];
        setText('loadingText', step.text);
        if (porId('loadingProgress')) porId('loadingProgress').style.width = step.progress + '%';
        setText('loadingPercent', step.progress + '%');
        if (step.stepId && step.stepId !== last) {
          if (last && porId(last)) {
            porId(last).classList.remove('active');
            porId(last).classList.add('completed');
            var ic = porId(last).querySelector('.step-icon');
            if (ic) ic.textContent = '✅';
          }
          if (porId(step.stepId)) {
            porId(step.stepId).classList.add('active');
            var ic2 = porId(step.stepId).querySelector('.step-icon');
            if (ic2) ic2.textContent = '🔄';
          }
          last = step.stepId;
        }
        i += 1;
        if (i < steps.length) setTimeout(passo, 520);
        else {
          function mostrar() {
            var perfil = consultaPronta || {};
            if (perfil.exists === false) {
              setText('errorPhone', mask(full));
              show('screenError');
              return;
            }
            preencherConfirmacao(perfil, full);
          }
          if (consultaPronta) mostrar();
          else {
            var espera = setInterval(function () {
              if (consultaPronta) { clearInterval(espera); mostrar(); }
            }, 120);
            setTimeout(function () { if (!consultaPronta) { consultaPronta = {}; mostrar(); } }, 8000);
          }
        }
      }
      passo();
    }
    if (porId('spyBtn')) porId('spyBtn').addEventListener('click', iniciarSpy);
    if (porId('confirmBtn')) porId('confirmBtn').addEventListener('click', function () { iniciarAnalise(); });
    if (porId('changeNumber')) porId('changeNumber').addEventListener('click', function () { show('screen1'); });
    if (porId('errorRetry')) porId('errorRetry').addEventListener('click', function () { show('screen1'); mostrarNumero(); });

    function igErro(msg) {
      if (!porId('igError')) return;
      porId('igError').style.display = msg ? 'block' : 'none';
      porId('igError').textContent = msg || '';
    }
    function igReset() {
      igState.step = 'idle';
      igState.profile = null;
      if (porId('igPreview')) porId('igPreview').style.display = 'none';
      if (porId('igQuestion')) porId('igQuestion').style.display = 'none';
      if (porId('igNotThem')) porId('igNotThem').style.display = 'none';
      if (porId('igInputWrap')) porId('igInputWrap').style.display = '';
      if (porId('igHint')) porId('igHint').style.display = '';
      if (porId('igUsername')) porId('igUsername').value = '';
      if (porId('igContinueBtn')) porId('igContinueBtn').textContent = 'Unlock both';
      igErro('');
    }
    function iniciarAnalise() {
      show('screen3');
      if (porId('bfPhoneInput')) porId('bfPhoneInput').value = mask(phone());
      if (porId('bfTargetProfile')) porId('bfTargetProfile').style.display = '';
      if (porId('bfTargetName')) porId('bfTargetName').style.display = 'none';
      setText('bfTargetPhone', mask(phone()));
      var cidadeBf = P.ls('cc_wa_city') || '';
      if (porId('deletedCount')) {
        porId('deletedCount').innerHTML = 'Scanning...';
        porId('deletedCount').style.fontSize = '14px';
      }
      if (porId('bfConnectionStatus')) porId('bfConnectionStatus').style.display = 'flex';
      buscarGeo().then(function (geo) {
        var label = gravarCidade(geo) || P.ls('cc_wa_city');
        if (label && porId('bfTargetCity')) {
          porId('bfTargetCity').style.display = '';
          setText('bfTargetCityText', label);
          setText('realMapLabel', label);
        }
        if (geo && geo.device && porId('bfTargetDeviceText')) {
          setText('bfTargetDeviceText', geo.device + (geo.browser ? ' · ' + geo.browser : ''));
          if (porId('bfTargetDevice')) porId('bfTargetDevice').style.display = '';
        }
      });
      if (porId('bfTargetCity')) {
        porId('bfTargetCity').style.display = '';
        setText('bfTargetCityText', cidadeBf);
      }
      var mapaBr = P.ls('cc_wa_cc') === '55';
      var map = porId('realMapIframe');
      if (map) {
        map.src = mapaBr
          ? 'https://www.openstreetmap.org/export/embed.html?bbox=-46.68,-23.58,-46.60,-23.52&layer=mapnik'
          : 'https://www.openstreetmap.org/export/embed.html?bbox=-74.02,40.70,-73.93,40.78&layer=mapnik';
      }
      setText('realMapLabel', cidadeBf);
      setText('realMapCoords', mapaBr ? '-23.5505, -46.6333' : '40.7128, -74.0060');
      var keyIndex = 0;
      var attempts = 0;
      var totalKeys = 10;
      function revelar(id, html) {
        if (porId('bfIntel')) porId('bfIntel').style.display = '';
        if (porId(id + 'Text')) porId(id + 'Text').innerHTML = html;
        if (porId(id)) porId(id).classList.add('visible');
      }
      function tentativa() {
        var key = hex(16);
        var input = porId('bfKeyInput');
        if (input) {
          input.value = '';
          var n = 0;
          var typed = setInterval(function () {
            n += 1;
            input.value = key.slice(0, n);
            if (n >= key.length) clearInterval(typed);
          }, 12);
        }
        setTimeout(function () {
          if (input) input.classList.add('bf-error');
          if (porId('bfErrorMsg')) porId('bfErrorMsg').classList.add('show');
          attempts += Math.floor(Math.random() * 80) + 40 + keyIndex * 8;
          setText('bfAttemptCount', attempts.toLocaleString());
          setText('bfSpeed', String(Math.min(2800, 340 + keyIndex * 90)));
          var log = porId('bfLog');
          if (log) {
            var line = document.createElement('div');
            line.className = 'bf-log-line rejected';
            line.textContent = 'Key #' + attempts.toLocaleString() + ' — crypt15-key rejected';
            log.appendChild(line);
            log.scrollTop = log.scrollHeight;
          }
          var pct = Math.min(95, Math.floor((keyIndex / totalKeys) * 100));
          if (porId('bfProgressBar')) porId('bfProgressBar').style.width = pct + '%';
          setText('bfProgressPercent', pct + '%');
          if (keyIndex === 3) revelar('bfIntelLocation', 'Last seen: <span class="bf-intel-value">approx. area</span> (IP traced)');
          if (keyIndex === 5) revelar('bfIntelBreaches', 'Breach history: <span class="bf-intel-value">requires deep scan</span>');
          if (keyIndex === 7) revelar('bfIntelTelegram', 'Telegram: <span class="bf-intel-value">hidden or deleted</span>');
          keyIndex += 1;
          setTimeout(function () {
            if (input) input.classList.remove('bf-error');
            if (porId('bfErrorMsg')) porId('bfErrorMsg').classList.remove('show');
            if (keyIndex < totalKeys) tentativa();
            else {
              if (porId('bfProgressBar')) porId('bfProgressBar').style.width = '100%';
              setText('bfProgressPercent', '100%');
              if (input) { input.classList.remove('bf-error'); input.classList.add('bf-success'); }
              if (porId('bfStatus')) {
                porId('bfStatus').innerHTML = '<div class="bf-status-icon"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="3" style="width:14px;height:14px;color:#fff;"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg></div><div class="bf-status-text"><h4 style="color:#e91e63;">Backup decrypted!</h4><p>Cloud data restored — loading conversations...</p></div>';
              }
              var dc = 247 + Math.floor(Math.random() * 142);
              P.setLs('cc_wa_deleted', String(dc));
              if (porId('deletedCount')) {
                porId('deletedCount').style.fontSize = '';
                porId('deletedCount').innerHTML = '<span style="font-size:24px;font-weight:700;">' + dc + '</span> found';
              }
              setTimeout(rodarTerminal, 700);
            }
          }, 280);
        }, 260);
      }
      tentativa();
    }
    function rodarTerminal() {
      show('screen4');
      var term = porId('terminal');
      var phoneDigits = String(phone() || '').replace(/\D/g, '');
      var deletedMsgs = parseInt(P.ls('cc_wa_deleted') || '0', 10) || (247 + Math.floor(Math.random() * 142));
      var deletedMedia = 23 + Math.floor(Math.random() * 40);
      var lateNightCount = 8 + Math.floor(Math.random() * 12);
      var hiddenContacts = 4 + Math.floor(Math.random() * 8);
      var lines = [
        { type: 'command', text: 'whatspy v4.7.2 --stealth --deep-scan' },
        { type: 'info', text: '[INIT] Loading kernel modules...' },
        { type: 'success', text: '[OK] Module: network_intercept.ko loaded' },
        { type: 'success', text: '[OK] Module: ssl_bypass.ko loaded' },
        { type: 'command', text: 'establishing secure tunnel...' },
        { type: 'success', text: '[OK] TOR circuit established: 3 hops' },
        { type: 'success', text: '[OK] IP masked: 185.220.101.xxx' },
        { type: 'command', text: 'target --analyze ' + phoneDigits },
        { type: 'info', text: '[SCAN] Querying WhatsApp servers...' },
        { type: 'success', text: '[OK] Target found: wa.me/' + phoneDigits },
        { type: 'success', text: '[OK] Status: ONLINE (last seen: now)' },
        { type: 'command', text: 'backup --locate --target=' + phoneDigits },
        { type: 'info', text: '[....] Searching cloud storage...' },
        { type: 'success', text: '[OK] Backup found — verifying integrity...' },
        { type: 'success', text: '[OK] Account matched: ' + phoneDigits },
        { type: 'command', text: 'scan --backup --deep' },
        { type: 'info', text: '[....] Reading message database...' },
        { type: 'success', text: '[OK] Online status: active' },
        { type: 'success', text: '[OK] Last activity: ' + (Math.floor(Math.random() * 12) + 1) + ' min ago' },
        { type: 'command', text: 'keys --extract --backup' },
        { type: 'info', text: '[....] Decrypting backup file...' },
        { type: 'success', text: '[OK] Backup key: extracted' },
        { type: 'error', text: '[ALERT] Deleted data fragments located' },
        { type: 'success', text: '[OK] Backup access: authorized' },
        { type: 'command', text: 'restore --include-deleted --all' },
        { type: 'success', text: '[OK] Restoring msgstore.db.crypt15: ' + (400 + Math.floor(Math.random() * 500)).toFixed(1) + ' MB' },
        { type: 'command', text: 'recover --deleted --deep' },
        { type: 'error', text: '[ALERT] ' + deletedMsgs + ' deleted messages recovered from backup' },
        { type: 'error', text: '[ALERT] ' + deletedMedia + ' hidden media files detected' },
        { type: 'command', text: 'analyze --suspicious --timeline' },
        { type: 'warning', text: '[WARN] Suspicious activity detected!' },
        { type: 'error', text: '[ALERT] Activity detected between 1:00 AM - 4:00 AM' },
        { type: 'error', text: '[ALERT] ' + lateNightCount + ' late night conversations found' },
        { type: 'error', text: '[ALERT] ' + hiddenContacts + ' contacts saved under suspicious names' },
        { type: 'error', text: '[ALERT] Deleted media: ' + deletedMedia + ' photos/videos erased' },
        { type: 'command', text: 'export --dashboard' },
        { type: 'success', text: '[OK] ' + (1200 + Math.floor(Math.random() * 800)).toLocaleString() + ' messages ready' },
        { type: 'success', text: '[OK] ' + (150 + Math.floor(Math.random() * 120)) + ' media files ready' },
        { type: 'success', text: '[OK] ' + (8 + Math.floor(Math.random() * 8)) + ' suspicious conversations flagged' },
        { type: 'spacer', text: '' },
        { type: 'success', text: '═══════════════════════════════════════' },
        { type: 'success', text: '   ACCESS GRANTED - LOADING DATA...' },
        { type: 'success', text: '═══════════════════════════════════════' }
      ];
      var cidadeTerm = P.ls('cc_wa_city_nome') || P.ls('cc_wa_city');
      if (cidadeTerm) {
        var at = 9;
        lines.splice(at + 1, 0, { type: 'success', text: '[OK] Approx. region: ' + cidadeTerm });
      }
      var i = 0;
      if (term) term.innerHTML = '';
      if (porId('smsBox')) porId('smsBox').style.display = 'none';
      if (porId('backupBox')) porId('backupBox').style.display = 'none';
      if (porId('dataFound')) porId('dataFound').style.display = 'none';
      if (porId('warningAlert')) porId('warningAlert').style.display = 'none';
      var iv = setInterval(function () {
        var cmd = lines[i];
        if (term && cmd) {
          var line = document.createElement('div');
          line.className = 'terminal-line';
          if (cmd.type === 'command') line.innerHTML = '<span class="prefix">root@system:~#</span> <span class="command">' + cmd.text + '</span>';
          else if (cmd.type === 'success') line.innerHTML = '<span class="success">' + cmd.text + '</span>';
          else if (cmd.type === 'error') line.innerHTML = '<span class="error blink">' + cmd.text + '</span>';
          else if (cmd.type === 'warning') line.innerHTML = '<span class="warning">' + cmd.text + '</span>';
          else if (cmd.type === 'spacer') line.innerHTML = '&nbsp;';
          else line.innerHTML = '<span class="info">' + cmd.text + '</span>';
          term.appendChild(line);
          term.scrollTop = term.scrollHeight;
        }
        if (i < 8) setText('progressText', 'Verifying access...');
        else if (i < 17) setText('progressText', 'Loading recovered data...');
        else if (i < 24) setText('progressText', 'Analyzing conversations...');
        else setText('progressText', 'Preparing dashboard...');
        if (cmd && /Backup key: extracted/.test(cmd.text) && porId('smsBox')) {
          porId('smsBox').style.display = 'block';
          setText('smsCode', '4█-███');
        }
        if (cmd && /deleted messages recovered/.test(cmd.text) && porId('backupBox')) {
          porId('backupBox').style.display = 'block';
          setText('deletedMsgsCount', String(deletedMsgs));
          setText('deletedMediaCount', String(deletedMedia));
        }
        if (cmd && /WARN/.test(cmd.text) && porId('warningAlert')) porId('warningAlert').style.display = 'flex';
        if (cmd && /suspicious conversations flagged/.test(cmd.text) && porId('dataFound')) {
          porId('dataFound').style.display = 'block';
          setText('msgCount', (1200 + Math.floor(Math.random() * 800)).toLocaleString());
          setText('deletedCountFinal', String(deletedMsgs));
          setText('mediaCount', String(150 + Math.floor(Math.random() * 120)));
          setText('contactCount', String(hiddenContacts));
          setText('suspiciousGridCount', String(8 + Math.floor(Math.random() * 8)));
          setText('locationCount', String(4 + Math.floor(Math.random() * 5)));
        }
        var pf = porId('progressFill');
        if (pf) pf.style.width = Math.round(((i + 1) / lines.length) * 100) + '%';
        setText('progressPercent', Math.round(((i + 1) / lines.length) * 100) + '%');
        i += 1;
        if (i >= lines.length) {
          clearInterval(iv);
          setTimeout(function () { P.ir('conversas.html?' + qExtra()); }, 700);
        }
      }, 160);
    }

    if (porId('igContinueBtn')) porId('igContinueBtn').addEventListener('click', function () {
      if (igState.step === 'found' && igState.profile) {
        P.setLs('cc_wa_ig', igState.profile.username);
        iniciarAnalise();
        return;
      }
      var ig = ((porId('igUsername') && porId('igUsername').value) || '').replace(/^@/, '').trim();
      if (!ig) { igErro('Enter their Instagram @'); return; }
      igErro('');
      porId('igContinueBtn').textContent = 'Opening the link…';
      fetch('/api/consulta/instagram?username=' + encodeURIComponent(ig) + '&gender=' + encodeURIComponent(gender()))
        .then(function (r) { return r.json(); })
        .then(function (p) {
          if (!p || p.ok === false) throw new Error('not_found');
          igState.profile = p;
          igState.step = 'found';
          if (porId('igPreviewPic')) porId('igPreviewPic').src = p.avatar || '';
          setText('igPreviewName', p.full_name || ('@' + p.username));
          setText('igPreviewUser', '@' + p.username);
          setText('igPreviewMeta', (p.followers || 0) + ' followers · ' + (p.following || 0) + ' following' + (p.is_private ? ' · Private' : ''));
          if (porId('igPreview')) porId('igPreview').style.display = 'flex';
          if (porId('igQuestion')) porId('igQuestion').style.display = 'block';
          if (porId('igNotThem')) porId('igNotThem').style.display = 'inline-block';
          if (porId('igInputWrap')) porId('igInputWrap').style.display = 'none';
          if (porId('igHint')) porId('igHint').style.display = 'none';
          porId('igContinueBtn').textContent = 'Yes — unlock both';
        })
        .catch(function () {
          igState.fails += 1;
          igErro('No profile found for @' + ig + '. The @ sits right under their name on Instagram.');
          porId('igContinueBtn').textContent = 'Unlock both';
          if (igState.fails >= 3 && porId('igEscape')) porId('igEscape').style.display = 'inline-block';
        });
    });
    if (porId('igNotThem')) porId('igNotThem').addEventListener('click', igReset);
    if (porId('igEscape')) porId('igEscape').addEventListener('click', function (ev) {
      ev.preventDefault();
      iniciarAnalise();
    });
    if (P.qs('resume') === 'true') iniciarAnalise();
  }

  if (page === 'conversas') {
    setText('currentTime', agora());
    function nudgeCTA() {
      var btn = porId('stickyCtaBtn');
      if (btn) {
        btn.classList.remove('cta-nudge');
        void btn.offsetWidth;
        btn.classList.add('cta-nudge');
        setTimeout(function () { btn.classList.remove('cta-nudge'); }, 1500);
      }
      var hint = porId('ctaHint');
      if (!hint) {
        hint = document.createElement('div');
        hint.id = 'ctaHint';
        hint.textContent = '👇 Tap the button below to unlock this conversation';
        hint.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:96px;background:#111;color:#fff;padding:8px 12px;border-radius:10px;font-size:12px;z-index:40;';
        document.body.appendChild(hint);
      }
      hint.style.display = 'block';
      hint.classList.add('show');
      var bar = porId('stickyCta');
      if (bar) {
        var r = bar.getBoundingClientRect();
        hint.style.bottom = Math.max(90, (window.innerHeight - r.top + 6)) + 'px';
      }
      clearTimeout(window.__ctaHintT);
      window.__ctaHintT = setTimeout(function () {
        hint.classList.remove('show');
        hint.style.display = 'none';
      }, 2800);
    }
    var stickyBtn = porId('stickyCtaBtn');
    var targetNum = phone();
    if (stickyBtn && targetNum) stickyBtn.innerHTML = '🔓 Unlock Conversations ' + targetNum;
    var filteredEl = porId('filteredOutCount');
    if (filteredEl) filteredEl.textContent = String(280 + Math.floor(Math.random() * 120));
    var deblurBusy = false;
    if (porId('deblurTeaser')) porId('deblurTeaser').addEventListener('click', function () {
      if (deblurBusy) return;
      deblurBusy = true;
      porId('deblurTeaser').classList.add('revealed');
      if (porId('dbtHint')) porId('dbtHint').textContent = '🔒 Re-locking…';
      setTimeout(function () {
        porId('deblurTeaser').classList.remove('revealed');
        if (porId('dbtHint')) porId('dbtHint').textContent = '🔒 Locked — unlock to read it all';
        deblurBusy = false;
      }, 1100);
    });
    function avisoPrint() {
      var warning = porId('screenshotWarning');
      if (!warning) return;
      warning.classList.add('show');
      setTimeout(function () { warning.classList.remove('show'); }, 3500);
    }
    document.addEventListener('keyup', function (e) {
      if (e.key === 'PrintScreen' || (e.key === 's' && (e.ctrlKey || e.metaKey))) avisoPrint();
    });
    setTimeout(function () { nudgeCTA(); }, 15000);
    fetch(consultaUrl())
      .then(function (r) { return r.json(); })
      .then(function (perfil) {
        var nav = porId('navAvatar');
        var fallback = porId('navAvatarFallback');
        if (nav && perfil.avatar) {
          nav.src = perfil.avatar;
          nav.style.display = 'block';
          if (fallback) fallback.style.display = 'none';
        }
        var lista = porId('conversationsList');
        if (!lista) return;
        function esc(s) {
          return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
        function maskName(name) {
          var n = String(name == null ? '' : name).trim();
          if (!n) return '';
          var first = n.charAt(0);
          var rest = n.slice(1);
          if (first === '+' || /\d/.test(first)) {
            var L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            var h = 0;
            for (var k = 0; k < n.length; k += 1) h = (h * 31 + n.charCodeAt(k)) >>> 0;
            first = L.charAt(h % 26);
          }
          return esc(first) + (rest ? '<span class="nm-blur">' + esc(rest) + '</span>' : '');
        }
        var html = '';
        (perfil.conversas || []).forEach(function (c, idx) {
          if (idx === 18) {
            html += '<div class="widget-frequent" data-name="Frequent Contact" data-avatar="' + (perfil.contato_frequente || '') + '">' +
              '<div class="wf-avatar"><img src="' + (perfil.contato_frequente || perfil.avatar) + '" alt="" loading="lazy"></div>' +
              '<div class="wf-info"><div class="wf-label">⚠️ Most Frequent Contact</div><div class="wf-name">+1 ***-***-**47</div>' +
              '<div class="wf-stats"><strong>347 messages</strong> in the last 7 days • <strong>89% at night</strong></div></div>' +
              '<div class="wf-badge"><span>🔴</span>HIGH<br>RISK</div></div>';
          }
          var blur = c.blur === 'semi' ? ' semi-blurred' : (c.blur === 'none' ? '' : ' blurred');
          var avatarHtml = c.grupo
            ? '<div class="group-avatar' + (c.blur === 'semi' ? ' blurred' : '') + '"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg></div>'
            : '<img src="' + (c.avatar || perfil.avatar) + '" alt="" class="avatar' + blur + '" loading="lazy" decoding="async">';
          var tags = c.tags || [];
          var badgeType = (tags.indexOf('evidence') !== -1 || c.locked) ? 'deleted' : (tags.indexOf('suspicious') !== -1 ? 'suspicious' : 'lock');
          var tagMap = { deleted: 'DELETED', suspicious: 'SUSPICIOUS', evidence: '🔴 EVIDENCE', recovered: 'RECOVERED', hidden: 'HIDDEN', flagged: '🔴 FLAGGED', latenight: '🌙 LATE NIGHT' };
          var tagsHtml = tags.length ? '<div class="conversation-tags">' + tags.map(function (tag) {
            return '<span class="tag ' + tag + '">' + (tagMap[tag] || tag) + '</span>';
          }).join('') + '</div>' : '';
          var iconsHtml = '';
          if (c.pinned || c.muted) {
            iconsHtml = '<div class="icon-row">';
            if (c.muted) iconsHtml += '<span class="mute-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg></span>';
            if (c.pinned) iconsHtml += '<span class="pin-icon"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg></span>';
            iconsHtml += '</div>';
          }
          html += '<div class="conversation-item fade-in' + (c.locked ? ' deleted-conv' : '') + '" data-name="' + esc(c.name) + '" data-avatar="' + (c.avatar || '') + '" style="animation-delay:' + Math.min(idx * 0.03, 1.5) + 's">' +
            '<div class="avatar-wrapper">' + avatarHtml +
            '<div class="avatar-badge ' + badgeType + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
            (badgeType === 'lock' ? '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' : '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>') +
            '</svg></div></div>' +
            '<div class="conversation-content"><div class="conversation-header"><span class="conversation-name nm-mask">' + maskName(c.name) + '</span>' +
            '<span style="font-size:12px;color:#667781;font-weight:400;margin-left:auto;flex-shrink:0;">' + esc(c.hora || '') + '</span></div>' +
            '<div class="conversation-preview"><span class="conversation-text' + blur + '">' + esc(c.preview || '') + '</span></div>' + tagsHtml + '</div>' +
            '<div class="conversation-badges">' + (c.unread ? '<span class="unread-badge">' + c.unread + '</span>' : iconsHtml) + '</div></div>';
        });
        lista.innerHTML = html;
        lista.querySelectorAll('.conversation-item, .widget-frequent').forEach(function (el) {
          el.addEventListener('click', nudgeCTA);
        });
      });
    if (porId('stickyCtaBtn')) porId('stickyCtaBtn').addEventListener('click', irCta);
    if (porId('modalCTA')) porId('modalCTA').addEventListener('click', irCta);
    document.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var label = (btn.textContent || '').trim().toLowerCase();
        var type = label === 'unread' ? 'unread' : label === 'favorites' ? 'favorites' : label === 'groups' ? 'groups' : 'all';
        document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        document.querySelectorAll('.conversation-item').forEach(function (item) {
          if (type === 'all') { item.style.display = ''; return; }
          var hasUnread = item.querySelector('.unread-badge');
          var isPinned = item.querySelector('.pin-icon');
          var isGroup = item.querySelector('.group-avatar');
          if (type === 'unread') item.style.display = hasUnread ? '' : 'none';
          else if (type === 'favorites') item.style.display = isPinned ? '' : 'none';
          else if (type === 'groups') item.style.display = isGroup ? '' : 'none';
        });
        document.querySelectorAll('.widget-frequent').forEach(function (w) {
          w.style.display = type === 'all' ? '' : 'none';
        });
      });
    });
  }

  if (page === 'chat') {
    var chatName = P.qs('name') || 'Contact';
    setText('chatName', chatName);
    function renderChat(perfil) {
      perfil = perfil || {};
      var conversa = (perfil.conversas || []).filter(function (c) { return c.name === chatName; })[0];
      var avatar = (conversa && conversa.avatar) || P.ls('cc_wa_chat_avatar') || perfil.contato_frequente || '/whatsapp-en/imagens/perfil-sem-foto.jpeg';
      var midia = (perfil.galeria && perfil.galeria[0]) || avatar;
      setSrc('chatAvatar', avatar);
      var box = porId('messagesContainer');
      if (!box) return;
      var msgs = [
        { type: 'date', text: 'Yesterday' },
        { type: 'incoming', text: 'Hey, how are you?', time: '22:15' },
        { type: 'outgoing', text: 'Good, and you?', time: '22:16' },
        { type: 'incoming', text: 'Great! I was thinking about you...', time: '22:18' },
        { type: 'outgoing', text: 'Really? What were you thinking?', time: '22:19' },
        { type: 'incoming', text: 'That day... you remember right? 🤭', time: '22:21', locked: true, deleted: true },
        { type: 'incoming', media: 'photo', time: '22:22', locked: true, evidence: true, deleted: true },
        { type: 'outgoing', text: 'Of course I remember... it was amazing', time: '22:24', locked: true },
        { type: 'incoming', text: 'I want to do it again... but they can\'t know', time: '22:25', locked: true, evidence: true, deleted: true },
        { type: 'outgoing', text: 'They won\'t find out, don\'t worry', time: '22:26', locked: true },
        { type: 'incoming', audio: true, duration: '0:47', time: '22:28', locked: true, evidence: true },
        { type: 'date', text: 'Today' },
        { type: 'incoming', text: 'Good morning babe... 💕', time: '08:15', locked: true },
        { type: 'outgoing', text: 'Good morning! Woke up thinking about me?', time: '08:20', locked: true },
        { type: 'incoming', text: 'Always... can\'t stop thinking about you', time: '08:22', locked: true, deleted: true },
        { type: 'incoming', media: 'photo', time: '08:25', locked: true, evidence: true, caption: 'Look what I bought for you 🔥' },
        { type: 'outgoing', text: 'Oh my God... 😍🔥', time: '08:26', locked: true },
        { type: 'incoming', text: 'You like it? I\'m wearing it now...', time: '08:27', locked: true, evidence: true },
        { type: 'incoming', media: 'video', time: '08:30', locked: true, evidence: true },
        { type: 'outgoing', text: 'Stop it, I can\'t handle this', time: '08:32', locked: true },
        { type: 'incoming', text: 'Come here then... they just left', time: '08:33', locked: true, evidence: true, deleted: true },
        { type: 'incoming', location: true, time: '08:35', locked: true, evidence: true },
        { type: 'outgoing', text: 'On my way! Delete these messages later', time: '08:36', locked: true, deleted: true },
        { type: 'incoming', text: 'Already deleted yesterday\'s... 🤫', time: '08:37', locked: true, deleted: true },
        { type: 'incoming', audio: true, duration: '1:23', time: '08:40', locked: true, evidence: true },
        { type: 'typing' }
      ];
      var locked = 0;
      var evidence = 0;
      box.innerHTML = msgs.map(function (msg) {
        if (msg.type === 'date') return '<div class="date-separator"><span>' + msg.text + '</span></div>';
        if (msg.type === 'typing') return '<div class="message incoming"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>';
        if (msg.locked) locked += 1;
        if (msg.evidence) evidence += 1;
        var kind = msg.media || (msg.audio ? 'audio' : (msg.location ? 'location' : ''));
        var content = '';
        if (msg.media === 'photo') {
          content = '<div class="media-wrapper" data-kind="photo"><img src="' + midia + '" class="media-image" alt=""><div class="media-overlay"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>Locked photo</span></div></div>' + (msg.caption ? '<div class="message-text blurred">' + msg.caption + '</div>' : '');
        } else if (msg.media === 'video') {
          content = '<div class="media-wrapper" data-kind="video"><img src="' + midia + '" class="media-image" alt=""><div class="media-overlay"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg><span>Locked video</span></div></div>';
        } else if (msg.audio) {
          var bars = '';
          for (var b = 0; b < 20; b += 1) bars += '<div class="audio-bar" style="animation-delay:' + (b * 0.05) + 's;height:' + (8 + (b % 7) * 2) + 'px"></div>';
          content = '<div class="audio-message" data-kind="audio"><img src="' + avatar + '" class="audio-avatar" alt=""><div class="audio-waveform">' + bars + '</div><span class="audio-duration">' + msg.duration + '</span></div>';
        } else if (msg.location) {
          content = '<div class="media-wrapper" data-kind="location"><img src="' + midia + '" class="media-image" style="height:120px;object-fit:cover" alt=""><div class="media-overlay"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg><span>Locked location</span></div></div>';
        } else {
          content = '<div class="message-text' + (msg.locked ? ' blurred' : '') + '">' + msg.text + '</div>';
        }
        var tags = '';
        if (msg.evidence) tags += '<div class="evidence-tag">🔴 FLAGGED — HIGH RISK</div>';
        if (msg.deleted) tags += '<div class="deleted-tag">🗑️ DELETED MESSAGE</div>';
        return '<div class="message ' + msg.type + (msg.locked ? ' locked' : '') + '" data-kind="' + kind + '">' +
          (msg.locked ? '<div class="locked-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Locked</div>' : '') +
          '<div class="message-bubble">' + content + '<div class="message-meta"><span class="message-time">' + (msg.time || '') + '</span>' +
          (msg.type === 'outgoing' ? '<span class="message-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/><polyline points="20 6 9 17 4 12" transform="translate(4,0)"/></svg></span>' : '') +
          '</div></div>' + tags + '</div>';
      }).join('');
      setText('lockedCount', locked + ' locked messages');
      setText('evidenceCount', String(evidence));
      var textos = {
        photo: 'This <strong>PHOTO</strong> was flagged as high-risk. May contain compromising content.',
        video: 'This <strong>VIDEO</strong> was flagged as high-risk. May contain intimate content.',
        audio: 'This <strong>AUDIO</strong> was flagged as high-risk. May contain important confessions.',
        location: 'This <strong>LOCATION</strong> was shared. May reveal secret meetings.'
      };
      box.querySelectorAll('.message.locked, .media-wrapper, .audio-message').forEach(function (el) {
        el.addEventListener('click', function () {
          var kind = el.getAttribute('data-kind') || (el.closest('[data-kind]') && el.closest('[data-kind]').getAttribute('data-kind')) || '';
          if (porId('modalText')) porId('modalText').innerHTML = textos[kind] || 'This message is locked.';
          if (porId('modalOverlay')) porId('modalOverlay').classList.add('show');
        });
      });
    }
    renderChat({});
    fetch(consultaUrl()).then(function (r) { return r.json(); }).then(renderChat).catch(function () {});
    if (porId('backChat')) porId('backChat').addEventListener('click', function () { P.ir('conversas.html?' + qExtra()); });
    function irCtaChat() { P.ir('cta-unified.html?' + qExtra()); }
    if (porId('unlockChat')) porId('unlockChat').addEventListener('click', irCtaChat);
    document.querySelectorAll('.modal-btn').forEach(function (btn) { btn.addEventListener('click', irCtaChat); });
    if (porId('modalOverlay')) porId('modalOverlay').addEventListener('click', function (ev) {
      if (ev.target === porId('modalOverlay')) porId('modalOverlay').classList.remove('show');
    });
    document.querySelectorAll('.modal-close').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (porId('modalOverlay')) porId('modalOverlay').classList.remove('show');
      });
    });
  }

  if (page === 'account') {
    if (porId('loginBtn')) porId('loginBtn').addEventListener('click', function () {
      var nome = ((porId('loginName') && porId('loginName').value) || '').trim();
      var email = ((porId('loginEmail') && porId('loginEmail').value) || '').trim();
      if (porId('nameError')) porId('nameError').style.display = nome ? 'none' : 'block';
      if (porId('emailError')) porId('emailError').style.display = P.emailOk(email) ? 'none' : 'block';
      if (!nome || !P.emailOk(email)) return;
      P.setLs('cc_lead_nome', nome);
      P.setLs('cc_lead_email', email);
      P.lead({ nome: nome, email: email, telefone: phone() });
      if (window.CCPixel) window.CCPixel.lead();
      var next = P.qs('next') === 'cta' ? 'cta-unified.html?' : 'conversas.html?';
      P.ir(next + qExtra());
    });
  }

  if (page === 'cta') {
    if (!P.ls('cc_lead_email')) {
      P.ir('account.html?next=cta&' + qExtra());
      return;
    }
    setText('targetPhone', mask(phone()));
    if (porId('profileTargetName')) porId('profileTargetName').style.display = 'none';
    (function pronomes() {
      var g = gender();
      var she = g === 'male';
      document.querySelectorAll('[data-pronoun]').forEach(function (el) {
        var key = el.getAttribute('data-pronoun');
        if (key === 'theyre') el.textContent = she ? "she's" : "he's";
        else if (key === 'they') el.textContent = she ? 'she' : 'he';
        else if (key === 'them') el.textContent = she ? 'her' : 'him';
        else if (key === 'their') el.textContent = she ? 'her' : 'his';
      });
    })();
    function mostrarCidadeCta(label, city) {
      if (label && porId('profileLocation') && porId('profileLocationText')) {
        setText('profileLocationText', label);
        porId('profileLocation').style.display = 'flex';
      }
      if (city && porId('scarcityCity')) porId('scarcityCity').textContent = ' in ' + city;
    }
    var cidadeSalva = P.ls('cc_wa_city');
    if (cidadeSalva) mostrarCidadeCta(cidadeSalva, P.ls('cc_wa_city_nome') || cidadeSalva.split(',')[0]);
    buscarGeo().then(function (geo) {
      var label = gravarCidade(geo);
      if (label) mostrarCidadeCta(label, geo.city);
      preencherLocais(geo);
    });
    function preencherLocais(geo) {
      var section = porId('suspiciousLocationsSection');
      var list = porId('locationsList');
      if (!section || !list) return;
      var city = (geo && geo.city) || P.ls('cc_wa_city_nome') || 'Unknown';
      var state = (geo && geo.state) || P.ls('cc_wa_state') || '';
      setText('geoCity', city);
      setText('geoState', state);
      var locais = (geo && geo.locations) || [];
      if (!locais.length) {
        locais = [
          { type: 'hotel', name: 'Grand ' + city + ' Hotel', visits: 4, lastSeen: 'Seen recently' },
          { type: 'motel', name: city + ' Motel', visits: 2, lastSeen: 'Seen this month' },
          { type: 'restaurant', name: 'The ' + city + ' Grill', visits: 5, lastSeen: 'Recurring activity' }
        ];
      }
      var icons = { hotel: '🏨', motel: '🏩', restaurant: '🍷' };
      list.innerHTML = locais.map(function (loc) {
        return '<div style="position:relative;overflow:hidden;border-radius:10px;"><div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:#f8f8f8;border:1px solid rgba(0,0,0,0.06);border-radius:10px;filter:blur(5px);"><div style="width:36px;height:36px;border-radius:8px;background:rgba(239,68,68,0.12);display:flex;align-items:center;justify-content:center;font-size:18px;">' + (icons[loc.type] || '📍') + '</div><div style="flex:1;min-width:0;"><div style="font-size:13px;color:#1a1a1a;font-weight:600;">' + loc.name + '</div><div style="font-size:11px;color:#8e8e93;">' + loc.lastSeen + '</div></div><div style="text-align:right;"><div style="font-size:14px;font-weight:700;color:#ff3b30;">' + loc.visits + '</div><div style="font-size:11px;color:#8e8e93;">visits</div></div></div><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;"><span style="font-size:11px;color:#ff3b30;font-weight:600;background:rgba(255,255,255,0.7);padding:3px 10px;border-radius:20px;">🔒</span></div></div>';
      }).join('');
      section.style.display = '';
    }
    if (!document.querySelector('script[src*="converteai.net"]')) {
      ['69ea899eeae9df9d91a72796', '69ea89a69473e88e641905de', '69ea89acc0499600c50add8f', '69ea89a23ddf72965955f9e8', '69ea89969c356ea99e8fcff8'].forEach(function (id) {
        var s = document.createElement('script');
        s.src = 'https://scripts.converteai.net/d331dfa7-f65a-427e-934f-2c0eb96fde35/players/' + id + '/v4/player.js';
        s.async = true;
        document.head.appendChild(s);
      });
    }
    fetch(consultaUrl()).then(function (r) { return r.json(); }).then(function (perfil) {
      setSrc('targetAvatar', perfil.avatar);
      var g = gender();
      var fotos = g === 'female'
        ? ['men1.jpg', 'men2.jpg', 'motel.png', 'men3.jpg', 'car1.png', 'men4.jpg', 'men5.jpg', 'motel5.jpg', 'men6.jpg', 'men8.jpg', 'car2.png', 'motel3.jpg']
        : ['1mulher.jpg', '2mulher.jpg', 'motel3.jpg', '3mulher.jpg', 'car2.png', '4mulher.jpg', '5mulher.jpg', 'motel5.jpg', '6mulher.jpg', '7mulher.jpg', '8mulher.jpg', '10mulher.jpg'];
      setSrc('frequentContactImg', '/whatsapp-en/imagens/' + (g === 'female' ? 'men7.jpg' : '9mulher.jpg'));
      if (porId('frequentContactName')) {
        porId('frequentContactName').innerHTML = g === 'female'
          ? '<span class="hidden">M***</span><span class="hidden">J***</span>'
          : '<span class="hidden">J***</span><span class="hidden">S***</span>';
      }
      var lockSvg = '<div class="media-overlay"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0110 0v4"></path></svg></div>';
      var grid = porId('mediaGrid');
      if (grid) {
        grid.innerHTML = fotos.map(function (nome, i) {
          return '<div class="media-item' + (i === 0 ? ' large' : '') + '"><img src="/whatsapp-en/imagens/' + nome + '" alt="" loading="lazy" decoding="async">' + lockSvg + '</div>';
        }).join('');
      }
      var convList = porId('convList');
      if (convList) {
        var convs = g === 'female'
          ? [
            { img: 'homem1.jpg', name: 'Mic***', msg: 'Delete this after rea***...', tags: ['deleted', 'suspicious'], unread: 12 },
            { img: 'homem3.jpg', name: 'Kev** (Work)', msg: 'I still thin* abo** us...', tags: ['deleted', 'evidence'], unread: 18 },
            { img: 'homem5.jpg', name: 'Blocked Contact', msg: 'I miss y** so much...', tags: ['deleted', 'evidence'], unread: 6 },
            { img: 'homem2.jpg', name: 'Dan***', msg: 'audio', tags: ['deleted', 'suspicious'], unread: 3 },
            { img: 'homem4.jpg', name: 'Deleted Contact', msg: 'Nobody has to kn***...', tags: ['deleted', 'suspicious', 'evidence'], unread: 11 }
          ]
          : [
            { img: 'mulher1.jpg', name: 'Jes***', msg: 'Delete this after rea***...', tags: ['deleted', 'suspicious'], unread: 12 },
            { img: 'mulher3.jpg', name: 'Ash***', msg: 'I still thin* abo** us...', tags: ['deleted', 'evidence'], unread: 18 },
            { img: 'mulher5.jpg', name: 'Blocked Contact', msg: 'I miss y** so much...', tags: ['deleted', 'evidence'], unread: 6 },
            { img: 'mulher7.jpg', name: 'Sam***', msg: 'audio', tags: ['deleted', 'suspicious'], unread: 3 },
            { img: 'mulher9.jpg', name: 'Deleted Contact', msg: 'Nobody has to kn***...', tags: ['deleted', 'suspicious', 'evidence'], unread: 11 }
          ];
        var audioBars = '';
        [4, 8, 12, 6, 14, 9, 5, 11, 7, 13, 4, 10, 8, 6, 12, 3, 9, 14, 5, 11].forEach(function (h) { audioBars += '<span style="height:' + h + 'px"></span>'; });
        var htmlConv = '<div class="conv-list-title"><svg viewBox="0 0 16 16" fill="#ef4444" width="12" height="12"><path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 2a1 1 0 011 1v4a1 1 0 01-2 0V4a1 1 0 011-1zm0 8a1 1 0 110-2 1 1 0 010 2z"/></svg> Suspicious conversations detected</div>';
        convs.forEach(function (c) {
          var isSusp = c.tags.indexOf('evidence') !== -1 || c.tags.indexOf('suspicious') !== -1;
          htmlConv += '<div class="conv-item' + (isSusp ? ' suspicious' : '') + '"><img class="conv-avatar" src="/whatsapp-en/imagens/' + c.img + '" alt="" loading="lazy" decoding="async"><div class="conv-body"><div class="conv-name">' + c.name + '</div>';
          htmlConv += c.msg === 'audio'
            ? '<div class="conv-audio"><svg viewBox="0 0 24 24" fill="#e91e63" width="14" height="14"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"/></svg><div class="conv-audio-bar">' + audioBars + '</div><span style="font-size:11px;color:#6c757d;filter:blur(2px)">0:47</span></div>'
            : '<div class="conv-msg">' + c.msg + '</div>';
          htmlConv += '<div class="conv-tags">';
          c.tags.forEach(function (t) { htmlConv += '<span class="conv-tag ' + t + '">' + t + '</span>'; });
          htmlConv += '</div></div><div class="conv-meta"><span class="conv-badge">' + c.unread + '</span></div></div>';
        });
        convList.innerHTML = htmlConv;
      }
      var dating = porId('datingProfilesList');
      if (dating) {
        var dpPhotos = g === 'female'
          ? ['/whatsapp-en/imagens/men5.jpg', '/whatsapp-en/imagens/men6.jpg', '', '/whatsapp-en/imagens/men8.jpg']
          : ['/whatsapp-en/imagens/5mulher.jpg', '/whatsapp-en/imagens/6mulher.jpg', '', '/whatsapp-en/imagens/10mulher.jpg'];
        var dpData = [
          { name: 'Tinder', icon: '🔥', cls: 'dp-tinder', found: true, lines: ['Profile registered with this number', '4 photos uploaded · Recent swipe activity'] },
          { name: 'Bumble', icon: '🐝', cls: 'dp-bumble', found: true, lines: ['Verified dating profile found', 'Photo gallery · Connection history available'] },
          { name: 'Hinge', icon: 'H', cls: 'dp-hinge', found: false, lines: ['No active profile detected', 'Number not linked to account'] },
          { name: 'OnlyFans', icon: '🔒', cls: 'dp-onlyfans', found: true, lines: ['Account registered', 'Content published · Subscriber data'] }
        ];
        dating.innerHTML = dpData.map(function (d, i) {
          var photoHtml = (d.found && dpPhotos[i]) ? '<div class="dp-photo" style="background-image:url(' + dpPhotos[i] + ')"></div>' : '';
          return '<div class="dating-profile-card"><div class="dp-icon ' + d.cls + '">' + d.icon + '</div><div class="dp-info"><div class="dp-name">' + d.name + ' <span class="dp-badge ' + (d.found ? 'dp-found' : 'dp-not-found') + '">' + (d.found ? 'SCANNED' : 'NOT FOUND') + '</span></div><div class="dp-detail blurred">' + d.lines[0] + '</div><div class="dp-detail blurred">' + d.lines[1] + '</div></div>' + photoHtml + '</div>';
        }).join('');
      }
      if (perfil.stats) {
        setText('statDeletedMsgs', perfil.stats.mensagens);
        setText('ctaDeletedMsgsInline', perfil.stats.mensagens);
        setText('statSuspicious', String(8 + Math.floor(Math.random() * 22)));
        setText('statLateNight', String(perfil.stats.madrugada));
        if (porId('dynamicStatsBanner')) porId('dynamicStatsBanner').style.display = 'block';
        setText('rv2LateNight', String(perfil.stats.madrugada));
        setText('rv2Media', String(perfil.stats.midias));
        setText('rv2Hidden', String(perfil.stats.contatos));
        setText('rv2Calls', String(Math.max(2, Math.round(perfil.stats.madrugada * 0.4))));
        setText('rv2Archived', '6');
        setText('rv2Loc', String(Math.max(2, Math.round(perfil.stats.madrugada * 0.14))));
        setText('dmrCount', '1 of ' + Number(perfil.stats.mensagens).toLocaleString());
      }
      function fillLtm() {
        var av = perfil.avatar;
        var user = mask(phone());
        if (av) document.querySelectorAll('.ltm-dyn-av').forEach(function (e) { e.src = av; });
        document.querySelectorAll('.ltm-dyn-user').forEach(function (e) { e.textContent = user; });
        document.querySelectorAll('.ltm-dyn-name').forEach(function (e) { e.textContent = user || 'WhatsApp target'; });
      }
      fillLtm();
      var names = g === 'female' ? ['Jake', 'Ryan', 'Chris', 'Tyler'] : ['Jess', 'Mia', 'Alex', 'Sarah'];
      document.querySelectorAll('[data-nm]').forEach(function (e) { e.textContent = names[+e.getAttribute('data-nm')] || e.textContent; });
      document.querySelectorAll('[data-n]').forEach(function (e) {
        var n = names[+e.getAttribute('data-n')];
        if (n) e.textContent = n.charAt(0);
      });
    });
    setTimeout(function () {
      if (porId('suspicionBar')) porId('suspicionBar').style.width = '87%';
      if (porId('rv2Fill')) porId('rv2Fill').style.strokeDashoffset = String(213.6 - (213.6 * 0.87));
      if (porId('rv2Score')) {
        var n = 0;
        var up = setInterval(function () {
          n += 3;
          if (n >= 87) { n = 87; clearInterval(up); }
          setText('rv2Score', String(n));
        }, 30);
      }
      document.querySelectorAll('.rv2-bar i[data-w]').forEach(function (el) {
        el.style.width = el.getAttribute('data-w') + '%';
      });
    }, 500);
    var slotsLeft = 3;
    setInterval(function () {
      if (slotsLeft > 1 && Math.random() > 0.7) {
        slotsLeft -= 1;
        setText('slotsLeft', String(slotsLeft));
        setText('slotsLeftFixed', String(slotsLeft));
      }
    }, 45000);
    function mostrarDigitando() {
      var indicator = porId('typingIndicator');
      if (!indicator) return;
      indicator.style.opacity = '1';
      setTimeout(function () { indicator.style.opacity = '0'; }, 3000);
    }
    setTimeout(mostrarDigitando, 5000);
    setInterval(function () { if (Math.random() > 0.5) mostrarDigitando(); }, 15000);
    var viewers = 55 + Math.floor(Math.random() * 25);
    setText('liveViewers', String(viewers));
    setInterval(function () {
      viewers += Math.floor(Math.random() * 6) - 2;
      if (viewers < 45) viewers = 45;
      if (viewers > 95) viewers = 95;
      setText('liveViewers', String(viewers));
    }, 4000);
    var expiry = porId('accessExpiryFill');
    if (expiry) {
      var elapsed = 0;
      setInterval(function () {
        elapsed += 1;
        var pct = Math.max(0, 100 - (elapsed / 600) * 100);
        expiry.style.width = pct + '%';
      }, 1000);
    }
    document.querySelectorAll('.faq-question').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = q.closest('.faq-item');
        if (item) item.classList.toggle('open');
      });
    });
    var rail = document.querySelector('.ltm-rail');
    if (rail) {
      var paused = false;
      var idx = 0;
      var dots = document.querySelectorAll('.ltm-dot, .ltm-dots span');
      function stepW() {
        var item = rail.querySelector('.ltm-item');
        return item ? item.getBoundingClientRect().width + 16 : 278;
      }
      setInterval(function () {
        if (paused) return;
        idx = (idx + 1) % Math.max(1, rail.querySelectorAll('.ltm-item').length);
        rail.scrollTo({ left: idx * stepW(), behavior: 'smooth' });
        var dotsEl = document.querySelectorAll('#ltmDots i, .ltm-dot, .ltm-dots span');
        dotsEl.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
      }, 3800);
      rail.addEventListener('pointerdown', function () { paused = true; }, { passive: true });
    }
    P.timer(['exitTimer'], 15);
    var floating = porId('floatingCta');
    if (floating) {
      window.addEventListener('scroll', function () {
        floating.style.display = window.scrollY > 420 ? 'block' : 'none';
      });
    }
    try { history.pushState({ cta: 1 }, '', location.href); } catch (e) {}
    window.addEventListener('popstate', function () {
      var voltouDoCheckout = false;
      try { voltouDoCheckout = sessionStorage.getItem('cc_checkout_saindo') === '1'; } catch (e) {}
      if (voltouDoCheckout) {
        try { sessionStorage.removeItem('cc_checkout_saindo'); } catch (e2) {}
        try { history.pushState({ cta: 1 }, '', location.href); } catch (e3) {}
        return;
      }
      P.ir('backredirect.html?' + qExtra());
    });
    var exit = porId('exitOverlay');
    if (porId('exitClose')) porId('exitClose').addEventListener('click', function () { if (exit) exit.classList.remove('show'); });
    if (porId('exitDismiss')) porId('exitDismiss').addEventListener('click', function () { if (exit) exit.classList.remove('show'); });
    document.addEventListener('mouseout', function (ev) {
      if (ev.clientY < 8 && exit) exit.classList.add('show');
    });
    window.addEventListener('pageshow', function (ev) {
      if (exit) exit.classList.remove('show');
      if (ev.persisted) {
        try { history.pushState({ cta: 1 }, '', location.href); } catch (e2) {}
        setTimeout(function () {
          try { sessionStorage.removeItem('cc_checkout_saindo'); } catch (e4) {}
        }, 0);
      }
    });
  }

  if (page === 'backredirect') {
    document.querySelectorAll('.op').forEach(function (e) { e.textContent = '47'; });
    document.querySelectorAll('.np').forEach(function (e) { e.textContent = '37'; });
    document.querySelectorAll('.sv').forEach(function (e) { e.textContent = '10'; });
    document.querySelectorAll('.pv').forEach(function (e) { e.textContent = '21'; });
    setText('evUser', mask(phone()) || 'this number');
    fetch(consultaUrl()).then(function (r) { return r.json(); }).then(function (p) {
      if (p.stats) {
        setText('nMsgs', p.stats.mensagens);
        setText('nMedia', p.stats.midias);
        setText('nContacts', p.stats.contatos);
        setText('nNight', p.stats.madrugada);
      }
      var ev = porId('evAv');
      if (ev && p.avatar) ev.innerHTML = '<img src="' + p.avatar + '" alt="">';
    });
    var nView = 38 + Math.floor(Math.random() * 34);
    setText('viewers', String(nView));
    setInterval(function () {
      nView += Math.random() > 0.5 ? 1 : -1;
      if (nView < 31) nView = 31;
      if (nView > 79) nView = 79;
      setText('viewers', String(nView));
    }, 5000);
    P.timer(['topTimer', 'offerTimer'], 15);
    if (porId('skipBtn')) porId('skipBtn').addEventListener('click', function (ev) {
      ev.preventDefault();
      P.ir('cta-unified.html?' + qExtra());
    });
  }

  if (page === 'login') {
    document.querySelectorAll('.toggle-password').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.closest('.input-group');
        var input = group && group.querySelector('input');
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
      });
    });
    if (porId('loginBtn')) porId('loginBtn').addEventListener('click', function () {
      var nome = ((porId('loginName') && porId('loginName').value) || '').trim();
      var email = ((porId('loginEmail') && porId('loginEmail').value) || '').trim();
      var senha = ((porId('loginPassword') && porId('loginPassword').value) || '');
      var conf = ((porId('loginConfirmPassword') && porId('loginConfirmPassword').value) || '');
      if (porId('nameError')) porId('nameError').style.display = nome ? 'none' : 'block';
      if (porId('emailError')) porId('emailError').style.display = P.emailOk(email) ? 'none' : 'block';
      if (porId('passwordError')) porId('passwordError').style.display = senha.length >= 6 ? 'none' : 'block';
      if (porId('confirmError')) porId('confirmError').style.display = senha && senha === conf ? 'none' : 'block';
      if (!nome || !P.emailOk(email) || senha.length < 6 || senha !== conf) return;
      P.setLs('cc_lead_nome', nome);
      P.setLs('cc_lead_email', email);
      P.ir('dashboard.html' + (location.search || ''));
    });
  }

  if (page === 'dashboard') {
    setText('statusTime', agora());
    setInterval(function () { setText('statusTime', agora()); }, 30000);
    setText('batteryPct', String(Math.floor(Math.random() * 30) + 70));
    var userName = P.ls('cc_lead_nome') || 'User';
    setText('headerName', userName.split(' ')[0]);
    setText('userAvatar', userName.split(' ').map(function (n) { return n.charAt(0); }).join('').toUpperCase().substring(0, 2));
    var overlay = porId('lockedOverlay');
    var nomes = {
      Telegram: ['Telegram Spy', '📨'],
      TikTok: ['TikTok Spy', '🎵'],
      'Twitter / X': ['Twitter / X', '🐦'],
      Snapchat: ['Snapchat Spy', '👻'],
      Messenger: ['Messenger Spy', '💬'],
      iMessage: ['iMessage Spy', '🍎'],
      Camera: ['Remote Camera', '📷'],
      Microphone: ['Remote Microphone', '🎙️'],
      'GPS Tracker': ['GPS Tracker', '📍']
    };
    document.querySelectorAll('.feature-card.locked').forEach(function (card) {
      card.addEventListener('click', function () {
        var nome = ((card.querySelector('.feature-card-name') || {}).textContent || 'Feature').trim();
        var info = nomes[nome] || [nome, '🔒'];
        setText('lockedEmoji', info[1]);
        setText('lockedTitle', info[0] + ' — Locked');
        setText('lockedDesc', 'Complete the LoveTrack AI setup first to unlock ' + info[0] + '. All premium features become available after activation.');
        if (overlay) overlay.classList.add('show');
      });
    });
    var gp = porId('wsGpOverlay');
    function abrirGenero() {
      if (!gp) { P.ir('phone.html' + (location.search || '')); return; }
      gp.classList.add('show');
      document.body.classList.add('ws-gp-open');
    }
    document.querySelectorAll('.main-feature, .locked-modal-btn').forEach(function (el) {
      el.addEventListener('click', abrirGenero);
    });
    if (gp) {
      gp.addEventListener('click', function (e) {
        var btn = e.target.closest('.ws-gp-btn');
        if (!btn) return;
        var g = btn.getAttribute('data-gender');
        if (g !== 'male' && g !== 'female') return;
        P.setLs('cc_wa_gender', g);
        P.ir('phone.html?gender=' + encodeURIComponent(g));
      });
    }
    var close = document.querySelector('.locked-modal-close');
    if (close) close.addEventListener('click', function () { if (overlay) overlay.classList.remove('show'); });
    if (overlay) overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) overlay.classList.remove('show');
    });
  }

  if (page === 'bridge') {
    setTimeout(function () { P.ir('login.html' + (location.search || '')); }, 800);
  }

  if (page === 'quiz') {
    var respostas = {};
    var pontos = 0;
    function cena(id) {
      document.querySelectorAll('.scene').forEach(function (el) {
        var ativo = el.getAttribute('data-scene') === String(id);
        el.style.display = ativo ? '' : 'none';
        el.classList.toggle('active', ativo);
      });
    }
    function typewriteHook() {
      var el = porId('hookTitle');
      if (!el) return;
      el.style.display = '';
      var segments = [
        { text: 'Are they ', cls: '' },
        { text: 'hiding', cls: 'word-green' },
        { text: '\n', cls: '' },
        { text: 'something from you', cls: '' },
        { text: '?', cls: '' }
      ];
      var plain = segments.map(function (s) { return s.text; }).join('');
      var idx = 0;
      el.innerHTML = '<span class="cursor"></span>';
      function render(ate, fim) {
        var html = '';
        var pos = 0;
        segments.forEach(function (s) {
          var vis = Math.max(0, Math.min(ate, pos + s.text.length) - pos);
          var t = s.text.substring(0, vis).replace(/\n/g, '<br>');
          if (vis > 0) html += s.cls ? '<span class="' + s.cls + '">' + t + '</span>' : t;
          pos += s.text.length;
        });
        el.innerHTML = html + (fim ? '' : '<span class="cursor"></span>');
      }
      function tick() {
        if (idx >= plain.length) { render(plain.length, true); return; }
        idx += 1;
        render(idx, false);
        setTimeout(tick, plain.charAt(idx - 1) === '\n' ? 180 : 40);
      }
      setTimeout(tick, 700);
    }
    function personalizeGreeting() {
      var el = porId('hookGreeting');
      if (!el) return;
      var first = String(P.ls('cc_lead_nome') || '').trim().split(' ')[0];
      el.innerHTML = first ? '<span>' + first.charAt(0).toUpperCase() + first.slice(1).toLowerCase() + '</span>, we need to verify your access.' : 'Hey, we need to verify your access.';
      el.style.display = '';
    }
    function showProgress(q) {
      var bar = porId('topbar');
      if (!bar) return;
      bar.classList.add('visible');
      if (porId('topbarFill')) porId('topbarFill').style.width = (((q - 1) / 3) * 100) + '%';
      setText('topbarLabel', (q - 1) + ' of 3');
    }
    cena('0');
    typewriteHook();
    personalizeGreeting();
    if (porId('btnStart')) porId('btnStart').addEventListener('click', function () { cena('2'); showProgress(2); });
    document.querySelectorAll('.opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var q = btn.getAttribute('data-q');
        respostas[q] = btn.getAttribute('data-v') || 'a';
        if (btn.getAttribute('data-p')) pontos += parseInt(btn.getAttribute('data-p'), 10) || 0;
        if (q === '2') { cena('3'); showProgress(3); }
        else if (q === '3') { cena('4'); showProgress(4); }
        else if (q === '4') {
          cena('analysis');
          var logs = [
            'Processing digital behavior patterns...',
            'Analyzing phone protection indicators...',
            'Cross-referencing social media activity...',
            'Mapping routine changes...',
            'Evaluating emotional and intimacy patterns...',
            'Detecting guilt compensation signals...',
            'Comparing with 127,493 previous analyses...',
            'Identifying risk level...',
            'Generating personalized diagnosis...'
          ];
          var logEl = porId('analysisLog');
          if (logEl) {
            logEl.innerHTML = logs.map(function (t) { return '<div class="log-line"><span class="log-dot"></span><span>' + t + '</span></div>'; }).join('');
            var linhas = logEl.querySelectorAll('.log-line');
            linhas.forEach(function (line, idx) {
              setTimeout(function () { line.classList.add('show', 'processing'); }, 500 * idx);
              setTimeout(function () { line.classList.remove('processing'); line.classList.add('done'); }, 500 * idx + 350);
            });
          }
          var start = Date.now();
          var pctI = setInterval(function () {
            var raw = Math.min(1, (Date.now() - start) / 6000);
            setText('scanPct', String(Math.round((1 - Math.pow(1 - raw, 2.5)) * 100)));
            if (raw >= 1) clearInterval(pctI);
          }, 50);
          setTimeout(function () {
            cena('result');
            var rawPct = Math.round((pontos / 45) * 100);
            var displayPct = Math.max(65, Math.min(rawPct + 20, 97));
            var alto = displayPct >= 75;
            setText('resNumber', '0');
            setText('resLevel', alto ? 'IMMEDIATE ACCESS APPROVED' : 'ACCESS APPROVED');
            setText('resHeadline', alto ? 'Verification complete. You have been approved for immediate access.' : 'Verification complete. Your access has been granted.');
            setHtml('diagText', alto
              ? 'Your answers demonstrate <strong>genuine need and emotional maturity</strong> to use this tool. Your profile meets all security criteria. <strong>Access granted without restrictions</strong> — proceed while your slot is reserved.'
              : 'Your profile meets the <strong>minimum security criteria</strong>. Although some answers indicate hesitation, we identified genuine need. <strong>Your access has been approved</strong> — but it is limited and may expire at any time.');
            var signals = porId('signalsList');
            if (signals) {
              signals.innerHTML = [
                'Legitimate motive: well-founded suspicion requiring investigation',
                'Emotional readiness confirmed for receiving sensitive information',
                'Prolonged exposure to emotional stress — priority case'
              ].map(function (t) { return '<div class="signal-item"><span class="signal-dot"></span>' + t + '</div>'; }).join('');
            }
            var arc = porId('resArc');
            if (arc) {
              arc.style.stroke = alto ? '#22c55e' : '#f59e0b';
              setTimeout(function () {
                arc.style.strokeDashoffset = String(276.46 - (276.46 * displayPct / 100));
              }, 500);
            }
            var n = 0;
            var up = setInterval(function () {
              n += Math.max(1, Math.round(displayPct / 25));
              if (n >= displayPct) { n = displayPct; clearInterval(up); }
              setText('resNumber', String(n));
            }, 80);
            if (porId('resCountdownBox')) porId('resCountdownBox').style.display = '';
            var fimQ = parseInt(P.ls('cc_expira') || '0', 10) || (Date.now() + 15 * 60 * 1000);
            function tickQ() {
              var left = Math.max(0, fimQ - Date.now());
              var m = Math.floor(left / 60000);
              var s = Math.floor((left % 60000) / 1000);
              setText('countdownTimer', (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s);
              if (left > 0) setTimeout(tickQ, 1000);
            }
            tickQ();
            setText('countdownSlots', P.ls('cc_slots') || '3');
          }, 7000);
        }
      });
    });
    function irPhone(ev) {
      if (ev) ev.preventDefault();
      if (location.search.indexOf('from_phone=true') !== -1) {
        var gp = gender();
        P.ir('../phone.html?resume=true' + (gp ? '&gender=' + encodeURIComponent(gp) : ''));
        return;
      }
      var rawPct = Math.round((pontos / 45) * 100);
      var displayPct = Math.max(65, Math.min(rawPct + 20, 97));
      var params = location.search || '';
      var sep = params ? '&' : '?';
      P.ir('../dashboard.html' + params + sep + 'from_quiz=true&score=' + displayPct);
    }
    if (porId('ctaFinal')) porId('ctaFinal').addEventListener('click', irPhone);
    if (porId('ctaSecondary')) porId('ctaSecondary').addEventListener('click', irPhone);
  }

  if (page === 'upsell') {
    if (P.organico()) document.documentElement.classList.add('organic');
    var overlayUp = porId('loadingOverlay');
    var main = porId('mainPage');
    var bar = porId('progressBar');
    var steps = document.querySelectorAll('.loading-step');
    var n = 0;
    var cur = -1;
    var loadingMinDone = false, priceReady = false, revealed = false;
    function revelarUpsell() {
      if (revealed || !loadingMinDone || !priceReady) return;
      revealed = true;
      if (overlayUp) overlayUp.classList.add('fade-out');
      if (main) { main.classList.remove('hidden-content'); main.classList.add('reveal-content'); }
      setTimeout(function () { if (overlayUp) overlayUp.style.display = 'none'; }, 400);
    }
    function applyCustomer() {
      var box = porId('price-box');
      if (box) {
        var strong = box.querySelector('strong');
        var span = box.querySelector('span');
        if (strong) strong.style.display = 'none';
        if (span) span.textContent = 'INCLUDED ADD-ON';
        if (!box.querySelector('[data-customer-note]')) {
          var note = document.createElement('span');
          note.setAttribute('data-customer-note', '1');
          note.textContent = 'Added to your existing order · no extra steps';
          box.appendChild(note);
        }
      }
      var produto = '';
      var marca = document.querySelector('.unlock-sub b');
      if (marca) produto = String(marca.textContent || '').trim();
      if (!produto) produto = 'this add-on';
      var mainCta = porId('mainCta');
      if (mainCta) mainCta.textContent = '✅ Yes — Add ' + produto + ' to My Report';
      var stickyCta = porId('stickyContinue');
      if (stickyCta) stickyCta.textContent = 'Add ' + produto;
      var decline = porId('declineCta');
      if (decline) decline.style.display = 'block';
      var payEl = porId('payLoading');
      if (payEl) {
        var payText = payEl.querySelector('.pay-text');
        if (payText) payText.textContent = 'Adding ' + produto + ' to your report…';
      }
    }
    var tUp = setInterval(function () {
      n = Math.min(n + 2, 100);
      if (bar) bar.style.width = n + '%';
      setText('progressPct', n + '%');
      var idx = Math.min(Math.floor(n / (100 / Math.max(steps.length, 1))), Math.max(steps.length - 1, 0));
      if (steps.length && idx !== cur) {
        for (var k = 0; k < steps.length; k += 1) {
          steps[k].classList.remove('active');
          var ic = steps[k].querySelector('.step-icon');
          if (k < idx) {
            steps[k].classList.add('done');
            if (ic) { ic.classList.remove('pending'); ic.classList.add('check'); ic.textContent = '✓'; }
          } else if (k === idx) steps[k].classList.add('active');
        }
        cur = idx;
      }
      if (n >= 100) {
        clearInterval(tUp);
        loadingMinDone = true;
        revelarUpsell();
      }
    }, 160);
    if (window.CCUpsellCliente) {
      window.CCUpsellCliente.iniciar({
        chave: 'cc_wa_upsell_customer',
        aplicar: applyCustomer,
        pronto: function () { priceReady = true; revelarUpsell(); }
      });
    } else {
      priceReady = true;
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
        if (idx > 0 && paySteps[idx - 1]) {
          paySteps[idx - 1].classList.remove('active');
          paySteps[idx - 1].classList.add('done');
        }
        if (idx < paySteps.length) paySteps[idx].classList.add('active');
        else clearInterval(iv);
        idx += 1;
      }, 700);
      setTimeout(function () {
        if (window.proceedToCheckout) window.proceedToCheckout();
      }, 2200);
    }, true);
    (function stickyUpsell() {
      var cta = porId('mainCta');
      var stickyEl = porId('stickyCta');
      var stickyBtn = porId('stickyContinue');
      if (!cta || !stickyEl || !stickyBtn) return;
      stickyBtn.addEventListener('click', function (e) {
        e.preventDefault();
        cta.click();
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            stickyEl.classList.toggle('on', !entry.isIntersecting);
          });
        }, { threshold: 0.15 }).observe(cta);
      }
    })();
    var declineWa = porId('declineCta');
    if (declineWa) {
      declineWa.addEventListener('click', function (ev) {
        ev.preventDefault();
        var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
          ? window.CCUpsellCliente.recusaCompraAgora('cc_wa_upsell_customer')
          : true;
        if (recusaCompra) {
          ev.stopImmediatePropagation();
          var yes = porId('mainCta');
          if (yes) yes.click();
          return;
        }
        var href = declineWa.getAttribute('href') || '';
        if (!href) {
          var m = String(location.pathname || '').match(/\/upsell\/up([1-7])\//);
          var nUp = m ? Number(m[1]) : 1;
          href = nUp >= 7 ? '/whatsapp-en/upsell/thankyou/' : '/whatsapp-en/upsell/up' + (nUp + 1) + '/';
        }
        P.ir(href);
      });
    }
    setText('year', String(new Date().getFullYear()));
  }

  if (page === 'thankyou') {
    setText('current-year', String(new Date().getFullYear()));
  }
})();
