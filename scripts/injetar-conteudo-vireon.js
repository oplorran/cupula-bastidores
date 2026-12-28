'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../public/funis/vireon-en');
const MARCA = '<script src="/vireon-en/js/i18n-dict.js"></script>';
const EXTRA = '<script src="/vireon-en/js/conteudo-dict.js"></script>';

function listar(dir, acc) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((item) => {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) listar(abs, acc);
    else if (item.name.endsWith('.html')) acc.push(abs);
  });
  return acc;
}

let n = 0;
listar(ROOT, []).forEach((arquivo) => {
  const html = fs.readFileSync(arquivo, 'utf8');
  if (!html.includes(MARCA) || html.includes(EXTRA)) return;
  fs.writeFileSync(arquivo, html.replace(MARCA, MARCA + '\n' + EXTRA));
  n++;
});
console.log(JSON.stringify({ injetados: n }));
