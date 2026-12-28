'use strict';

const fs = require('fs');
const path = require('path');

const ORIG = path.resolve(__dirname, '../../guardnest-app/backend/public/aff/lovetrack-gram/en');
const DEST = path.resolve(__dirname, '../public/funis/instagram-en/gram');

const PAGINAS = [
  { src: 'index.html', dest: 'index.html', page: 'index', checkout: false },
  { src: 'alvo.html', dest: 'alvo.html', page: 'alvo', checkout: false },
  { src: 'pentest.html', dest: 'pentest.html', page: 'pentest', checkout: false },
  { src: 'instagram.html', dest: 'instagram.html', page: 'instagram', checkout: false },
  { src: 'relatorio.html', dest: 'relatorio.html', page: 'relatorio', checkout: true },
  { src: 'planos.html', dest: 'planos.html', page: 'planos', checkout: true },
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
  out = out.replace(/href="nv\.css[^"]*"/g, 'href="/instagram-en/gram/nv.css"');
  out = out.replace(/href='nv\.css[^']*'/g, "href='/instagram-en/gram/nv.css'");
  out = out.replace(/src="mapa-mundi\.svg"/g, 'src="/instagram-en/gram/mapa-mundi.svg"');
  out = out.replace(/href="thankyou-styles\.css"/g, 'href="/instagram-en/gram/upsell/thankyou/thankyou-styles.css"');
  if (pagina.up) {
    const next = pagina.up >= 7 ? '/instagram-en/gram/upsell/thankyou/' : '/instagram-en/gram/upsell/up' + (pagina.up + 1) + '/';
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
  out = out.replace(/<!--\s*Oferta de saída[\s\S]*?-->/g, '');
  out = out.replace(/<!--\s*Utmify\s*-->/g, '');
  out = out.replace(/<!--\s*DataProcessor[\s\S]*?-->/g, '');
  out = out.replace(/data-plan="gram"/g, 'data-plan="basic"');
  out = out.replace(/data-plan="br"/g, 'data-plan="backredirect"');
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
  if (pagina.page === 'relatorio' || pagina.page === 'planos') {
    out += '\n<script src="/js/vturb-lazy.js"></script>';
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
  lista.push('<script src="/instagram-en/gram/js/app.js" defer></script>');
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

function copiarArquivo(rel) {
  const src = path.join(ORIG, rel);
  const dest = path.join(DEST, rel);
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function main() {
  if (!fs.existsSync(ORIG)) {
    throw new Error('Funil original do Gram não encontrado: ' + ORIG);
  }
  copiarArquivo('nv.css');
  copiarArquivo('mapa-mundi.svg');
  copiarArquivo('upsell/thankyou/thankyou-styles.css');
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
  gravar('backredirect.html',
    '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>LoveTrack AI</title>\n' +
    '<script src="/js/jornada.js"></script>\n<script src="/js/funil.js"></script>\n' +
    '<script src="/instagram-en/gram/js/app.js" defer></script>\n' +
    '</head>\n<body data-page="backredirect" data-base="/instagram-en/gram"></body>\n</html>\n'
  );
  console.log(JSON.stringify(relatorio, null, 2));
}

main();
