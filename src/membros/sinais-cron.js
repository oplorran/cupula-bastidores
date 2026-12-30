'use strict';

const engine = require('../lib/signal-engine');
const sinais = require('./sinais-store');
const { seedUid, SEED_NAMES } = require('./comunidade');

const log = (...a) => console.log('[cashclub-sinais]', ...a);
let seeded = false;

async function resolvePending() {
  const rows = await sinais.pendentesParaResolver(90000);
  if (!rows.length) return;
  const prices = {};
  for (const s of rows) {
    try {
      if (prices[s.symbol] == null) prices[s.symbol] = await engine.price(s.symbol);
      const now = prices[s.symbol];
      const up = now > Number(s.entry_price);
      const result = (s.direction === 'BUY') === up ? 'win' : 'loss';
      await sinais.gravarResultado(s.id, { exit: now, result });
    } catch (e) {
      log('resolve', s.id, e.message);
    }
  }
}

async function seedBacktest() {
  if (seeded) return;
  const n = await sinais.contarSeedAntigo();
  if (n > 0) {
    seeded = true;
    return;
  }
  log('seeding feed');
  const assets = engine.FREE_ASSETS;
  let inserted = 0;
  let t = Date.now() - 48 * 3600000;
  while (t < Date.now() - 5 * 60000 && inserted < 36) {
    t += Math.floor((40 + Math.random() * 40) * 60000);
    const a = assets[Math.floor(Math.random() * assets.length)];
    try {
      const b = await engine.backtest(a.symbol, t);
      if (b.confidence < 72 || b.agreement === '0/3') continue;
      const uid = seedUid(Math.floor(Math.random() * SEED_NAMES.length));
      await sinais.inserirSinal({
        uid,
        symbol: b.symbol,
        ticker: b.ticker,
        direction: b.direction,
        entry_price: b.price,
        exit_price: b.exit,
        confidence: b.confidence,
        agreement: b.agreement,
        result: b.result,
        resolved_at: new Date(b.at + 60000).toISOString(),
        created_at: new Date(b.at).toISOString(),
      });
      inserted += 1;
    } catch (e) {
      log('seed', a.ticker, e.message);
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  seeded = true;
  log('seeded', inserted);
}

function start() {
  if (process.env.SCHEDULER === '0') return;
  setTimeout(() => { seedBacktest().catch((e) => log('seed', e.message)); }, 8000);
  setInterval(() => { resolvePending().catch((e) => log('resolve', e.message)); }, 90000);
}

module.exports = { start, resolvePending, seedBacktest };
