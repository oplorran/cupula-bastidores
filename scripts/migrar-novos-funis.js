'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = 'c:\\Users\\herme\\cupula\\guardnest-app';
const PUB = path.join(ROOT, 'public', 'funis');

function mkdir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function write(file, contents) {
  mkdir(path.dirname(file));
  fs.writeFileSync(file, contents);
}

function copy(from, to) {
  mkdir(path.dirname(to));
  fs.copyFileSync(from, to);
}

function head({ title, css, app, checkout, membro, extra }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>${title}</title>
${(css || []).map((h) => `<link rel="stylesheet" href="${h}">`).join('\n')}
<script src="/js/jornada.js"></script>
<script src="/js/pixel.js"></script>
<script src="/js/funil.js"></script>
${checkout ? '<script src="/js/checkout.js"></script>' : ''}
${membro ? '<script src="/js/membro.js"></script>' : ''}
${app ? `<script src="${app}" defer></script>` : ''}
${extra || ''}
</head>`;
}

function peleHead(base, title, page, checkout) {
  return `${head({
    title,
    css: [`${base}/nv.css`, `${base}/pele.css`],
    app: `${base}/js/app.js`,
    checkout,
  })}
<body data-page="${page}" data-base="${base}">`;
}

function gerarPele(opts) {
  const dest = path.join(PUB, opts.pasta);
  const src = path.join(SRC, 'backend', 'public', 'aff', opts.fonte, 'en');
  mkdir(dest);
  copy(path.join(src, 'nv.css'), path.join(dest, 'nv.css'));
  for (let i = 1; i <= 7; i += 1) {
    const css = path.join(src, 'upsell', `up${i}`, `upsell1-styles.css`);
    const alt = path.join(src, 'upsell', `up${i}`, `upsell2-styles.css`);
    const alt3 = path.join(src, 'upsell', `up${i}`, `upsell3-styles.css`);
    const escolhido = [css, alt, alt3].find((f) => fs.existsSync(f));
    if (escolhido) copy(escolhido, path.join(dest, 'upsell', `up${i}`, 'pagina.css'));
  }
  const ty = path.join(src, 'upsell', 'thankyou', 'thankyou-styles.css');
  if (fs.existsSync(ty)) copy(ty, path.join(dest, 'upsell', 'thankyou', 'pagina.css'));

  write(path.join(dest, 'pele.css'), `
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#F6F6FA;color:#15151F}
.wrap{max-width:440px;margin:0 auto;padding:24px 16px 48px}
.card{background:#fff;border-radius:20px;padding:20px;box-shadow:0 10px 30px rgba(20,20,40,.08);margin-bottom:14px}
.btn{display:block;width:100%;border:0;border-radius:14px;padding:16px;font-weight:800;background:linear-gradient(135deg,#c850c0,#ff6b6b);color:#fff;cursor:pointer}
.muted{color:#666;font-size:14px}
input{width:100%;padding:14px;border-radius:12px;border:1px solid #ddd;font-size:16px;box-sizing:border-box}
.choice{display:flex;gap:8px;margin:12px 0}
.choice button{flex:1;padding:14px;border-radius:12px;border:1px solid #ddd;background:#fff;font-weight:700}
.choice button.on{border-color:#c850c0;background:#fff4fc}
`);

  const scanNome = opts.canal === 'whatsapp' ? 'their WhatsApp' : 'their Instagram';
  const alvoCampo = opts.canal === 'whatsapp'
    ? '<label class="muted">Phone number</label><input id="alvo" inputmode="tel" placeholder="+1 555 0100">'
    : '<label class="muted">Instagram username</label><input id="alvo" placeholder="username.example" autocomplete="off">';

  write(path.join(dest, 'index.html'), `${peleHead(opts.base, 'LoveTrack AI — Discover The Truth', 'index')}
<div class="ps" id="presell">
  <div class="ps-glow a"></div><div class="ps-glow b"></div>
  <div class="ps-brand">LoveTrack AI</div>
  <h1 class="ps-h">Is your partner hiding something?</h1>
  <p class="ps-sub">${opts.canal === 'whatsapp' ? 'Read their WhatsApp messages, voice notes and deleted chats — using only their phone number.' : 'See their deleted messages, hidden photos and secret chats — in about 60 seconds.'}</p>
  <button class="ps-btn" id="startBtn" type="button">Start Free Scan</button>
  <div class="ps-ok">No app · No password · 100% anonymous</div>
</div>
</body></html>`);

  write(path.join(dest, 'alvo.html'), `${peleHead(opts.base, 'LoveTrack AI — Target', 'alvo')}
<div class="wrap"><div class="card">
  <h1>Who are you going to check?</h1>
  <div class="choice"><button type="button" data-gender="female">A woman</button><button type="button" data-gender="male">A man</button></div>
  ${alvoCampo}
  <p class="muted" id="erro" hidden>Fill this in to continue.</p>
  <button class="btn" id="alvoBtn" type="button" style="margin-top:14px">Confirm and scan</button>
</div></div>
</body></html>`);

  write(path.join(dest, 'pentest.html'), `${peleHead(opts.base, 'LoveTrack AI — Scanning', 'pentest')}
<div class="wrap"><div class="card">
  <h1>Signal triangulated</h1>
  <p class="muted" id="alvoNome">Locating ${scanNome}…</p>
  <p id="pct">0%</p>
  <div style="height:10px;background:#eee;border-radius:99px"><div id="bar" style="height:10px;width:0;background:#c850c0;border-radius:99px"></div></div>
</div></div>
</body></html>`);

  write(path.join(dest, 'instagram.html'), `${peleHead(opts.base, 'LoveTrack AI — Live scan', 'scan')}
<div class="wrap"><div class="card">
  <h1>LIVE SCAN</h1>
  <p class="muted" id="alvoNome">Recovering deleted chats, photos and location…</p>
  <ul id="scanList"><li>Deleted messages</li><li>Hidden photos</li><li>Recent locations</li></ul>
  <button class="btn" id="scanBtn" type="button">Open partial report</button>
</div></div>
</body></html>`);

  write(path.join(dest, 'relatorio.html'), `${peleHead(opts.base, 'LoveTrack AI — Report', 'relatorio')}
<div class="wrap"><div class="card">
  <h1>Partial report</h1>
  <p class="muted" id="alvoNome"></p>
  <p>Infidelity risk: <b>87%</b></p>
  <p class="muted">Deleted messages and hidden media stay locked until you unlock the full report.</p>
  <label class="muted">Name</label><input id="leadNome" placeholder="Your name">
  <label class="muted">E-mail</label><input id="leadEmail" type="email" placeholder="you@email.com">
  <p class="muted" id="erro" hidden>Enter a valid e-mail.</p>
  <button class="btn" id="leadBtn" type="button" style="margin-top:14px">See my plans — $47</button>
</div></div>
</body></html>`);

  write(path.join(dest, 'planos.html'), `${peleHead(opts.base, 'LoveTrack AI — Plans', 'planos', true)}
<div class="wrap"><div class="card">
  <h1>Your report is ready</h1>
  <p class="muted" id="alvoNome"></p>
  <p style="font-size:48px;font-weight:900;margin:8px 0">$47</p>
  <p class="muted">Lifetime access · 60-day guarantee</p>
  <button class="btn" id="ctaBtn" type="button" data-checkout data-plan="${opts.planoFront}">Unlock full access — $47</button>
</div>
<p class="muted" style="text-align:center"><a href="${opts.base}/backredirect.html" id="sairOferta">No thanks</a></p>
</div>
</body></html>`);

  write(path.join(dest, 'backredirect.html'), `${peleHead(opts.base, 'LoveTrack AI — Last chance', 'backredirect', true)}
<div class="wrap"><div class="card">
  <h1>Wait — keep the scan for $${opts.precoBack}</h1>
  <p class="muted">Quick scan access, one-time payment.</p>
  <button class="btn" type="button" data-checkout data-plan="${opts.planoBack}">Unlock for $${opts.precoBack}</button>
</div></div>
</body></html>`);

  const ups = [
    'Message Vault', '360 Tracker', 'VIP Access', 'Invisible Mode', 'Live Radar', 'Multi-Profile', 'AI Analyst',
  ];
  ups.forEach((nome, idx) => {
    const n = idx + 1;
    const next = n >= 7 ? `${opts.base}/upsell/thankyou/` : `${opts.base}/upsell/up${n + 1}/`;
    write(path.join(dest, 'upsell', `up${n}`, 'index.html'), `${head({
      title: `LoveTrack AI — ${nome}`,
      css: [`${opts.base}/upsell/up${n}/pagina.css`, `${opts.base}/pele.css`],
      app: `${opts.base}/js/app.js`,
      checkout: true,
    })}
<body data-page="upsell" data-base="${opts.base}">
<div class="wrap"><div class="card">
  <h1>${nome}</h1>
  <p class="muted">Optional add-on. You can skip and keep the main access.</p>
  <button class="btn" type="button" data-checkout data-plan="up${n}">Add ${nome}</button>
  <p style="text-align:center;margin-top:12px"><a class="decline" id="declineCta" href="${next}">No thanks</a></p>
</div></div>
</body></html>`);
  });

  write(path.join(dest, 'upsell', 'thankyou', 'index.html'), `${head({
    title: 'LoveTrack AI — Access ready',
    css: [`${opts.base}/upsell/thankyou/pagina.css`, `${opts.base}/pele.css`],
    app: `${opts.base}/js/app.js`,
  })}
<body data-page="thankyou" data-base="${opts.base}">
<div class="wrap"><div class="card">
  <h1>Thank you</h1>
  <p>Your LoveTrack access is ready. The full report is tied to the e-mail you entered.</p>
  <p class="muted" id="alvoNome"></p>
</div></div>
</body></html>`);

  write(path.join(dest, 'js', 'app.js'), `(function () {
  'use strict';
  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';
  var base = document.body.getAttribute('data-base') || '';
  var canal = ${JSON.stringify(opts.canal)};

  var chaveAlvo = canal === 'whatsapp' ? 'cc_zap_alvo' : 'cc_gram_alvo';
  function alvo() { return P.ls(chaveAlvo) || P.qs(canal === 'whatsapp' ? 'phone' : 'username') || ''; }
  function mostrarAlvo() {
    var el = document.getElementById('alvoNome');
    if (el && alvo()) el.textContent = alvo();
  }
  mostrarAlvo();

  if (page === 'index') {
    document.getElementById('startBtn').addEventListener('click', function () { P.ir(base + '/alvo.html'); });
  }
  if (page === 'alvo') {
    var gender = '';
    document.querySelectorAll('[data-gender]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        gender = btn.getAttribute('data-gender');
        document.querySelectorAll('[data-gender]').forEach(function (b) { b.classList.toggle('on', b === btn); });
      });
    });
    document.getElementById('alvoBtn').addEventListener('click', function () {
      var valor = document.getElementById('alvo').value.trim();
      if (!gender || !valor) { document.getElementById('erro').hidden = false; return; }
      P.setLs('cc_pele_gender', gender);
      var api = canal === 'whatsapp'
        ? '/api/consulta/whatsapp?phone=' + encodeURIComponent(valor)
        : '/api/consulta/instagram?username=' + encodeURIComponent(valor.replace(/^@/, ''));
      fetch(api).then(function (r) { return r.json(); }).then(function (perfil) {
        P.setLs(chaveAlvo, canal === 'whatsapp' ? (perfil.phone || valor) : ('@' + (perfil.username || valor)));
        P.ir(base + '/pentest.html');
      });
    });
  }
  if (page === 'pentest') {
    var n = 0;
    var t = setInterval(function () {
      n += 8;
      if (n > 100) n = 100;
      document.getElementById('pct').textContent = n + '%';
      document.getElementById('bar').style.width = n + '%';
      if (n >= 100) { clearInterval(t); P.ir(base + '/instagram.html'); }
    }, 180);
  }
  if (page === 'scan') {
    document.getElementById('scanBtn').addEventListener('click', function () { P.ir(base + '/relatorio.html'); });
  }
  if (page === 'relatorio') {
    document.getElementById('leadBtn').addEventListener('click', function () {
      var email = document.getElementById('leadEmail').value.trim();
      var nome = document.getElementById('leadNome').value.trim();
      if (!P.emailOk(email)) { document.getElementById('erro').hidden = false; return; }
      P.setLs('cc_lead_email', email);
      P.lead({ email: email, nome: nome, telefone: canal === 'whatsapp' ? alvo() : '' });
      P.ir(base + '/planos.html');
    });
  }
})();`);
}

function gerarVireon() {
  const dest = path.join(PUB, 'vireon-en');
  mkdir(dest);
  write(path.join(dest, 'funil.css'), `
:root{--moss:#2a9d6f;--ink:#1a1a1a;--muted:#555}
*{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;background:#fff;color:var(--ink)}
.wrap{max-width:440px;margin:0 auto;padding:28px 20px 48px}
.badge{display:inline-flex;border:1px solid var(--moss);background:#e8f5ee;color:#1f7a56;border-radius:999px;padding:6px 12px;font-size:11px;font-weight:800}
h1{font-size:24px;line-height:1.2} p{color:var(--muted);line-height:1.5}
.btn{display:block;width:100%;border:0;border-radius:12px;padding:16px;background:var(--moss);color:#fff;font-weight:800;cursor:pointer;text-align:center;text-decoration:none}
.card{border:1px solid #eee;border-radius:20px;padding:18px;margin:12px 0}
.opt{display:block;width:100%;text-align:left;margin:8px 0;padding:14px;border-radius:12px;border:1px solid #ddd;background:#fff;font-weight:600;cursor:pointer}
.opt.on{border-color:var(--moss);background:#e8f5ee}
.nav{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}
.nav a{padding:8px 10px;border-radius:10px;background:#f4f4f4;color:#1a1a1a;text-decoration:none;font-size:13px;font-weight:700}
input{width:100%;padding:14px;border:1px solid #ddd;border-radius:12px;font-size:16px}
`);

  const app = '/vireon-en/js/app.js';
  write(path.join(dest, 'index.html'), `${head({ title: 'Vireon Protocol', css: ['/vireon-en/funil.css'], app })}
<body data-page="home"><div class="wrap">
  <div class="badge">For men who don't respond like they used to</div>
  <p>Dr Michael Thompson</p>
  <h1>Find out in 60 seconds why your erections aren't hard anymore… and how to get them back in 7 days</h1>
  <p>No Viagra, no expensive pills, just <b>3 ingredients</b> you already have in your kitchen.</p>
  <a class="btn" href="/vireon-en/quiz.html">I want my firmness back →</a>
</div></body></html>`);

  write(path.join(dest, 'quiz.html'), `${head({ title: 'Vireon — Quiz', css: ['/vireon-en/funil.css'], app })}
<body data-page="quiz"><div class="wrap">
  <p class="badge" id="passo">Question 1</p>
  <h1 id="titulo">How old are you?</h1>
  <p id="ajuda">This calibrates your first dose.</p>
  <div id="opcoes"></div>
  <button class="btn" id="quizNext" type="button">Continue</button>
</div></body></html>`);

  write(path.join(dest, 'offer.html'), `${head({ title: 'Vireon — Offer', css: ['/vireon-en/funil.css'], app, checkout: true })}
<body data-page="offer"><div class="wrap">
  <h1>Your protocol is ready</h1>
  <div class="card"><h2>Complete — $23</h2><p>Protocol + 8 bonuses</p><button class="btn" type="button" data-checkout data-plan="complete">Get Complete</button></div>
  <div class="card"><h2>Essential — $14.90</h2><p>The 7-day protocol</p><button class="btn" type="button" data-checkout data-plan="essential">Get Essential</button></div>
</div></body></html>`);

  write(path.join(dest, 'backredirect.html'), `${head({ title: 'Vireon — Rescue', css: ['/vireon-en/funil.css'], app, checkout: true })}
<body data-page="backredirect"><div class="wrap">
  <h1>Keep Complete for $11.90</h1>
  <p>This rescue offer stays open for a few minutes.</p>
  <button class="btn" type="button" data-checkout data-plan="discount">Claim $11.90</button>
  <p><a href="/vireon-en/offer.html">Back to the full offer</a></p>
</div></body></html>`);

  const ups = [
    ['7-Day Accelerator', 47],
    ['Actor Manual', 64.49],
    ['+7 cm Protocol', 60.31],
    ['365 Maintenance', 74.33],
    ['Testosterone Support', 92.93],
    ['Intimacy Plan', 116.19],
    ['VIP Access', 148.74],
  ];
  ups.forEach((item, idx) => {
    const n = idx + 1;
    const next = n >= 7 ? '/vireon-en/thanks.html' : `/vireon-en/up${n + 1}.html`;
    write(path.join(dest, `up${n}.html`), `${head({ title: 'Vireon — ' + item[0], css: ['/vireon-en/funil.css'], app, checkout: true })}
<body data-page="upsell"><div class="wrap">
  <h1>${item[0]}</h1>
  <p>Optional add-on. Displayed price $${item[1]}.</p>
  <button class="btn" type="button" data-checkout data-plan="up${n}">Add this upgrade</button>
  <p><a class="decline" id="declineCta" href="${next}">No thanks</a></p>
</div></body></html>`);
  });

  write(path.join(dest, 'thanks.html'), `${head({ title: 'Vireon — Thank you', css: ['/vireon-en/funil.css'], app })}
<body data-page="thanks"><div class="wrap">
  <h1>Purchase confirmed</h1>
  <p>Use the same e-mail from checkout to open your protocol.</p>
  <a class="btn" href="/vireon-en/login.html">Access now</a>
</div></body></html>`);

  write(path.join(dest, 'login.html'), `${head({ title: 'Vireon — Sign in', css: ['/vireon-en/funil.css'], app, membro: true })}
<body data-page="login"><div class="wrap">
  <h1>Sign in</h1>
  <p>Enter the e-mail used on the approved purchase.</p>
  <input id="email" type="email" placeholder="you@email.com">
  <p id="erro" hidden></p>
  <button class="btn" id="loginBtn" type="button" style="margin-top:12px">Open my protocol</button>
</div></body></html>`);

  const membros = [
    ['start/index.html', 'home', 'Home'],
    ['start/trick.html', 'trick', 'Trick'],
    ['start/programs.html', 'programs', 'Programs'],
    ['start/discover.html', 'discover', 'Discover'],
    ['start/progress.html', 'progress', 'Progress'],
    ['start/profile.html', 'profile', 'Profile'],
  ];
  membros.forEach((m) => {
    write(path.join(dest, m[0]), `${head({ title: 'Vireon — ' + m[2], css: ['/vireon-en/funil.css'], app, membro: true })}
<body data-page="${m[1]}" data-membro="1"><div class="wrap">
  <div class="nav">
    <a href="/vireon-en/start/">Home</a><a href="/vireon-en/start/trick.html">Trick</a>
    <a href="/vireon-en/start/programs.html">Programs</a><a href="/vireon-en/start/discover.html">Discover</a>
    <a href="/vireon-en/start/progress.html">Progress</a><a href="/vireon-en/start/profile.html">Profile</a>
  </div>
  <h1>${m[2]}</h1>
  <div id="painel">Loading…</div>
</div></body></html>`);
  });

  write(path.join(dest, 'js', 'app.js'), `(function () {
  'use strict';
  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';
  var perguntas = [
    { t: 'How old are you?', h: 'This calibrates your first dose.', o: ['25 - 35 years', '36 - 50 years', '51 - 65 years', '65+ years'] },
    { t: 'Which of these problems describes your current situation?', h: 'Your symptoms tell us which complementary ingredient you need.', o: ['I lose my erection before finishing', "I don't have the firmness I used to", 'I notice reduced size or girth', 'Less desire than before'] },
    { t: 'How long have you been noticing these changes?', h: 'This helps us calculate the strength of your first dose.', o: ['Less than 6 months', '6 months to 2 years', '2 to 5 years', 'More than 5 years'] },
    { t: 'Do you have baking soda at home?', h: 'It is the main ingredient of your protocol.', o: ['Yes, I have some at home', 'No, but I can get it easily'] },
    { t: 'Do you have a fresh lemon or lemon juice at home?', h: 'Lemon activates the alkaline reaction.', o: ['Yes', 'No, but I can buy some'] },
    { t: 'Do you have ginger, cinnamon or pepper at home?', h: 'One of them is your third ingredient.', o: ['Yes, I have at least one', "I'm not sure"] },
    { t: 'Are you allergic to any natural spice?', h: 'We need to know this to adapt your formula safely.', o: ['No, no allergies', 'Yes, I am allergic'] },
    { t: 'What is your main goal?', h: 'This calibrates the strength of your formula.', o: ['Get hard, lasting erections back', 'Increase penis size', 'Last longer in bed', 'All of the above'] }
  ];
  if (page === 'quiz') {
    var i = 0, escolha = '';
    function render() {
      var q = perguntas[i];
      document.getElementById('passo').textContent = 'Question ' + (i + 1) + ' of ' + perguntas.length;
      document.getElementById('titulo').textContent = q.t;
      document.getElementById('ajuda').textContent = q.h;
      document.getElementById('opcoes').innerHTML = q.o.map(function (op) { return '<button class="opt" type="button">' + op + '</button>'; }).join('');
      escolha = '';
      document.querySelectorAll('.opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          escolha = btn.textContent;
          document.querySelectorAll('.opt').forEach(function (b) { b.classList.toggle('on', b === btn); });
        });
      });
    }
    document.getElementById('quizNext').addEventListener('click', function () {
      if (!escolha) return;
      i += 1;
      if (i >= perguntas.length) P.ir('/vireon-en/offer.html');
      else render();
    });
    render();
  }
  if (page === 'offer') {
    history.pushState({ offer: 1 }, '', location.href);
    window.addEventListener('popstate', function () { P.ir('/vireon-en/backredirect.html'); });
  }
  if (page === 'login') {
    document.getElementById('loginBtn').addEventListener('click', function () {
      var email = document.getElementById('email').value.trim();
      window.CCMembro.entrar(email).then(function (r) {
        if (!r.ok) { var e = document.getElementById('erro'); e.hidden = false; e.textContent = r.body.error || 'Acesso recusado.'; return; }
        P.ir('/vireon-en/start/');
      });
    });
  }
  if (document.body.getAttribute('data-membro')) {
    window.CCMembro.exigir().then(function (eu) {
      if (!eu) return;
      return window.CCMembro.conteudo().then(function (r) {
        var c = r.body || {};
        var painel = document.getElementById('painel');
        if (page === 'home') {
          painel.innerHTML = '<div class="card"><b>' + (c.protocolo && c.protocolo.titulo) + '</b><p>' + ((c.protocolo && c.protocolo.passos) || []).join('<br>') + '</p><a class="btn" href="/vireon-en/start/programs.html">Start day 1</a></div>';
        } else if (page === 'trick') {
          painel.innerHTML = (c.trick || []).map(function (item) { return '<div class="card"><b>' + item.titulo + '</b><p>' + item.texto + '</p></div>'; }).join('');
        } else if (page === 'programs') {
          var prog = (c.programas || [])[0] || { dias: [] };
          painel.innerHTML = '<p>' + (prog.nome || '') + '</p>' + (prog.dias || []).map(function (d) { return '<div class="card"><b>' + d.titulo + '</b><p>' + d.texto + '</p></div>'; }).join('');
        } else if (page === 'discover') {
          painel.innerHTML = (c.discover || []).map(function (item) { return '<div class="card"><b>' + item.titulo + '</b><p>' + item.texto + '</p></div>'; }).join('');
        } else if (page === 'progress') {
          painel.innerHTML = '<div class="card"><p>Signed in as ' + eu.email + '</p><p>Protocol progress starts at day 1.</p></div>';
        } else if (page === 'profile') {
          painel.innerHTML = '<div class="card"><p>' + eu.email + '</p><p>Plan active after approved purchase.</p></div>';
        }
      });
    });
  }
})();`);
}

function gerarCashClub() {
  const dest = path.join(PUB, 'cash-club-en');
  mkdir(dest);
  write(path.join(dest, 'funil.css'), `
:root{--bg:#090909;--card:#111;--line:#303030;--acc:#a8ff16;--txt:#fff;--muted:#888}
*{box-sizing:border-box} body{margin:0;font-family:Poppins,system-ui,sans-serif;background:var(--bg);color:var(--txt)}
.wrap{max-width:420px;margin:0 auto;padding:24px 16px 48px}
.card{background:rgba(17,17,17,.92);border:1px solid var(--line);border-radius:30px;padding:24px;text-align:center}
h1{font-size:23px} p{color:#ccc;line-height:1.45}
.btn{display:block;width:100%;border:0;border-radius:18px;padding:14px;background:var(--acc);color:#111;font-weight:800;cursor:pointer;text-decoration:none;text-align:center}
.muted{color:var(--muted);font-size:13px}
.saldo{color:var(--acc);font-weight:800;font-size:28px}
input{width:100%;padding:14px;border-radius:16px;border:1px solid var(--line);background:#1b1b1d;color:#fff;font-size:16px}
.nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.nav a{color:#111;background:var(--acc);text-decoration:none;border-radius:999px;padding:6px 10px;font-size:12px;font-weight:800}
.item{background:#111;border:1px solid var(--line);border-radius:20px;padding:14px;margin:10px 0;text-align:left}
`);

  const app = '/cash-club-en/js/app.js';
  write(path.join(dest, 'pv11', 'index.html'), `${head({ title: 'AI Program', css: ['/cash-club-en/funil.css'], app })}
<body data-page="pv11"><div class="wrap">
  <p class="muted">Balance</p><div class="saldo">$200.00</div>
  <div class="card" style="margin-top:24px">
    <h1>Congratulations!</h1>
    <p>You just won <b style="color:#a8ff16">1 free license</b> of the official AI from GPT, Microsoft and Google.</p>
    <p>Take it — you already earned <b style="color:#a8ff16">$200.00</b>!</p>
    <p class="muted">Activate the AI and multiply your balance in 60 seconds.</p>
    <button class="btn" id="startBtn" type="button">START NOW</button>
  </div>
</div></body></html>`);

  write(path.join(dest, 'pv11', 'trading.html'), `${head({ title: 'AI Program — Trading', css: ['/cash-club-en/funil.css'], app })}
<body data-page="trading"><div class="wrap">
  <p class="muted">Live session</p><div class="saldo" id="saldo">$200.00</div>
  <div class="card">
    <h1>Syncing 3 AIs</h1>
    <p id="status">Choose a mode to start the session.</p>
    <button class="btn" data-modo="conservador" type="button">Conservative</button>
    <button class="btn" data-modo="recomendado" type="button" style="margin-top:8px">Recommended</button>
    <button class="btn" data-modo="maximo" type="button" style="margin-top:8px">Maximum</button>
  </div>
  <div class="card" id="emailBox" hidden style="margin-top:16px">
    <p>To withdraw your balance, watch the 4-minute video.</p>
    <input id="email" type="email" placeholder="Your e-mail">
    <button class="btn" id="ativarBtn" type="button" style="margin-top:10px">ACTIVATE ACCOUNT</button>
  </div>
</div></body></html>`);

  write(path.join(dest, 'pv11', 'vsl.html'), `${head({ title: 'AI Program — Activate', css: ['/cash-club-en/funil.css'], app, checkout: true })}
<body data-page="vsl"><div class="wrap">
  <p class="muted">Balance expires soon</p><div class="saldo">$248.00</div>
  <div class="card">
    <h1>Watch this before you withdraw</h1>
    <p>The AI session is ready. Activate the account to keep the balance.</p>
    <p class="saldo">$29.90</p>
    <button class="btn" type="button" data-checkout data-plan="complete">ACTIVATE ACCOUNT</button>
  </div>
</div></body></html>`);

  write(path.join(dest, 'back.html'), `${head({ title: 'Cash Club — Verification', css: ['/cash-club-en/funil.css'], app, checkout: true })}
<body data-page="back"><div class="wrap"><div class="card">
  <h1>Your verification is still open</h1>
  <p>Finish activation to keep the session balance.</p>
  <button class="btn" type="button" data-checkout data-plan="complete">Complete activation — $29.90</button>
</div></div></body></html>`);

  [['up1', 'Premium', 37], ['up2', 'AI Multiplier', 24.9], ['up3', 'Lifetime access', 27]].forEach((item, idx) => {
    const n = idx + 1;
    const next = n >= 3 ? '/cash-club-en/app/login.html' : `/cash-club-en/pay/up${n + 1}/`;
    write(path.join(dest, 'pay', item[0], 'index.html'), `${head({ title: 'Cash Club — ' + item[1], css: ['/cash-club-en/funil.css'], app, checkout: true })}
<body data-page="upsell"><div class="wrap"><div class="card">
  <h1>${item[1]}</h1>
  <p class="saldo">$${item[2]}</p>
  <button class="btn" type="button" data-checkout data-plan="${item[0]}">Add ${item[1]}</button>
  <p><a class="decline" id="declineCta" href="${next}">No thanks</a></p>
</div></div></body></html>`);
  });

  write(path.join(dest, 'app', 'login.html'), `${head({ title: 'Cash Club — Login', css: ['/cash-club-en/funil.css'], app, membro: true })}
<body data-page="login"><div class="wrap"><div class="card">
  <h1>Member login</h1>
  <p>Use the e-mail from the approved checkout.</p>
  <input id="email" type="email" placeholder="you@email.com">
  <p id="erro" hidden></p>
  <button class="btn" id="loginBtn" type="button" style="margin-top:12px">Enter</button>
</div></div></body></html>`);

  [
    ['inicio.html', 'inicio', 'You are in'],
    ['trade.html', 'trade', 'Trade'],
    ['ranking.html', 'ranking', 'Ranking'],
    ['accelerator.html', 'accelerator', 'Accelerator'],
    ['perfil.html', 'perfil', 'Profile'],
  ].forEach((m) => {
    write(path.join(dest, 'app', m[0]), `${head({ title: 'Cash Club — ' + m[2], css: ['/cash-club-en/funil.css'], app, membro: true, checkout: m[1] === 'perfil' })}
<body data-page="${m[1]}" data-membro="1"><div class="wrap">
  <div class="nav">
    <a href="/cash-club-en/app/inicio.html">Home</a>
    <a href="/cash-club-en/app/trade.html">Trade</a>
    <a href="/cash-club-en/app/ranking.html">Ranking</a>
    <a href="/cash-club-en/app/accelerator.html">Accelerator</a>
    <a href="/cash-club-en/app/perfil.html">Profile</a>
  </div>
  <h1>${m[2]}</h1>
  <div id="painel">Loading…</div>
</div></body></html>`);
  });

  write(path.join(dest, 'js', 'app.js'), `(function () {
  'use strict';
  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';
  if (page === 'pv11') {
    document.getElementById('startBtn').addEventListener('click', function () { P.ir('/cash-club-en/pv11/trading.html'); });
  }
  if (page === 'trading') {
    document.querySelectorAll('[data-modo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById('status').textContent = 'Session running in ' + btn.getAttribute('data-modo') + ' mode…';
        var n = 200;
        var t = setInterval(function () {
          n += 8;
          document.getElementById('saldo').textContent = '$' + n.toFixed(2);
          if (n >= 248) { clearInterval(t); document.getElementById('emailBox').hidden = false; }
        }, 180);
      });
    });
    document.getElementById('ativarBtn').addEventListener('click', function () {
      var email = document.getElementById('email').value.trim();
      if (!P.emailOk(email)) return;
      P.setLs('cc_lead_email', email);
      P.lead({ email: email });
      P.ir('/cash-club-en/pv11/vsl.html');
    });
  }
  if (page === 'vsl') {
    history.pushState({ vsl: 1 }, '', location.href);
    window.addEventListener('popstate', function () { P.ir('/cash-club-en/back.html'); });
  }
  if (page === 'login') {
    var salvo = P.ls('cc_lead_email');
    if (salvo) document.getElementById('email').value = salvo;
    document.getElementById('loginBtn').addEventListener('click', function () {
      window.CCMembro.entrar(document.getElementById('email').value.trim()).then(function (r) {
        if (!r.ok) { var e = document.getElementById('erro'); e.hidden = false; e.textContent = r.body.error || 'Acesso recusado.'; return; }
        P.ir('/cash-club-en/app/inicio.html');
      });
    });
  }
  if (document.body.getAttribute('data-membro')) {
    window.CCMembro.exigir().then(function (eu) {
      if (!eu) return;
      return window.CCMembro.conteudo().then(function (r) {
        var c = r.body || {};
        var painel = document.getElementById('painel');
        if (page === 'inicio') {
          painel.innerHTML = (c.aulas || []).map(function (a) { return '<div class="item"><b>' + a.titulo + '</b><p class="muted">' + a.texto + '</p></div>'; }).join('');
        } else if (page === 'trade') {
          painel.innerHTML = (c.sinais || []).map(function (s) { return '<div class="item"><b>' + s.ticker + '</b> ' + s.direcao + ' · ' + s.prazo + '<p class="muted">' + s.nome + ' · ' + s.confianca + '%</p></div>'; }).join('');
        } else if (page === 'ranking') {
          painel.innerHTML = (c.ranking || []).map(function (u) { return '<div class="item"><b>' + u.nome + '</b><p class="muted">$' + u.valor + '</p></div>'; }).join('');
        } else if (page === 'accelerator') {
          var a = c.acelerador || {};
          painel.innerHTML = '<div class="item"><p>Goal $' + a.meta + '</p><p class="muted">' + a.meses + ' · capital $' + a.capital + '</p></div>';
        } else if (page === 'perfil') {
          painel.innerHTML = '<div class="item"><p>' + eu.email + '</p><p class="muted">' + (eu.vip ? 'VIP active' : 'Standard') + '</p>' +
            (eu.vip ? '' : '<button class="btn" type="button" data-checkout data-plan="vip">Activate VIP — $67</button>') + '</div>';
        }
      });
    });
  }
})();`);
}

gerarPele({
  pasta: 'instagram-en/gram',
  fonte: 'lovetrack-gram',
  base: '/instagram-en/gram',
  canal: 'instagram',
  planoFront: 'basic',
  planoBack: 'backredirect',
  precoBack: '39',
});
gerarPele({
  pasta: 'whatsapp-en/zap',
  fonte: 'lovetrack-zap',
  base: '/whatsapp-en/zap',
  canal: 'whatsapp',
  planoFront: 'complete',
  planoBack: 'basic',
  precoBack: '37',
});
gerarVireon();
require('./restaurar-layout-vireon.js');
require('./restaurar-layout-cashclub.js');
console.log('Peles e funis novos gerados.');
