/**
 * Motor de sinais com dados reais (Binance, público, sem chave).
 *
 * Três "engines" = três famílias de indicadores. Cada uma vota BUY/SELL/NEUTRAL;
 * o sinal final é o consenso. Confiança = concordância + força dos indicadores.
 *
 *   GPT     → momentum: RSI(14) + estocástico
 *   Gemini  → tendência: EMA(9) x EMA(21) + inclinação
 *   Copilot → volatilidade: Bollinger(20,2) + posição do preço na banda
 */

const ASSETS = [
  { symbol: 'BTCUSDT', ticker: 'BTC', name: 'Bitcoin',  tint: '247,147,26'  },
  { symbol: 'ETHUSDT', ticker: 'ETH', name: 'Ethereum', tint: '98,126,234'  },
  { symbol: 'SOLUSDT', ticker: 'SOL', name: 'Solana',   tint: '153,69,255'  },
  { symbol: 'BNBUSDT', ticker: 'BNB', name: 'BNB',      tint: '243,186,47'  },
  { symbol: 'XRPUSDT', ticker: 'XRP', name: 'XRP',      tint: '0,170,230'   },
  { symbol: 'ADAUSDT', ticker: 'ADA', name: 'Cardano',  tint: '0,51,173'    },
  { symbol: 'DOGEUSDT', ticker: 'DOGE', name: 'Dogecoin', tint: '194,166,76' },
  { symbol: 'AVAXUSDT', ticker: 'AVAX', name: 'Avalanche', tint: '232,65,66' },
  { symbol: 'LINKUSDT', ticker: 'LINK', name: 'Chainlink', tint: '42,90,222' },
  // Pro (desbloqueados por indicação / assinatura)
  { symbol: 'LTCUSDT', ticker: 'LTC', name: 'Litecoin', tint: '191,187,187', pro: true },
  { symbol: 'DOTUSDT', ticker: 'DOT', name: 'Polkadot', tint: '230,0,122', pro: true },
  { symbol: 'POLUSDT', ticker: 'POL', name: 'Polygon', tint: '130,71,229', pro: true },
];
const FREE_ASSETS = ASSETS.filter((a) => !a.pro);

const cache = new Map(); // symbol -> { at, data }
const TTL_MS = 20 * 1000;

async function klines(symbol, limit, endTime) {
  const r = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=1m&limit=${limit || 120}${endTime ? `&endTime=${Math.floor(endTime)}` : ''}`, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('binance ' + r.status);
  const rows = await r.json();
  return rows.map((k) => ({ t: k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5] }));
}

// ─── indicadores ───
function ema(values, period) {
  const k = 2 / (period + 1);
  let e = values[0];
  const out = [e];
  for (let i = 1; i < values.length; i++) { e = values[i] * k + e * (1 - k); out.push(e); }
  return out;
}
function rsi(closes, period = 14) {
  let gains = 0, losses = 0;
  for (let i = 1; i <= period; i++) { const d = closes[i] - closes[i - 1]; if (d > 0) gains += d; else losses -= d; }
  let ag = gains / period, al = losses / period;
  for (let i = period + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    ag = (ag * (period - 1) + Math.max(d, 0)) / period;
    al = (al * (period - 1) + Math.max(-d, 0)) / period;
  }
  if (al === 0) return 100;
  return 100 - 100 / (1 + ag / al);
}
function stochastic(candles, period = 14) {
  const slice = candles.slice(-period);
  const hi = Math.max(...slice.map((c) => c.h)), lo = Math.min(...slice.map((c) => c.l));
  const last = candles[candles.length - 1].c;
  return hi === lo ? 50 : ((last - lo) / (hi - lo)) * 100;
}
function bollinger(closes, period = 20, mult = 2) {
  const s = closes.slice(-period);
  const mean = s.reduce((a, b) => a + b, 0) / period;
  const sd = Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / period);
  const last = closes[closes.length - 1];
  const upper = mean + mult * sd, lower = mean - mult * sd;
  const pos = upper === lower ? .5 : (last - lower) / (upper - lower); // 0 = banda inferior, 1 = superior
  return { mean, upper, lower, pos, width: (upper - lower) / mean };
}

// ─── votos ───
function voteMomentum(candles) {
  const closes = candles.map((c) => c.c);
  const r = rsi(closes), st = stochastic(candles);
  let dir = 'NEUTRAL', strength = 0;
  if (r < 35 && st < 30) { dir = 'BUY'; strength = Math.min(1, (35 - r) / 20 + (30 - st) / 40); }
  else if (r > 65 && st > 70) { dir = 'SELL'; strength = Math.min(1, (r - 65) / 20 + (st - 70) / 40); }
  else if (r < 45) { dir = 'BUY'; strength = (45 - r) / 30; }
  else if (r > 55) { dir = 'SELL'; strength = (r - 55) / 30; }
  return { engine: 'GPT', label: 'Momentum', dir, strength: round(strength), detail: `RSI ${r.toFixed(0)} · Stoch ${st.toFixed(0)}` };
}
function voteTrend(candles) {
  const closes = candles.map((c) => c.c);
  const e9 = ema(closes, 9), e21 = ema(closes, 21);
  const n = closes.length - 1;
  const diff = (e9[n] - e21[n]) / e21[n];
  const slope = (e9[n] - e9[n - 3]) / e9[n - 3];
  let dir = 'NEUTRAL';
  if (diff > 0 && slope > 0) dir = 'BUY';
  else if (diff < 0 && slope < 0) dir = 'SELL';
  else if (Math.abs(diff) > 0.0005) dir = diff > 0 ? 'BUY' : 'SELL';
  const strength = Math.min(1, Math.abs(diff) * 600 + Math.abs(slope) * 400);
  return { engine: 'Gemini', label: 'Trend', dir, strength: round(strength), detail: `EMA9 ${diff > 0 ? 'above' : 'below'} EMA21 · ${(diff * 100).toFixed(2)}%` };
}
function voteVolatility(candles) {
  const closes = candles.map((c) => c.c);
  const b = bollinger(closes);
  let dir = 'NEUTRAL', strength = 0;
  if (b.pos < 0.2) { dir = 'BUY'; strength = (0.2 - b.pos) / 0.2; }
  else if (b.pos > 0.8) { dir = 'SELL'; strength = (b.pos - 0.8) / 0.2; }
  else if (b.pos < 0.45) { dir = 'BUY'; strength = (0.45 - b.pos) / 0.5; }
  else if (b.pos > 0.55) { dir = 'SELL'; strength = (b.pos - 0.55) / 0.5; }
  return { engine: 'Copilot', label: 'Volatility', dir, strength: round(Math.min(1, strength)), detail: `Bollinger ${(b.pos * 100).toFixed(0)}% · width ${(b.width * 100).toFixed(2)}%` };
}
function round(x) { return Math.round(x * 100) / 100; }

function consensus(votes) {
  const buy = votes.filter((v) => v.dir === 'BUY'), sell = votes.filter((v) => v.dir === 'SELL');
  let direction, agreeing;
  if (buy.length > sell.length) { direction = 'BUY'; agreeing = buy; }
  else if (sell.length > buy.length) { direction = 'SELL'; agreeing = sell; }
  else {
    // empate: vence quem tem mais força somada
    const sb = buy.reduce((a, v) => a + v.strength, 0), ss = sell.reduce((a, v) => a + v.strength, 0);
    direction = sb >= ss ? 'BUY' : 'SELL'; agreeing = sb >= ss ? buy : sell;
  }
  const agreement = agreeing.length / votes.length;          // 0.33 .. 1
  const avgStrength = agreeing.length ? agreeing.reduce((a, v) => a + v.strength, 0) / agreeing.length : 0;
  // confiança 60–97: base pela concordância, bônus pela força
  const confidence = Math.round(Math.min(97, 60 + agreement * 25 + avgStrength * 12));
  const score = Math.round(Math.min(96, 55 + avgStrength * 35 + agreement * 6));
  const strength = Math.round(Math.min(98, 50 + avgStrength * 48));
  return { direction, confidence, score, strength, agreement: agreeing.length + '/' + votes.length };
}

async function analyze(symbol) {
  const hit = cache.get(symbol);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;
  const asset = ASSETS.find((a) => a.symbol === symbol);
  if (!asset) throw new Error('unknown symbol');
  const candles = await klines(symbol, 120);
  const votes = [voteMomentum(candles), voteTrend(candles), voteVolatility(candles)];
  const c = consensus(votes);
  const last = candles[candles.length - 1];
  const first = candles[candles.length - 61];
  const data = {
    symbol, ticker: asset.ticker, name: asset.name, tint: asset.tint,
    price: last.c,
    change60m: round(((last.c - first.c) / first.c) * 100),
    spark: candles.slice(-40).map((k) => k.c),
    direction: c.direction, confidence: c.confidence, score: c.score, strength: c.strength, agreement: c.agreement,
    votes,
    timeframe: 'M1 · 1 minute',
    at: Date.now(),
  };
  cache.set(symbol, { at: Date.now(), data });
  return data;
}

// Análise a partir de velas já carregadas (usado no backtest do feed)
function analyzeCandles(asset, candles) {
  const votes = [voteMomentum(candles), voteTrend(candles), voteVolatility(candles)];
  const c = consensus(votes);
  const last = candles[candles.length - 1];
  return { symbol: asset.symbol, ticker: asset.ticker, name: asset.name, price: last.c, direction: c.direction, confidence: c.confidence, agreement: c.agreement, votes, t: last.t };
}
// Backtest real: sinal calculado com as 120 velas até endTime e resolvido com a vela seguinte
async function backtest(symbol, endTime) {
  const asset = ASSETS.find((a) => a.symbol === symbol);
  if (!asset) throw new Error('unknown symbol');
  const rows = await klines(symbol, 121, endTime);
  if (rows.length < 121) throw new Error('not enough data');
  const sig = analyzeCandles(asset, rows.slice(0, 120));
  const next = rows[120];
  const up = next.c > sig.price;
  return { ...sig, exit: next.c, result: (sig.direction === 'BUY') === up ? 'win' : 'loss', at: sig.t + 60_000 };
}
// Variação 24h de todos os ativos (uma chamada)
let tickerCache = { at: 0, data: null };
async function ticker24h() {
  if (tickerCache.data && Date.now() - tickerCache.at < 120_000) return tickerCache.data;
  const syms = encodeURIComponent(JSON.stringify(ASSETS.map((a) => a.symbol)));
  const r = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${syms}`, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('binance ' + r.status);
  const j = await r.json();
  const data = j.map((t) => { const a = ASSETS.find((x) => x.symbol === t.symbol) || {}; return { symbol: t.symbol, ticker: a.ticker, name: a.name, price: +t.lastPrice, change24h: round(+t.priceChangePercent), high: +t.highPrice, low: +t.lowPrice, volume: round(+t.quoteVolume) }; });
  tickerCache = { at: Date.now(), data };
  return data;
}

// Varre todos e devolve o melhor (maior confiança) — é o que o botão "Generate" usa.
async function best(opts) {
  const pool = (opts && opts.pro) ? ASSETS : FREE_ASSETS;
  const results = await Promise.allSettled(pool.map((a) => analyze(a.symbol)));
  const ok = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  if (!ok.length) throw new Error('no data');
  ok.sort((a, b) => b.confidence - a.confidence || b.strength - a.strength);
  // sem nenhum voto direcional (0/3) não é sinal — só entra se não houver alternativa
  const directional = ok.filter((a) => a.agreement !== '0/3');
  return { pick: (directional[0] || ok[0]), all: ok };
}

// Preço atual (para resolver resultado 1 min depois)
async function price(symbol) {
  const r = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('binance ' + r.status);
  const j = await r.json();
  return +j.price;
}

module.exports = { ASSETS, FREE_ASSETS, analyze, analyzeCandles, backtest, ticker24h, best, price };
