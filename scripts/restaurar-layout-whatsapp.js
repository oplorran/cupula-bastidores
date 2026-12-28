'use strict';

const fs = require('fs');
const path = require('path');

const ORIG = path.resolve(__dirname, '../../guardnest-app/backend/public/aff/whatsapp/en');
const DEST = path.resolve(__dirname, '../public/funis/whatsapp-en');

const PAGINAS = [
  { src: 'light/index.html', dest: 'light/index.html', page: 'index', checkout: false, index: true },
  { src: 'light/landing.html', dest: 'light/landing.html', page: 'landing', checkout: false },
  { src: 'light/phone.html', dest: 'light/phone.html', page: 'phone', checkout: false },
  { src: 'light/conversas.html', dest: 'light/conversas.html', page: 'conversas', checkout: false },
  { src: 'light/chat.html', dest: 'light/chat.html', page: 'chat', checkout: false },
  { src: 'light/account.html', dest: 'light/account.html', page: 'account', checkout: false },
  { src: 'light/cta-unified.html', dest: 'light/cta-unified.html', page: 'cta', checkout: true },
  { src: 'light/backredirect.html', dest: 'light/backredirect.html', page: 'backredirect', checkout: true },
  { src: 'light/login.html', dest: 'light/login.html', page: 'login', checkout: false },
  { src: 'light/dashboard.html', dest: 'light/dashboard.html', page: 'dashboard', checkout: false },
  { src: 'light/bridge.html', dest: 'light/bridge.html', page: 'bridge', checkout: false },
  { src: 'light/quiz/index.html', dest: 'light/quiz/index.html', page: 'quiz', checkout: false },
  { src: 'upsell/up1/index.html', dest: 'upsell/up1/index.html', page: 'upsell', checkout: true, up: 1 },
  { src: 'upsell/up2/index.html', dest: 'upsell/up2/index.html', page: 'upsell', checkout: true, up: 2 },
  { src: 'upsell/up3/index.html', dest: 'upsell/up3/index.html', page: 'upsell', checkout: true, up: 3 },
  { src: 'upsell/up4/index.html', dest: 'upsell/up4/index.html', page: 'upsell', checkout: true, up: 4 },
  { src: 'upsell/up5/index.html', dest: 'upsell/up5/index.html', page: 'upsell', checkout: true, up: 5 },
  { src: 'upsell/up6/index.html', dest: 'upsell/up6/index.html', page: 'upsell', checkout: true, up: 6 },
  { src: 'upsell/up7/index.html', dest: 'upsell/up7/index.html', page: 'upsell', checkout: true, up: 7 },
  { src: 'upsell/thankyou/index.html', dest: 'upsell/thankyou/index.html', page: 'thankyou', checkout: false },
];

function ler(rel) {
  return fs.readFileSync(path.join(ORIG, rel), 'utf8');
}

function gravar(rel, html) {
  const dest = path.join(DEST, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}

function tituloDe(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : 'LoveTrack AI';
}

function reescreverCaminhos(html, pagina) {
  let out = html;
  out = out.replace(/(?:\.\.\/)+imagens\//g, '/whatsapp-en/imagens/');
  out = out.replace(/(?:\.\.\/)+css\//g, '/whatsapp-en/css/');
  out = out.replace(/\/aff\/shared\/css\//g, '/shared/css/');
  out = out.replace(/\/aff\/whatsapp\/en\/imagens\//g, '/whatsapp-en/imagens/');
  out = out.replace(/href="styles\.css"/g, 'href="/whatsapp-en/light/quiz/styles.css"');
  out = out.replace(/href='styles\.css'/g, "href='/whatsapp-en/light/quiz/styles.css'");
  if (pagina.up) {
    const next = pagina.up >= 7 ? '/whatsapp-en/upsell/thankyou/' : '/whatsapp-en/upsell/up' + (pagina.up + 1) + '/';
    out = out.replace(/href="https:\/\/api\.paggins\.com\/[^"]*\/decline[^"]*"/gi, 'href="' + next + '"');
    out = out.replace(/href="https:\/\/(?:go\.centerpag\.com|go\.perfectpay\.com\.br)\/[^"]*"/gi, 'href="#checkout"');
    out = out.replace(/href="https:\/\/api\.paggins\.com\/[^"]*\/accept[^"]*"/gi, 'href="#checkout"');
  }
  return out;
}

function limparScripts(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '');
}

function limparHandlers(html) {
  return html.replace(/\s+on(?!error\b)[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '');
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
      if (/charset|viewport|robots|description/i.test(tag) && !/facebook-domain-verification/i.test(tag)) partes.push(tag);
    } else if (/^<link/i.test(tag)) {
      if (/stylesheet|preconnect|icon|prefetch|preload/i.test(tag) && !/facebook|googletagmanager|google-analytics|centerpag|paggins|converteai/i.test(tag)) {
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
  return m ? m[1] : '';
}

function extraBodyAttrs(attrs) {
  return String(attrs)
    .replace(/\s*class\s*=\s*["'][^"']*["']/i, '')
    .replace(/\s*data-page\s*=\s*["'][^"']*["']/i, '')
    .trim();
}

function garantirId(html, seletorAbre, id) {
  if (new RegExp('\\sid=["\']' + id + '["\']').test(html)) return html;
  return html.replace(seletorAbre, (abre) => abre.replace(/<([a-z0-9]+)/i, '<$1 id="' + id + '"'));
}

function ajustarPagina(html, pagina) {
  let out = html;
  if (pagina.page === 'phone') {
    out = out.replace(
      /<button type="button" style="background:none;border:none;color:#6b7280;font-size:13px;padding:6px 0;margin:0 0 4px;cursor:pointer;">← Change<\/button>/,
      '<button type="button" id="backGender" onclick="backToGender()" style="background:none;border:none;color:#6b7280;font-size:13px;padding:6px 0;margin:0 0 4px;cursor:pointer;">← Change</button>'
    );
    out = out.replace(/<button class="spy-btn"/, '<button class="spy-btn" id="spyBtn" type="button"');
    out = out.replace(
      /(<div class="screen" id="screen2">[\s\S]*?)<button class="confirm-btn"/,
      '$1<button class="confirm-btn" id="confirmBtn" type="button"'
    );
    out = out.replace(
      /(<div class="screen" id="screen2">[\s\S]*?)<button class="back-btn"/,
      '$1<button class="back-btn" id="changeNumber" type="button"'
    );
    out = out.replace(
      /(<div class="screen" id="screenError">[\s\S]*?)<button class="confirm-btn"/,
      '$1<button class="confirm-btn" id="errorRetry" type="button"'
    );
  }
  if (pagina.page === 'chat') {
    out = out.replace(/<button class="back-btn"/, '<button class="back-btn" id="backChat" type="button"');
    out = out.replace(/<button class="unlock-banner-btn"/, '<button class="unlock-banner-btn" id="unlockChat" type="button"');
  }
  if (pagina.page === 'cta') {
    out = out.replace(/<button class="tier-cta"/g, '<button class="tier-cta" type="button" data-checkout data-plan="complete"');
    out = out.replace(/<button class="exit-cta"/g, '<button class="exit-cta" type="button" data-checkout data-plan="complete"');
    out = out.replace(
      /<button onclick="handlePurchase\(\)"/,
      '<button type="button" data-checkout data-plan="complete"'
    );
    out = out.replace(
      /(<div id="floatingCta"[\s\S]*?)<button /,
      '$1<button type="button" data-checkout data-plan="complete" '
    );
    const players = [
      '69ea899eeae9df9d91a72796',
      '69ea89a69473e88e641905de',
      '69ea89acc0499600c50add8f',
      '69ea89a23ddf72965955f9e8',
      '69ea89969c356ea99e8fcff8',
    ];
    out += '\n' + players.map((id) => (
      '<script type="text/javascript">(function(){ var s=document.createElement("script"); s.src="https://scripts.converteai.net/d331dfa7-f65a-427e-934f-2c0eb96fde35/players/' + id + '/v4/player.js"; s.async=!0; document.head.appendChild(s); })();</script>'
    )).join('\n');
  }
  if (pagina.page === 'backredirect') {
    out = out.replace(/<a href="#" class="cta" id="claimBtn"/, '<a href="#checkout" class="cta" id="claimBtn" data-checkout data-plan="backredirect"');
    out = out.replace(/<a href="#" class="cta" id="claimBtn2"/, '<a href="#checkout" class="cta" id="claimBtn2" data-checkout data-plan="backredirect"');
  }
  if (pagina.up) {
    out = out.replace(
      /<a([^>]*?)id="mainCta"/,
      '<a$1id="mainCta" data-checkout data-plan="up' + pagina.up + '"'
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
  if (!pagina.index) lista.push('<script src="/whatsapp-en/js/app.js" defer></script>');
  return lista.join('\n');
}

function montar(pagina) {
  const original = ler(pagina.src);
  if (pagina.index) {
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<title>LoveTrack AI</title>\n<link rel="shortcut icon" href="/whatsapp-en/imagens/icon-site.png">\n' +
      scriptsCatalogo(pagina) +
      '\n<script>location.replace("phone.html" + (location.search || "") + (location.hash || ""));</script>\n</head>\n<body data-page="index"></body>\n</html>\n';
  }

  const headUtil = reescreverCaminhos(extrairHeadUtil(original), pagina);
  const bodyInfo = extrairBody(original);
  let body = limparHandlers(limparScripts(bodyInfo.body));
  body = reescreverCaminhos(body, pagina);
  body = ajustarPagina(body, pagina);
  const cls = classeBody(bodyInfo.attrs);
  const extra = extraBodyAttrs(bodyInfo.attrs);
  const extraAttr = extra ? ' ' + extra : '';

  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<title>' +
    tituloDe(original) +
    '</title>\n' +
    headUtil +
    '\n' +
    scriptsCatalogo(pagina) +
    '\n</head>\n<body class="' + cls + '" data-page="' + pagina.page + '"' + extraAttr + '>\n' +
    body.trim() +
    '\n</body>\n</html>\n';
}

function main() {
  if (!fs.existsSync(ORIG)) {
    throw new Error('Funil original do WhatsApp não encontrado: ' + ORIG);
  }
  const relatorio = [];
  PAGINAS.forEach((pagina) => {
    const html = montar(pagina);
    gravar(pagina.dest, html);
    relatorio.push({
      dest: pagina.dest,
      bytes: html.length,
      old: /instagram-api|utmify|TrackingUtils|funnel-config|nv\.js|facebook-capi|funnel-tracking/.test(html),
      funil: html.includes('/js/funil.js'),
      page: html.includes('data-page="' + pagina.page + '"'),
    });
  });
  console.log(JSON.stringify(relatorio, null, 2));
}

main();
