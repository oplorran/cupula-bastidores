'use strict';

const fs = require('fs');
const files = ['public/admin/index.html', 'public/afiliados/index.html'];
let falhou = false;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const blocos = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  blocos.forEach((bloco, i) => {
    try {
      new Function(bloco[1]);
      console.log(f + ' script ' + i + ' ok');
    } catch (err) {
      falhou = true;
      console.error(f + ' script ' + i + ' ' + err.message);
    }
  });
}
if (falhou) process.exit(1);
