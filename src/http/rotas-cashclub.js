'use strict';

const { exigirMembro } = require('./guarda');
const { lerProgresso } = require('../membros/store');
const { uidDoEmail } = require('../membros/comunidade');
const { proAtivo, confirmarDeposito } = require('../membros/jornada');
const engine = require('../lib/signal-engine');
const sinais = require('../membros/sinais-store');
const demo = require('../membros/demo-store');
const push = require('../membros/push-store');
const referral = require('../membros/referral-store');
const { acharEmail } = require('../membros/achar-email');

const FIND_TENTATIVAS = new Map();

function ipDe(req) {
  return String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim();
}

function demaisFind(ip) {
  const now = Date.now();
  const rec = FIND_TENTATIVAS.get(ip) || { n: 0, t: now };
  if (now - rec.t > 10 * 60 * 1000) {
    rec.n = 0;
    rec.t = now;
  }
  rec.n += 1;
  FIND_TENTATIVAS.set(ip, rec);
  return rec.n > 6;
}

async function membroPro(req) {
  const progresso = await lerProgresso(req.membro.email, req.membro.funil_id);
  return proAtivo(progresso, req.membro.vip);
}

function montarRotasCashClub(app) {
  app.post('/api/membro/find-email', async (req, res) => {
    if (demaisFind(ipDe(req))) return res.status(429).json({ error: 'too_many_attempts' });
    const consulta = String((req.body && (req.body.name || req.body.q || req.body.email)) || '').trim();
    if (consulta.length < 2) return res.status(400).json({ error: 'name_required' });
    const matches = await acharEmail(consulta);
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, matches });
  });

  app.post('/api/membro/ref/visit', async (req, res) => {
    const code = String((req.body && req.body.code) || '').toLowerCase();
    const ok = await referral.registrarVisita(code, req.body && req.body.visitor_id);
    if (!ok) return res.status(400).json({ ok: false });
    res.json({ ok: true });
  });

  app.post('/api/membro/ref/lead', async (req, res) => {
    const code = String((req.body && req.body.code) || '').toLowerCase();
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const ok = await referral.registrarLead(code, email);
    if (!ok) return res.status(400).json({ ok: false });
    res.json({ ok: true });
  });

  app.get('/api/membro/push/key', (_req, res) => {
    const key = push.chavePublica();
    res.json({ ok: Boolean(key), key });
  });

  app.get('/api/membro/sinais/assets', exigirMembro, (_req, res) => {
    res.json({ ok: true, assets: engine.ASSETS });
  });

  app.get('/api/membro/sinais/best', exigirMembro, async (req, res) => {
    try {
      const uid = uidDoEmail(req.membro.email);
      const pro = await membroPro(req);
      if (!pro) {
        const ultimo = await sinais.ultimoSinalDoUid(uid);
        if (ultimo && Date.now() - new Date(ultimo.created_at).getTime() < 60000) {
          return res.status(429).json({
            ok: false,
            error: 'cooldown',
            waitMs: 60000 - (Date.now() - new Date(ultimo.created_at).getTime()),
          });
        }
      }
      const { pick, all } = await engine.best({ pro });
      const row = await sinais.inserirSinal({
        uid,
        email: req.membro.email,
        symbol: pick.symbol,
        ticker: pick.ticker,
        direction: pick.direction,
        entry_price: pick.price,
        confidence: pick.confidence,
        agreement: pick.agreement,
      });
      res.set('Cache-Control', 'no-store');
      res.json({
        ok: true,
        id: row.id,
        pro,
        signal: pick,
        scanned: all.map((a) => ({ ticker: a.ticker, direction: a.direction, confidence: a.confidence })),
      });
    } catch (e) {
      console.error('[sinais] best', e.message);
      res.status(503).json({ ok: false, error: 'market_unavailable' });
    }
  });

  app.get('/api/membro/sinais/history', exigirMembro, async (req, res) => {
    const uid = uidDoEmail(req.membro.email);
    const items = await sinais.historicoDoUid(uid, 30);
    const stats = await sinais.statsDoUid(uid);
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, items, stats });
  });

  app.post('/api/membro/sinais/resolve', exigirMembro, async (req, res) => {
    const id = parseInt(req.body && req.body.id, 10);
    const uid = uidDoEmail(req.membro.email);
    const sig = await sinais.sinalPorId(id);
    if (!sig || sig.uid !== uid) return res.status(404).json({ ok: false });
    if (sig.result) return res.json({ ok: true, already: true, result: sig.result, entry: sig.entry_price, exit: sig.exit_price });
    const age = Date.now() - new Date(sig.created_at).getTime();
    if (age < 55000) return res.json({ ok: true, pending: true, waitMs: 60000 - age });
    try {
      const now = await engine.price(sig.symbol);
      const up = now > Number(sig.entry_price);
      const result = (sig.direction === 'BUY') === up ? 'win' : 'loss';
      const atual = await sinais.gravarResultado(id, { exit: now, result });
      await demo.resolverTradeDemo(req.membro.email, id, result).catch(() => {});
      res.json({ ok: true, result, entry: Number(sig.entry_price), exit: now, signal: atual });
    } catch (e) {
      res.status(503).json({ ok: false, error: e.message });
    }
  });

  app.post('/api/membro/sinais/mark', exigirMembro, async (req, res) => {
    const id = parseInt(req.body && req.body.id, 10);
    const result = String((req.body && req.body.result) || '');
    const uid = uidDoEmail(req.membro.email);
    if (!id || !/^(win|loss)$/.test(result)) return res.status(400).json({ ok: false });
    const sig = await sinais.sinalPorId(id);
    if (!sig || sig.uid !== uid) return res.status(404).json({ ok: false });
    await sinais.gravarResultado(id, { exit: sig.exit_price, result });
    await demo.resolverTradeDemo(req.membro.email, id, result).catch(() => {});
    res.json({ ok: true });
  });

  app.get('/api/membro/sinais/feed', exigirMembro, async (_req, res) => {
    const items = await sinais.feedResolvido(20);
    const names = await sinais.nomesPara([...new Set(items.map((x) => x.uid))]);
    const today = await sinais.totais24h();
    res.set('Cache-Control', 'no-store');
    res.json({
      ok: true,
      items: items.map((x) => ({
        name: names[x.uid] || 'Member',
        ticker: x.ticker,
        direction: x.direction,
        confidence: x.confidence,
        agreement: x.agreement,
        result: x.result,
        at: x.created_at,
      })),
      today,
    });
  });

  app.get('/api/membro/sinais/ranking', exigirMembro, async (req, res) => {
    const uid = uidDoEmail(req.membro.email);
    const rows = await sinais.rankingSemanal();
    const names = await sinais.nomesPara(rows.slice(0, 10).map((x) => x.uid).concat([uid]));
    const top = rows.slice(0, 10).map((x) => ({
      name: names[x.uid] || 'Member',
      position: x.position,
      wins: x.wins,
      losses: x.losses,
      winRate: x.winRate,
      you: x.uid === uid,
    }));
    let me = rows.find((x) => x.uid === uid) || null;
    if (!me) {
      const m = await sinais.statsSemanaUid(uid);
      me = { position: null, decided: m.decided, wins: m.wins, losses: m.losses, need: Math.max(0, 3 - Number(m.decided || 0)) };
    }
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, top, me, total: rows.length });
  });

  app.get('/api/membro/sinais/briefing', exigirMembro, async (_req, res) => {
    try {
      const t = await engine.ticker24h();
      const free = t.filter((x) => engine.FREE_ASSETS.some((a) => a.symbol === x.symbol));
      const sorted = [...free].sort((a, b) => b.change24h - a.change24h);
      const bestAsset = await sinais.melhorAtivo24h();
      const totals = await sinais.totais24h();
      res.set('Cache-Control', 'no-store');
      res.json({
        ok: true,
        market: free,
        top: sorted[0] || null,
        bottom: sorted[sorted.length - 1] || null,
        btc: free.find((x) => x.ticker === 'BTC') || null,
        bestAsset,
        totals,
        at: Date.now(),
      });
    } catch (e) {
      res.status(503).json({ ok: false, error: e.message });
    }
  });

  app.get('/api/membro/demo', exigirMembro, async (req, res) => {
    const account = await demo.contaDemo(req.membro.email);
    res.json({ ok: true, account });
  });

  app.post('/api/membro/demo/start', exigirMembro, async (req, res) => {
    const account = await demo.iniciarDemo(req.membro.email);
    res.json({ ok: true, account });
  });

  app.post('/api/membro/demo/trade', exigirMembro, async (req, res) => {
    const id = parseInt(req.body && req.body.id, 10);
    const uid = uidDoEmail(req.membro.email);
    const sig = await sinais.sinalPorId(id);
    if (!sig || sig.uid !== uid) return res.status(404).json({ ok: false, error: 'signal_not_found' });
    try {
      const out = await demo.abrirTradeDemo(req.membro.email, id);
      res.json({ ok: true, ...out });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.code || e.message });
    }
  });

  app.post('/api/membro/demo/resolve', exigirMembro, async (req, res) => {
    const id = parseInt(req.body && req.body.id, 10);
    const uid = uidDoEmail(req.membro.email);
    const sig = await sinais.sinalPorId(id);
    if (!sig || sig.uid !== uid) return res.status(404).json({ ok: false });
    if (!sig.result) return res.json({ ok: true, pending: true });
    const out = await demo.resolverTradeDemo(req.membro.email, id, sig.result);
    res.json({ ok: true, ...out });
  });

  app.post('/api/membro/push/subscribe', exigirMembro, async (req, res) => {
    const sub = req.body && req.body.sub;
    if (!sub || !sub.endpoint) return res.status(400).json({ ok: false });
    await push.salvarAssinatura({ email: req.membro.email, sub, tz: req.body && req.body.tz });
    res.json({ ok: true });
  });

  app.post('/api/membro/push/unsubscribe', exigirMembro, async (req, res) => {
    await push.apagarAssinatura(req.body && req.body.endpoint);
    res.json({ ok: true });
  });

  app.get('/api/membro/ref', exigirMembro, async (req, res) => {
    const resumo = await referral.resumoReferral(req.membro.email);
    const progresso = await lerProgresso(req.membro.email, req.membro.funil_id);
    const until = progresso && progresso.pro && progresso.pro.until;
    res.json({
      ok: true,
      ...resumo,
      pro: proAtivo(progresso, req.membro.vip),
      pro_until: until || null,
      link: 'https://cashclubai.com/?ref=' + resumo.code,
    });
  });

  app.post('/api/membro/pocket/deposit', exigirMembro, async (req, res) => {
    const out = await confirmarDeposito(req.membro.email, req.membro.funil_id);
    res.json({ ok: true, ...out });
  });
}

module.exports = { montarRotasCashClub };
