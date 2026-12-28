'use strict';

const fs = require('fs');
const path = require('path');

const PUB = path.resolve(__dirname, '../public');

function apagar(alvo) {
  if (!fs.existsSync(alvo)) return;
  fs.rmSync(alvo, { recursive: true, force: true });
  console.log('removido', path.relative(PUB, alvo));
}

function arquivos(dir, pred, acc) {
  if (!fs.existsSync(dir)) return acc;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const alvo = path.join(dir, item.name);
    if (item.isDirectory()) arquivos(alvo, pred, acc);
    else if (pred(alvo, item.name)) acc.push(alvo);
  }
  return acc;
}

const jsWa = path.join(PUB, 'funis/whatsapp-en/js');
for (const nome of fs.readdirSync(jsWa)) {
  if (nome !== 'app.js') apagar(path.join(jsWa, nome));
}

const jsIg = path.join(PUB, 'funis/instagram-en/js');
for (const nome of fs.readdirSync(jsIg)) {
  if (nome !== 'app.js') apagar(path.join(jsIg, nome));
}

apagar(path.join(PUB, 'funis/whatsapp-en/light/quiz/script.js'));
apagar(path.join(PUB, 'funis/whatsapp-en/upsell/polyfills.js'));
apagar(path.join(PUB, 'funis/instagram-en/upsell/polyfills.js'));

arquivos(path.join(PUB, 'funis'), (alvo, nome) => /upsell\d+-script\.js$/i.test(nome) || nome === 'polyfills.js', []).forEach(apagar);

apagar(path.join(PUB, 'shared/js'));
apagar(path.join(PUB, 'shared/insta/js'));
apagar(path.join(PUB, 'shared/insta/models'));

[
  'funis/instagram-en/image-proxy.html',
  'funis/instagram-en/images/index.html',
  'funis/instagram-en/images/icon-site.html',
  'funis/instagram-en/imagens/index.html',
].forEach((rel) => apagar(path.join(PUB, rel)));

arquivos(path.join(PUB, 'funis/instagram-en/fonts'), () => true, []).forEach(apagar);
arquivos(path.join(PUB, 'funis/instagram-en'), (alvo, nome) => /\.css$/i.test(nome) && /fonts|images|imagens|image-proxy|icon-site/.test(alvo), []).forEach(apagar);

apagar(path.resolve(__dirname, '../src/funis/compat.js'));
apagar(path.resolve(__dirname, 'copiar-visual.js'));
apagar(path.resolve(__dirname, 'alinhar-perfectpay.js'));
apagar(path.resolve(__dirname, 'alinhar-checkout.js'));
apagar(path.resolve(__dirname, 'patch-checkout-core.js'));
apagar(path.resolve(__dirname, 'extrair-css-layout.js'));

console.log('legado removido');
