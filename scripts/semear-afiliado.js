'use strict';

require('dotenv').config();
const { migrate } = require('../src/db/migrate');
const { gravarAfiliado } = require('../src/afiliados/store');
const { getPool } = require('../src/db/pool');

async function main() {
  const email = process.argv[2];
  const nome = process.argv[3] || '';
  const pares = process.argv.slice(4);
  if (!email || pares.length < 2) {
    console.log('Uso: node scripts/semear-afiliado.js email nome PPA_WA whatsapp-en-complete PPA_IG instagram-en-complete');
    process.exit(1);
  }
  await migrate();
  for (let i = 0; i < pares.length; i += 2) {
    await gravarAfiliado({ email, nome, codigo: pares[i], produtoId: pares[i + 1] });
  }
  console.log('Afiliado gravado:', email);
  if (getPool()) await getPool().end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
