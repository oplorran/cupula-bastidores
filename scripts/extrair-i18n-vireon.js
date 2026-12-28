'use strict';
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync('c:/Users/herme/cupula/guardnest-app/dfc/lib/i18n.tsx', 'utf8');

function pegar(nome) {
  const start = src.indexOf('const ' + nome + ': Record<string, string> = {');
  if (start < 0) throw new Error('bloco ' + nome + ' ausente');
  const from = src.indexOf('{', start);
  let i = from;
  let depth = 0;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        i++;
        break;
      }
    }
  }
  const obj = src.slice(from, i);
  return Function('return (' + obj + ')')();
}

const dict = { en: pegar('EN'), pt: pegar('PT'), es: pegar('ES') };
const dest = path.join(__dirname, '../public/funis/vireon-en/js/i18n-dict.js');
fs.writeFileSync(dest, 'window.VIREON_I18N = ' + JSON.stringify(dict) + ';\n');
console.log(JSON.stringify({
  en: Object.keys(dict.en).length,
  pt: Object.keys(dict.pt).length,
  es: Object.keys(dict.es).length,
  dest,
}));
