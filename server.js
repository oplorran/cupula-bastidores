'use strict';

require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const { migrate } = require('./src/db/migrate');
const { semearCatalogo } = require('./src/catalogo/seed');
const { funilPorHost, prefixoDoFunil, entradaDoHost, caminhoInternoDoHost } = require('./src/catalogo/store');
const { montarRotas } = require('./src/http/rotas');
const { montarRotasAdmin } = require('./src/http/rotas-admin');
const { catchUpPurchases } = require('./src/perfectpay/webhook');
const emailScheduler = require('./src/email/scheduler');
const sinaisCron = require('./src/membros/sinais-cron');

const app = express();
const PORT = Number(process.env.PORT || 3080);
const PUBLIC = path.join(__dirname, 'public');

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.SESSION_SECRET || 'cupula-catalogo'));

montarRotas(app);
montarRotasAdmin(app);

app.use(async (req, res, next) => {
  try {
    const funil = await funilPorHost(req.headers.host);
    if (!funil) return next();
    if (req.path.startsWith('/api/') || req.path.startsWith('/afiliados') || req.path.startsWith('/admin') || req.path.startsWith('/js/') || req.path.startsWith('/shared/') || req.path.startsWith('/css/') || req.path.startsWith('/credits/') || req.path.startsWith('/credits-en/')) {
      return next();
    }
    const prefix = prefixoDoFunil(funil);
    if (req.path === '/' || req.path === '') {
      const dest = (await entradaDoHost(funil)) + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '');
      return res.redirect(dest);
    }
    if (funil.id === 'cash-club-en' && (req.path === '/app' || req.path === '/app/')) {
      const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect('/app/inicio' + q);
    }
    if (funil.id === 'cash-club-pt' && (req.path === '/app' || req.path === '/app/')) {
      const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect('/cash-club-pt/app/inicio' + q);
    }
    if (req.path === prefix || req.path.startsWith(prefix + '/')) {
      return next();
    }
    const interno = await caminhoInternoDoHost(funil, req.path);
    const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    req.url = interno + q;
    return next();
  } catch (err) {
    return next(err);
  }
});

const semCache = (res, filePath) => {
  if (!/\.(?:js|css|html)$/i.test(filePath)) return;
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
};
app.use('/js', express.static(path.join(PUBLIC, 'js'), { setHeaders: semCache }));
app.use('/shared', express.static(path.join(PUBLIC, 'shared'), { setHeaders: semCache }));
app.use('/afiliados', express.static(path.join(PUBLIC, 'afiliados'), { setHeaders: semCache }));
app.use('/admin', express.static(path.join(PUBLIC, 'admin'), { setHeaders: semCache }));
app.use('/css', express.static(path.join(PUBLIC, 'css'), { setHeaders: semCache }));
app.use('/whatsapp-en', express.static(path.join(PUBLIC, 'funis/whatsapp-en'), { setHeaders: semCache }));
app.use('/instagram-en', express.static(path.join(PUBLIC, 'funis/instagram-en'), { setHeaders: semCache }));
app.use('/vireon-en', express.static(path.join(PUBLIC, 'funis/vireon-en'), { setHeaders: semCache }));
app.use('/credits/upsell', express.static(path.join(PUBLIC, 'funis/credits-en/upsell'), { setHeaders: semCache }));
app.use('/credits-en', express.static(path.join(PUBLIC, 'funis/credits-en'), { setHeaders: semCache }));
app.get(['/cash-club-en', '/cash-club-en/'], (req, res) => {
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  res.redirect('/cash-club-en/pv11/index.html' + q);
});
app.get(['/cash-club-en/hotwt/:step', '/cash-club-en/hotwt/:step/'], (req, res) => {
  const passo = String(req.params.step || '').toLowerCase();
  const arquivo = ['up1', 'up2', 'up3', 'up3a'].includes(passo) ? passo : 'up1';
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  if (!req.path.endsWith('/')) {
    return res.redirect('/cash-club-en/hotwt/' + arquivo + '/' + q);
  }
  res.sendFile(path.join(PUBLIC, 'funis/cash-club-en/hotwt', arquivo, 'index.html'));
});
app.get(['/cash-club-en/r', '/cash-club-en/r/'], (_req, res) => {
  res.sendFile(path.join(PUBLIC, 'funis/cash-club-en/r/index.html'));
});
function servirArquivoFunil(arquivo) {
  return (_req, res) => {
    res.sendFile(path.join(PUBLIC, 'funis/cash-club-en', arquivo));
  };
}
function servirArquivoFunilPt(arquivo) {
  return (_req, res) => {
    res.sendFile(path.join(PUBLIC, 'funis/cash-club-pt', arquivo));
  };
}
app.get(['/pv11', '/pv11/', '/cash-club-en/pv11', '/cash-club-en/pv11/'], servirArquivoFunil('pv11/index.html'));
app.get(['/pv11/trading', '/pv11/trading.html', '/cash-club-en/pv11/trading'], servirArquivoFunil('pv11/trading.html'));
app.get(['/pv11/vsl', '/pv11/vsl.html', '/cash-club-en/pv11/vsl'], servirArquivoFunil('pv11/vsl.html'));
app.get(['/pv11/withdraw', '/pv11/withdraw.html', '/cash-club-en/pv11/withdraw'], servirArquivoFunil('pv11/withdraw.html'));
['up1', 'up2', 'up3'].forEach((passo) => {
  app.get(['/pay/' + passo, '/pay/' + passo + '/', '/cash-club-en/pay/' + passo], servirArquivoFunil('pay/' + passo + '/index.html'));
});
app.get(['/r', '/r/', '/cash-club-en/r'], servirArquivoFunil('r/index.html'));
app.get(['/back', '/back/', '/cash-club-en/back'], servirArquivoFunil('back.html'));
app.get(['/app/sw.js', '/cash-club-en/app/sw.js'], (_req, res) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Service-Worker-Allowed', '/app/');
  res.type('application/javascript');
  res.sendFile(path.join(PUBLIC, 'funis/cash-club-en/sw.js'));
});
app.get('/cash-club-en/sw.js', (_req, res) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Service-Worker-Allowed', '/cash-club-en/');
  res.type('application/javascript');
  res.sendFile(path.join(PUBLIC, 'funis/cash-club-en/sw.js'));
});
function manifestCashClub(producao) {
  return {
    name: 'Cash Club',
    short_name: 'Cash Club',
    description: 'Your AI trading app: lessons, accelerator and signals.',
    id: producao ? '/app/inicio' : '/cash-club-en/app/inicio.html',
    start_url: producao ? '/app/inicio' : '/cash-club-en/app/inicio.html',
    scope: producao ? '/app/' : '/cash-club-en/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#090909',
    theme_color: '#090909',
    lang: 'en',
    icons: [
      { src: '/cash-club-en/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/cash-club-en/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/cash-club-en/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
app.get(['/app/manifest.webmanifest', '/cash-club-en/app/manifest.webmanifest'], (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.type('application/manifest+json');
  res.json(manifestCashClub(true));
});
app.get('/cash-club-en/manifest.webmanifest', (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.type('application/manifest+json');
  res.json(manifestCashClub(false));
});
['login', 'inicio', 'trade', 'perfil', 'ranking', 'accelerator'].forEach((nome) => {
  app.get(['/app/' + nome + '.html', '/app/' + nome], (req, res, next) => {
    if (req.path.startsWith('/cash-club-en')) return next();
    res.sendFile(path.join(PUBLIC, 'funis/cash-club-en/app', nome + '.html'));
  });
});
app.get(['/cash-club-en/app', '/cash-club-en/app/'], (req, res) => {
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  const caminho = String(req.originalUrl || '').split('?')[0];
  const dest = (caminho === '/app' || caminho === '/app/')
    ? '/app/inicio'
    : '/cash-club-en/app/login.html';
  res.redirect(dest + q);
});
['login', 'inicio', 'trade', 'perfil', 'ranking', 'accelerator'].forEach((nome) => {
  app.get(['/cash-club-en/app/' + nome, '/cash-club-en/app/' + nome + '/'], (_req, res) => {
    res.sendFile(path.join(PUBLIC, 'funis/cash-club-en/app', nome + '.html'));
  });
});
app.use('/cash-club-en', express.static(path.join(PUBLIC, 'funis/cash-club-en'), { setHeaders: semCache }));

/* ── Cash Club PT (funil irmão) ── */
app.get(['/cash-club-pt', '/cash-club-pt/'], (req, res) => {
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  res.redirect('/cash-club-pt/pv11/index.html' + q);
});
app.get(['/cash-club-pt/hotwt/:step', '/cash-club-pt/hotwt/:step/'], (req, res) => {
  const passo = String(req.params.step || '').toLowerCase();
  const arquivo = ['up1', 'up2', 'up3', 'up3a'].includes(passo) ? passo : 'up1';
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  if (!req.path.endsWith('/')) {
    return res.redirect('/cash-club-pt/hotwt/' + arquivo + '/' + q);
  }
  res.sendFile(path.join(PUBLIC, 'funis/cash-club-pt/hotwt', arquivo, 'index.html'));
});
app.get(['/cash-club-pt/pv11', '/cash-club-pt/pv11/'], servirArquivoFunilPt('pv11/index.html'));
app.get(['/cash-club-pt/pv11/trading', '/cash-club-pt/pv11/trading.html'], servirArquivoFunilPt('pv11/trading.html'));
app.get(['/cash-club-pt/pv11/vsl', '/cash-club-pt/pv11/vsl.html'], servirArquivoFunilPt('pv11/vsl.html'));
app.get(['/cash-club-pt/pv11/withdraw', '/cash-club-pt/pv11/withdraw.html'], servirArquivoFunilPt('pv11/withdraw.html'));
['up1', 'up2', 'up3'].forEach((passo) => {
  app.get(['/cash-club-pt/pay/' + passo, '/cash-club-pt/pay/' + passo + '/'], servirArquivoFunilPt('pay/' + passo + '/index.html'));
});
app.get(['/cash-club-pt/r', '/cash-club-pt/r/'], servirArquivoFunilPt('r/index.html'));
app.get(['/cash-club-pt/back', '/cash-club-pt/back/'], servirArquivoFunilPt('back.html'));
app.get(['/cash-club-pt/app/sw.js'], (_req, res) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Service-Worker-Allowed', '/cash-club-pt/');
  res.type('application/javascript');
  res.sendFile(path.join(PUBLIC, 'funis/cash-club-pt/sw.js'));
});
app.get('/cash-club-pt/sw.js', (_req, res) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Service-Worker-Allowed', '/cash-club-pt/');
  res.type('application/javascript');
  res.sendFile(path.join(PUBLIC, 'funis/cash-club-pt/sw.js'));
});
app.get('/cash-club-pt/manifest.webmanifest', (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.type('application/manifest+json');
  res.json(manifestCashClubPt(false));
});
function manifestCashClubPt(producao) {
  return {
    name: 'Cash Club',
    short_name: 'Cash Club',
    description: 'Seu app de trading com IA: aulas, acelerador e sinais.',
    id: producao ? '/cash-club-pt/app/inicio' : '/cash-club-pt/app/inicio.html',
    start_url: producao ? '/cash-club-pt/app/inicio' : '/cash-club-pt/app/inicio.html',
    scope: producao ? '/cash-club-pt/app/' : '/cash-club-pt/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#090909',
    theme_color: '#090909',
    lang: 'pt-BR',
    icons: [
      { src: '/cash-club-pt/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/cash-club-pt/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/cash-club-pt/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
app.get(['/cash-club-pt/app/manifest.webmanifest'], (_req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.type('application/manifest+json');
  res.json(manifestCashClubPt(true));
});
app.get(['/cash-club-pt/app', '/cash-club-pt/app/'], (req, res) => {
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  res.redirect('/cash-club-pt/app/inicio' + q);
});
['login', 'inicio', 'trade', 'perfil', 'ranking', 'accelerator'].forEach((nome) => {
  app.get(['/cash-club-pt/app/' + nome + '.html', '/cash-club-pt/app/' + nome, '/cash-club-pt/app/' + nome + '/'], (_req, res) => {
    res.sendFile(path.join(PUBLIC, 'funis/cash-club-pt/app', nome + '.html'));
  });
});
app.use('/cash-club-pt', express.static(path.join(PUBLIC, 'funis/cash-club-pt'), { setHeaders: semCache }));

app.get('/', (_req, res) => {
  res.redirect('/afiliados');
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'erro_interno' });
});

async function iniciar() {
  await migrate();
  await semearCatalogo();
  setTimeout(() => {
    catchUpPurchases().catch((err) => console.error('catch-up', err.message));
  }, 20_000);
  setInterval(() => {
    catchUpPurchases().catch((err) => console.error('catch-up', err.message));
  }, 5 * 60 * 1000);
  emailScheduler.start();
  sinaisCron.start();
  app.listen(PORT, () => {
    console.log(`cupula-catalogo em http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  iniciar().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { app, iniciar, PUBLIC };
