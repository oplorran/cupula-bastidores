(function () {
  'use strict';
  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';

  function username() {
    return (P.qs('username') || P.qs('insta_user') || P.ls('cc_ig_user') || '').replace(/^@/, '');
  }
  function gender() {
    return P.qs('gender') || P.ls('cc_ig_gender') || 'male';
  }
  function withUser(path) {
    var u = username();
    var extra = [];
    if (u) extra.push('username=' + encodeURIComponent(u));
    extra.push('gender=' + encodeURIComponent(gender()));
    return path + (path.indexOf('?') >= 0 ? '&' : '?') + extra.join('&');
  }
  function consultaUrl() {
    return '/api/consulta/instagram?username=' + encodeURIComponent(username()) + '&gender=' + encodeURIComponent(gender());
  }
  function porId(id) { return document.getElementById(id); }
  function setText(id, valor) {
    var el = porId(id);
    if (el && valor != null) el.textContent = valor;
  }
  function setSrc(id, src) {
    var el = porId(id);
    if (el && src) el.src = src;
  }
  function show(id) {
    var el = porId(id);
    if (el) el.classList.remove('hidden');
  }
  function hide(id) {
    var el = porId(id);
    if (el) el.classList.add('hidden');
  }
  function fmt(n) {
    return (parseInt(n || 0, 10) || 0).toLocaleString('en-US');
  }
  function seedDe(texto) {
    var s = String(texto || ''), h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function irCta() {
    if (!P.ls('cc_lead_email')) P.ir(withUser('lead-capture.html'));
    else P.ir(withUser('cta.html'));
  }
  function chatIndex() {
    var m = String(location.pathname || '').match(/chat-(\d+)/);
    return m ? parseInt(m[1], 10) : 1;
  }
  function fotosOposto() {
    var g = gender();
    var women = ['1mulher.jpg', '2mulher.jpg', '3mulher.jpg', '4mulher.jpg', '5mulher.jpg', '6mulher.jpg', '7mulher.jpg', '8mulher.jpg', '9mulher.jpg', '10mulher.jpg'];
    var men = ['men1.jpg', 'men2.jpg', 'men3.jpg', 'men4.jpg', 'men5.jpg', 'men6.jpg', 'men7.jpg', 'men8.jpg'];
    return (g === 'female' ? men : women).map(function (n) { return '/instagram-en/imagens/' + n; });
  }
  function marcarContaPrivada(p) {
    var privado = !!(p && p.is_private);
    document.documentElement.classList.toggle('ig-privado', privado);
    if (document.body) document.body.classList.toggle('ig-privado', privado);
  }
  function garantirCssBlurPrivado() {
    if (document.getElementById('igPrivBlurCss')) return;
    var s = document.createElement('style');
    s.id = 'igPrivBlurCss';
    s.textContent = 'html.ig-privado .cv-av img,html.ig-privado #lcAv,html.ig-privado .lc-av img{filter:blur(7px)!important;-webkit-filter:blur(7px)!important;clip-path:circle(50%);transform:scale(1.08)}';
    (document.head || document.documentElement).appendChild(s);
  }
  function buscarPerfil() {
    garantirCssBlurPrivado();
    return fetch(consultaUrl()).then(function (r) { return r.json(); }).then(function (p) {
      marcarContaPrivada(p);
      return p;
    });
  }
  function buscarGeo() {
    return fetch('/api/geo?lang=en').then(function (r) { return r.json(); }).catch(function () { return { success: false }; });
  }
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  if (page === 'feed') {
    P.ir(withUser('direct.html'));
    return;
  }

  if (page === 'index') {
    var quiz = { discover: ['messages', 'media', 'location', 'feed'], gender: null, invisible: true };
    try { localStorage.removeItem('cc_ig_gender'); } catch (e) {}

    document.querySelectorAll('#qs1 .quiz-opt').forEach(function (opt) {
      opt.addEventListener('click', function () {
        opt.classList.toggle('on');
        var key = opt.getAttribute('data-disc');
        if (opt.classList.contains('on')) {
          if (quiz.discover.indexOf(key) === -1) quiz.discover.push(key);
        } else {
          quiz.discover = quiz.discover.filter(function (k) { return k !== key; });
        }
      });
    });

    window.quizNext = function (step) {
      hide('qs1'); hide('qs2'); hide('qs3');
      show('qs' + step);
      document.querySelectorAll('#quizDots i').forEach(function (d, i) {
        d.className = (i < step) ? 'on' : '';
      });
    };
    window.pickGender = function (g) {
      quiz.gender = g;
      quiz.invisible = true;
      P.setLs('cc_ig_gender', g);
      try { localStorage.setItem('insta_quiz', JSON.stringify(quiz)); } catch (e2) {}
      document.querySelectorAll('#genderInline .gender-opt').forEach(function (b) {
        b.classList.toggle('selected', b.getAttribute('data-gender') === g);
      });
      var ge = porId('genderErr');
      if (ge) ge.style.display = 'none';
    };
    window.finishQuiz = function (invisible) {
      quiz.invisible = invisible;
      try { localStorage.setItem('insta_quiz', JSON.stringify(quiz)); } catch (e3) {}
      hide('quizOverlay');
      try { porId('username').focus(); } catch (e4) {}
    };

    var currentProfile = null;
    function startSearch() {
      if (!quiz.gender) {
        var gb = porId('genderInline'), ge = porId('genderErr');
        if (ge) ge.style.display = 'block';
        if (gb) {
          gb.classList.add('shake');
          setTimeout(function () { gb.classList.remove('shake'); }, 450);
          try { gb.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e5) {}
        }
        return;
      }
      var raw = (porId('username').value || '').trim();
      var user = raw.replace(/^@+/, '').trim();
      if (!user) {
        var w = porId('atWrap');
        w.classList.add('shake');
        setTimeout(function () { w.classList.remove('shake'); }, 450);
        return;
      }
      if (/\s/.test(user)) {
        show('loadOverlay');
        setText('loadTitle', "That's a name, not a username");
        setText('loadSub', 'Search only works with the @ handle, and it cannot contain spaces. Instead of Maria Smith, try maria.smith.');
        setTimeout(function () {
          hide('loadOverlay');
          setText('loadTitle', 'Connecting…');
          setText('loadSub', 'Locating the profile');
        }, 5500);
        return;
      }
      show('loadOverlay');
      fetch('/api/consulta/instagram?username=' + encodeURIComponent(user) + '&gender=' + encodeURIComponent(quiz.gender))
        .then(function (r) { return r.json(); })
        .then(function (perfil) {
          if (!perfil || !perfil.ok) throw new Error('not found');
          currentProfile = perfil;
          hide('loadOverlay');
          setSrc('pcAvatar', perfil.avatar);
          setText('pcName', perfil.full_name || perfil.username);
          setText('pcUser', '@' + perfil.username);
          setText('pcPosts', fmt(perfil.posts));
          setText('pcFollowers', fmt(perfil.followers));
          setText('pcFollowing', fmt(perfil.following));
          show('confirmOverlay');
        })
        .catch(function () {
          setText('loadTitle', 'Profile not found');
          setText('loadSub', 'Check the @ and try again.');
          setTimeout(function () {
            hide('loadOverlay');
            setText('loadTitle', 'Connecting…');
            setText('loadSub', 'Locating the profile');
          }, 4000);
        });
    }
    porId('startBtn').addEventListener('click', startSearch);
    porId('username').addEventListener('keydown', function (e) { if (e.key === 'Enter') startSearch(); });
    porId('confirmYes').addEventListener('click', function () {
      if (!currentProfile) return;
      P.setLs('cc_ig_user', currentProfile.username);
      P.setLs('cc_ig_nome', currentProfile.full_name || currentProfile.username);
      P.setLs('cc_ig_gender', quiz.gender);
      try { localStorage.setItem('cc_ig_perfil', JSON.stringify(currentProfile)); } catch (e6) {}
      P.ir(withUser('analyzing.html'));
    });
    porId('confirmNo').addEventListener('click', function () {
      hide('confirmOverlay');
      porId('username').focus();
    });
  }

  if (page === 'analyzing') {
    var userAn = username() || 'profile';
    setText('iglUser', userAn);
    setText('capUser', userAn);
    setText('mpName', '@' + userAn);

    var perfilPronto = false;
    buscarPerfil().then(function (p) {
      setSrc('cbAvatar', p.avatar);
      setSrc('mpAvatar', p.avatar);
      setText('mpName', '@' + (p.username || userAn));
      setText('mpPosts', fmt(p.posts));
      setText('mpFollowers', fmt(p.followers));
      try { localStorage.setItem('cc_ig_perfil', JSON.stringify(p)); } catch (e) {}
      perfilPronto = true;
    }).catch(function () { perfilPronto = true; });

    (function igLoginCrack() {
      var root = porId('igLogin');
      if (!root) return;
      var mSeed = seedDe(userAn);
      var mEmail = userAn.slice(0, 1) + '••••@g••••.com';
      var mPhone = '+•• (••) •••••-••' + (10 + (mSeed % 90));
      var L = {
        okT: 'Encryption cracked successfully!',
        okS: 'Account access granted!',
        steps: [
          { t: 'Connecting to secure servers', s: 'Establishing an encrypted connection…' },
          { t: 'Account located', s: 'Profile @' + userAn + ' verified' },
          { t: 'Recovery email found', s: mEmail },
          { t: 'Linked phone number found', s: mPhone },
          { t: 'Breaking account encryption', s: 'Testing password combinations…' },
          { t: 'Bypassing security check', s: 'Skipping two-factor authentication…' }
        ]
      };
      var passEl = porId('iglPass');
      var CH = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%&!*';
      function rnd(s) { return s.charAt(Math.floor(Math.random() * s.length)); }
      var len = 8, cracking = true;
      var pwIv = setInterval(function () {
        if (!cracking || !passEl) return;
        if (len < 12 && Math.random() < 0.22) len++;
        var showCh = Math.random() < 0.7;
        passEl.textContent = new Array(len - (showCh ? 1 : 0) + 1).join('•') + (showCh ? rnd(CH) : '');
      }, 110);
      var box = porId('iglStatus'), icon = porId('iglIcon'), stTitle = porId('iglStTitle'), stSub = porId('iglStSub');
      var btn = porId('iglBtn'), success = porId('iglSuccess');
      function setStep(i) {
        var s = L.steps[i];
        if (!s) return;
        if (stTitle) stTitle.textContent = s.t;
        if (s.s && stSub) stSub.textContent = s.s;
      }
      var tries = 0, goal = 250, counting = false;
      var meter = porId('iglMeter'), triesEl = porId('iglTries'), errEl = porId('iglErr');
      function paintTries() {
        var n = Math.min(goal, tries);
        if (triesEl) triesEl.textContent = n + '/' + goal + ' attempts';
        if (meter) meter.style.width = Math.round((n / goal) * 100) + '%';
      }
      var cntIv = setInterval(function () {
        if (!counting) return;
        tries = Math.min(goal, tries + Math.floor(3 + Math.random() * 8));
        paintTries();
      }, 140);
      setStep(0);
      setTimeout(function () { setStep(1); }, 2600);
      setTimeout(function () { setStep(2); }, 4200);
      setTimeout(function () { setStep(3); }, 5800);
      setTimeout(function () { setStep(4); counting = true; if (box) box.classList.add('cracking'); if (btn) btn.classList.add('loading'); }, 7400);
      setTimeout(function () { counting = false; setStep(5); }, 11500);
      setTimeout(function () {
        cracking = false; clearInterval(pwIv); counting = false; clearInterval(cntIv);
        tries = goal; paintTries();
        if (passEl) passEl.textContent = '••••••••••••';
        if (box) box.classList.add('ok');
        if (icon) icon.textContent = '✓';
        if (stTitle) stTitle.textContent = L.okT;
        if (stSub) stSub.textContent = L.okS;
        if (errEl) errEl.style.display = 'none';
        if (btn) btn.classList.add('loading');
      }, 13000);
      setTimeout(function () { if (success) success.classList.add('show'); }, 14000);
      setTimeout(function () {
        root.classList.add('hide');
        setTimeout(function () {
          if (root && root.parentNode) root.style.display = 'none';
          loginPronto = true;
          tentarSeguirDirect();
        }, 550);
      }, 16000);
    })();

    var loginPronto = !porId('igLogin');
    var analisePronta = false;
    function tentarSeguirDirect() {
      if (!loginPronto || !analisePronta) return;
      P.ir(withUser('direct.html'));
    }

    function startAnalysis() {
      (function typeConsole() {
        var host = porId('cbTerm');
        if (!host) return;
        host.innerHTML = '';
        var lines = [
          '> target @' + userAn + ' located',
          '> resolving device fingerprint <span class="ok">OK</span>',
          '> bypassing session token <span class="ok">OK</span>',
          '> injecting auth cookie <span class="ok">OK</span>',
          '> intercepting Direct inbox <span class="ok">OK</span>',
          '> decrypting media vault · AES-256 <span class="ok">OK</span>',
          '> recovering deleted messages <span class="ok">OK</span>',
          '> extracting saved & archived media <span class="ok">OK</span>',
          '> triangulating GPS pings <span class="ok">OK</span>'
        ];
        var li = 0;
        function nextLine() {
          if (li >= lines.length) return;
          var div = document.createElement('div');
          div.className = 'ln cur';
          host.appendChild(div);
          while (host.children.length > 4) host.removeChild(host.firstChild);
          var full = lines[li], txt = full.replace(/<[^>]+>/g, ''), pos = 0;
          var prev = div.previousElementSibling;
          if (prev) prev.classList.remove('cur');
          var t = setInterval(function () {
            pos++;
            if (pos <= txt.length) div.textContent = txt.slice(0, pos);
            else { clearInterval(t); div.innerHTML = full; li++; setTimeout(nextLine, 350); }
          }, 34);
        }
        nextLine();
      })();

      (function recoverMedia() {
        var grid = porId('recGrid'), box = porId('recoverBox'), counter = porId('recCounter');
        if (!grid || !box) return;
        var pool = fotosOposto().slice();
        for (var s = pool.length - 1; s > 0; s--) {
          var r = Math.floor(Math.random() * (s + 1)), t = pool[s];
          pool[s] = pool[r]; pool[r] = t;
        }
        var CELLS = 8, cells = [];
        grid.innerHTML = '';
        for (var i = 0; i < CELLS; i++) {
          var c = document.createElement('div');
          c.className = 'rec-cell pending';
          var im = document.createElement('img');
          im.referrerPolicy = 'no-referrer';
          im.src = pool[i % pool.length];
          var lk = document.createElement('div');
          lk.className = 'rc-lk';
          lk.textContent = '🔒';
          c.appendChild(im); c.appendChild(lk); grid.appendChild(c); cells.push(c);
        }
        box.style.display = '';
        var total = 41 + Math.floor(Math.random() * 20);
        if (counter) counter.textContent = '0 / ' + total;
        var revealed = 0, n = 0;
        var iv = setInterval(function () {
          if (revealed < cells.length) {
            cells[revealed].classList.remove('pending');
            cells[revealed].classList.add('on');
            revealed++;
          }
          n = Math.min(total, n + Math.ceil(total / cells.length));
          if (counter) counter.textContent = n + ' / ' + total;
          if (revealed >= cells.length) {
            if (counter) counter.textContent = total + ' / ' + total;
            clearInterval(iv);
          }
        }, 650);
      })();

      var TOTAL_MS = 15000;
      var MAX_WAIT_MS = 45000;
      var start = Date.now();
      var stepEls = document.querySelectorAll('.step-line');
      var detectStatus = document.querySelectorAll('.dc-status');
      var _seed = seedDe(userAn);
      var detectResults = [(11 + (_seed % 8)) + ' flagged conversations', (7 + (_seed % 6)) + ' hidden files', (2 + (_seed % 2)) + ' undisclosed locations'];
      var redirected = false;
      function tick() {
        var elapsed = Date.now() - start;
        var raw = Math.round((elapsed / TOTAL_MS) * 100);
        var canFinish = loginPronto && (perfilPronto || elapsed >= MAX_WAIT_MS);
        var p = canFinish ? Math.min(100, raw) : Math.min(96, raw);
        if (porId('bar')) porId('bar').style.width = p + '%';
        setText('pct', p + '%');
        var activeStep = Math.min(stepEls.length - 1, Math.floor((p / 100) * stepEls.length));
        stepEls.forEach(function (s, i) {
          s.classList.remove('active', 'done');
          if (i < activeStep) s.classList.add('done');
          else if (i === activeStep) s.classList.add('active');
        });
        detectStatus.forEach(function (d, i) {
          var threshold = 40 + i * 18;
          if (p >= threshold && !d.dataset.done) {
            d.dataset.done = '1';
            d.textContent = detectResults[i];
            d.style.color = 'var(--danger)';
            d.style.fontWeight = '700';
            var spin = d.closest('.detect-card') && d.closest('.detect-card').querySelector('.dc-spin');
            if (spin) spin.outerHTML = '<span style="color:var(--danger);font-size:18px;">⚠️</span>';
          }
        });
        if (p >= 100 && !redirected) {
          redirected = true;
          analisePronta = true;
          setTimeout(tentarSeguirDirect, 500);
          return;
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    startAnalysis();
  }

  if (page === 'direct') {
    var people = [];
    var perfilDirect = null;
    setText('dmUser', username() || 'profile');

    function goCtaDirect() { irCta(); }
    function nameOfSafe(u) {
      var full = (u && (u.full_name || u.name) || '').trim();
      if (full) return full;
      return ((u && (u.username || u.name)) || 'user').replace(/^@+/, '');
    }
    function openLock(u) {
      u = u || {};
      var av = porId('lcAv');
      if (av) {
        av.src = u.avatar || (perfilDirect && perfilDirect.avatar) || '';
        av.onerror = function () { this.onerror = null; this.src = '/instagram-en/imagens/perfil-sem-foto.jpeg'; };
      }
      setText('lcName', nameOfSafe(u));
      var _s = String(u.username || u.name || 'x').toLowerCase();
      var _h = seedDe(_s);
      setText('lcMsgs', 12 + (_h % 38));
      setText('lcPhotos', 1 + ((_h >>> 3) % 6));
      setText('lcAudios', 1 + ((_h >>> 7) % 3));
      setText('lcUnread', 2 + ((_h >>> 11) % 7));
      var w = porId('lcWave');
      if (w && !w.childNodes.length) {
        var h = '';
        for (var k = 0; k < 34; k++) h += '<i style="height:' + (5 + Math.round(Math.abs(Math.sin(k * 1.3)) * 16)) + 'px"></i>';
        w.innerHTML = h;
      }
      var pop = porId('lockPop');
      if (pop) pop.classList.add('open');
    }
    function closeLock() {
      var pop = porId('lockPop');
      if (pop) pop.classList.remove('open');
    }
    if (porId('lcUnlock')) porId('lcUnlock').addEventListener('click', goCtaDirect);
    if (porId('lockPop')) porId('lockPop').addEventListener('click', function (ev) {
      if (ev.target === porId('lockPop')) closeLock();
    });

    var DEADLINE_KEY = 'cc_ig_feed_deadline';
    var deadline = parseInt(P.ls(DEADLINE_KEY) || '0', 10);
    if (!deadline) { deadline = Date.now() + 10 * 60 * 1000; P.setLs(DEADLINE_KEY, String(deadline)); }
    var expired = false;
    function tickTimer() {
      if (expired) return;
      if (deadline - Date.now() <= 0) {
        expired = true;
        P.setLs('cc_ig_cta_timer_expired', '1');
        irCta();
      }
    }
    tickTimer();
    setInterval(tickTimer, 1000);

    ['vipBtn', 'dmCompose', 'tabGeneral', 'tabReq', 'navHome', 'navReels', 'navSearch', 'navProfile', 'dmMenu', 'dmFilter'].forEach(function (id) {
      var el = porId(id);
      if (el) el.addEventListener('click', goCtaDirect);
    });

    (function urgency() {
      var urg = porId('urgPop');
      if (!urg) return;
      var shown = false, armed = true, cIv = null;
      setText('urgTarget', '@' + (username() || 'this inbox'));
      setText('urgCount', 4 + (seedDe(username() || 'x') % 9));
      function startCountdown() {
        var left = 30;
        if (cIv) clearInterval(cIv);
        cIv = setInterval(function () {
          left--;
          setText('urgTime', '00:' + (left < 10 ? '0' : '') + Math.max(0, left));
          if (left <= 0) { clearInterval(cIv); goCtaDirect(); }
        }, 1000);
      }
      function openUrg() {
        if (shown || expired) return;
        shown = true; armed = false;
        urg.classList.add('open');
        startCountdown();
      }
      function closeUrg() {
        urg.classList.remove('open');
        if (cIv) clearInterval(cIv);
        shown = false;
        setTimeout(function () { armed = true; openUrg(); }, 6000);
      }
      if (porId('urgCta')) porId('urgCta').addEventListener('click', goCtaDirect);
      if (porId('urgClose')) porId('urgClose').addEventListener('click', closeUrg);
      setTimeout(function () { if (armed) openUrg(); }, 12000);
      function onScroll(e) {
        if (!armed) return;
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        var ty = (e && e.target && e.target.scrollTop) || 0;
        if (y > 320 || ty > 320) openUrg();
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('scroll', onScroll, true);
    })();

    buscarPerfil().then(function (p) {
      perfilDirect = p;
      people = p.conversas || [];
      setSrc('navAv', p.avatar);
      setText('dmUser', p.full_name || p.username || username());
      var notes = porId('notes');
      if (notes) {
        notes.innerHTML = '<div class="note"><div class="bubble"><span class="nt-txt">Your note</span></div>' +
          '<img src="' + esc(p.avatar) + '" alt="you" onerror="this.onerror=null;this.src=\'/instagram-en/imagens/perfil-sem-foto.jpeg\'">' +
          '<div class="n-name">You</div></div>';
      }
      var times = ['now', '2 min', '12 min', '48 min', '1h', '2h', '3h', 'yesterday', 'yesterday', '1d', '2d', '3d'];
      var onlineIdx = { 0: 1, 2: 1, 4: 1, 7: 1 };
      var ringIdx = { 1: 1, 4: 1 };
      var camSvg = '<span class="cv-cam"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.6c0-1.05.85-1.9 1.9-1.9h1.5l.95-1.5h5.3l.95 1.5h1.5c1.05 0 1.9.85 1.9 1.9v6.8c0 1.05-.85 1.9-1.9 1.9H4.9c-1.05 0-1.9-.85-1.9-1.9z"/><circle cx="9.5" cy="12" r="3"/></svg></span>';
      var host = porId('convList');
      if (!host) return;
      host.innerHTML = people.map(function (u, i) {
        var unread = i < 5;
        return '<div class="conv" role="button" tabindex="0" data-i="' + i + '">' +
          '<div class="cv-av' + (ringIdx[i] ? ' ring' : '') + '"><img src="' + esc(u.avatar || p.avatar) + '" alt="">' + (onlineIdx[i] ? '<span class="cv-online"></span>' : '') + '</div>' +
          '<div class="cv-body"><div class="cv-name">' + esc(u.full_name || u.name) + '</div>' +
          '<div class="cv-preview' + (unread ? ' unread' : '') + '"><span class="cv-blurtext">' + esc(u.preview) + '</span> · ' + times[i % times.length] + '</div></div>' +
          '<div class="cv-right">' + (unread ? '<span class="cv-dot"></span>' : '') + camSvg + '</div></div>';
      }).join('');
      Array.prototype.forEach.call(host.querySelectorAll('.conv'), function (row) {
        row.addEventListener('click', function () {
          var i = parseInt(row.getAttribute('data-i'), 10) || 0;
          openLock(people[i] || {});
        });
      });
    });

    try { history.pushState(null, '', location.href); } catch (e) {}
    window.addEventListener('popstate', function () { irCta(); });
  }

  if (page === 'chat') {
    if (P.ls('cc_ig_cta_timer_expired') === '1') { irCta(); return; }
    var idx = chatIndex();
    var CHATS = {
      1: [
        { t: 'sep', v: '3 days ago' },
        { t: 'them', v: 'hey you 🙈 can\'t sleep either?' },
        { t: 'me', v: 'nope. was literally thinking about you' },
        { t: 'them', v: 'stoppp 😳 you can\'t say things like that' },
        { t: 'me', v: 'why not 😏' },
        { t: 'them', v: 'because then i can\'t focus on anything today', rx: '❤️' },
        { t: 'sep', v: 'Yesterday, 11:42 PM' },
        { t: 'them-blur', v: 'i keep thinking about the other night when we finally' },
        { t: 'me-blur', v: 'me too. nobody has to know about any of this, just delete after' },
        { t: 'audio', who: 'them', dur: '0:34' },
        { t: 'them', v: 'listen to it when you\'re alone 🙊' },
        { t: 'photos', who: 'them', n: 3, cls: ['g1', 'g2', 'g3'] },
        { t: 'me-blur', v: 'omg you look incredible. don\'t you dare send this to anyone else' },
        { t: 'location', who: 'them', title: 'The Loft Hotel', sub: 'Shared a location · locked' },
        { t: 'them-blur', v: 'same room as last time, i already checked in. come after work' },
        { t: 'me', v: 'what if someone sees us again 😬' },
        { t: 'them-blur', v: 'nobody will. i told them i\'m staying at a friend\'s tonight' },
        { t: 'audio', who: 'me', dur: '0:12' },
        { t: 'them', v: 'you\'re so bad 😈 see you at 8', rx: '🔥' }
      ],
      2: [
        { t: 'sep', v: 'Monday, 2:07 PM' },
        { t: 'them', v: 'still on for this week? 👀' },
        { t: 'me', v: 'yeah but we have to be careful this time' },
        { t: 'them', v: 'obviously. same rules as always' },
        { t: 'me', v: 'ok what did you have in mind' },
        { t: 'them-blur', v: 'thursday. i\'ll tell everyone i\'m staying late at the office' },
        { t: 'location', who: 'them', title: 'Riverside Apartments', sub: 'Shared a location · locked' },
        { t: 'them-blur', v: 'this is the address, buzz apt 4B. don\'t save it, just memorize it' },
        { t: 'me-blur', v: 'got it. i\'ll park two blocks down like last time so nobody notices' },
        { t: 'audio', who: 'them', dur: '0:22' },
        { t: 'them', v: 'listen to that, deleted it already from my side 🤫' },
        { t: 'photos', who: 'me', n: 2, cls: ['g2', 'g3'] },
        { t: 'me-blur', v: 'here\'s the confirmation for the room, put it under a different name' },
        { t: 'sep', v: 'Yesterday, 9:15 PM' },
        { t: 'them-blur', v: 'change of plan — meet at 7 instead, they think i\'m at the gym' },
        { t: 'me', v: 'you\'re unbelievable 😅 fine, 7 works' },
        { t: 'them-blur', v: 'delete this whole chat after you read it, i\'m serious' },
        { t: 'audio', who: 'me', dur: '0:09' },
        { t: 'them', v: 'perfect. see you thursday 😏', rx: '🔥' }
      ],
      3: [
        { t: 'sep', v: 'Saturday, 1:03 AM' },
        { t: 'them', v: 'so you\'re just not going to answer me?' },
        { t: 'me', v: 'i was asleep. what\'s wrong' },
        { t: 'them', v: 'don\'t lie to me. i saw you were online 20 min ago' },
        { t: 'them-blur', v: 'who is she? i saw the way you two were texting, don\'t play dumb with me' },
        { t: 'me-blur', v: 'it\'s nothing, she\'s just a friend, stop going through my phone' },
        { t: 'photos', who: 'them', n: 2, cls: ['g1', 'g3'] },
        { t: 'them-blur', v: 'a friend?? then explain THIS. i have the screenshots' },
        { t: 'audio', who: 'them', dur: '0:41' },
        { t: 'them', v: 'listen to what you sent her and tell me it\'s nothing 🤬' },
        { t: 'me', v: 'you\'re overreacting like always' },
        { t: 'them-blur', v: 'overreacting? you were with her last thursday, i know you were there' },
        { t: 'location', who: 'them', title: 'Sunset Bar & Lounge', sub: 'Shared a location · locked' },
        { t: 'them', v: 'i even know the place. don\'t insult me' },
        { t: 'me-blur', v: 'fine. we need to talk in person, not like this. delete these screenshots' },
        { t: 'audio', who: 'me', dur: '0:15' },
        { t: 'them', v: 'unbelievable. i\'m done 😡', rx: '😡' }
      ],
      4: [
        { t: 'sep', v: 'Last night, 12:48 AM' },
        { t: 'them', v: 'you still awake? 🌙' },
        { t: 'me', v: 'yeah can\'t sleep' },
        { t: 'them', v: 'same. everyone\'s asleep here' },
        { t: 'them-blur', v: 'you should come over. i left the back door open like last time' },
        { t: 'audio', who: 'them', dur: '0:27' },
        { t: 'them', v: 'put your headphones in before you play that 🙊' },
        { t: 'me-blur', v: 'give me 20 min, i\'ll say i\'m going for a drive so nobody asks' },
        { t: 'location', who: 'them', title: '14 Maple Court', sub: 'Shared a location · locked' },
        { t: 'them-blur', v: 'here\'s the address again, don\'t ring the bell just text me when you\'re outside' },
        { t: 'photos', who: 'them', n: 3, cls: ['g3', 'g1', 'g2'] },
        { t: 'me', v: 'omg 😳 you\'re trouble' },
        { t: 'them-blur', v: 'delete these the second you see them, i mean it' },
        { t: 'me-blur', v: 'on my way now. leave the porch light off' },
        { t: 'audio', who: 'me', dur: '0:08' },
        { t: 'them', v: 'hurry 😈', rx: '🔥' }
      ],
      5: [
        { t: 'sep', v: 'Today, 3:21 PM' },
        { t: 'them', v: 'lmaooo this is literally us 😂' },
        { t: 'me', v: 'STOP i can\'t breathe 💀' },
        { t: 'them', v: 'sending you the other one hold on' },
        { t: 'photos', who: 'them', n: 2, cls: ['g2', 'g1'] },
        { t: 'me', v: 'not the second one omg 🤣🤣' },
        { t: 'them', v: 'ok ok but for real tho 👀' },
        { t: 'them-blur', v: 'don\'t tell anyone but i actually did text them back last night' },
        { t: 'me', v: 'WAIT what 😳 tell me everything' },
        { t: 'audio', who: 'them', dur: '0:19' },
        { t: 'them', v: 'listen 🙈 don\'t judge me' },
        { t: 'me-blur', v: 'ok that\'s actually kind of a lot, delete this after ok' },
        { t: 'them', v: 'obviously 😌 anyway send more memes' },
        { t: 'me', v: 'on it 😂', rx: '😂' }
      ]
    };
    function maskName(full) {
      var name = (full || '').trim();
      if (!name) return 'and***** rocha';
      var parts = name.split(/\s+/);
      var first = parts[0] || '';
      var head = first.substring(0, 3).toLowerCase() || 'and';
      var last = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
      return head + '*****' + (last ? ' ' + last : '');
    }
    function waveform() {
      var h = '';
      for (var i = 0; i < 34; i++) h += '<i style="height:' + (5 + Math.floor(Math.random() * 20)) + 'px"></i>';
      return '<span class="wave">' + h + '</span>';
    }
    function openModal() { var m = porId('lockModal'); if (m) m.classList.remove('hidden'); }
    function closeModal() { var m = porId('lockModal'); if (m) m.classList.add('hidden'); }

    buscarPerfil().then(function (p) {
      var conversa = (p.conversas || [])[idx - 1] || {};
      var peer = P.qs('name') || conversa.full_name || conversa.name || 'contact';
      setText('peerName', maskName(peer));
      setSrc('avatar', conversa.avatar || p.avatar);
      var avImg = conversa.avatar || p.avatar || '';
      var fotos = (p.galeria && p.galeria.length) ? p.galeria : fotosOposto();
      var MESSAGES = CHATS[idx] || CHATS[1];
      var host = porId('thread');
      if (!host) return;
      var out = '';
      MESSAGES.forEach(function (m) {
        if (m.t === 'sep') { out += '<div class="day-sep">' + esc(m.v) + '</div>'; return; }
        var mine = (m.t === 'me' || m.t === 'me-blur' || m.who === 'me');
        var rowCls = mine ? 'row me' : 'row them';
        var avatar = mine ? '' : '<img class="r-av" src="' + esc(avImg) + '" alt="">';
        var inner = '';
        if (m.t === 'them' || m.t === 'me') {
          inner = '<div class="bubble">' + esc(m.v) + (m.rx ? '<span class="rx">' + m.rx + '</span>' : '') + '</div>';
        } else if (m.t === 'them-blur' || m.t === 'me-blur') {
          inner = '<div class="bubble locked" data-lock><span class="blurred">' + esc(m.v) + '</span><span class="lock-chip">🔒 Tap to unlock</span></div>';
        } else if (m.t === 'audio') {
          inner = '<div class="bubble locked" data-lock><div class="audio blurred"><span class="play">▶</span>' + waveform() + '<span class="dur">' + m.dur + '</span></div><span class="lock-chip">🔒 Voice message</span></div>';
        } else if (m.t === 'location') {
          inner = '<div class="loc locked" data-lock><div class="map"><div class="pin blurred">📍</div></div><div class="lbl blurred"><b>' + esc(m.title) + '</b><span>' + esc(m.sub) + '</span></div><span class="lock-chip">📍 Location shared — locked</span></div>';
        } else if (m.t === 'photos') {
          var cells = '';
          for (var i = 0; i < m.n; i++) {
            var g = (m.cls && m.cls[i]) ? m.cls[i] : '';
            var src = fotos[(idx + i) % fotos.length];
            cells += '<div class="evidence flagged ' + g + '" data-lock><div class="ph"><img src="' + esc(src) + '" alt=""></div><div class="lock">🔒</div></div>';
          }
          inner = '<div class="shots"><div class="evidence-grid' + (m.n === 2 ? ' two' : '') + '">' + cells + '</div></div>';
        }
        out += '<div class="' + rowCls + '">' + avatar + inner + '</div>';
      });
      host.innerHTML = out;
      Array.prototype.forEach.call(host.querySelectorAll('.shots'), function (box) {
        box.style.width = '78%';
      });
      Array.prototype.forEach.call(host.querySelectorAll('[data-lock]'), function (node) {
        node.addEventListener('click', openModal);
      });
    });

    var KEY = 'cc_ig_feed_deadline';
    var deadlineChat = parseInt(P.ls(KEY) || '0', 10);
    if (!deadlineChat || deadlineChat < Date.now()) {
      deadlineChat = Date.now() + 10 * 60 * 1000;
      P.setLs(KEY, String(deadlineChat));
    }
    function tickChat() {
      var left = Math.max(0, deadlineChat - Date.now());
      var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
      setText('uTime', (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s);
      setTimeout(tickChat, 500);
    }
    tickChat();
    if (porId('backBtn')) porId('backBtn').addEventListener('click', function () {
      try { localStorage.setItem('chat-' + idx + '-read', 'true'); } catch (e) {}
      P.ir(withUser('direct.html'));
    });
    ['uBtn', 'unlockCard', 'floatCta', 'modalUnlock'].forEach(function (id) {
      var el = porId(id);
      if (el) el.addEventListener('click', function (ev) { ev.preventDefault(); irCta(); });
    });
    if (porId('modalClose')) porId('modalClose').addEventListener('click', closeModal);
  }

  if (page === 'lead') {
    if (P.ls('cc_lead_email')) { P.ir(withUser('cta.html')); return; }
    (function ordemCampos() {
      var n = porId('lcName'), e = porId('lcEmail');
      if (!n || !e) return;
      var ng = n.closest('.lc-field'), eg = e.closest('.lc-field');
      if (ng && eg && eg.parentNode && ng !== eg.previousElementSibling) {
        eg.parentNode.insertBefore(ng, eg);
        try { n.setAttribute('autofocus', 'autofocus'); e.removeAttribute('autofocus'); } catch (err) {}
      }
    })();
    setText('tgUser', '@' + (username() || 'profile'));
    buscarPerfil().then(function (p) {
      var img = porId('tgAvatar');
      var init = porId('tgInitials');
      if (img && p.avatar) {
        img.onload = function () { img.style.display = 'block'; if (init) init.style.display = 'none'; };
        img.onerror = function () {
          img.style.display = 'none';
          if (init) { init.style.display = 'flex'; init.textContent = P.iniciais(p.full_name || username()); }
        };
        img.src = p.avatar;
      } else if (init) {
        init.style.display = 'flex';
        init.textContent = P.iniciais(p.full_name || username());
      }
    }).catch(function () {
      var init = porId('tgInitials');
      if (init) { init.style.display = 'flex'; init.textContent = P.iniciais(P.ls('cc_ig_nome') || username()); }
    });
    if (P.ls('cc_lead_nome') && porId('lcName')) porId('lcName').value = P.ls('cc_lead_nome');
    porId('lcForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = porId('lcEmail').value.trim();
      var nome = porId('lcName').value.trim();
      var okName = nome.length >= 2;
      var okEmail = P.emailOk(email);
      porId('lcName').classList.toggle('err', !okName);
      porId('lcEmail').classList.toggle('err', !okEmail);
      if (porId('errName')) porId('errName').classList.toggle('show', !okName);
      if (porId('errEmail')) porId('errEmail').classList.toggle('show', !okEmail);
      if (!okName || !okEmail) return;
      var btn = porId('lcSubmit');
      if (btn) { btn.textContent = 'Unlocking…'; btn.style.opacity = '.75'; }
      P.setLs('cc_lead_email', email);
      P.setLs('cc_lead_nome', nome);
      P.lead({ email: email, nome: nome });
      if (window.CCPixel) window.CCPixel.lead();
      P.ir(withUser('cta.html'));
    });
  }

  if (page === 'cta') {
    if (!P.ls('cc_lead_email')) { P.ir(withUser('lead-capture.html')); return; }
    var userCta = username() || 'profile';
    var seed = seedDe(userCta);
    window.scrollToPlans = function () {
      var p = porId('plans');
      if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    setText('mediaCount', (7 + (seed % 6)) + ' media');
    setText('usingNow', 280 + (seed % 220));
    setText('buyersCount', fmt(2400 + (seed % 1500)));
    setText('scLeft', (3 + (seed % 6)) + ' left');
    setText('choosePct', 79 + (seed % 9));
    setText('bumpCount', 280 + (seed % 90));
    setText('bumpHour', 22 + (seed % 30));
    var riskVal = 78 + (seed % 20);
    setText('riskPct', riskVal + '%');
    setText('riskLevel', riskVal >= 92 ? 'CRITICAL' : (riskVal >= 82 ? 'HIGH' : 'ELEVATED'));
    setTimeout(function () { var b = porId('riskBar'); if (b) b.style.width = riskVal + '%'; }, 350);
    setText('rbDel', 5 + (seed % 6));
    setText('rbHidden', 3 + (seed % 5));
    setText('rbMute', 2 + (seed % 3));
    setText('rcMore', '+' + (5 + (seed % 8)));
    var first = (P.ls('cc_lead_nome') || '').trim().split(/\s+/)[0];
    if (first) first = first.charAt(0).toUpperCase() + first.slice(1);
    if (first && porId('vHi')) {
      porId('vHi').textContent = '👤 ' + first + ', your private report on @' + userCta + ' is ready';
      porId('vHi').style.display = '';
    }
    setText('vUser', '@' + userCta);
    try { if (porId('today')) porId('today').textContent = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) {}

    (function deletedMsg() {
      var host = porId('rcBubble');
      if (!host) return;
      var txt = "hey 🙈 can't stop thinking about last night… ████████. delete this after you read — don't tell █████ about us ❤️";
      var chars = Array.from(txt), i = 0;
      host.classList.add('cur');
      (function step() {
        if (i <= chars.length) { host.textContent = chars.slice(0, i).join(''); i++; setTimeout(step, 28); }
        else host.classList.remove('cur');
      })();
    })();

    ['w1', 'w2', 'w3'].forEach(function (id) {
      var host = porId(id);
      if (!host) return;
      host.innerHTML = '';
      for (var i = 0; i < 34; i++) {
        var b = document.createElement('i');
        b.style.height = (25 + Math.round(Math.random() * 70)) + '%';
        host.appendChild(b);
      }
    });
    document.querySelectorAll('.wave').forEach(function (w) {
      w.addEventListener('click', window.scrollToPlans);
    });

    var FAQ = [
      ['How long do I have access?', 'Basic gives you 30 days of access. Complete is lifetime — plus real-time monitoring, GPS, audio and future updates.'],
      ['Does it work on any phone?', 'Yes — the report is generated on our servers, so it works from any device with a browser.'],
      ['Will the person find out I\'m monitoring them?', 'No. The process is 100% discreet and the target is never notified.'],
      ['Do I need to install an app?', 'No installation needed. Everything runs online through your account.'],
      ['What if I need support?', 'Complete includes priority support. Just reply to your confirmation email and our team will help.']
    ];
    var faqHost = porId('faq');
    if (faqHost) {
      FAQ.forEach(function (row) {
        var item = document.createElement('div');
        item.className = 'faq-item';
        item.innerHTML = '<div class="faq-q">' + row[0] + '<span class="faq-ic">+</span></div><div class="faq-a">' + row[1] + '</div>';
        item.querySelector('.faq-q').addEventListener('click', function () { item.classList.toggle('open'); });
        faqHost.appendChild(item);
      });
    }

    (function carrosselLtm() {
      var rail = porId('ltmRail'), dots = document.querySelectorAll('#ltmDots i');
      if (!rail || !dots.length) return;
      var N = dots.length, paused = false, idx = 0, timer;
      function stepW() { var it = rail.querySelector('.ltm-item'); return it ? it.offsetWidth + 16 : 278; }
      function setDots(i) { Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle('on', k === i); }); }
      rail.addEventListener('scroll', function () { idx = Math.round(rail.scrollLeft / stepW()); setDots(Math.min(idx, N - 1)); }, { passive: true });
      function tick() { if (paused) return; idx = (idx + 1) % N; rail.scrollTo({ left: idx * stepW(), behavior: 'smooth' }); }
      function stop() { paused = true; clearInterval(timer); }
      ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) { rail.addEventListener(ev, stop, { passive: true }); });
      var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && !timer && !paused) timer = setInterval(tick, 3800); });
      }, { threshold: 0.4 }) : null;
      if (io) io.observe(rail); else timer = setInterval(tick, 3800);
      var g = String(gender() || '').toLowerCase();
      var F = ['Jess', 'Mia', 'Alex', 'Sarah'], M = ['Jake', 'Ryan', 'Chris', 'Tyler'];
      var names = (g === 'female' || g === 'f' || g === 'woman') ? M : F;
      document.querySelectorAll('[data-nm]').forEach(function (e) { e.textContent = names[+e.getAttribute('data-nm')] || e.textContent; });
      document.querySelectorAll('[data-n]').forEach(function (e) { var n = names[+e.getAttribute('data-n')]; if (n) e.textContent = n.charAt(0); });
      function fill() {
        var av = porId('repAvatar'), nm = porId('repName'), us = porId('repUser');
        var u = (us && us.textContent.trim() && us.textContent.trim() !== '@—') ? us.textContent.trim() : ('@' + userCta);
        if (u) document.querySelectorAll('.ltm-dyn-user').forEach(function (e) { e.textContent = u; });
        if (nm && nm.textContent.trim() && nm.textContent.trim() !== '—') document.querySelectorAll('.ltm-dyn-name').forEach(function (e) { e.textContent = nm.textContent.trim(); });
        var s = av && av.getAttribute('src');
        if (s) document.querySelectorAll('.ltm-dyn-av').forEach(function (e) { if (e.getAttribute('src') !== s) e.src = s; });
      }
      fill(); setTimeout(fill, 1500); setTimeout(fill, 4000);
      try { var a = porId('repAvatar'); if (a && window.MutationObserver) new MutationObserver(fill).observe(a, { attributes: true, attributeFilter: ['src'] }); } catch (e) {}
    })();

    Array.prototype.forEach.call(document.querySelectorAll('.vid'), function (v) {
      v.addEventListener('click', function () {
        var q = v.getAttribute('data-quote');
        if (!q) return;
        var qEl = v.querySelector('.v-quote');
        if (qEl) qEl.textContent = '\u201C' + q + '\u201D';
        var play = v.querySelector('.v-play');
        if (play) play.textContent = '\u2016';
      });
    });

    (function priceLock() {
      var KEY = 'cc_ig_price_deadline';
      var clock = porId('priceLock');
      if (!clock) return;
      var deadline = parseInt(P.ls(KEY) || '0', 10);
      if (!deadline) { deadline = Date.now() + 15 * 60 * 1000; P.setLs(KEY, String(deadline)); }
      var row = porId('priceLockRow'), label = porId('priceLockLabel');
      function upd() {
        var left = Math.max(0, deadline - Date.now());
        var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
        clock.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
        if (left <= 0) {
          clock.textContent = 'Expiring';
          if (row) row.classList.add('expired');
          if (label) label.textContent = '⚠️ Your discount is expiring — secure $47 now before it goes back to full price';
          return;
        }
        setTimeout(upd, 1000);
      }
      upd();
    })();

    (function timer() {
      var KEY = 'cc_ig_report_deadline';
      var WINDOW = 10 * 60 * 1000;
      function fresh() { var t = Date.now() + WINDOW; P.setLs(KEY, String(t)); return t; }
      var deadline = parseInt(P.ls(KEY) || '0', 10);
      if (!deadline || (deadline - Date.now()) < 60000) deadline = fresh();
      var cd = porId('countdown');
      function upd() {
        var left = deadline - Date.now();
        if (left <= 0) { deadline = fresh(); left = deadline - Date.now(); }
        var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
        if (cd) cd.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
        setTimeout(upd, 1000);
      }
      upd();
    })();

    function montarGeo(geo) {
      var host = porId('geoWidget');
      if (!host) return;
      var city = (geo && geo.city) || 'Your area';
      var locais = (geo && geo.locations) || [];
      host.classList.add('geo-widget');
      host.innerHTML =
        '<div class="geo-widget__header"><div class="geo-widget__header-icon">📍</div><div>' +
        '<div class="geo-widget__title">Tagged locations near you</div>' +
        '<div class="geo-widget__subtitle"><span class="geo-widget__city-pulse"></span>' + esc(city) + ' · last 30 days</div></div></div>' +
        '<div class="geo-widget__map-wrap"><div class="geo-widget__map" id="geoMap"></div><div class="geo-widget__map-overlay"></div><div class="geo-widget__map-blur"></div><div class="geo-widget__map-cta">🔒 Unlock to see exact pins</div></div>' +
        '<div class="geo-widget__stats">' +
        '<div class="geo-widget__stat"><div class="geo-widget__stat-value">' + locais.length + '</div><div class="geo-widget__stat-label">Suspicious places</div></div>' +
        '<div class="geo-widget__stat"><div class="geo-widget__stat-value">' + Math.max(1, Math.floor(locais.length / 2)) + '</div><div class="geo-widget__stat-label">Late-night visits</div></div>' +
        '<div class="geo-widget__stat"><div class="geo-widget__stat-value">1.2 km</div><div class="geo-widget__stat-label">Closest pin</div></div></div>' +
        '<div class="geo-widget__list">' + locais.map(function (loc) {
          return '<div class="geo-loc geo-loc--blurred"><div class="geo-loc__icon">📍</div><div class="geo-loc__body"><div class="geo-loc__top"><div class="geo-loc__name">' + esc(loc.name) + '</div><div class="geo-loc__time">' + esc(loc.lastSeen || '') + '</div></div><div class="geo-loc__sub"><strong>' + (loc.visits || 1) + ' visits</strong> · ' + esc(loc.lastSeen || '') + '</div></div><svg class="geo-loc__lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>';
        }).join('') + '</div>' +
        '<div class="geo-widget__footer"><div class="geo-widget__footer-text">' + Math.max(3, locais.length) + ' more pins hidden — ALL within ~10 km of you.</div><button class="geo-widget__footer-btn" type="button">Unlock map</button></div>';
      var btn = host.querySelector('.geo-widget__footer-btn');
      if (btn) btn.addEventListener('click', window.scrollToPlans);
      if (geo && geo.latitude != null && geo.longitude != null) {
        var css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(css);
        var s = document.createElement('script');
        s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        s.onload = function () {
          var mapEl = porId('geoMap');
          if (!mapEl || !window.L) return;
          var map = window.L.map(mapEl, { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false });
          window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);
          map.setView([geo.latitude, geo.longitude], 13);
        };
        document.head.appendChild(s);
      } else {
        var wrap = host.querySelector('.geo-widget__map-wrap');
        if (wrap) wrap.style.display = 'none';
      }
    }

    buscarPerfil().then(function (p) {
      setSrc('repAvatar', p.avatar);
      setText('repName', p.full_name || ('@' + p.username));
      setText('repUser', '@' + (p.username || userCta));
      setText('repPosts', fmt(p.posts));
      setText('repFollowers', fmt(p.followers));
      setText('repFollowing', fmt(p.following));
      if (p.is_private && porId('privCta')) {
        porId('privCta').style.display = '';
        var recovered = 31 + (seed % 15);
        var cap = Math.min(68, recovered + 22 + (seed % 6));
        function paint(v) { setText('pcRecovered', v + '%'); if (porId('pcBar')) porId('pcBar').style.width = v + '%'; }
        paint(0);
        setTimeout(function () { paint(recovered); }, 450);
        setTimeout(function creep() {
          if (recovered >= cap) return;
          recovered += 1;
          paint(recovered);
          setTimeout(creep, 1800 + Math.random() * 1400);
        }, 2600);
      }
      var grid = porId('mediaGrid');
      if (grid) {
        var pool = ((p.galeria && p.galeria.length) ? p.galeria : fotosOposto()).slice(0, 6);
        grid.innerHTML = pool.map(function (src, i) {
          return '<div class="evidence' + (i % 3 === 0 ? ' flagged' : '') + '"><img src="' + esc(src) + '" alt=""><div class="lock">🔒</div></div>';
        }).join('');
        Array.prototype.forEach.call(grid.querySelectorAll('.evidence'), function (d) {
          d.addEventListener('click', window.scrollToPlans);
        });
      }
      var contacts = (p.conversas || []).slice(0, 4);
      var hostC = porId('contactsList');
      if (hostC && contacts.length) {
        var subs = ['38 private interactions', '24 late-night messages', '17 story replies', '12 shared media'];
        hostC.innerHTML = contacts.map(function (u, i) {
          var base = (u.full_name || u.name || 'user').trim();
          var parts = base.split(/\s+/);
          var mask = (parts[0] || 'user').slice(0, 3) + '***' + (parts.length > 1 ? ' ' + parts[parts.length - 1] : '');
          return '<div class="contact-row"><div class="contact-av"><img src="' + esc(u.avatar || p.avatar) + '" alt=""><span class="clk">🔒</span></div>' +
            '<div class="contact-body"><div class="contact-name">' + esc(mask) + '</div><div class="contact-sub">' + subs[i % subs.length] + '</div></div>' +
            '<span class="contact-score">' + (98 - i * 7) + '% match</span></div>';
        }).join('');
        Array.prototype.forEach.call(hostC.querySelectorAll('.contact-row'), function (r) {
          r.addEventListener('click', window.scrollToPlans);
        });
        if (porId('contactsCard')) porId('contactsCard').style.display = '';
      }
    });
    buscarGeo().then(montarGeo);

    (function backredirect() {
      var FLAG = 'cc_ig_going_br';
      try { sessionStorage.removeItem(FLAG); } catch (e) {}
      function go() {
        try { if (sessionStorage.getItem(FLAG) === '1') return; sessionStorage.setItem(FLAG, '1'); } catch (e2) {}
        P.ir(withUser('backredirect.html'));
      }
      var saw = false;
      try { if (sessionStorage.getItem('cc_ig_saw_price') === '1') saw = true; } catch (e3) {}
      function markSaw() { saw = true; try { sessionStorage.setItem('cc_ig_saw_price', '1'); } catch (e4) {} }
      var target = document.querySelector('[data-checkout]');
      if (target && !saw && 'IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (en.isIntersecting && en.intersectionRatio >= 0.25) {
              markSaw();
              try { io.disconnect(); } catch (e5) {}
            }
          });
        }, { threshold: [0.25, 0.5] });
        io.observe(target);
      } else if (!saw) markSaw();
      function trap() { try { history.pushState({ br: 1, t: Date.now() }, '', location.href); } catch (e6) {} }
      trap(); setTimeout(trap, 50); setTimeout(trap, 200); setTimeout(trap, 500);
      window.addEventListener('popstate', function () { if (saw) go(); else trap(); });
    })();
  }

  if (page === 'backredirect') {
    setText('evUser', '@' + (username() || 'target'));
    var h = seedDe(username() || 'anon');
    function rng(hh, min, max) { return min + (Math.abs(hh >>> 0) % (max - min + 1)); }
    setText('nMsgs', rng(h, 212, 389));
    setText('nMedia', rng(h >>> 3, 38, 127));
    setText('nContacts', rng(h >>> 5, 6, 14));
    setText('nNight', rng(h >>> 7, 19, 46));
    buscarPerfil().then(function (p) {
      var av = porId('evAv');
      if (av && p.avatar) av.innerHTML = '<img src="' + esc(p.avatar) + '" alt="">';
      setText('evUser', '@' + (p.username || username() || 'target'));
    });
    var viewers = porId('viewers');
    if (viewers) {
      var n = rng(h >>> 2, 38, 71);
      viewers.textContent = n;
      setInterval(function () {
        n += (Math.random() > 0.5 ? 1 : -1);
        if (n < 31) n = 31;
        if (n > 79) n = 79;
        viewers.textContent = n;
      }, 4000 + Math.random() * 3000);
    }
    (function timerBr() {
      var KEY = 'cc_ig_report_deadline';
      var t1 = porId('topTimer'), t2 = porId('offerTimer');
      function deadline() {
        var d = parseInt(P.ls(KEY) || '0', 10);
        if (!d || d < Date.now()) { d = Date.now() + 10 * 60 * 1000; P.setLs(KEY, String(d)); }
        return d;
      }
      function tick() {
        var left = Math.max(0, deadline() - Date.now());
        var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
        var txt = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
        if (t1) t1.textContent = txt;
        if (t2) t2.textContent = txt;
        setTimeout(tick, 500);
      }
      tick();
    })();
    if (porId('skipBtn')) porId('skipBtn').addEventListener('click', function (ev) {
      ev.preventDefault();
      P.ir(withUser('cta.html'));
    });
    (function sticky() {
      var main = porId('claimBtn'), st = porId('sticky');
      if (!main || !st || !('IntersectionObserver' in window)) return;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { st.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0); });
      }).observe(main);
    })();
    try { history.pushState({ br: 1 }, '', location.href); } catch (e) {}
    window.addEventListener('popstate', function () {
      try { history.pushState({ br: 1 }, '', location.href); } catch (e2) {}
    });
  }

  if (page === 'upsell') {
    if (P.organico()) document.documentElement.classList.add('organic');
    else document.documentElement.classList.add('paid');
    var overlay = porId('loadingOverlay');
    var main = porId('mainPage');
    var bar = porId('progressBar');
    var steps = document.querySelectorAll('.loading-step');
    if (main) main.classList.add('hidden-content');
    var TOTAL_MS = 6000, TICK = 160, n = 0, cur = -1;
    var loadingMinDone = false, priceReady = false, revealed = false;
    function revelarUpsell() {
      if (revealed || !loadingMinDone || !priceReady) return;
      revealed = true;
      if (overlay) overlay.classList.add('fade-out');
      if (main) { main.classList.remove('hidden-content'); main.classList.add('reveal-content'); main.style.display = ''; }
      setTimeout(function () { if (overlay) overlay.style.display = 'none'; }, 500);
    }
    function applyCustomer() {
      try { localStorage.setItem('cc_ig_upsell_customer', '1'); } catch (e) {}
      document.documentElement.classList.add('upsell-customer');
      var mp = porId('mainPage');
      var priceEl = mp && mp.querySelector('.zu-price'); if (priceEl) priceEl.style.display = 'none';
      var tmEl = mp && mp.querySelector('.zu-tm'); if (tmEl) tmEl.style.display = 'none';
      var fineEl = mp && mp.querySelector('.zu-fine'); if (fineEl) fineEl.style.display = 'none';
      var produto = '';
      var marca = document.querySelector('.unlock-sub b') || document.querySelector('#zuSub b') || document.querySelector('.zu-sub b');
      if (marca) produto = String(marca.textContent || '').trim();
      if (!produto) produto = 'this add-on';
      var mainCta = porId('mainCta');
      if (mainCta) mainCta.textContent = '✅ Yes — Add ' + produto + ' to My Report';
      var stickyCta = porId('stickyContinue');
      if (stickyCta) stickyCta.textContent = 'Add ' + produto;
      var priceSpan = mp && mp.querySelector('.zu-price span');
      if (priceSpan && priceSpan.parentElement) {
        priceSpan.style.display = 'block';
        priceSpan.parentElement.style.display = '';
        var b = priceSpan.parentElement.querySelector('b'); if (b) b.style.display = 'none';
        var small = priceSpan.parentElement.querySelector('small'); if (small) small.textContent = 'INCLUDED ADD-ON';
        priceSpan.textContent = 'Added to your existing order · no extra steps';
      }
      var faqs = mp ? mp.querySelectorAll('.zu-faq p') : [];
      Array.prototype.forEach.call(faqs, function (p) {
        if (p.textContent.indexOf('$85.25') !== -1) p.textContent = p.textContent.split('$85.25').join('the add-on price');
      });
      var decline = porId('declineCta');
      if (decline) decline.style.display = 'block';
      var guarEl = mp && mp.querySelector('.zu-guar'); if (guarEl) guarEl.style.display = 'none';
      var faqEl = mp && mp.querySelector('.zu-faq'); if (faqEl) faqEl.style.display = 'none';
      var payEl = porId('payLoading');
      if (payEl) { var pb = payEl.querySelector('b'); if (pb) pb.textContent = 'Adding ' + produto + ' to your report…'; }
    }
    var tm = setInterval(function () {
      n = Math.min(n + (100 * TICK / TOTAL_MS), 100);
      var pct = Math.round(n);
      if (bar) bar.style.width = pct + '%';
      if (porId('progressPct')) porId('progressPct').textContent = pct + '%';
      if (steps.length) {
        var idx = Math.min(Math.floor(n / (100 / steps.length)), steps.length - 1);
        if (idx !== cur) {
          for (var k = 0; k < steps.length; k++) {
            steps[k].classList.remove('active');
            var ic = steps[k].querySelector('.step-icon');
            if (k < idx) {
              steps[k].classList.add('done');
              if (ic) { ic.classList.remove('pending'); ic.classList.add('check'); ic.textContent = '✓'; }
            } else if (k === idx) steps[k].classList.add('active');
          }
          cur = idx;
        }
      }
      if (n >= 100) {
        clearInterval(tm);
        loadingMinDone = true;
        revelarUpsell();
      }
    }, TICK);
    (function modoCliente() {
      var email = P.qs('email') || P.qs('e') || P.ls('cc_lead_email') || '';
      var ppayId = P.qs('ppayId') || P.qs('ppayid') || '';
      if (P.ls('cc_ig_upsell_customer') === '1' || (window.CCUpsellCliente && window.CCUpsellCliente.ehModoCliente && window.CCUpsellCliente.ehModoCliente('cc_ig_upsell_customer'))) { applyCustomer(); priceReady = true; revelarUpsell(); return; }
      if (!email && !ppayId) { priceReady = true; revelarUpsell(); return; }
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
              applyCustomer();
              priceReady = true;
              revelarUpsell();
              return;
            }
            if (d && d.mode === 'review' && !d.pending) {
              settled = true;
              priceReady = true;
              revelarUpsell();
              return;
            }
            if (Date.now() - started < 90000) setTimeout(consultar, 1500);
            else {
              settled = true;
              priceReady = true;
              revelarUpsell();
            }
          })
          .catch(function () {
            if (settled) return;
            if (Date.now() - started < 90000) setTimeout(consultar, 1500);
            else {
              settled = true;
              priceReady = true;
              revelarUpsell();
            }
          });
      }
      consultar();
      setTimeout(function () { if (!priceReady) { priceReady = true; revelarUpsell(); } }, 15000);
    })();

    var year = porId('year');
    if (year) year.textContent = new Date().getFullYear();
    var tUser = username();
    if (tUser) {
      setText('zuWho', '@' + tUser);
      setText('zuAv', tUser.charAt(0).toUpperCase());
    }
    var cd = porId('countdown');
    if (cd) {
      var left = 15 * 60;
      setInterval(function () {
        if (left <= 0) { cd.textContent = '0:00'; return; }
        left--;
        var m = Math.floor(left / 60), s = left % 60;
        cd.textContent = m + ':' + (s < 10 ? '0' : '') + s;
      }, 1000);
    }
    (function restoreDemo() {
      var bs = document.querySelectorAll('.zu-b[data-r]'), i = 0;
      function next() {
        if (i >= bs.length) return;
        var b = bs[i++];
        b.classList.add('ing');
        var tEl = b.querySelector('.t');
        if (tEl) tEl.textContent = 'Restoring…';
        setTimeout(function () {
          b.classList.remove('ing', 'del');
          b.classList.add('rest');
          if (tEl) tEl.textContent = b.getAttribute('data-r');
          setTimeout(next, 450);
        }, 900);
      }
      setTimeout(next, 900);
    })();

    var yes = porId('mainCta'), st = porId('stickyContinue'), sk = porId('stickyCta');
    if (st && yes) st.addEventListener('click', function (e) { e.preventDefault(); yes.click(); });
    if (sk && yes && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { sk.classList.toggle('on', !en.isIntersecting && window.scrollY > 300); });
      }, { threshold: 0 }).observe(yes);
    }
    window.addEventListener('click', function (ev) {
      var alvo = ev.target && ev.target.closest && ev.target.closest('#mainCta, #stickyContinue');
      if (!alvo) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      var lo = porId('payLoading');
      if (lo) {
        lo.classList.add('on');
        lo.style.display = 'flex';
      }
      var paySteps = document.querySelectorAll('#paySteps li');
      var pidx = 0;
      var iv = setInterval(function () {
        if (pidx > 0 && paySteps[pidx - 1]) {
          paySteps[pidx - 1].classList.remove('active');
          paySteps[pidx - 1].classList.add('done');
        }
        if (pidx < paySteps.length) paySteps[pidx].classList.add('active');
        else clearInterval(iv);
        pidx += 1;
      }, 700);
      setTimeout(function () {
        if (window.proceedToCheckout) window.proceedToCheckout();
      }, 2200);
    }, true);

    var decline = porId('declineCta');
    if (decline) {
      decline.addEventListener('click', function (ev) {
        ev.preventDefault();
        var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
          ? window.CCUpsellCliente.recusaCompraAgora('cc_ig_upsell_customer')
          : true;
        if (recusaCompra) {
          ev.stopImmediatePropagation();
          var yes = porId('mainCta');
          if (yes) yes.click();
          return;
        }
        var href = decline.getAttribute('href') || '';
        var next = href && href.indexOf('http') !== 0 && href !== '#' ? href : '';
        if (!next) {
          var m = String(location.pathname || '').match(/\/upsell\/up([1-7])\//);
          var nUp = m ? Number(m[1]) : 1;
          next = nUp >= 7 || nUp === 1 ? '/instagram-en/upsell/thankyou/' : '/instagram-en/upsell/up' + (nUp + 1) + '/';
        }
        P.ir(next + (location.search || ''));
      });
    }
  }

  if (page === 'thankyou') {
    setText('current-year', String(new Date().getFullYear()));
    setText('year', String(new Date().getFullYear()));
    var animatedElements = document.querySelectorAll('.step, .testimonial, .warning-box');
    for (var i = 0; i < animatedElements.length; i++) {
      animatedElements[i].style.animationDelay = (i * 0.15) + 's';
      animatedElements[i].classList.add('fade-in-up');
    }
  }
})();
