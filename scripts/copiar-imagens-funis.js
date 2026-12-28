'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WA_DIR = path.join(ROOT, 'public/funis/whatsapp-en/imagens');
const IG_DIR = path.join(ROOT, 'public/funis/instagram-en/imagens');
const IG_SHARED = path.join(ROOT, 'public/shared/insta/imagens');

const WA_BASE = 'https://lovetrack-web.cupulaserver.online/imagens/';
const IG_SHARED_BASE = 'https://instagram.cupulaserver.online/shared/insta/imagens/';
const IG_EN_BASE = 'https://instagram.cupulaserver.online/insta/en/imagens/';

const WA_FILES = [
  'spy-female-1.jpg', 'spy-female-2.jpg', 'spy-female-3.jpg', 'spy-female-4.jpg',
  'spy-female-5.jpg', 'spy-female-6.jpg', 'spy-female-7.jpg',
  'spy-male-1.jpg', 'spy-male-2.jpg', 'spy-male-3.jpg', 'spy-male-4.jpg',
  'spy-male-5.jpg', 'spy-male-6.jpg', 'spy-male-7.jpg',
  'men1.jpg', 'men2.jpg', 'men3.jpg', 'men4.jpg', 'men5.jpg', 'men6.jpg', 'men7.jpg', 'men8.jpg',
  '1mulher.jpg', '2mulher.jpg', '3mulher.jpg', '4mulher.jpg', '5mulher.jpg',
  '6mulher.jpg', '7mulher.jpg', '8mulher.jpg', '9mulher.jpg', '10mulher.jpg',
  'mulher1.jpg', 'mulher2.jpg', 'mulher3.jpg', 'mulher4.jpg', 'mulher5.jpg',
  'mulher6.jpg', 'mulher7.jpg', 'mulher8.jpg', 'mulher9.jpg',
  'homem1.jpg', 'homem2.jpg', 'homem3.jpg', 'homem4.jpg', 'homem5.jpg',
  'default-avatar.png', 'perfil-espionado.jpeg', 'perfil-sem-foto.jpeg',
  'motel.png', 'motel3.jpg', 'motel5.jpg', 'car1.png', 'car2.png',
  'chat1.png', 'fotoblur1.jpg', 'icon-site.png', 'favicon.ico',
];

const IG_SHARED_FILES = [
  'fw01.jpg', 'fw02.jpg', 'fw03.jpg', 'fw04.jpg', 'fw05.jpg', 'fw06.jpg', 'fw07.jpg', 'fw08.jpg',
  'fw09.jpg', 'fw10.jpg', 'fw11.jpg', 'fw12.jpg', 'fw13.jpg', 'fw14.jpg', 'fw15.jpg', 'fw16.jpg',
  'fm01.jpg', 'fm02.jpg', 'fm03.jpg', 'fm04.jpg', 'fm05.jpg', 'fm06.jpg', 'fm07.jpg', 'fm08.jpg',
  'fm09.jpg', 'fm10.jpg', 'fm11.jpg', 'fm12.jpg', 'fm13.jpg', 'fm14.jpg', 'fm15.jpg', 'fm16.jpg',
  '1mulher.jpg', '2mulher.jpg', '3mulher.jpg', '4mulher.jpg', '5mulher.jpg',
  '6mulher.jpg', '7mulher.jpg', '8mulher.jpg', '9mulher.jpg', '10mulher.jpg',
  'men1.jpg', 'men2.jpg', 'men3.jpg', 'men4.jpg', 'men5.jpg', 'men6.jpg', 'men7.jpg', 'men8.jpg',
  'car1.png', 'car2.png', 'motel.png', 'motel3.jpg', 'motel5.jpg',
];

const IG_EN_FILES = [
  'perfil-espionado.jpeg', 'perfil-sem-foto.jpeg', 'favicon.ico',
  'chat1.png', 'fotoblur1.jpg', 'logo-insta.png',
];

async function baixar(url, dest) {
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok) throw new Error(r.status + ' ' + url);
  const tipo = String(r.headers.get('content-type') || '');
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 200 || buf[0] === 0x3c) throw new Error('nao-imagem ' + url);
  if (!/image|octet-stream|icon/i.test(tipo) && !/\.(jpe?g|png|webp|ico)$/i.test(dest)) {
    throw new Error('tipo ' + tipo + ' ' + url);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  return buf.length;
}

async function lote(base, files, destDir) {
  let ok = 0;
  const falhas = [];
  for (const nome of files) {
    try {
      await baixar(base + nome, path.join(destDir, nome));
      ok += 1;
    } catch (err) {
      falhas.push(nome + ': ' + err.message);
    }
  }
  return { ok, falhas, total: files.length };
}

async function main() {
  const wa = await lote(WA_BASE, WA_FILES, WA_DIR);
  const igShared = await lote(IG_SHARED_BASE, IG_SHARED_FILES, IG_SHARED);
  const igEn = await lote(IG_EN_BASE, IG_EN_FILES, IG_DIR);
  for (const nome of IG_SHARED_FILES) {
    const src = path.join(IG_SHARED, nome);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(IG_DIR, nome));
  }
  console.log(JSON.stringify({ wa, igShared, igEn }, null, 2));
  if (wa.falhas.length || igShared.falhas.length || igEn.falhas.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
