(function () {
  'use strict';
  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';
  var BASE = '/instagram-en/gram';
  var WA_DEFAULT_AV = '/instagram-en/imagens/perfil-sem-foto.jpeg';
  var pendingPlan = '';
  var toPlans = false;
  var ORDER = { index: 0, alvo: 1, pentest: 2, instagram: 3, relatorio: 4, planos: 5 };
  var SOCIAL = ['Jessica from Texas', 'Emma from London', 'Sarah from Toronto', 'Olivia from Sydney', 'Ashley from Florida', 'Megan from Ohio'];
  var IG_TRIES = 0;

  function porId(id) { return document.getElementById(id); }
  function setText(id, valor) {
    var el = porId(id);
    if (el && valor != null) el.textContent = valor;
  }
  function openM(id) {
    var el = porId(id);
    if (el) el.classList.add('on');
  }
  function closeM(id) {
    var el = porId(id);
    if (el) el.classList.remove('on');
  }
  function gender() { return P.ls('cc_gram_gender') || ''; }
  function phone() { return String(P.ls('cc_gram_alvo') || '').replace(/^@/, ''); }
  function perfil() {
    try { return JSON.parse(P.ls('cc_gram_perfil') || 'null') || {}; } catch (e) { return {}; }
  }
  function setPerfil(obj) { P.setLs('cc_gram_perfil', JSON.stringify(obj || {})); }
  function conversas() {
    var p = perfil();
    return Array.isArray(p.conversas) ? p.conversas : [];
  }
  function fotoAlvo() {
    var p = perfil();
    return p.avatar || ('/api/consulta/foto/instagram?username=' + encodeURIComponent(phone()) + '&gender=' + encodeURIComponent(gender() || 'male'));
  }
  function fotoContato(c, i) {
    if (c && c.avatar) return c.avatar;
    var lista = conversas();
    if (lista[i] && lista[i].avatar) return lista[i].avatar;
    return WA_DEFAULT_AV;
  }
  function nomeContato(c) {
    return (c && (c.full_name || c.name || c.username)) || 'Contact';
  }
  function primeiroNome(c) {
    return String(nomeContato(c)).split(/[\s|•]/)[0];
  }
  function censurar(s) {
    s = String(s || '');
    return s.length <= 3 ? s + '•••' : s.slice(0, 3) + '•••';
  }
  function lvName(s) {
    var t = String(s || '').replace(/[|•]/g, ' ').trim().split(/\s+/);
    var l = t.length > 1 ? t[t.length - 1].replace(/[^A-Za-zÀ-ÿ]/g, '') : '';
    return censurar(t[0]) + (l ? ' ' + l.charAt(0).toUpperCase() + '.' : '');
  }
  function nomeCensurado(c) {
    return c ? lvName(nomeContato(c)) : '•••';
  }
  function hm(h, m) {
    var hr = h % 12 || 12;
    return hr + ':' + (m < 10 ? '0' : '') + m + (h >= 12 ? ' PM' : ' AM');
  }
  function salvarPasso(pagina) {
    P.setLs('cc_gram_step', pagina);
    P.setLs('cc_gram_step_at', String(Date.now()));
  }
  function ir(pagina) {
    salvarPasso(pagina);
    P.ir(BASE + '/' + pagina + '.html');
  }
  function passoSalvoOk() {
    var at = parseInt(P.ls('cc_gram_step_at') || '0', 10);
    return phone() && at && Date.now() - at < 1800000;
  }
  function nvForward() {
    var s = P.ls('cc_gram_step');
    if (!passoSalvoOk()) return false;
    if ((ORDER[page] || 0) < ORDER.relatorio && (ORDER[s] || 0) >= ORDER.relatorio) {
      ir(s === 'planos' ? 'planos' : 'relatorio');
      return true;
    }
    return false;
  }
  function fmtPhone() {
    var u = String(phone() || '').replace(/^@/, '');
    return u ? '@' + u : '@target';
  }
  function seedAlvo() {
    var sd = 0;
    var su = String(phone() || 'x');
    for (var i = 0; i < su.length; i++) sd = (sd * 31 + su.charCodeAt(i)) >>> 0;
    return sd;
  }
  function useMiles() {
    var g = geoSalvo() || {};
    var cc = String(g.country_code || '').toUpperCase();
    
    return /^(US|GB|LR|MM)$/.test(cc);
  }
  function distKm(km) {
    return useMiles() ? (km * 0.621).toFixed(1) + ' mi' : km.toFixed(1) + ' km';
  }
  function counts() {
    var stats = perfil().stats || {};
    var storedDms = parseInt(P.ls('cc_gram_dms') || '0', 10);
    var storedPh = parseInt(P.ls('cc_gram_ph') || '0', 10);
    var storedDel = parseInt(P.ls('cc_gram_del') || '0', 10);
    var antigo = storedDms && storedPh === (stats.midias || 0);
    if (antigo) {
      storedDms = 0;
      storedPh = 0;
      storedDel = 0;
    }
    var dms = storedDms || (conversas().length ? conversas().length + 15 + Math.floor(Math.random() * 15) : 20 + Math.floor(Math.random() * 15));
    var mc = parseInt(perfil().posts || perfil().media_count || 0, 10) || 0;
    var ph = storedPh || (mc + Math.max(9, Math.round(mc * 0.4)) + (seedAlvo() % 11));
    var del = storedDel || (4 + Math.floor(Math.random() * 9));
    var storedSt = parseInt(P.ls('cc_gram_st') || '0', 10);
    var st = storedSt || (11 + Math.floor(Math.random() * 22));
    P.setLs('cc_gram_dms', String(dms));
    P.setLs('cc_gram_ph', String(ph));
    P.setLs('cc_gram_del', String(del));
    P.setLs('cc_gram_st', String(st));
    return { dms: dms, ph: ph, del: del, st: st };
  }
  function geoSalvo() {
    try { return JSON.parse(P.ls('cc_gram_geo') || 'null'); } catch (e) { return null; }
  }
  function buscarGeo() {
    var atual = geoSalvo();
    if (atual && (atual.latitude || atual.lat)) return Promise.resolve(atual);
    return fetch('/api/geo?lang=en').then(function (r) { return r.json(); }).then(function (g) {
      if (g && g.success) {
        P.setLs('cc_gram_geo', JSON.stringify(g));
        return g;
      }
      return null;
    }).catch(function () { return null; });
  }
  function marcarContaPrivada(p) {
    var privado = !!(p && p.is_private);
    document.documentElement.classList.toggle('ig-privado', privado);
    if (document.body) document.body.classList.toggle('ig-privado', privado);
  }
  function carregarPerfil() {
    var atual = perfil();
    if (atual && atual.username && String(atual.username) === String(phone()) && atual.conversas && atual.versao === 4) {
      marcarContaPrivada(atual);
      return Promise.resolve(atual);
    }
    return fetch('/api/consulta/instagram?username=' + encodeURIComponent(phone()) + '&gender=' + encodeURIComponent(gender() || 'male'))
      .then(function (r) { return r.json(); })
      .then(function (p) {
        setPerfil(p || {});
        if (p && p.username) P.setLs('cc_gram_alvo', p.username);
        marcarContaPrivada(p);
        return p || {};
      });
  }
  function countUp(el, to, ms) {
    if (!el) return;
    var n = 0, s = to / (ms / 16);
    var t = setInterval(function () {
      n += s;
      if (n >= to) { n = to; clearInterval(t); }
      el.textContent = Math.round(n);
    }, 16);
  }
  function planoDe(plan) {
    var p = String(plan || '').toLowerCase();
    if (p === 'br' || p === 'backredirect' || p === 'basic') return p === 'basic' ? 'basic' : 'backredirect';
    if (p === 'full') return 'full';
    if (/^up[1-7]$/.test(p)) return p;
    return 'complete';
  }
  function irCheckout(plan) {
    if (window.proceedToCheckout) {
      window.checkoutPlan = planoDe(plan);
      window.selectedTier = planoDe(plan);
      window.proceedToCheckout();
      return;
    }
    if (window.goToCheckout) window.goToCheckout(planoDe(plan));
  }
  function escolherPlano(plan) {
    pendingPlan = planoDe(plan);
    if (!P.ls('cc_lead_email')) {
      toPlans = false;
      openEmailGate('cta');
      return;
    }
    irCheckout(pendingPlan);
  }

  function openEmailGate(trigger) {
    if (P.ls('cc_lead_email')) return false;
    var n = counts();
    setText('egUser', fmtPhone());
    setText('egDm', n.dms);
    setText('egPh', n.ph);
    setText('egDel', n.del);
    var av = porId('egAv');
    if (av) av.innerHTML = '<img src="' + fotoAlvo() + '" alt="" onerror="this.remove()">';
    var faces = porId('egFaces');
    if (faces) {
      faces.innerHTML = conversas().slice(0, 4).map(function (c, i) {
        return '<img class="seg-foto" src="' + fotoContato(c, i) + '" alt="">';
      }).join('');
    }
    openM('emailGate');
    document.body.classList.add('gate-lock');
    return true;
  }

  window.GS = {
    psGo: function () {
      if (window.GS.psGo.busy) return;
      window.GS.psGo.busy = true;
      ['cc_gram_gender', 'cc_gram_alvo', 'cc_gram_ddi', 'cc_gram_perfil', 'cc_gram_dms', 'cc_gram_ph', 'cc_gram_del', 'cc_lead_email', 'cc_lead_nome', 'cc_gram_price_seen'].forEach(function (k) {
        try { localStorage.removeItem(k); } catch (e) {}
      });
      ir('alvo');
    },
    sex: function (g) {
      P.setLs('cc_gram_gender', g);
      P.setLs('cc_pele_gender', g);
      var textos = {
        s3t: g === 'male' ? 'Enter his Instagram' : 'Enter her Instagram',
        s3sub: g === 'male' ? "We'll locate his profile and scan his recent activity" : "We'll locate her profile and scan her recent activity"
      };
      Object.keys(textos).forEach(function (id) { setText(id, textos[id]); });
      var vsl = porId('p-vsl');
      if (vsl) vsl.classList.add('nv-away');
      closeM('m2');
      openM('m3');
    },
    backToGender: function () {
      closeM('m3');
      P.setLs('cc_gram_gender', '');
      var vsl = porId('p-vsl');
      if (vsl) {
        vsl.classList.remove('nv-away');
        vsl.style.opacity = '1';
      }
    },
    go: function () {
      var input = porId('iUser');
      var raw = input ? input.value.trim() : '';
      var lm = raw.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
      var u = (lm ? lm[1] : raw).replace(/^@+/, '').replace(/[\s\/?#].*$/, '').replace(/\s/g, '').toLowerCase();
      if (!u) {
        if (input) {
          input.classList.add('err');
          setTimeout(function () { input.classList.remove('err'); }, 400);
        }
        return;
      }
      P.setLs('cc_gram_alvo', u);
      closeM('m3');
      buscarPerfil(u);
    },
    confirmYes: function () {
      if (window.GS.confirmYes.busy) return;
      if (perfil().is_verified) return;
      window.GS.confirmYes.busy = true;
      ir('pentest');
    },
    confirmNo: function () {
      closeM('mConfirm');
      P.setLs('cc_gram_alvo', '');
      openM('m3');
      var input = porId('iUser');
      if (input) { input.value = ''; input.focus(); }
    },
    submitEmail: function () {
      var mail = porId('iMail');
      var nomeEl = porId('iName');
      var em = mail ? mail.value.trim() : '';
      if (!P.emailOk(em)) {
        if (mail) {
          mail.classList.add('err');
          setTimeout(function () { mail.classList.remove('err'); }, 400);
          mail.focus();
        }
        return;
      }
      var nome = nomeEl ? nomeEl.value.trim() : '';
      P.setLs('cc_lead_email', em);
      if (nome) P.setLs('cc_lead_nome', nome);
      P.lead({ email: em, nome: nome, telefone: '' });
      if (window.CCPixel && window.CCPixel.lead) window.CCPixel.lead();
      closeM('emailGate');
      document.body.classList.remove('gate-lock');
      if (porId('ctaName') && nome) setText('ctaName', nome + ', your report is ready.');
      if (pendingPlan) {
        var plan = pendingPlan;
        pendingPlan = '';
        setTimeout(function () { irCheckout(plan); }, 350);
      } else if (toPlans) {
        toPlans = false;
        setTimeout(function () { ir('planos'); }, 350);
      }
    },
    closeEmail: function () { closeM('emailGate'); },
    closeExit: function () { closeM('exitOv'); },
    closeBr: function () {
      closeM('brOv');
      var bar = porId('brBar');
      if (bar) bar.classList.remove('hid');
    },
    closeStory: function () {
      var el = porId('stView');
      if (el) el.classList.remove('on');
    },
    closePhoto: function () {
      var el = porId('phView');
      if (el) el.classList.remove('on');
    },
    startScan: function () { ir('pentest'); }
  };
  window.focusPlan = function () {
    var pl = document.querySelector('.pl-full') || porId('ctaCard');
    if (pl) pl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else ir('planos');
  };
  window.nvAvErr = function (img) {
    if (!img) return;
    img.onerror = null;
    img.src = WA_DEFAULT_AV;
  };

  var LoadSteps = {
    timer: null,
    idx: 0,
    steps: [],
    th: null,
    start: function (title, sub, steps, th) {
      this.stop();
      this.idx = 0;
      this.steps = steps;
      this.th = th || { c: '#e1306c', ck: 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', tx: '#fff', bar: 'linear-gradient(90deg,#f09433,#dc2743,#bc1888)' };
      var bar = porId('loadBar');
      if (bar) bar.style.background = this.th.bar;
      var spn = document.querySelector('#mLoad .spinner');
      if (spn) spn.style.borderTopColor = this.th.c;
      setText('loadTitle', title);
      setText('loadSub', sub);
      var w = porId('loadSteps');
      if (w) {
        w.style.display = 'block';
        w.innerHTML = steps.map(function (s, i) {
          return '<div class="ls-row" id="ls' + i + '" style="display:flex;align-items:center;gap:10px;padding:6px 0;font-size:13px;color:rgba(21,21,31,.45);transition:color .3s">'
            + '<span class="ls-ic" style="width:18px;height:18px;border-radius:50%;border:2px solid rgba(20,20,40,.132);flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:10px"></span>'
            + '<span>' + s + '</span></div>';
        }).join('');
      }
      var wrap = porId('loadBarWrap');
      if (wrap) wrap.style.display = 'block';
      this.setPct(3);
      this.activate(0);
      var self = this;
      this.timer = setInterval(function () {
        if (self.idx < self.steps.length - 2) {
          self.done(self.idx);
          self.activate(self.idx + 1);
        } else {
          var p = parseInt((porId('loadPct') || {}).textContent, 10) || 0;
          if (p < 88) self.setPct(p + 1);
          setText('loadHint', ['Do not close this page', 'Almost there…', 'Bypassing security layer…', 'Still working — this can take a few seconds'][Math.floor(Date.now() / 3000) % 4]);
        }
      }, 2200);
    },
    activate: function (i) {
      this.idx = i;
      var r = porId('ls' + i);
      if (!r) return;
      r.style.color = '#15151F';
      var ic = r.querySelector('.ls-ic');
      if (ic) ic.style.cssText += ';border-color:' + this.th.c + ';border-top-color:transparent;animation:spin .8s linear infinite';
      this.setPct(Math.round((i + 0.5) / this.steps.length * 85));
    },
    done: function (i) {
      var r = porId('ls' + i);
      if (!r) return;
      r.style.color = 'rgba(21,21,31,.855)';
      var ic = r.querySelector('.ls-ic');
      if (!ic) return;
      ic.style.animation = 'none';
      ic.style.border = 'none';
      ic.style.background = this.th.ck;
      ic.textContent = '✓';
      ic.style.color = this.th.tx;
    },
    setPct: function (p) {
      var bar = porId('loadBar');
      if (bar) bar.style.width = p + '%';
      setText('loadPct', p + '%');
    },
    finish: function () {
      var self = this;
      clearInterval(this.timer);
      var chain = Promise.resolve();
      for (var i = this.idx; i < this.steps.length; i++) {
        (function (k) {
          chain = chain.then(function () {
            self.done(k);
            self.setPct(Math.round((k + 1) / self.steps.length * 100));
            return new Promise(function (r) { setTimeout(r, 350); });
          });
        })(i);
      }
      return chain.then(function () {
        self.setPct(100);
        return new Promise(function (r) { setTimeout(r, 400); });
      });
    },
    stop: function () {
      clearInterval(this.timer);
      this.timer = null;
      var w = porId('loadSteps');
      if (w) { w.style.display = 'none'; w.innerHTML = ''; }
      var b = porId('loadBarWrap');
      if (b) b.style.display = 'none';
    }
  };

  function falhaPerfil(busy, username) {
    LoadSteps.stop();
    setText('loadTitle', busy ? 'High demand right now' : 'Profile not found');
    setText('loadSub', busy ? 'Try again in a few seconds.' : 'Check the @ and try again.');
    setTimeout(function () {
      closeM('mLoad');
      openM('m3');
      var h = porId('igHint');
      var inp = porId('iUser');
      if (!busy && h) {
        setText('igHintT', "We couldn't find @" + username + '.');
        h.hidden = false;
      }
      if (inp) { try { inp.focus(); inp.select(); } catch (e) {} }
    }, busy ? 2800 : 3500);
  }

  function buscarPerfil() {
    IG_TRIES += 1;
    var hint = porId('igHint');
    if (hint) hint.hidden = true;
    openM('mLoad');
    LoadSteps.start('Accessing Instagram…', fmtPhone(), [
      'Connecting to Instagram servers',
      'Locating ' + fmtPhone(),
      'Bypassing privacy settings',
      'Loading profile photo & stats',
      'Confirming identity'
    ], { c: '#e1306c', ck: 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', tx: '#fff', bar: 'linear-gradient(90deg,#f09433,#dc2743,#bc1888)' });
    var t0 = Date.now();
    var username = phone();
    try { localStorage.removeItem('cc_gram_perfil'); } catch (e) {}
    carregarPerfil().then(function (p) {
      if (!p || p.busy) {
        try { localStorage.removeItem('cc_gram_perfil'); } catch (e2) {}
        falhaPerfil(true, username);
        return;
      }
      if (p.found === false || p.ok === false) {
        try { localStorage.removeItem('cc_gram_perfil'); } catch (e3) {}
        falhaPerfil(false, username);
        return;
      }
      var wait = Math.max(0, (IG_TRIES > 1 ? 6000 : 15000) - (Date.now() - t0));
      setTimeout(function () {
        var extra = Promise.resolve();
        if (p.is_private) {
          extra = new Promise(function (res) {
            var r2 = porId('ls2');
            if (r2 && r2.lastChild) { r2.lastChild.textContent = '🔒 Private account detected — bypassing…'; r2.style.color = '#FF3524'; }
            setText('loadHint', 'Private profile · unlocking followers-only content');
            setTimeout(function () {
              if (r2 && r2.lastChild) r2.lastChild.textContent = '🔓 Private account bypassed';
              res();
            }, 2200);
          });
        }
        extra.then(function () {
          return LoadSteps.finish();
        }).then(function () {
          closeM('mLoad');
          setTimeout(function () { LoadSteps.stop(); }, 400);
          mostrarConfirm(p);
        });
      }, wait);
    }).catch(function () {
      falhaPerfil(false, username);
    });
  }

  function mostrarConfirm(p) {
    var av = porId('pcAv');
    var box = porId('mConfirm');
    if (av) {
      av.src = (p && p.avatar) || fotoAlvo();
      av.onerror = function () { this.onerror = null; this.src = WA_DEFAULT_AV; };
    }
    if (box) box.classList.toggle('priv', !!(p && p.is_private));
    var vWarn = porId('pcVerifWarn');
    var yb = document.querySelector('#mConfirm .m-btn');
    if (vWarn) {
      if (p && p.is_verified) {
        vWarn.style.display = '';
        if (yb) { yb.style.opacity = '.3'; yb.style.pointerEvents = 'none'; }
      } else {
        vWarn.style.display = 'none';
        if (yb) { yb.style.opacity = ''; yb.style.pointerEvents = ''; }
      }
    }
    setText('pcName', (p && (p.full_name || p.name)) || fmtPhone());
    setText('pcUser', '@' + ((p && p.username) || phone() || 'target'));
    setText('pcPosts', String((p && p.posts) || 0));
    setText('pcFollowers', String((p && p.followers) || 0));
    setText('pcFollowing', String((p && p.following) || 0));
    var lk = porId('pcLink');
    if (lk) lk.style.display = 'none';
    openM('mConfirm');
  }

  function provaSocial(el, espera) {
    if (!el) return;
    var i = 0;
    function show() {
      var n = SOCIAL[i % SOCIAL.length];
      var m = 1 + Math.floor(Math.random() * 12);
      el.style.opacity = '0';
      setTimeout(function () {
        el.textContent = '🔔 ' + n + ' just unlocked a report — ' + m + 'm ago';
        el.style.opacity = '1';
      }, 400);
      i += 1;
      setTimeout(show, 5000);
    }
    setTimeout(show, espera || 2500);
  }

  function bootIndex() {
    var step = P.ls('cc_gram_step');
    if (step && step !== 'index' && passoSalvoOk()) {
      ir(step);
      return;
    }
    var cd = porId('psCd');
    if (cd) {
      var end = parseInt(P.ls('cc_gram_deadline') || '0', 10);
      if (!end || end < Date.now()) {
        end = Date.now() + 15 * 60 * 1000;
        P.setLs('cc_gram_deadline', String(end));
      }
      (function tick() {
        var left = Math.max(0, end - Date.now());
        var m = Math.floor(left / 60000);
        var s = Math.floor((left % 60000) / 1000);
        cd.textContent = m + ':' + (s < 10 ? '0' : '') + s;
        if (left > 0) setTimeout(tick, 1000);
      })();
    }
    var social = porId('psSocial');
    if (social) {
      var i = 0;
      (function show() {
        var nm = SOCIAL[i % SOCIAL.length];
        var dm = 1 + Math.floor(Math.random() * 12);
        var msgs = 15 + Math.floor(Math.random() * 35);
        social.style.opacity = '0';
        setTimeout(function () {
          social.textContent = '🔔 ' + nm + ' just found ' + msgs + ' deleted messages — ' + dm + 'm ago';
          social.style.opacity = '1';
        }, 300);
        i += 1;
        setTimeout(show, 5000);
      })();
    }
  }

  function bootAlvo() {
    if (nvForward()) return;
    salvarPasso('alvo');
    provaSocial(porId('nvProof'), 2500);
    if (!gender()) return;
    var vsl = porId('p-vsl');
    if (vsl) vsl.classList.add('nv-away');
    var textos = {
      s3t: gender() === 'male' ? 'Enter his Instagram' : 'Enter her Instagram',
      s3sub: gender() === 'male' ? "We'll locate his profile and scan his recent activity" : "We'll locate her profile and scan her recent activity"
    };
    Object.keys(textos).forEach(function (id) { setText(id, textos[id]); });
    if (phone() && porId('iUser')) porId('iUser').value = phone();
    openM('m3');
  }

  function bootPentest() {
    if (!gender() || !phone()) { ir('alvo'); return; }
    if (nvForward()) return;
    salvarPasso('pentest');
    carregarPerfil().then(function () {
      buscarGeo().then(rodarPentest);
    });
  }

  function rodarPentest() {
    var phoneTxt = fmtPhone();
    setText('pxPhone', phoneTxt);
    var av = porId('pxAv');
    if (av) {
      av.src = fotoAlvo();
      av.onerror = function () { this.onerror = null; this.src = WA_DEFAULT_AV; };
    }
    var g = geoSalvo() || {};
    var geo = porId('pxGeo');
    var city = porId('pxCity');
    if (g.city) {
      if (geo) {
        geo.textContent = '📍 ';
        var gs = document.createElement('span');
        gs.style.cssText = 'filter:blur(5px);user-select:none';
        gs.textContent = g.city + (g.state ? ', ' + g.state : '');
        geo.appendChild(gs);
      }
      if (city) city.textContent = '📍 ' + g.city + ' · approx. area';
    } else {
      if (geo) geo.textContent = '📍 Location hidden';
      if (city) city.textContent = '📍 Approximate area';
    }
    try {
      var land = porId('pxLand');
      var img = land && land.querySelector('img');
      var pin = porId('pxPin');
      var lat = Number(g.latitude || g.lat);
      var lon = Number(g.longitude || g.lon);
      var hasLL = isFinite(lat) && isFinite(lon) && (lat || lon);
      var mx = hasLL ? (lon + 180) * 10 / 3 : 600;
      var my = hasLL ? Math.max(0, Math.min(483, (85 - lat) * 10 / 3)) : 210;
      if (img && land) {
        var center = function (x, y) {
          var w = land.clientWidth || 340, h = land.clientHeight || 132;
          img.style.transform = 'translate(' + Math.round(w / 2 - x) + 'px,' + Math.round(h / 2 - y) + 'px)';
        };
        img.style.transition = 'none';
        center(600, 210);
        void img.offsetWidth;
        img.style.transition = '';
        setTimeout(function () { center(mx, my); }, 500);
        if (hasLL && pin) setTimeout(function () { pin.hidden = false; }, 2600);
      }
    } catch (e) {}
    var end = parseInt(P.ls('cc_gram_deadline') || '0', 10);
    if (!end || end < Date.now()) {
      end = Date.now() + 15 * 60 * 1000;
      P.setLs('cc_gram_deadline', String(end));
    }
    (function tickExp() {
      var left = Math.max(0, end - Date.now());
      var m = Math.floor(left / 60000);
      var s = Math.floor((left % 60000) / 1000);
      setText('pxExp', m + ':' + (s < 10 ? '0' : '') + s);
      if (left > 0) setTimeout(tickExp, 1000);
    })();
    var chats = 18 + Math.floor(Math.random() * 20);
    var del = 3 + Math.floor(Math.random() * 8);
    var vn = 2 + Math.floor(Math.random() * 5);
    var media = 40 + Math.floor(Math.random() * 80);
    var gb = (1.2 + Math.random() * 2.6).toFixed(1);
    var STEPS = [
      ['☁️', 'Instagram API', 'Connecting to Instagram servers…', 'API access granted · ' + gb + ' GB', null, 0],
      ['🔐', 'Authentication', 'Verifying session tokens…', 'Session authenticated · DM access ready', null, 16],
      ['💬', 'Direct Messages', 'Loading conversation history…', 'DMs recovered, including vanish mode', chats, 36],
      ['🗑️', 'Deleted messages', 'Recovering erased messages…', 'Restored from server cache', del, 58],
      ['📸', 'Photos & stories', 'Extracting media files…', media + ' photos · ' + vn + ' voice notes', media, 80]
    ];
    var list = porId('pxSteps');
    if (list) {
      list.innerHTML = STEPS.map(function (s, i) {
        return '<li class="px-step" id="pxS' + i + '"><span class="ic" aria-hidden="true">' + s[0] + '</span><div class="bd"><div class="tt"><span>' + s[1] + '</span><em id="pxC' + i + '"></em></div><div class="sb" id="pxT' + i + '">Waiting…</div></div></li>';
      }).join('');
    }
    var th = '';
    for (var k = 0; k < 4; k++) th += '<img src="' + fotoContato(conversas()[k], k) + '" alt="" onerror="nvAvErr(this)">';
    var t4 = porId('pxT4');
    if (t4) t4.insertAdjacentHTML('afterend', '<div class="px-thumbs" id="pxTh" hidden>' + th + '<span>+' + Math.max(0, media - 4) + '</span></div>');
    function stepEnd(i) { return i + 1 < STEPS.length ? STEPS[i + 1][5] : 100; }
    function finishStep(i) {
      var s = STEPS[i];
      var el = porId('pxS' + i);
      if (el) {
        el.classList.remove('on');
        el.classList.add('ok');
        var ic = el.querySelector('.ic');
        if (ic) ic.textContent = '✓';
      }
      setText('pxT' + i, s[3]);
      if (s[4] !== null) setText('pxC' + i, s[4]);
      if (i === 4 && porId('pxTh')) porId('pxTh').hidden = false;
    }
    var DURATION = 15000, t0 = Date.now(), cur = -1;
    var bar = porId('pxBar');
    var barW = porId('pxBarWrap');
    var iv = setInterval(function () {
      var pct = Math.min(100, Math.round((Date.now() - t0) / DURATION * 100));
      if (bar) bar.style.width = pct + '%';
      if (barW) barW.setAttribute('aria-valuenow', pct);
      setText('pxPct', pct + '%');
      while (cur < STEPS.length - 1 && pct >= STEPS[cur + 1][5]) {
        if (cur >= 0) finishStep(cur);
        cur += 1;
        var now = porId('pxS' + cur);
        if (now) now.classList.add('on');
        setText('pxT' + cur, STEPS[cur][2]);
        setText('pxNow', STEPS[cur][2]);
      }
      var s = STEPS[cur];
      if (s && s[4] !== null) {
        var a = s[5], b = stepEnd(cur);
        setText('pxC' + cur, Math.round(s[4] * Math.min(1, (pct - a) / (b - a))));
      }
      if (pct < 100) return;
      clearInterval(iv);
      finishStep(cur);
      var prog = porId('pxProg');
      if (prog) prog.hidden = true;
      var done = porId('pxDone');
      if (done) {
        done.innerHTML = '<h2>✓ Inside Instagram</h2><p>Full access to ' + phoneTxt + '</p>'
          + '<div class="px-chips"><span style="color:var(--px-ok)">💬 ' + chats + ' chats</span><span style="color:#FF2E2E">🗑️ ' + del + ' deleted</span><span style="color:#916EF9">🎤 ' + vn + ' stories</span></div>'
          + '<small>Preparing your report…</small>';
        done.hidden = false;
      }
      setTimeout(function () { ir('instagram'); }, 2500);
    }, 120);
  }

  function bootInstagram() {
    if (!gender() || !phone()) { ir('alvo'); return; }
    if (nvForward()) return;
    salvarPasso('instagram');
    carregarPerfil().then(function () {
      interceptar(function () { varrer(); });
    });
  }

  function interceptar(cb) {
    var el = porId('nvInt');
    if (!el) { cb(); return; }
    var lista = conversas();
    var COUNT = Math.min(10, Math.max(6, lista.length || 6));
    ['niIc', 'niH', 'niP', 'niFound', 'niMsgs'].forEach(function (id) {
      var n = porId(id);
      if (n) n.remove();
    });
    var bar = porId('niBar');
    if (bar) {
      bar.style.background = 'linear-gradient(90deg,#F09433,#DC2743,#BC1888)';
      bar.style.width = '0';
    }
    var wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;max-width:400px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid rgba(20,20,40,.11);box-shadow:0 20px 60px rgba(20,20,40,.12)';
    wrap.innerHTML = '<div style="display:flex;align-items:center;padding:12px 14px;border-bottom:1px solid rgba(20,20,40,.088)">'
      + '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#15151F" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>'
      + '<div style="flex:1;text-align:center"><div style="font-size:14px;font-weight:700;color:#15151F">' + fmtPhone() + '</div><div style="font-size:11px;color:rgba(21,21,31,.54)" id="igIntSub">Intercepting messages…</div></div>'
      + '<div style="width:22px;height:22px;border:2px solid rgba(20,20,40,.11);border-top-color:#D62976;border-radius:50%;animation:spin .8s linear infinite"></div>'
      + '</div><div id="igIntList" style="padding:4px 0;max-height:420px;overflow:hidden"></div><div id="igIntDone" style="text-align:center;padding:14px;display:none"></div>';
    el.appendChild(wrap);
    el.classList.add('on');
    var PREVIEWS = ['You: had such a good time last night 😊', 'sent a voice message · 0:47', 'can we talk later? 🙈', "don't tell anyone about this 🤫", 'You: still thinking about you', 'sent a photo', 'are you around tonight?', 'reacted 🔥 to your photo', '2 missed video calls', 'delete this after you read 👀'];
    var TIMES = ['now', '2 min', '12 min', '48 min', '1h', '2h', '3h', 'yesterday', '1d', '2d'];
    var list = porId('igIntList');
    for (var i = 0; i < COUNT; i++) {
      var c = lista[i % Math.max(lista.length, 1)] || {};
      var row = document.createElement('div');
      row.id = 'igR' + i;
      row.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px 16px;background:#fff;border-bottom:1px solid rgba(20,20,40,.06);opacity:0;transform:translateX(30px);transition:opacity .4s,transform .4s';
      row.innerHTML = '<div style="position:relative;flex:none"><div style="width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px solid ' + (i < 3 ? '#d62976' : 'rgba(255,255,255,.1)') + '"><img class="seg-foto" src="' + fotoContato(c, i) + '" alt="" style="width:100%;height:100%;object-fit:cover"></div>'
        + (i < 2 ? '<span style="position:absolute;bottom:0;right:0;width:12px;height:12px;border-radius:50%;background:#44B700;color:#fff;border:2px solid #FFFFFF"></span>' : '') + '</div>'
        + '<div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:14px;font-weight:700;color:#15151F"><span style="filter:blur(5px);user-select:none">' + primeiroNome(c) + '</span></span><span style="font-size:11px;color:rgba(21,21,31,.495)">' + TIMES[i % TIMES.length] + '</span></div>'
        + '<div style="font-size:13px;color:rgba(21,21,31,.63);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;filter:blur(4px);user-select:none">' + PREVIEWS[i % PREVIEWS.length] + '</div>'
        + '</div></div>';
      if (list) list.appendChild(row);
    }
    var t0 = 1500, tGap = Math.floor(10500 / COUNT);
    for (var j = 0; j < COUNT; j++) {
      (function (idx, d) {
        setTimeout(function () {
          var r = porId('igR' + idx);
          if (r) { r.style.opacity = '1'; r.style.transform = 'none'; }
          if (bar) bar.style.width = Math.round((idx + 1) / COUNT * 90) + '%';
          setText('igIntSub', (idx + 1) + ' of ' + COUNT + ' conversations intercepted…');
        }, d);
      })(j, t0 + j * tGap);
    }
    setTimeout(function () {
      if (bar) bar.style.width = '100%';
      var sub = porId('igIntSub');
      if (sub) { sub.textContent = '✓ All conversations intercepted'; sub.style.color = '#D62976'; }
      var done = porId('igIntDone');
      if (done) {
        done.style.display = 'block';
        done.innerHTML = '<div style="font-size:14px;font-weight:900;color:#D62976">✓ Inside ' + fmtPhone() + '\'s Instagram</div><div style="font-size:12px;color:rgba(21,21,31,.63);margin-top:4px">' + COUNT + ' conversations · Preparing report…</div>';
      }
    }, t0 + COUNT * tGap + 600);
    setTimeout(function () {
      el.classList.remove('on');
      wrap.remove();
      el.innerHTML = '<div class="ic" id="niIc">📸</div><h3 id="niH">—</h3><p id="niP"></p><div class="found" id="niFound"></div><div class="msgs" id="niMsgs"></div><div class="bar"><i id="niBar"></i></div>';
      cb();
    }, 15000);
  }

  function varrer() {
    var load = porId('mLoad');
    if (load) load.classList.remove('on');
    var scan = porId('p-scan');
    if (scan) {
      scan.classList.remove('hid');
      scan.style.opacity = '1';
    }
    var n = counts();
    var people = conversas().slice(0, 7);
    var avEl = porId('scanAv');
    if (avEl) avEl.innerHTML = '<img src="' + fotoAlvo() + '" alt="" onerror="this.remove()">';
    setText('scanUn', fmtPhone());
    var wa = porId('scWa');
    if (wa) wa.style.display = 'none';
    var TOTAL = 11000, t0 = Date.now(), ended = false;
    var g = geoSalvo() || {};
    var city = g.city || '';
    var who = gender() === 'male' ? 'his' : 'her';
    var tmr = setInterval(function () {
      if (ended) { clearInterval(tmr); return; }
      var e = (Date.now() - t0) / 1000, m = Math.floor(e / 60), s = (e % 60).toFixed(1);
      setText('scTimer', (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s);
    }, 100);
    function ease(r) { return r < 0.25 ? r * 1.6 : r < 0.75 ? 0.4 + (r - 0.25) * 0.7 : 0.75 + (r - 0.75); }
    var bar = setInterval(function () {
      var r = Math.min((Date.now() - t0) / TOTAL, 1);
      var p = Math.min(100, Math.round(ease(r) * 100));
      var scBar = porId('scBar');
      if (scBar) scBar.style.width = p + '%';
      setText('scPct', p + '%');
      if (r >= 1) clearInterval(bar);
    }, 120);
    function log(txt, cls) {
      var w = porId('scLog');
      if (!w) return;
      var d = document.createElement('div');
      if (cls) d.className = cls;
      d.textContent = '› ' + txt;
      w.appendChild(d);
      while (w.children.length > 4) w.removeChild(w.firstChild);
    }
    function phase(sub, label) {
      setText('scSub', sub);
      setText('scPhase', label);
    }
    function countCard(i, to, dur) {
      var card = porId('scc' + i);
      var el = porId('scn' + i);
      if (card) card.classList.add('live');
      var st = Date.now();
      var iv = setInterval(function () {
        var r = Math.min((Date.now() - st) / dur, 1);
        var v = Math.round(to * (1 - Math.pow(1 - r, 3)));
        if (el) el.textContent = v;
        if (r >= 1) {
          clearInterval(iv);
          if (card) { card.classList.remove('live'); card.classList.add('ok'); }
        }
      }, 40);
    }
    var wrap = porId('rdBlips');
    var R = [0.78, 0.62, 0.84, 0.58, 0.74, 0.86, 0.66];
    if (wrap) {
      wrap.innerHTML = '';
      people.forEach(function (c, i) {
        var ang = (-90 + i * (360 / Math.max(people.length, 1)) + 18) * Math.PI / 180;
        var rad = R[i % R.length] * 50;
        var b = document.createElement('div');
        b.className = 'blip';
        b.style.left = (50 + Math.cos(ang) * rad) + '%';
        b.style.top = (50 + Math.sin(ang) * rad) + '%';
        b.innerHTML = '<div class="blip-av"><img class="seg-foto" src="' + fotoContato(c, i) + '" alt=""></div>'
          + '<span class="blip-n">' + (3 + ((i * 7) % 19)) + '</span>'
          + '<span class="blip-tag">' + censurar(primeiroNome(c)) + '</span>';
        wrap.appendChild(b);
        setTimeout(function () { b.classList.add('on'); }, 1600 + i * 900);
      });
    }
    var MSG = ['Sent you a photo 📷', 'are you alone now?', 'delete this after 🤫', '🎤 Voice message · 0:41', "I can't stop thinking about last night"];
    var HRS = ['2:14 AM', '1:37 AM', '11:52 PM', '3:05 AM'];
    function pop(c, i) {
      if (!c) return;
      var el = porId('scPop');
      if (!el) return;
      el.innerHTML = '<img class="seg-foto" src="' + fotoContato(c, i) + '" alt="" onerror="this.style.visibility=\'hidden\'">'
        + '<div style="min-width:0"><div class="pp-t">⚠️ MESSAGE INTERCEPTED · ' + HRS[i % HRS.length] + '</div>'
        + '<div class="pp-n">' + censurar(primeiroNome(c)) + ' → ' + fmtPhone() + '</div>'
        + '<div class="pp-m">' + MSG[i % MSG.length] + '</div></div>';
      el.classList.add('on');
      setTimeout(function () { el.classList.remove('on'); }, 2300);
    }
    var steps = [
      [0, function () { phase('Establishing secure tunnel…', 'Connecting'); log('Routing through 3 proxy nodes'); }],
      [700, function () { log('Instagram session token injected', 'ok'); }],
      [1300, function () { phase('Reading Direct Messages…', 'Instagram DMs'); countCard(0, n.dms, 3200); log('Decrypting ' + who + ' inbox (' + n.dms + ' threads)'); }],
      [2600, function () { if (people[0]) log('Thread found: ' + censurar(primeiroNome(people[0])) + ' · ' + (8 + n.dms % 17) + ' msgs', 'warn'); }],
      [3300, function () { pop(people[0], 0); }],
      [3900, function () { phase('Recovering deleted messages…', 'Deleted data'); countCard(2, n.del, 2200); log('Restoring ' + n.del + ' deleted messages'); }],
      [4700, function () {}],
      [5300, function () { phase('Scanning gallery & hidden archive…', 'Photos'); countCard(1, n.ph, 2600); log('Indexing ' + n.ph + ' photos and archived stories'); }],
      [6300, function () { pop(people[1], 1); if (people[1]) log('Late-night chat flagged: ' + censurar(primeiroNome(people[1])), 'warn'); }],
      [7400, function () { phase('Geolocating last activity…', 'Location'); var c3 = porId('scc3'); if (c3) c3.classList.add('live'); log('Triangulating last login IP'); }],
      [8600, function () {
        var c3 = porId('scc3');
        if (c3) { c3.classList.remove('live'); c3.classList.add('ok'); }
        setText('scn3', '✓');
        setText('scl3', city ? censurar(city) : 'Found');
        log('Location locked' + (city ? ': ' + city : ''), 'ok');
      }],
      [9300, function () { phase('Compiling behavioral report…', 'Report'); log('Cross-referencing ' + people.length + ' suspicious contacts'); }],
      [10200, function () { log('Report ready', 'ok'); }]
    ];
    steps.forEach(function (s) { setTimeout(s[1], s[0]); });
    setTimeout(function () {
      ended = true;
      var flash = porId('scFlash');
      var done = porId('scDone');
      if (flash) flash.classList.add('on');
      if (done) done.classList.add('on');
      setText('scDoneUser', fmtPhone());
      setTimeout(function () { if (flash) flash.classList.remove('on'); }, 500);
      setTimeout(function () { ir('relatorio'); }, 1500);
    }, TOTAL);
  }

  function montarPdf(n) {
    var pages = 10 + Math.round((n.dms || 20) / 4);
    function pg(t) {
      return '<div class="pdf-p"><div class="h">' + t + '</div><div class="l" style="width:90%"></div><div class="l" style="width:70%"></div><div class="s"></div><div class="l" style="width:85%"></div><div class="l" style="width:60%"></div><div class="s"></div><div class="l" style="width:75%"></div><div class="w">🔒</div></div>';
    }
    var dt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    var pdf = porId('pdfPages');
    if (pdf) {
      pdf.innerHTML = '<div class="pdf-p pdf-cv"><span class="st">CONFIDENTIAL</span><div class="h">EVIDENCE REPORT</div><img src="' + fotoAlvo() + '" onerror="this.src=\'' + WA_DEFAULT_AV + '\'"><div class="u">' + fmtPhone() + '</div><div class="t">INSTAGRAM · ' + dt.toUpperCase() + '</div><div class="l" style="width:80%;margin:0 auto 3px"></div><div class="l" style="width:60%;margin:0 auto"></div></div>'
        + pg('DIRECT MESSAGES') + pg('PHOTOS + LOCATIONS');
      setTimeout(function () { pdf.classList.add('open'); }, 900);
      pdf.onclick = function () { window.focusPlan(); };
    }
    var p2 = 3 + Math.max(3, Math.round(n.dms / 7)), p3 = p2 + 3, p4 = p3, p5 = p4 + 3, p6 = p5 + 2;
    pages = Math.max(pages, p6 + 3);
    var TOC = [
      ['Instagram DMs (' + n.dms + ' conversations)', 3],
      ['Deleted messages (' + n.del + ')', p2],
      ['Photos & videos (' + n.ph + ')', p4],
      ['Close Friends & secret accounts', p5],
      ['Locations — last 7 days', p6],
      ['Timeline of suspicious activity', pages - 1]
    ];
    var toc = porId('pdfToc');
    if (toc) {
      toc.innerHTML = '<div class="k">CONTENTS</div>' + TOC.map(function (r, i) {
        var bl = i < 2 ? 0 : Math.min(4, (i - 1) * 1.3);
        return '<div class="r" style="' + (bl ? 'filter:blur(' + bl + 'px);' : '') + '"><span>' + (i + 1) + '. ' + r[0] + '</span><span class="d"></span><b>p.' + r[1] + '</b></div>';
      }).join('') + '<div class="lk">🔒 ' + (pages - 2) + ' of ' + pages + ' pages locked</div>';
      toc.onclick = function () { window.focusPlan(); };
    }
    setText('pdfMeta', pages + ' pages · screenshots & timestamps');
  }

  function montarLiveBar() {
    var lb = porId('liveBar');
    if (!lb) return;
    var lista = conversas();
    var LB = [
      [fotoAlvo(), '<b>' + fmtPhone() + '</b> is online now'],
      [fotoContato(lista[0], 0), 'Typing to <b>' + censurar(primeiroNome(lista[0])) + '</b>…'],
      [fotoContato(lista[1], 1), '<b>' + censurar(primeiroNome(lista[1])) + '</b> sent a new message'],
      [fotoAlvo(), 'Watching <b>' + censurar(primeiroNome(lista[2])) + '</b>’s story'],
      [fotoAlvo(), 'Online on <b>Instagram</b> right now']
    ];
    var li = 0;
    function tick() {
      var x = LB[li % LB.length];
      li += 1;
      lb.style.opacity = '0';
      setTimeout(function () {
        lb.innerHTML = '<i></i><img class="' + (x[0] === fotoAlvo() ? '' : 'seg-foto') + '" src="' + x[0] + '" onerror="this.src=\'' + WA_DEFAULT_AV + '\'"><span>' + x[1] + '</span>';
        lb.style.opacity = '1';
      }, 300);
    }
    setTimeout(tick, 2500);
    setInterval(tick, 6000);
  }

  function startToasts() {
    function show() {
      var el = porId('toast');
      if (!el) return;
      var n = SOCIAL[Math.floor(Math.random() * SOCIAL.length)];
      var m = 1 + Math.floor(Math.random() * 12);
      el.textContent = '🔔 ' + n + ' just unlocked a report — ' + m + 'm ago';
      el.classList.add('vis');
      setTimeout(function () { el.classList.remove('vis'); }, 3500);
    }
    setTimeout(show, 4000);
    setInterval(function () { if (Math.random() > 0.4) show(); }, 12000);
  }

  function startLiveToasts() {
    var el = porId('liveToast');
    if (!el) return;
    var un = String(phone() || 'target').replace(/^@/, '') || 'target';
    var msgs = ['🟢 @TGT just went online · right now', '📲 @TGT is active on Instagram · right now', '🟢 @TGT opened Instagram · just now', '📸 @TGT viewed a story · moments ago'];
    function show() {
      el.textContent = msgs[Math.floor(Math.random() * msgs.length)].replace(/@TGT/g, '@' + un);
      el.classList.add('vis');
      setTimeout(function () { el.classList.remove('vis'); }, 4000);
    }
    setTimeout(show, 15000);
    setInterval(function () { if (Math.random() > 0.55) show(); }, 25000);
  }

  function checkTimerUrgent() {
    var el = document.querySelector('.cta-timer');
    if (!el) return;
    setInterval(function () {
      var t = porId('ctaTime');
      if (!t) return;
      var parts = t.textContent.split(':');
      var m = parseInt(parts[0] || '10', 10);
      if (m < 5) el.classList.add('urgent');
    }, 5000);
  }

  function startPersonalizedSocial() {
    var el = porId('ctaSocial');
    if (!el) return;
    var msgs = [
      'FMT people unlocked their report this week',
      'FMT reports generated today',
      'Someone just unlocked a report · FMTm ago'
    ];
    var idx = 0;
    setInterval(function () {
      idx = (idx + 1) % msgs.length;
      var n = 2800 + Math.floor(Math.random() * 800);
      var m = 1 + Math.floor(Math.random() * 8);
      el.textContent = msgs[idx].replace('FMT', idx === 2 ? String(m) : n.toLocaleString('en-US'));
    }, 8000);
  }

  function addDeletedCountdown() {
    var dm = porId('dmList');
    if (!dm || !dm.parentElement) return;
    if (porId('delTimer')) return;
    var d = document.createElement('div');
    d.style.cssText = 'margin:10px 0;padding:10px 12px;border-radius:10px;background:rgba(255,59,48,.06);border:1px solid rgba(255,59,48,.15);font-size:11px;color:rgba(255,29,29,.9);text-align:center';
    d.innerHTML = '⏳ These deleted messages will be <b>permanently erased</b> in <b id="delTimer">--:--</b>';
    dm.parentElement.insertBefore(d, dm.nextSibling);
    (function tick() {
      var t = porId('ctaTime');
      if (t && porId('delTimer')) setText('delTimer', t.textContent);
      requestAnimationFrame(tick);
    })();
  }

  function renderRelatorio() {
    if (!phone()) { ir('alvo'); return; }
    salvarPasso('relatorio');
    carregarPerfil().then(function (p) {
      buscarGeo().then(function () {
        var n = counts();
        var now = new Date();
        var lista = conversas();
        setText('reportDate', 'Generated ' + now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' at ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
        var rAv = porId('rAv');
        if (rAv) rAv.innerHTML = '<img src="' + fotoAlvo() + '" alt="" onerror="this.remove()">';
        setText('rUn', fmtPhone());
        setText('rNm', (p && (p.full_name || p.name)) || '');
        var rw = porId('rWa');
        if (rw) rw.classList.add('hid');
        var chip = porId('rWaChip');
        if (chip) chip.classList.add('hid');
        montarPrivacidade(p, n);
        var of = porId('ofTarget');
        if (of) of.innerHTML = '<img class="av" src="' + fotoAlvo() + '" alt=""><div class="tx"><b>' + fmtPhone() + '</b><br>Instagram account</div>';
        setText('rAgo', (1 + Math.floor(Math.random() * 3)) + ' min');
        var risk = 75 + Math.floor(Math.random() * 20);
        var why = porId('riskWhy');
        if (why) why.innerHTML = 'Based on <b>' + n.dms + ' chats</b>, <b>' + n.del + ' deleted messages</b> and late-night activity on Instagram.';
        setTimeout(function () {
          var ring = porId('riskRing');
          if (ring) ring.style.strokeDashoffset = (326.7 * (1 - risk / 100)).toFixed(1);
          countUp(porId('riskScore'), risk, 1600);
          setText('riskLabel', risk >= 85 ? 'VERY HIGH RISK' : 'HIGH RISK');
        }, 400);
        countUp(porId('rDms'), n.dms, 1000);
        countUp(porId('rPh'), n.ph, 1300);
        countUp(porId('rDel'), n.del, 900);
        var g = geoSalvo();
        setText('rLoc', (g && g.city) || '✓');
        var bk = porId('bkList');
        if (bk) {
          var BK = [['💬 Message frequency', 76 + Math.floor(Math.random() * 12)], ['🌙 Late-night activity', 88 + Math.floor(Math.random() * 9)], ['🗑️ Deleted messages', Math.min(94, 44 + n.del * 4)], ['👤 New contacts (30d)', 62 + Math.floor(Math.random() * 20)]];
          bk.innerHTML = BK.map(function (x) {
            var v = x[1], c = v >= 88 ? '#ff3b30' : v >= 70 ? '#F53A00' : '#C37403', l = v >= 88 ? 'VERY HIGH' : v >= 70 ? 'HIGH' : 'MODERATE';
            return '<div class="bk"><div class="bk-t"><span>' + x[0] + '</span><b style="color:' + c + '">' + l + '</b></div><div class="bk-b"><i style="background:linear-gradient(90deg,#FCB045,' + c + ')" data-w="' + v + '"></i></div></div>';
          }).join('');
          setTimeout(function () {
            document.querySelectorAll('#bkList .bk-b i').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
          }, 600);
        }
        setText('rankTitle', '👥 Who ' + fmtPhone() + ' talks to most');
        var PC = [34, 22, 15, 9, 6], base = 180 + (String(phone()).length * 17) % 140;
        var rank = porId('rankList');
        if (rank) {
          rank.innerHTML = lista.slice(0, 5).map(function (c, i) {
            return '<div class="rk"><span class="rk-n">' + (i + 1) + '</span><img src="' + fotoContato(c, i) + '" alt="" style="filter:blur(5px)"><div class="rk-b"><div class="rk-t"><span>' + nomeCensurado(c) + '</span><small><span style="filter:blur(5px);user-select:none">' + Math.round(base * PC[i] / 10) + ' msgs</span> · <span style="filter:blur(5px);user-select:none">' + PC[i] + '%</span></small></div><div class="rk-bar"><i data-w="' + Math.round(PC[i] / PC[0] * 100) + '"></i></div></div></div>';
          }).join('');
          setTimeout(function () {
            document.querySelectorAll('#rankList .rk-bar i').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
          }, 700);
        }
        var delB = porId('delBubbles');
        if (delB) {
          delB.innerHTML = [
            [0, 0, 'I can’t stop thinking about last night', '2:14 AM'],
            [0, 1, 'delete this, ok? 🤫', '2:16 AM'],
            [1, 0, 'are you alone now?', '11:52 PM']
          ].map(function (x) {
            var me = x[1] === 1;
            return '<div class="db' + (me ? ' me' : '') + '"><img class="' + (me ? '' : 'seg-foto') + '" src="' + (me ? fotoAlvo() : fotoContato(lista[x[0]], x[0])) + '" alt=""><span class="bb">' + x[2] + '</span><span class="tg">🗑 ' + x[3] + '</span></div>';
          }).join('');
        }
        setText('delCount', n.del + ' deleted messages recovered');
        var act = porId('actList');
        if (act) {
          var ACT = [
            [hm(2, 34), fotoAlvo(), 'Online for 23 minutes', 'While you were asleep', 'r', '#ff3b30'],
            [hm(1, 52), fotoContato(lista[0], 0), 'Exchanged 14 messages with ' + nomeCensurado(lista[0]), 'Instagram Direct', 'r', '#d62976'],
            [hm(23, 47), fotoContato(lista[2], 2), 'Deleted a chat with ' + nomeCensurado(lista[2]), '9 messages removed', 'r', '#ff3b30'],
            [hm(21, 20), fotoContato(lista[3], 3), 'Liked 3 photos of ' + nomeCensurado(lista[3]), 'In under 2 minutes', 'r', '#C37403'],
            [hm(15, 15), '📸', 'Shared 3 photos in private', 'Instagram Direct', 'n', '#189900'],
            [hm(9, 2), '👁', 'Story viewed by 4 contacts', 'Close Friends only', 'n', '#189900']
          ];
          act.innerHTML = ACT.map(function (a) {
            var av = a[1].length > 4 ? '<img class="' + (a[1] === fotoAlvo() ? '' : 'seg-foto') + '" src="' + a[1] + '" onerror="this.src=\'' + WA_DEFAULT_AV + '\'">' : '<div class="e">' + a[1] + '</div>';
            return '<div class="tl-i"><div class="tl-av">' + av + '<span class="d" style="background:' + a[5] + '"></span></div>'
              + '<div class="tl-tx"><b>' + a[2] + '</b><small>' + a[0] + ' · ' + a[3] + '</small></div>'
              + '<span class="tl-tg ' + a[4] + '">' + (a[4] === 'r' ? 'SUSPICIOUS' : 'NORMAL') + '</span></div>';
          }).join('');
        }
        try {
          if (g && (g.latitude || g.lat)) {
            var lat = Number(g.latitude || g.lat);
            var lon = Number(g.longitude || g.lon);
            var mf = document.createElement('iframe');
            mf.loading = 'lazy';
            mf.style.cssText = 'width:100%;height:320px;border:none;filter:saturate(.7) brightness(.85) hue-rotate(80deg) blur(3px);pointer-events:none';
            mf.src = 'https://www.openstreetmap.org/export/embed.html?bbox=' + (lon - 0.04) + ',' + (lat - 0.03) + ',' + (lon + 0.04) + ',' + (lat + 0.03) + '&layer=mapnik';
            var gps = porId('gpsMap');
            if (gps) { gps.innerHTML = ''; gps.appendChild(mf); }
            setText('gpsCityLabel', (g.city || '') + (g.state ? ', ' + g.state : ''));
            setText('gpsCoords', lat.toFixed(4) + ', ' + lon.toFixed(4));
            var gpsBar = porId('gpsBar');
            if (gpsBar) setTimeout(function () { gpsBar.style.width = '100%'; setText('gpsPct', '100%'); }, 1500);
          }
        } catch (e) {}
        try {
          var gpsCard = porId('gpsCard');
          var ovl = gpsCard && gpsCard.querySelector('div[style*="inset:0"]');
          if (ovl && !ovl.querySelector('.gpin')) {
            [[24, 38, 'SAT ' + hm(2, 14)], [74, 64, 'WED ' + hm(15, 5)], [66, 26, 'FRI ' + hm(23, 38)]].forEach(function (p) {
              var d = document.createElement('div');
              d.className = 'gpin';
              d.style.left = p[0] + '%';
              d.style.top = p[1] + '%';
              d.innerHTML = '<span>' + p[2] + '</span><i></i>';
              ovl.appendChild(d);
            });
          }
        } catch (e2) {}
        var locList = porId('locList');
        if (locList) {
          var city = (g && g.city) || 'Location';
          var sd = seedAlvo();
          var kA = 2 + (sd % 40) / 10;
          var kB = 4 + (sd % 55) / 10;
          var kC = 5 + (sd % 70) / 10;
          var BL = 'style="filter:blur(5px);user-select:none;display:inline-block"';
          var LC = [
            ['❓', '#ff3b30', '<span ' + BL + '>Unknown address</span>', 'Sat ' + hm(2, 14) + ' · <span ' + BL + '>' + distKm(kA) + ' away</span> · stayed 2h 40m', 'SUSPICIOUS'],
            ['🏨', '#ff3b30', '<span ' + BL + '>Motel Paradise</span>', 'Wed ' + hm(15, 5) + ' · <span ' + BL + '>' + distKm(kC) + ' away</span> · 1h 12m', 'SUSPICIOUS'],
            ['🍸', '#BB7808', '<span ' + BL + '>Lounge bar</span>', 'Fri ' + hm(23, 38) + ' · <span ' + BL + '>' + distKm(kB) + ' away</span>', 'LATE NIGHT'],
            ['🏠', '#3b82f6', '<span ' + BL + '>' + city + '</span>', 'Most nights · home area', ''],
            ['💼', '#1A9A49', '<span ' + BL + '>Work area</span>', 'Mon–Fri · ' + hm(9, 0) + '–' + hm(18, 0), '']
          ];
          locList.innerHTML = LC.map(function (x, i) {
            return '<div class="lc-row"><span class="lc-ic" style="background:' + x[1] + '22">' + x[0] + '</span><div class="lc-tx"><b id="lcT' + i + '">' + x[2] + '</b><small id="lcS' + i + '">' + x[3] + '</small></div>'
              + (x[4] ? '<span class="lc-tg" style="color:' + x[1] + ';background:' + x[1] + '1a">' + x[4] + '</span>' : '') + '</div>';
          }).join('');
          if (g && (g.latitude || g.lat) && (g.longitude || g.lon) && window.fetch) {
            var lat0 = Number(g.latitude || g.lat);
            var lon0 = Number(g.longitude || g.lon);
            [[0, kA, (sd % 360)], [1, kC, ((sd >> 3) % 360)], [2, kB, ((sd >> 6) % 360)]].forEach(function (p) {
              var br = p[2] * Math.PI / 180;
              var la = lat0 + p[1] * Math.cos(br) / 111;
              var lo = lon0 + p[1] * Math.sin(br) / (111 * Math.cos(lat0 * Math.PI / 180));
              var ctl = window.AbortController ? new AbortController() : null;
              if (ctl) setTimeout(function () { ctl.abort(); }, 4000);
              fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + la.toFixed(4) + '&longitude=' + lo.toFixed(4) + '&localityLanguage=en', ctl ? { signal: ctl.signal } : {})
                .then(function (r) { return r.json(); })
                .then(function (j) {
                  var li = j.localityInfo || {};
                  var skip = [j.city, j.principalSubdivision, j.countryName, city];
                  var inf = (li.informative || []).filter(function (a) { return a.name && skip.indexOf(a.name) < 0 && /settlement|neighbo|suburb|district|quarter|borough|barrio|bairro|quartier|stadtteil/i.test(a.description || ''); });
                  var adm = (li.administrative || []).filter(function (a) { return a.name && skip.indexOf(a.name) < 0 && (a.adminLevel || 0) >= 9; });
                  inf.sort(function (a, b) { return (b.order || 0) - (a.order || 0); });
                  adm.sort(function (a, b) { return (b.adminLevel || 0) - (a.adminLevel || 0); });
                  var nb = (inf[0] && inf[0].name) || (adm[0] && adm[0].name) || (j.locality && skip.indexOf(j.locality) < 0 && j.locality) || '';
                  if (!nb || nb.length > 34) return;
                  if (p[0] === 0) setText('lcT0', '');
                  if (p[0] === 0 && porId('lcT0')) porId('lcT0').innerHTML = '<span style="filter:blur(5px);user-select:none;display:inline-block">Unknown address — ' + nb + '</span>';
                  else if (porId('lcS' + p[0])) porId('lcS' + p[0]).innerHTML = porId('lcS' + p[0]).innerHTML + ' · <span style="filter:blur(5px);user-select:none;display:inline-block">' + nb + '</span>';
                })
                .catch(function () {});
            });
          }
        }
        var othersN = 1 + Math.floor(Math.random() * 3);
        setText('othersText', '⚠️ ' + othersN + ' other user' + (othersN > 1 ? 's are' : ' is') + ' currently monitoring this profile');
        setText('ctaSocial', (2800 + Math.floor(Math.random() * 1200)).toLocaleString('en-US') + ' people unlocked their report this week');
        if (P.ls('cc_lead_nome')) setText('ctaName', P.ls('cc_lead_nome') + ', your report is ready.');
        setText('ctaDesc', n.dms + ' chats, ' + n.del + ' deleted messages and ' + n.ph + ' photos from ' + fmtPhone() + ' — with names, times and screenshots.');
        if (porId('ctaLocked')) setText('ctaLocked', String(Math.max(0, (10 + Math.round((n.dms || 20) / 4)) - 2)));
        montarWaCard();
        montarGaleria();
        montarCloseFriends(lista, n);
        montarDms();
        montarPdf(n);
        montarLiveBar();
        var pvw = porId('pvwCard');
        if (pvw) {
          var c0 = lista[0] || {};
          pvw.innerHTML = '<div class="pvw-k"><span>🔓 FREE PREVIEW · 1 CONVERSATION</span><span>Instagram</span></div>'
            + '<div class="pvw-hd"><img src="' + fotoContato(c0, 0) + '" alt="" style="filter:blur(6px);transform:scale(1.12)"><div><b style="filter:blur(4px);user-select:none">' + nomeContato(c0) + '</b><small>● Active now</small></div></div>'
            + '<div class="pvw-msgs"><div class="pm-t">Today 1:47 AM</div>'
            + '<div class="pm th">hey <span class="bl">are you still awake? can’t stop thinking about</span></div>'
            + '<div class="pm me">stop <span class="bl">you know I can’t talk when they’re around 🙈</span></div>'
            + '<div class="pm th">babe <span class="bl">just delete this after, ok?</span></div>'
            + '<div class="pm me">ok <span class="bl">come here tomorrow, same place</span></div></div>'
            + '<div style="text-align:center;padding:12px 0 4px;font-size:12px;color:rgba(21,21,31,.54)">🔒 Full conversation locked — unlock in your report</div>';
        }
        preencherLtm();
        carrosselLtm();
        startTimer();
        var res = porId('p-res');
        if (res) res.style.opacity = '1';
        setTimeout(function () { if (porId('ctaCard')) porId('ctaCard').classList.add('vis'); }, 1200);
        if (!P.ls('cc_lead_email')) setTimeout(function () { openEmailGate('load'); }, 1200);
        armarEmailGate();
        ligarPlanos();
        armExit();
        startToasts();
        startLiveToasts();
        checkTimerUrgent();
        startPersonalizedSocial();
        addDeletedCountdown();
      });
    });
  }

  function armarEmailGate() {
    var armedAt = Date.now() + 2500;
    var shown = false;
    function onScroll() {
      if (P.ls('cc_lead_email') || shown || Date.now() < armedAt) return;
      if (window.scrollY > 260) {
        shown = true;
        window.removeEventListener('scroll', onScroll);
        openEmailGate('scroll');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    ['dmList', 'dmMore'].forEach(function (id) {
      var el = porId(id);
      if (!el) return;
      el.addEventListener('click', function (e) {
        e.preventDefault();
        if (!P.ls('cc_lead_email')) openEmailGate('locked');
      });
    });
  }

  function montarDms() {
    var list = porId('dmList');
    if (!list) return;
    var un = String(phone() || 'profile').replace(/^@/, '');
    setText('igdUser', un);
    var notes = porId('igdNotes');
    var lista = conversas();
    if (notes) {
      var NOTES = ['miss u 🖤', 'our secret 🤫', 'still up? 🌙', 'call me 🙈', 'thinking of u'];
      var nh = '<div class="igd-note"><div class="bb"><span>Your note</span></div><img src="' + fotoAlvo() + '" alt=""><div class="nn">Your note</div></div>';
      lista.slice(0, 4).forEach(function (c, i) {
        nh += '<div class="igd-note"><div class="bb"><span class="bl">' + NOTES[i % NOTES.length] + '</span></div><img class="seg-foto" src="' + fotoContato(c, i) + '" alt=""><div class="nn">' + primeiroNome(c) + '</div></div>';
      });
      notes.innerHTML = nh;
    }
    list.innerHTML = '';
    var PV = ['You: had such a good time last night 😊', 'sent a voice message · 0:47', 'can we talk later? 🙈', "don't tell anyone about this 🤫", 'You: still thinking about you', 'sent a photo', 'are you around tonight?', 'reacted 🔥 to your photo', '2 missed video calls · 01:12 am', 'delete this after you read 👀'];
    var TM = ['now', '2 min', '12 min', '48 min', '1h', '2h', '3h', 'yesterday', '1d', '2d'];
    var contacts = lista.slice(0, 10);
    var unreadN = Math.min(5, contacts.length);
    setText('igdBadge', String(unreadN));
    contacts.forEach(function (c, i) {
      var d = document.createElement('div');
      d.className = 'conv';
      var ur = i < unreadN;
      d.innerHTML = '<div class="cv-av' + (i === 1 || i === 4 ? ' ring' : '') + '"><img class="seg-foto" src="' + fotoContato(c, i) + '" alt="">' + ((i === 0 || i === 2 || i === 4 || i === 7) ? '<span class="cv-online"></span>' : '') + '</div>'
        + '<div class="cv-body"><div class="cv-name' + (ur ? ' ur' : '') + '">' + nomeContato(c) + '</div>'
        + '<div class="cv-prev' + (ur ? ' ur' : '') + '"><span class="bt">' + (c.preview || PV[i % PV.length]) + '</span> · ' + TM[i % TM.length] + '</div></div>'
        + '<div class="cv-right">' + (ur ? '<span class="cv-dot"></span>' : '') + '</div>';
      list.appendChild(d);
      setTimeout(function () { d.classList.add('vis'); }, 150 + i * 160);
    });
    setText('dmMore', '🔒 ' + Math.max(1, (parseInt(P.ls('cc_gram_dms') || '0', 10) || contacts.length) - contacts.length) + ' more conversations hidden');
  }

  function vnHtml(c) {
    var bars = '';
    for (var b = 0; b < 34; b++) bars += '<i style="height:' + (5 + Math.round(Math.abs(Math.sin(b * 1.7) * 13) + (b * 7) % 5)) + 'px"></i>';
    return '<div class="vn-wrap" id="vnBox"><div class="vn-k">🎤 Intercepted voice message · from ' + nomeCensurado(c) + ' · ' + hm(22, 5) + '</div>'
      + '<div class="vn"><div class="vn-av"><img class="seg-foto" src="' + fotoContato(c, 2) + '" alt=""><span>🎤</span></div>'
      + '<button class="vn-pl" id="vnPlay" aria-label="Locked" style="opacity:.5;pointer-events:none">🔒</button><div class="vn-w" id="vnWave">' + bars + '</div><span class="vn-t" id="vnT">0:41</span></div>'
      + '<div class="vn-lk on" id="vnLk"><b>🔒 Voice note locked</b><span>Unlock the full report to listen.</span></div></div>';
  }

  function montarWaCard() {
    var card = porId('waCard');
    if (!card) return;
    card.classList.add('hid');
    return;
    var who = gender() === 'male' ? 'his' : 'her';
    var lista = conversas();
    var MS = ['You: are you alone now? 😏', 'delete this after reading', '🎤 Voice message (0:41)', 'You: I miss you so much', '📷 Photo', 'can you call me later?'];
    var TM = [hm(1, 47), hm(23, 12), hm(22, 5), 'Yesterday', 'Yesterday', 'Tue'];
    var TG = [['del', 'Deleted'], ['ln', 'Late night'], ['sus', 'Suspicious'], ['del', 'Deleted'], null, ['ln', 'Late night']];
    var UB = [4, 2, 7, 0, 0, 1];
    var CHK = '<svg viewBox="0 0 18 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6l3 3 6-7.5"/><path d="M7 9l1 1 7-8.5"/></svg>';
    var rows = '';
    for (var i = 0; i < 6; i++) {
      var c = lista[i % Math.max(lista.length, 1)] || {};
      var nm = primeiroNome(c);
      var me = MS[i].indexOf('You:') === 0;
      rows += '<div class="wai-row" data-i="' + i + '"><div class="av"><img src="' + fotoContato(c, i) + '" alt="">'
        + (TG[i] && TG[i][0] === 'del' ? '<span class="bdg" style="background:#EA0038;color:#fff">🗑</span>' : '') + '</div>'
        + '<div class="bd"><div class="hd"><span class="nm">' + nm.slice(0, 3) + '<i>' + (nm.slice(3) || '•••') + '</i></span><span class="tm' + (UB[i] ? ' ur' : '') + '">' + TM[i] + '</span></div>'
        + '<div class="pv">' + (me ? CHK : '') + '<span class="tx">' + MS[i].replace('You: ', '') + '</span>' + (UB[i] ? '<span class="ub">' + UB[i] + '</span>' : '') + '</div>'
        + (TG[i] ? '<div class="tg"><span class="' + TG[i][0] + '">' + TG[i][1] + '</span></div>' : '') + '</div></div>';
    }
    var unread = UB.filter(Boolean).length;
    var waChats = 18 + (String(phone()).length * 3) % 23;
    card.innerHTML = '<div class="wai-top"><span class="mn"><svg viewBox="0 0 4 16" fill="currentColor"><circle cx="2" cy="2" r="1.5"/><circle cx="2" cy="8" r="1.5"/><circle cx="2" cy="14" r="1.5"/></svg></span>'
      + '<span class="ac"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'
      + '<span class="nw"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span></span></div>'
      + '<div class="wai-ttl">Chats</div>'
      + '<div class="wai-me"><img id="waCardAv" src="' + fotoAlvo() + '" onerror="this.src=\'' + WA_DEFAULT_AV + '\'"><div><div class="n">' + fmtPhone() + '</div><div class="s">● Session mirrored — ' + who + ' Instagram</div></div><span class="lk">🔒 LOCKED</span></div>'
      + '<div class="wai-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>Search</div>'
      + '<div class="wai-flt"><span class="on">All</span><span>Unread<b>' + unread + '</b></span><span>Favorites</span><span>Groups</span><span>+</span></div>'
      + '<div class="wai-note">Showing only conversations with <b>suspicious activity</b>. ' + (waChats * 7 + 113) + ' normal chats were filtered out.</div>'
      + rows + vnHtml(lista[2] || lista[0] || {}) + '<div class="wai-more">🔒 ' + Math.max(1, waChats - 6) + ' more suspicious chats hidden</div>';
    card.classList.remove('hid');
    var head = porId('waHead');
    if (head) head.style.display = '';
    card.querySelectorAll('.wai-row').forEach(function (r, i) {
      setTimeout(function () { r.classList.add('vis'); }, 200 + i * 160);
    });
    card.addEventListener('click', function () { if (!P.ls('cc_lead_email')) openEmailGate('locked'); });
    var box = porId('vnBox');
    if (box) box.addEventListener('click', function (e) { e.stopPropagation(); });
  }

  function montarPrivacidade(p, n) {
    var el = porId('prvCard');
    if (!el) return;
    if (!(p && p.is_private)) {
      el.classList.add('hid');
      return;
    }
    var rows = [
      ['Private account', 'Instagram bypassed — no follow request sent', '✓ BYPASSED'],
      ['Followers only', String(p.posts || 0) + ' posts + ' + (n.ph || 0) + ' photos from cloud backup recovered', '✓ RECOVERED'],
      ['List hidden', 'Following list rebuilt — ' + String(p.following || 0) + ' accounts mapped, ' + (n.dms || 0) + ' conversations reconstructed', '✓ REBUILT'],
      ['Close Friends', 'Story archive scanned — ' + (n.st || 0) + ' stories from the last 24h', '✓ CAPTURED']
    ];
    el.innerHTML = '<div class="prv-h"><span class="ic">🔓</span><div><b>Private Instagram — bypassed</b><small>' + (gender() === 'male' ? 'He' : 'She') + ' locked things down. Here\'s what we got past.</small></div></div>'
      + rows.map(function (r) {
        return '<div class="prv-r"><span class="a">' + r[0] + '</span><span class="t">' + r[1] + '</span><span class="s">' + r[2] + '</span></div>';
      }).join('');
    el.classList.remove('hid');
  }

  function montarCloseFriends(lista, n) {
    var cfList = porId('cfList');
    if (!cfList) return;
    var cf = lista.length > 8 ? lista.slice(4, 9) : lista.slice(0, 5);
    var CFA = ['42m', '1h', '3h', '5h', '9h'];
    var IMG = gender() === 'female'
      ? ['men1', 'men2', 'men3', 'men4', 'men5', 'men6', 'men7', 'men8']
      : ['1mulher', '2mulher', '3mulher', '4mulher', '5mulher', '6mulher', '7mulher', '8mulher'];
    var sd = seedAlvo();
    cfList.innerHTML = cf.map(function (c, i) {
      return '<div class="cf" data-i="' + i + '"><div class="cf-r"><img class="seg-foto" src="' + fotoContato(c, i + 4) + '" onerror="this.src=\'' + WA_DEFAULT_AV + '\'"></div><div class="cf-n">' + primeiroNome(c) + '</div><div class="cf-t">' + CFA[i] + '</div></div>';
    }).join('');
    cfList.querySelectorAll('.cf').forEach(function (el) {
      el.onclick = function () {
        var i = +el.getAttribute('data-i');
        var c = cf[i] || {};
        var av = porId('stvAv');
        if (av) { av.src = fotoContato(c, i + 4); av.classList.toggle('seg-foto', !!(perfil() && perfil().is_private)); }
        setText('stvName', nomeCensurado(c));
        setText('stvAgo', CFA[i]);
        var img = porId('stvImg');
        if (img) img.src = '/instagram-en/imagens/' + IMG[(i + sd) % IMG.length] + '.jpg';
        setText('stvTxt', 'Only shared with Close Friends — ' + fmtPhone() + ' watched it ' + (2 + i) + ' times.');
        var bars = porId('stvBars');
        if (bars) {
          var nBars = 2 + (i % 3);
          bars.innerHTML = new Array(nBars + 1).join('<span><i></i></span>');
          var b = bars.querySelector('i');
          if (b) {
            b.style.transition = 'none';
            b.style.width = '0';
            requestAnimationFrame(function () {
              b.style.transition = 'width 1.6s linear';
              b.style.width = '100%';
            });
          }
        }
        var view = porId('stView');
        if (view) view.classList.add('on');
      };
    });
  }

  function montarGaleria() {
    var grid = porId('phGrid');
    if (!grid) return;
    var B = '/instagram-en/imagens/';
    var men = ['men1.jpg', 'men2.jpg', 'men3.jpg', 'men4.jpg', 'men5.jpg', 'men6.jpg', 'men7.jpg', 'men8.jpg'];
    var women = ['1mulher.jpg', '2mulher.jpg', '3mulher.jpg', '4mulher.jpg', '5mulher.jpg', '6mulher.jpg', '7mulher.jpg', '8mulher.jpg', '9mulher.jpg', '10mulher.jpg'];
    var scenes = ['motel.png', 'motel3.jpg', 'motel5.jpg', 'car1.png', 'car2.png'];
    function shuf(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i];
        a[i] = a[j];
        a[j] = t;
      }
      return a;
    }
    var ppl = shuf(gender() === 'female' ? men : women).slice(0, 6);
    var sc = shuf(scenes).slice(0, 3);
    var fotos = [ppl[0], ppl[1], sc[0], ppl[2], ppl[3], sc[1], ppl[4], sc[2], ppl[5]].map(function (f) { return B + f; });
    var lista = conversas();
    var n = counts();
    var vids = Math.max(3, Math.round(n.ph / 6));
    setText('galCount', n.ph + ' photos · ' + vids + ' videos · found in ' + (gender() === 'male' ? 'his' : 'her') + ' private archive');
    var galPriv = porId('galPriv');
    if (galPriv) galPriv.style.display = perfil().is_private ? '' : 'none';
    var TM = ['2:14 AM', '11:52 PM', '1:07 AM', 'Yesterday', '3:41 AM', 'Sat 1:38 AM', 'Fri 10:16 PM', 'Yesterday', 'Tue 1:55 AM'];
    var TY = [{ f: 'dm', c: 0, x: 1 }, { f: 'del', v: '0:23', x: 1 }, { f: 'vo' }, { f: 'dm', c: 1, x: 1 }, { f: 'del' }, { f: 'vo', v: '0:41', x: 1 }, { f: 'dm', c: 2 }, { f: 'del', x: 1 }, { f: 'vo', x: 1 }];
    var items = fotos.map(function (src, i) {
      var t = TY[i] || { f: 'dm' };
      return { src: src, f: t.f, c: lista[t.c], v: t.v, x: t.x, tm: TM[i] };
    });
    function tag(it) {
      if (it.f === 'del') return '<span class="tg del">🗑 Deleted</span>';
      if (it.f === 'vo') return '<span class="tg vo">👁 View once</span>';
      var c = it.c;
      if (!c) return '<span class="tg">📤 Sent in DM</span>';
      return '<span class="tg"><img class="seg-foto" src="' + fotoContato(c, 0) + '" onerror="this.remove()">→ ' + nomeCensurado(c) + '</span>';
    }
    function render(f) {
      var list = f === 'all' ? items : items.filter(function (it) { return it.f === f; });
      var rest = f === 'all' ? Math.max(0, n.ph + vids - list.length) : Math.max(2, Math.round((n.ph + vids) / (f === 'dm' ? 3 : f === 'del' ? 4 : 6)) - list.length);
      grid.innerHTML = '';
      list.forEach(function (it, i) {
        var c = document.createElement('div');
        c.className = 'ph-cell' + (it.x ? ' x' : '');
        c.setAttribute('data-k', String(items.indexOf(it)));
        var last = i === list.length - 1 && rest > 0;
        c.innerHTML = '<img src="' + it.src + '" onerror="this.style.display=\'none\'">'
          + (last ? '<div class="more">+' + rest + '<small>more</small></div>' : '<span class="ph-lk">🔒</span>' + tag(it) + (it.v ? '<span class="vd">🎥 ' + it.v + '</span>' : '') + '<span class="tm">' + it.tm + '</span>' + (it.x ? '<span class="fl">🔞</span>' : ''));
        grid.appendChild(c);
        setTimeout(function () { c.classList.add('vis'); }, (f === 'all' ? 1400 : 60) + i * 90);
      });
      grid.style.setProperty('--gh', grid.offsetHeight + 'px');
      grid.classList.remove('gscan');
      void grid.offsetWidth;
      grid.classList.add('gscan');
    }
    render('all');
    document.querySelectorAll('#galTabs span').forEach(function (t) {
      t.onclick = function () {
        document.querySelectorAll('#galTabs span').forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        render(t.getAttribute('data-f'));
      };
    });
    if (!grid._phv) {
      grid._phv = 1;
      grid.addEventListener('click', function (e) {
        var cell = e.target.closest && e.target.closest('.ph-cell');
        if (!cell) return;
        if (!P.ls('cc_lead_email')) { openEmailGate('locked'); return; }
        if (cell.querySelector('.more')) { window.focusPlan(); return; }
        var it = items[+cell.getAttribute('data-k')];
        if (!it) return;
        var ca = it.f === 'dm' && it.c ? it.c : null;
        var av = porId('phvAv');
        if (av) { av.src = ca ? fotoContato(ca, 0) : fotoAlvo(); av.classList.toggle('seg-foto', !!(ca && perfil() && perfil().is_private)); }
        setText('phvName', it.f === 'dm' && ca ? fmtPhone() + ' → ' + nomeCensurado(ca) : fmtPhone());
        setText('phvAgo', it.tm);
        var tg = porId('phvTag');
        if (tg) { tg.className = 'cfb' + (it.f === 'del' ? ' del' : ''); tg.textContent = it.f === 'del' ? 'Deleted' : it.f === 'vo' ? 'View once' : 'Sent in DM'; }
        var img = porId('phvImg');
        if (img) img.src = it.src;
        var kind = it.v ? 'video (' + it.v + ')' : 'photo';
        setText('phvT', it.f === 'del' ? 'Deleted ' + kind + ' — recovered' : it.f === 'vo' ? 'View-once ' + kind + ' — captured' : 'Private ' + kind + ' sent in DM');
        setText('phvTxt', it.f === 'del' ? 'This ' + kind + ' was deleted right after sending. We recovered it from the archive.'
          : it.f === 'vo' ? 'Meant to disappear after one view. Our scan saved a copy before it vanished.'
          : 'Sent privately to ' + (ca ? nomeCensurado(ca) : 'someone') + ' at ' + it.tm + '.' + (it.x ? ' Flagged as intimate content.' : ''));
        var view = porId('phView');
        if (view) view.classList.add('on');
      });
    }
    var go = porId('phvGo');
    if (go) go.onclick = function () { window.GS.closePhoto(); setTimeout(function () { window.focusPlan(); }, 250); };
  }

  function bootPlanos() {
    if (!phone()) { ir('alvo'); return; }
    salvarPasso('planos');
    carregarPerfil().then(function () {
      var of = porId('ofTarget');
      if (of) of.innerHTML = '<img class="av" src="' + fotoAlvo() + '" alt=""><div class="tx"><b>' + fmtPhone() + '</b><br>Instagram account</div>';
      if (P.ls('cc_lead_nome')) setText('ctaName', P.ls('cc_lead_nome') + ', your report is ready.');
      setText('ctaSocial', (2800 + Math.floor(Math.random() * 1200)).toLocaleString('en-US') + ' people unlocked their report this week');
      preencherLtm();
      carrosselLtm();
      startTimer();
      var res = porId('p-res');
      if (res) res.style.opacity = '1';
      setTimeout(function () { if (porId('ctaCard')) porId('ctaCard').classList.add('vis'); }, 150);
      armarEmailGate();
      ligarPlanos();
      armExit();
      startToasts();
      startLiveToasts();
      checkTimerUrgent();
      startPersonalizedSocial();
    });
  }

  function preencherLtm() {
    var p = perfil();
    document.querySelectorAll('.ltm-dyn-av').forEach(function (e) { e.src = fotoAlvo(); });
    document.querySelectorAll('.ltm-dyn-name').forEach(function (e) { e.textContent = p.full_name || p.name || 'Target profile'; });
    document.querySelectorAll('.ltm-dyn-user').forEach(function (e) { e.textContent = fmtPhone(); });
  }

  function carrosselLtm() {
    var rail = porId('ltmRail'), dots = document.querySelectorAll('#ltmDots i');
    if (!rail || !dots.length) return;
    var N = dots.length, paused = false, idx = 0, timer;
    function stepW() { var it = rail.querySelector('.ltm-item'); return it ? it.offsetWidth + 16 : 278; }
    function setDots(i) { Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle('on', k === i); }); }
    rail.addEventListener('scroll', function () { idx = Math.round(rail.scrollLeft / stepW()); setDots(Math.min(idx, N - 1)); }, { passive: true });
    function tick() { if (paused) return; idx = (idx + 1) % N; rail.scrollTo({ left: idx * stepW(), behavior: 'smooth' }); }
    function stop() { paused = true; clearInterval(timer); }
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) { rail.addEventListener(ev, stop, { passive: true }); });
    timer = setInterval(tick, 3800);
  }

  function startTimer() {
    var end = parseInt(P.ls('cc_gram_offer_end') || '0', 10);
    if (!end || end < Date.now()) {
      end = Date.now() + 10 * 60 * 1000;
      P.setLs('cc_gram_offer_end', String(end));
    }
    (function tick() {
      var diff = Math.max(0, end - Date.now());
      var m = Math.floor(diff / 60000), s = Math.floor((diff % 60000) / 1000);
      var str = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      setText('ctaTime', str);
      setText('plTime', str);
      if (diff > 0) setTimeout(tick, 500);
    })();
  }

  function armExit() {
    if (armExit.on) return;
    armExit.on = true;
    try { history.pushState({ br: 1 }, '', location.href); } catch (e) {}
    function mark() {
      if (armExit.saw) return;
      armExit.saw = true;
      P.setLs('cc_gram_price_seen', '1');
    }
    if (P.ls('cc_gram_price_seen') === '1') armExit.saw = true;
    var b = porId('ctaBtn');
    if (b && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio >= 0.25) {
            mark();
            try { io.disconnect(); } catch (e2) {}
          }
        });
      }, { threshold: [0.25, 0.5] });
      io.observe(b);
    }
    setTimeout(mark, 25000);
  }

  function ligarPlanos() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-plan]');
      if (!a) return;
      if (a.id === 'mainCta' || a.id === 'stickyContinue') return;
      e.preventDefault();
      closeM('exitOv');
      closeM('brOv');
      escolherPlano(a.getAttribute('data-plan'));
    });
    try { history.pushState({ br: 1 }, '', location.href); } catch (e) {}
    window.addEventListener('popstate', function () {
      try { history.pushState({ br: 1 }, '', location.href); } catch (e2) {}
      if (!P.ls('cc_gram_price_seen')) {
        openM('exitOv');
        setText('exUser', fmtPhone());
        var n0 = counts();
        var lost = porId('exLost');
        if (lost) lost.innerHTML = '🔒 <b>' + n0.dms + ' conversations</b> and <b>' + n0.del + ' deleted messages</b> will be hidden again.';
      } else {
        openM('brOv');
        setText('brUser', fmtPhone());
        var n = counts();
        setText('brDms', n.dms);
        setText('brDel', n.del);
        setText('brPh', n.ph);
      }
    });
  }

  function bootUpsell() {
    if (P.organico()) document.documentElement.classList.add('organic');
    else document.documentElement.classList.add('paid');
    var overlay = porId('loadingOverlay');
    var main = porId('mainPage');
    var bar = porId('progressBar');
    var steps = document.querySelectorAll('.loading-step');
    if (main) main.classList.add('hidden-content');
    var TOTAL_MS = 8000, TICK = 160, n = 0, cur = -1;
    var loadingMinDone = false, priceReady = false, revealed = false;
    function revelar() {
      if (revealed || !loadingMinDone || !priceReady) return;
      revealed = true;
      if (overlay) overlay.classList.add('fade-out');
      if (main) { main.classList.remove('hidden-content'); main.classList.add('reveal-content'); main.style.display = ''; }
      setTimeout(function () { if (overlay) overlay.style.display = 'none'; }, 500);
    }
    function applyCustomer() {
      try { localStorage.setItem('cc_gram_upsell_customer', '1'); } catch (e) {}
      document.documentElement.classList.add('upsell-customer');
      var produto = '';
      var marca = document.querySelector('.unlock-sub b');
      if (marca) produto = String(marca.textContent || '').trim();
      if (!produto) produto = 'this add-on';
      var mainCta = porId('mainCta');
      if (mainCta) mainCta.textContent = '✅ Yes — Add ' + produto + ' to My Report';
      var stickyCta = porId('stickyContinue');
      if (stickyCta) stickyCta.textContent = 'Add ' + produto;
      var declineEl = porId('declineCta');
      if (declineEl) declineEl.style.display = 'block';
      var payEl = porId('payLoading');
      if (payEl) {
        var payText = payEl.querySelector('.pay-text');
        if (payText) payText.textContent = 'Adding ' + produto + ' to your report…';
      }
    }
    var tm = setInterval(function () {
      n = Math.min(n + (100 * TICK / TOTAL_MS), 100);
      var pct = Math.round(n);
      if (bar) bar.style.width = pct + '%';
      setText('progressPct', pct + '%');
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
        for (var j = 0; j < steps.length; j++) {
          steps[j].classList.remove('active');
          steps[j].classList.add('done');
          var ic2 = steps[j].querySelector('.step-icon');
          if (ic2) { ic2.classList.remove('pending'); ic2.classList.add('check'); ic2.textContent = '✓'; }
        }
        setTimeout(function () {
          loadingMinDone = true;
          revelar();
        }, 450);
      }
    }, TICK);
    (function modoCliente() {
      var email = P.qs('email') || P.qs('e') || P.ls('cc_lead_email') || '';
      var ppayId = P.qs('ppayId') || P.qs('ppayid') || '';
      if (P.ls('cc_gram_upsell_customer') === '1' || (window.CCUpsellCliente && window.CCUpsellCliente.ehModoCliente && window.CCUpsellCliente.ehModoCliente('cc_gram_upsell_customer'))) { applyCustomer(); priceReady = true; revelar(); return; }
      if (!email && !ppayId) { priceReady = true; revelar(); return; }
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
              revelar();
              return;
            }
            if (d && d.mode === 'review' && !d.pending) {
              settled = true;
              priceReady = true;
              revelar();
              return;
            }
            if (Date.now() - started < 90000) setTimeout(consultar, 1500);
            else { settled = true; priceReady = true; revelar(); }
          })
          .catch(function () {
            if (settled) return;
            if (Date.now() - started < 90000) setTimeout(consultar, 1500);
            else { settled = true; priceReady = true; revelar(); }
          });
      }
      consultar();
      setTimeout(function () { if (!priceReady) { priceReady = true; revelar(); } }, 15000);
    })();
    setText('year', String(new Date().getFullYear()));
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
      if (lo) { lo.classList.add('on'); lo.style.display = 'flex'; }
      var steps = document.querySelectorAll('#paySteps li');
      var idx = 0;
      var iv = setInterval(function () {
        if (idx > 0 && steps[idx - 1]) {
          steps[idx - 1].classList.remove('active');
          steps[idx - 1].classList.add('done');
          steps[idx - 1].textContent = '✓ ' + steps[idx - 1].textContent.replace(/^[\u25CF\u2713]\s*/, '');
        }
        if (idx < steps.length) steps[idx].classList.add('active');
        else {
          clearInterval(iv);
          if (window.proceedToCheckout) window.proceedToCheckout();
        }
        idx += 1;
      }, 2200);
    }, true);
    var decline = porId('declineCta');
    if (decline) {
      decline.addEventListener('click', function (ev) {
        ev.preventDefault();
        var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
          ? window.CCUpsellCliente.recusaCompraAgora('cc_gram_upsell_customer')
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
          next = nUp >= 7 ? BASE + '/upsell/thankyou/' : BASE + '/upsell/up' + (nUp + 1) + '/';
        }
        P.ir(next);
      });
    }
  }

  function bootThankyou() {
    setText('current-year', String(new Date().getFullYear()));
    var animatedElements = document.querySelectorAll('.step, .testimonial, .warning-box');
    for (var i = 0; i < animatedElements.length; i++) {
      animatedElements[i].style.animationDelay = (i * 0.15) + 's';
      animatedElements[i].classList.add('fade-in-up');
    }
  }

  P.setLs('cc_gram_step_at', String(Date.now()));
  buscarGeo();

  if (page === 'index') bootIndex();
  if (page === 'alvo') bootAlvo();
  if (page === 'pentest') bootPentest();
  if (page === 'instagram') bootInstagram();
  if (page === 'relatorio') renderRelatorio();
  if (page === 'planos') bootPlanos();
  if (page === 'upsell') bootUpsell();
  if (page === 'thankyou') bootThankyou();
  if (page === 'backredirect') P.ir(BASE + '/planos.html');

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (porId('m3') && porId('m3').classList.contains('on')) window.GS.go();
    else if (porId('emailGate') && porId('emailGate').classList.contains('on')) window.GS.submitEmail();
  });
})();
