'use strict';

require('dotenv').config();
const saude = require('../src/email/saude');

saude.dispararLote({ forcar: true }).then((r) => {
  console.log(JSON.stringify({
    skipped: r.skipped || false,
    reason: r.reason || null,
    enviados: r.enviados || 0,
    falhas: r.falhas || 0,
    total: r.total || 0,
  }));
  process.exit(r.falhas ? 1 : 0);
}).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
