'use strict';

const fs = require('fs');
const path = require('path');

const ORIG = path.resolve(__dirname, '../../guardnest-app/backend/public/aff/insta-stalker/en');
const DEST = path.resolve(__dirname, '../public/funis/instagram-en');

const PAGINAS = [
  { src: 'index.html', dest: 'index.html', page: 'index', checkout: false },
  { src: 'analyzing.html', dest: 'analyzing.html', page: 'analyzing', checkout: false },
  { src: 'direct.html', dest: 'direct.html', page: 'direct', checkout: false },
  { src: 'feed2716.html', dest: 'feed2716.html', page: 'feed', checkout: false },
  { src: 'chat-1.html', dest: 'chat-1.html', page: 'chat', checkout: false },
  { src: 'chat-2.html', dest: 'chat-2.html', page: 'chat', checkout: false },
  { src: 'chat-3.html', dest: 'chat-3.html', page: 'chat', checkout: false },
  { src: 'chat-4.html', dest: 'chat-4.html', page: 'chat', checkout: false },
  { src: 'chat-5.html', dest: 'chat-5.html', page: 'chat', checkout: false },
  { src: 'lead-capture.html', dest: 'lead-capture.html', page: 'lead', checkout: false },
  { src: 'cta.html', dest: 'cta.html', page: 'cta', checkout: true },
  { src: 'backredirect.html', dest: 'backredirect.html', page: 'backredirect', checkout: true },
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
  out = out.replace(/\/aff\/shared\/insta\//g, '/shared/insta/');
  out = out.replace(/\/shared\/insta\/imagens\//g, '/instagram-en/imagens/');
  out = out.replace(/\/aff\/insta-stalker\/en\//g, '/instagram-en/');
  out = out.replace(/(?:\.\.\/)+imagens\//g, '/instagram-en/imagens/');
  out = out.replace(/(?:\.\.\/)+svg\//g, '/instagram-en/svg/');
  out = out.replace(/href="imagens\//g, 'href="/instagram-en/imagens/');
  out = out.replace(/src="imagens\//g, 'src="/instagram-en/imagens/');
  out = out.replace(/href="svg\//g, 'href="/instagram-en/svg/');
  out = out.replace(/src="svg\//g, 'src="/instagram-en/svg/');
  if (pagina.up) {
    const next = pagina.up >= 7 ? '/instagram-en/upsell/thankyou/' : '/instagram-en/upsell/up' + (pagina.up + 1) + '/';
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

function extrairHeadUtil(html) {
  const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || '';
  const limpo = limparScripts(head);
  const partes = [];
  const re = /<meta\b[^>]*>|<link\b(?:[^>"']|"[^"]*"|'[^']*')*>|<style\b[\s\S]*?<\/style>/gi;
  let m;
  while ((m = re.exec(limpo))) {
    const tag = m[0];
    if (/^<meta/i.test(tag)) {
      if (/charset|viewport|robots|description|theme-color/i.test(tag) && !/facebook-domain-verification/i.test(tag)) partes.push(tag);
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

function ajustarPagina(html, pagina) {
  let out = html;
  out = out.replace(/<!--\s*Upsell Rescue:[\s\S]*?-->/g, '');
  if (pagina.page === 'chat') {
    out = out.replace(/\.shots \{ max-width: 78%; \}/g, '.shots { width: 78%; max-width: 78%; }');
  }
  if (pagina.page === 'cta') {
    out = out.replace(
      /<button class="btn btn-gradient glow" data-checkout data-plan="basic">/,
      '<button class="btn btn-gradient glow" type="button" data-checkout data-plan="basic">'
    );
    const players = [
      '6a5af187a0145d87d1903f68',
      '6a5af18ff20491d575ccadee',
      '6a5af198f20491d575ccae11',
      '6a5af19f43ae734a43de3d3e',
      '6a5af1a79d610fe101dd377d',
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
    out = out.replace(
      /<a([^>]*?)id="stickyContinue"/,
      '<a$1id="stickyContinue" data-checkout data-plan="up' + pagina.up + '"'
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
  lista.push('<script src="/instagram-en/js/app.js" defer></script>');
  return lista.join('\n');
}

function montar(pagina) {
  const original = ler(pagina.src);
  const headUtil = reescreverCaminhos(extrairHeadUtil(original), pagina);
  const bodyInfo = extrairBody(original);
  let body = limparScripts(bodyInfo.body);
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

function copiarPasta(rel) {
  const src = path.join(ORIG, rel);
  const dest = path.join(DEST, rel);
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  fs.readdirSync(src).forEach((nome) => {
    const de = path.join(src, nome);
    if (fs.statSync(de).isFile()) fs.copyFileSync(de, path.join(dest, nome));
  });
}

function main() {
  if (!fs.existsSync(ORIG)) {
    throw new Error('Funil original do Instagram não encontrado: ' + ORIG);
  }
  copiarPasta('svg');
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
