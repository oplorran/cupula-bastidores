'use strict';

const fs = require('fs');
const path = require('path');

const ORIG = path.resolve(__dirname, '../../guardnest-app/csc/out');
const DEST = path.resolve(__dirname, '../public/funis/cash-club-en');

const PAGINAS = [
  { src: 'pv11/index.html', dest: 'pv11/index.html', page: 'pv11', checkout: false },
  { src: 'pv11/trading/index.html', dest: 'pv11/trading.html', page: 'trading', checkout: false },
  { src: 'pv11/withdraw/index.html', dest: 'pv11/withdraw.html', page: 'withdraw', checkout: false },
  { src: 'pv11/vsl/index.html', dest: 'pv11/vsl.html', page: 'vsl', checkout: false },
  { src: 'hotwt/up1/index.html', dest: 'hotwt/up1/index.html', page: 'hotwt', checkout: false },
  { src: 'hotwt/up2/index.html', dest: 'hotwt/up2/index.html', page: 'hotwt', checkout: false },
  { src: 'hotwt/up3/index.html', dest: 'hotwt/up3/index.html', page: 'hotwt', checkout: false },
  { src: 'hotwt/up3a/index.html', dest: 'hotwt/up3a/index.html', page: 'hotwt', checkout: false },
  { src: 'back/index.html', dest: 'back.html', page: 'back', checkout: true },
  { src: 'pay/up1/index.html', dest: 'pay/up1/index.html', page: 'upsell', checkout: true, up: 1 },
  { src: 'pay/up2/index.html', dest: 'pay/up2/index.html', page: 'upsell', checkout: true, up: 2 },
  { src: 'pay/up3/index.html', dest: 'pay/up3/index.html', page: 'upsell', checkout: true, up: 3 },
  { src: 'app/login/index.html', dest: 'app/login.html', page: 'login', checkout: false, membro: true },
  { src: 'app/inicio/index.html', dest: 'app/inicio.html', page: 'inicio', checkout: false, membro: true },
  { src: 'app/trade/index.html', dest: 'app/trade.html', page: 'trade', checkout: false, membro: true },
  { src: 'app/ranking/index.html', dest: 'app/ranking.html', page: 'ranking', checkout: false, membro: true },
  { src: 'app/accelerator/index.html', dest: 'app/accelerator.html', page: 'accelerator', checkout: false, membro: true },
  { src: 'app/perfil/index.html', dest: 'app/perfil.html', page: 'perfil', checkout: true, membro: true },
];

function ler(rel) {
  return fs.readFileSync(path.join(ORIG, rel), 'utf8');
}

function gravar(rel, html) {
  const dest = path.join(DEST, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}

function copiarDir(rel) {
  const src = path.join(ORIG, rel);
  const dest = path.join(DEST, rel);
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  fs.readdirSync(src, { withFileTypes: true }).forEach((item) => {
    const de = path.join(src, item.name);
    const para = path.join(dest, item.name);
    if (item.isDirectory()) copiarDir(path.join(rel, item.name));
    else fs.copyFileSync(de, para);
  });
}

function copiarArquivo(rel) {
  const src = path.join(ORIG, rel);
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(DEST, { recursive: true });
  fs.copyFileSync(src, path.join(DEST, rel));
}

function tituloDe(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : 'Cash Club';
}

function htmlClass(html) {
  const m = html.match(/<html[^>]*class="([^"]*)"/i);
  return m ? m[1] : 'h-full antialiased';
}

function reescreverCaminhos(html) {
  let out = html;
  out = out.replace(/\/csc\/_next\//g, '/cash-club-en/_next/');
  out = out.replace(/\/csc\/depoimentos\//g, '/cash-club-en/depoimentos/');
  out = out.replace(/\/csc\/icons\//g, '/cash-club-en/icons/');
  out = out.replace(/\/csc\/logo-total\.png/g, '/cash-club-en/logo-total.png');
  out = out.replace(/\/csc\/logo-mark\.png/g, '/cash-club-en/logo-mark.png');
  out = out.replace(/\/csc\/logo-cash-club\.png/g, '/cash-club-en/logo-cash-club.png');
  out = out.replace(/\/csc\/og-cash-club\.png/g, '/cash-club-en/og-cash-club.png');
  out = out.replace(/\/csc\/favicon\.ico/g, '/cash-club-en/favicon.ico');
  out = out.replace(/\/csc\/manifest\.webmanifest/g, '/cash-club-en/manifest.webmanifest');
  out = out.replace(/href="\/csc\/pv11\/trading\/?"/g, 'href="/cash-club-en/pv11/trading.html"');
  out = out.replace(/href="\/csc\/pv11\/vsl\/?"/g, 'href="/cash-club-en/pv11/vsl.html"');
  out = out.replace(/href="\/csc\/pv11\/withdraw\/?"/g, 'href="/cash-club-en/pv11/withdraw.html"');
  out = out.replace(/href="\/csc\/pv11\/?"/g, 'href="/cash-club-en/pv11/index.html"');
  out = out.replace(/href="\/csc\/back\/?"/g, 'href="/cash-club-en/back.html"');
  out = out.replace(/href="\/csc\/pay\/up1\/?"/g, 'href="/cash-club-en/pay/up1/"');
  out = out.replace(/href="\/csc\/pay\/up2\/?"/g, 'href="/cash-club-en/pay/up2/"');
  out = out.replace(/href="\/csc\/pay\/up3\/?"/g, 'href="/cash-club-en/pay/up3/"');
  out = out.replace(/href="\/csc\/app\/login\/?"/g, 'href="/cash-club-en/app/login.html"');
  out = out.replace(/href="\/csc\/app\/inicio\/?"/g, 'href="/cash-club-en/app/inicio.html"');
  out = out.replace(/href="\/csc\/app\/trade\/?"/g, 'href="/cash-club-en/app/trade.html"');
  out = out.replace(/href="\/csc\/app\/ranking\/?"/g, 'href="/cash-club-en/app/ranking.html"');
  out = out.replace(/href="\/csc\/app\/accelerator\/?"/g, 'href="/cash-club-en/app/accelerator.html"');
  out = out.replace(/href="\/csc\/app\/perfil\/?"/g, 'href="/cash-club-en/app/perfil.html"');
  out = out.replace(/href="\/csc\/app\/?"/g, 'href="/cash-club-en/app/inicio.html"');
  return out;
}

function limparScripts(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '');
}

function extrairHeadUtil(html) {
  const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || '';
  const limpo = limparScripts(head);
  const partes = [];
  const re = /<meta\b[^>]*>|<link\b(?:[^>"']|"[^"]*"|'[^']*')*>|<style\b[\s\S]*?<\/style>/gi;
  let m;
  while ((m = re.exec(limpo))) {
    const tag = m[0];
    if (/^<meta/i.test(tag)) {
      if (/charset|viewport|robots|description|theme-color|application-name/i.test(tag)) partes.push(tag);
    } else if (/^<link/i.test(tag)) {
      if (/stylesheet|icon|preload/i.test(tag) && !/facebook|googletagmanager|google-analytics|as="script"|as='script'/i.test(tag)) {
        partes.push(tag);
      }
    } else {
      partes.push(tag);
    }
  }
  return partes.join('\n');
}

function extrairBody(html) {
  const m = html.match(/<body([^>]*)>([\s\S]*)<\/body>/i);
  if (!m) return { attrs: '', body: '' };
  return { attrs: m[1] || '', body: m[2] || '' };
}

function classeBody(attrs) {
  const m = String(attrs).match(/class\s*=\s*["']([^"']*)["']/i);
  return m ? m[1] : 'min-h-full';
}

function ajustarPagina(html, pagina) {
  let out = html;
  out = out.replace(/<div hidden="">[\s\S]*?<\/div>/, '');
  if (pagina.page === 'vsl') {
    out = out.replace(
      /<div class="relative aspect-video w-full overflow-hidden rounded-\[20px\] border border-\[#303030\] bg-\[#0d0d0d\]"><\/div>/,
      '<div class="relative aspect-video w-full overflow-hidden rounded-[20px] border border-[#303030] bg-[#0d0d0d]"><vturb-smartplayer id="vid-6aeff6bb1822ce9617291427" style="display:block;margin:0 auto;width:100%"><div class="vturb-player-placeholder" style="position:relative;width:100%;padding:56.25% 0 0;z-index:0;background-color:#000"></div></vturb-smartplayer></div>'
    );
    out = out.replace(
      /<button([^>]*?)>([\s\S]*?Keep watching[\s\S]*?)<\/button>/i,
      '<button$1 id="vslCta">$2</button>'
    );
  }
  if (pagina.page === 'back') {
    out = out.replace(
      /<button([^>]*class="[^"]*mc-cta[^"]*"[^>]*)>/i,
      '<button$1 id="claimBtn" data-checkout data-plan="complete">'
    );
  }
  if (pagina.up === 1) {
    out = out.replace(
      /(<button[^>]*)(>[\s\S]*?ACTIVATE PREMIUM)/i,
      '$1 id="mainCta" data-checkout data-plan="up1"$2'
    );
  }
  if (pagina.up === 2) {
    out = out.replace(
      /(<button[^>]*)(>[\s\S]*?ACTIVATE MULTIPLIER)/i,
      '$1 id="mainCta" data-checkout data-plan="up2"$2'
    );
  }
  if (pagina.up === 3) {
    out = out.replace(
      /(<button[^>]*)(>[\s\S]*?ACTIVATE LIFETIME ACCESS)/i,
      '$1 id="mainCta" data-checkout data-plan="up3"$2'
    );
  }
  if (pagina.page === 'perfil') {
    out = out.replace(
      /<a\b([^>]*class="[^"]*mf-vip-cta[^"]*"[^>]*)>/i,
      function (m, attrs) {
        var limpo = String(attrs)
          .replace(/\s+href="[^"]*"/i, '')
          .replace(/\s+target="[^"]*"/i, '')
          .replace(/\s+rel="[^"]*"/i, '');
        return '<a' + limpo + ' id="vipCta" data-checkout data-plan="vip" href="#checkout">';
      }
    );
  }
  if (pagina.page === 'login') {
    out = out.replace(/<input([^>]*type="email"[^>]*)\/?>/i, function (m, attrs) {
      return '<input' + String(attrs).replace(/\/$/, '') + ' id="email">';
    });
    out = out.replace(/<button type="submit"/i, '<button type="submit" id="loginBtn"');
    out = out.replace(
      'Demo area: any valid e-mail opens the app. No password needed.',
      'Use the e-mail from your approved purchase. No password needed.'
    );
  }
  return out;
}

function scriptsCatalogo(pagina) {
  const lista = [
    '<script src="/js/jornada.js"></script>',
    '<script src="/js/pixel.js"></script>',
    '<script src="/js/funil.js"></script>',
  ];
  if (pagina.checkout) lista.push('<script src="/js/checkout.js"></script>');
  if (pagina.membro) lista.push('<script src="/js/membro.js"></script>');
  lista.push('<script src="/cash-club-en/js/app.js" defer></script>');
  if (pagina.page === 'vsl') {
    lista.push('<script type="text/javascript">(function(){ var s=document.createElement("script"); s.src="https://scripts.converteai.net/d331dfa7-f65a-427e-934f-2c0eb96fde35/players/6aeff6bb1822ce9617291427/v4/player.js"; s.async=!0; document.head.appendChild(s); })();</script>');
  }
  return lista.join('\n');
}

function montar(pagina) {
  const original = ler(pagina.src);
  const headUtil = reescreverCaminhos(extrairHeadUtil(original));
  const bodyInfo = extrairBody(original);
  let body = limparScripts(bodyInfo.body);
  body = reescreverCaminhos(body);
  body = ajustarPagina(body, pagina);
  const cls = classeBody(bodyInfo.attrs);

  return '<!DOCTYPE html>\n<html lang="en" class="' + htmlClass(original) + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<title>' +
    tituloDe(original) +
    '</title>\n' +
    headUtil +
    '\n' +
    scriptsCatalogo(pagina) +
    '\n</head>\n<body class="' + cls + '" data-page="' + pagina.page + '"' +
    (pagina.membro && pagina.page !== 'login' ? ' data-membro="1"' : '') +
    (pagina.up ? ' data-up="' + pagina.up + '"' : '') +
    '>\n' +
    body.trim() +
    '\n</body>\n</html>\n';
}

function main() {
  if (!fs.existsSync(ORIG)) {
    throw new Error('Export original do Cash Club não encontrado: ' + ORIG);
  }
  fs.mkdirSync(path.join(DEST, 'js'), { recursive: true });
  copiarDir('_next/static/chunks');
  copiarDir('_next/static/media');
  copiarDir('depoimentos');
  copiarDir('icons');
  ['logo-total.png', 'logo-mark.png', 'logo-cash-club.png', 'og-cash-club.png', 'favicon.ico', 'manifest.webmanifest'].forEach(copiarArquivo);

  const cssDir = path.join(DEST, '_next/static/chunks');
  if (fs.existsSync(cssDir)) {
    fs.readdirSync(cssDir).forEach((nome) => {
      if (!nome.endsWith('.css')) fs.unlinkSync(path.join(cssDir, nome));
    });
  }

  const relatorio = [];
  PAGINAS.forEach((pagina) => {
    const html = montar(pagina);
    gravar(pagina.dest, html);
    relatorio.push({
      dest: pagina.dest,
      bytes: html.length,
      old: /aff-capture|cloak-fp|\/csc\/|utmify|facebook-capi/.test(html),
      funil: html.includes('/js/funil.js'),
      page: html.includes('data-page="' + pagina.page + '"'),
      css: html.includes('/cash-club-en/_next/static/chunks/'),
    });
  });
  console.log(JSON.stringify(relatorio, null, 2));
}

main();
