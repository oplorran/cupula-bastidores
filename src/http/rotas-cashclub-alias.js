'use strict';

const { bloqueado, registrarFalha, limparFalhas } = require('./guarda');
const { lerSessao, criarSessao, cookieNome, cookieOpts } = require('../auth/sessao');
const {
  emailNorm,
  vendaAprovadaDoFront,
  membroPorEmail,
  ativarMembro,
  gravarProgresso,
  lerProgresso,
} = require('../membros/store');
const { tocarStreak, proAtivo } = require('../membros/jornada');
const { uidDoEmail } = require('../membros/comunidade');
const { acharEmail } = require('../membros/achar-email');
const engine = require('../lib/signal-engine');
const sinais = require('../membros/sinais-store');
const demo = require('../membros/demo-store');
const push = require('../membros/push-store');
const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');

const FIND_TENTATIVAS = new Map();
const LOGIN_TENTATIVAS = new Map();

function ipDe(req) {
  return String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim();
}

function demais(mapa, ip, teto) {
  const now = Date.now();
  const rec = mapa.get(ip) || { n: 0, t: now };
  if (now - rec.t > 10 * 60 * 1000) {
    rec.n = 0;
    rec.t = now;
  }
  rec.n += 1;
  mapa.set(ip, rec);
  return rec.n > teto;
}

const { EN, PT, ehCashClub } = require('../catalogo/cashclub');
const FUNIS_CC = [EN, PT];

function funilPedido(req) {
  const q = (req && req.query && (req.query.funil || req.query.caminho)) || '';
  if (q) {
    const raw = String(q).replace(/^\//, '');
    const hit = FUNIS_CC.find((f) => raw === f || raw.startsWith(f + '/'));
    if (hit) return hit;
  }
  return EN;
}

async function emailsCashClub() {
  if (!temBanco()) {
    const emails = new Set();
    for (const m of memoria.membros.values()) {
      if (ehCashClub(m.funil_id) && m.email) emails.add(String(m.email).toLowerCase());
    }
    for (const v of memoria.vendas.values()) {
      if (ehCashClub(v.funil_id) && v.email_comprador) emails.add(String(v.email_comprador).toLowerCase());
    }
    return [...emails];
  }
  const membros = await query('SELECT email FROM membros WHERE funil_id = ANY($1)', [FUNIS_CC]);
  const vendas = await query('SELECT DISTINCT email_comprador AS email FROM vendas WHERE funil_id = ANY($1) AND email_comprador IS NOT NULL', [FUNIS_CC]);
  return [...new Set(membros.rows.concat(vendas.rows).map((r) => String(r.email || '').toLowerCase()).filter(Boolean))];
}

async function emailPorUid(uid) {
  const alvo = String(uid || '').slice(0, 80);
  if (!alvo || alvo === 'anon' || alvo.startsWith('seed:')) return null;
  const emails = await emailsCashClub();
  return emails.find((email) => uidDoEmail(email) === alvo) || null;
}

async function membroAtivo(email, funilId) {
  const e = emailNorm(email);
  if (!e) return null;
  const f = ehCashClub(funilId) ? funilId : EN;
  let venda = await vendaAprovadaDoFront(e, f);
  if (!venda && f === EN) venda = await vendaAprovadaDoFront(e, PT);
  if (!venda) return null;
  const funilVenda = venda.funil_id;
  let membro = await membroPorEmail(e, funilVenda);
  if (!membro || membro.status !== 'ativo') {
    membro = await ativarMembro({
      email: e,
      funilId: funilVenda,
      nome: venda.nome_comprador,
      vendaId: venda.transaction_id,
    });
  }
  return membro;
}

async function anexarMembroProducao(req, res, next) {
  try {
    const sessao = await lerSessao(req, 'membro');
    if (sessao && ehCashClub(sessao.funil_id)) {
      const membro = await membroAtivo(sessao.email, sessao.funil_id);
      if (membro) {
        req.membro = membro;
        return next();
      }
    }
    const emailPedido = emailNorm((req.query && req.query.email) || (req.body && req.body.email));
    const uidPedido = String((req.query && req.query.uid) || (req.body && req.body.uid) || '');
    const email = emailPedido || await emailPorUid(uidPedido);
    const membro = await membroAtivo(email, funilPedido(req));
    if (!membro) return res.status(401).json({ ok: false, error: 'not_a_member' });
    req.membro = membro;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function membroPro(req) {
  const progresso = await lerProgresso(req.membro.email, req.membro.funil_id);
  return proAtivo(progresso, req.membro.vip);
}

function progressoProducao(progresso, membro) {
  const p = progresso || {};
  const watched = Object.keys(p)
    .filter((k) => k.startsWith('aula-') && p[k] && p[k].watched)
    .map((k) => Number(k.slice(5)))
    .filter((n) => Number.isInteger(n) && n >= 1);
  const pocket = p.pocket || {};
  const streak = p.streak || {};
  const sinaisProg = p.sinais || {};
  return {
    watched,
    steps: {
      pocket: Boolean(pocket.clicked),
      pocket_deposit: Boolean(pocket.deposit),
    },
    plan: p.plano || null,
    signals: Number(sinaisProg.n || 0),
    streak_days: Number(streak.days || 0),
    best_streak: Number(streak.best || 0),
    last_active: streak.last_active || null,
    name: (membro && membro.nome) || null,
    pro_until: (p.pro && p.pro.until) || null,
    pro: proAtivo(p, membro && membro.vip),
  };
}

async function gravarProgressoProducao(email, funilId, body) {
  const f = ehCashClub(funilId) ? funilId : EN;
  const atual = await lerProgresso(email, f);
  const watched = Array.isArray(body.watched) ? body.watched : [];
  for (const n of watched) {
    const id = Number(n);
    if (Number.isInteger(id) && id >= 1 && id <= 20) {
      await gravarProgresso(email, f, 'aula-' + id, { watched: true });
    }
  }
  if (body.plan && typeof body.plan === 'object') {
    await gravarProgresso(email, f, 'plano', body.plan);
  }
  if (body.signals != null) {
    const sinaisAtual = (atual && atual.sinais) || {};
    await gravarProgresso(email, f, 'sinais', {
      n: Math.max(Number(sinaisAtual.n || 0), Number(body.signals) || 0),
      wins: Number(sinaisAtual.wins || 0),
      losses: Number(sinaisAtual.losses || 0),
    });
  }
  const steps = body.steps && typeof body.steps === 'object' ? body.steps : null;
  if (steps) {
    const pocket = (atual && atual.pocket) || {};
    await gravarProgresso(email, f, 'pocket', {
      ...pocket,
      clicked: Boolean(pocket.clicked || steps.pocket),
      deposit: Boolean(pocket.deposit || steps.pocket_deposit),
    });
  }
  if (body.name) {
    await ativarMembro({ email, funilId: f, nome: String(body.name).slice(0, 120) });
  }
}

function montarRotasCashClubAlias(app) {
  app.post('/api/app/find-email', async (req, res) => {
    if (demais(FIND_TENTATIVAS, ipDe(req), 6)) {
      return res.status(429).json({ ok: false, error: 'too_many_attempts' });
    }
    const consulta = String((req.body && (req.body.name || req.body.first_name || req.body.q || req.body.email)) || '').trim();
    if (consulta.length < 2) return res.status(400).json({ ok: false, error: 'name_required' });
    const matches = await acharEmail(consulta);
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, matches });
  });

  app.post('/api/app/login', async (req, res) => {
    const email = emailNorm(req.body && req.body.email);
    const ip = ipDe(req);
    if (!email) return res.status(400).json({ ok: false, error: 'invalid_email' });
    if (bloqueado(ip, email) || demais(LOGIN_TENTATIVAS, ip, 10)) {
      return res.status(429).json({ ok: false, error: 'too_many_attempts' });
    }
    const f = funilPedido(req);
    let venda = await vendaAprovadaDoFront(email, f);
    if (!venda && f === EN) venda = await vendaAprovadaDoFront(email, PT);
    if (!venda) {
      registrarFalha(ip, email);
      return res.status(403).json({ ok: false, error: 'not_a_member' });
    }
    const funilVenda = venda.funil_id;
    limparFalhas(ip, email);
    const membro = await ativarMembro({
      email,
      funilId: funilVenda,
      nome: venda.nome_comprador,
      vendaId: venda.transaction_id,
    });
    const atual = await lerProgresso(email, funilVenda);
    const login = (atual && atual.login) || {};
    await gravarProgresso(email, funilVenda, 'login', {
      at: new Date().toISOString(),
      count: Number(login.count || 0) + 1,
    });
    await tocarStreak(email, funilVenda);
    const id = await criarSessao('membro', email, { funil_id: funilVenda });
    res.cookie(cookieNome('membro'), id, cookieOpts('membro'));
    const name = (membro && membro.nome) || venda.nome_comprador || null;
    res.json({ ok: true, email, name: name && !String(name).includes('@') ? name : null });
  });

  app.get('/api/app/progress', anexarMembroProducao, async (req, res) => {
    const progresso = await lerProgresso(req.membro.email, req.membro.funil_id);
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, progress: progressoProducao(progresso, req.membro) });
  });

  app.post('/api/app/progress', anexarMembroProducao, async (req, res) => {
    await gravarProgressoProducao(req.membro.email, req.membro.funil_id, req.body || {});
    await tocarStreak(req.membro.email, req.membro.funil_id);
    const progresso = await lerProgresso(req.membro.email, req.membro.funil_id);
    res.json({ ok: true, progress: progressoProducao(progresso, req.membro) });
  });

  app.get('/api/push/key', (_req, res) => {
    const key = push.chavePublica();
    res.json({ ok: Boolean(key), key });
  });

  app.post('/api/push/subscribe', anexarMembroProducao, async (req, res) => {
    const sub = req.body && req.body.sub;
    if (!sub || !sub.endpoint) return res.status(400).json({ ok: false });
    await push.salvarAssinatura({
      email: req.membro.email,
      sub,
      tz: req.body && req.body.tz,
    });
    res.json({ ok: true });
  });

  app.post('/api/push/unsubscribe', async (req, res) => {
    await push.apagarAssinatura(req.body && req.body.endpoint);
    res.json({ ok: true });
  });

  app.get('/api/demo/account', anexarMembroProducao, async (req, res) => {
    const account = await demo.contaDemo(req.membro.email);
    const uid = uidDoEmail(req.membro.email);
    const items = (await sinais.historicoDoUid(uid, 20)).filter((s) => s.result);
    res.json({
      ok: true,
      account: account
        ? { uid, balance: Number(account.balance), trades: 0, wins: 0, losses: 0 }
        : null,
      items,
    });
  });

  app.post('/api/demo/start', anexarMembroProducao, async (req, res) => {
    const account = await demo.iniciarDemo(req.membro.email);
    res.json({ ok: true, account: { uid: uidDoEmail(req.membro.email), balance: Number(account.balance) } });
  });

  app.post('/api/demo/trade', anexarMembroProducao, async (req, res) => {
    const id = parseInt(req.body && req.body.id, 10);
    const uid = uidDoEmail(req.membro.email);
    const sig = await sinais.sinalPorId(id);
    if (!sig || sig.uid !== uid) return res.status(404).json({ ok: false, error: 'signal_not_found' });
    try {
      const out = await demo.abrirTradeDemo(req.membro.email, id);
      res.json({ ok: true, id, stake: demo.STAKE, account: out.account });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.code || e.message });
    }
  });

  app.post('/api/demo/resolve', anexarMembroProducao, async (req, res) => {
    const id = parseInt(req.body && req.body.id, 10);
    const uid = uidDoEmail(req.membro.email);
    const sig = await sinais.sinalPorId(id);
    if (!sig || sig.uid !== uid) return res.status(404).json({ ok: false });
    if (!sig.result) return res.json({ ok: true, pending: true });
    const out = await demo.resolverTradeDemo(req.membro.email, id, sig.result);
    res.json({ ok: true, result: sig.result, account: out.account });
  });

  app.get('/api/signals/assets', (_req, res) => {
    res.json({ ok: true, assets: engine.ASSETS });
  });

  app.get('/api/signals/best', anexarMembroProducao, async (req, res) => {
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
      res.status(503).json({ ok: false, error: 'market_unavailable' });
    }
  });

  app.get('/api/signals/history', anexarMembroProducao, async (req, res) => {
    const uid = uidDoEmail(req.membro.email);
    const items = await sinais.historicoDoUid(uid, 30);
    const stats = await sinais.statsDoUid(uid);
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, items, stats });
  });

  app.post('/api/signals/resolve', anexarMembroProducao, async (req, res) => {
    const id = parseInt(req.body && req.body.id, 10);
    const uid = uidDoEmail(req.membro.email);
    const sig = await sinais.sinalPorId(id);
    if (!sig || sig.uid !== uid) return res.status(404).json({ ok: false });
    if (sig.result) {
      return res.json({ ok: true, already: true, result: sig.result, entry: sig.entry_price, exit: sig.exit_price });
    }
    const age = Date.now() - new Date(sig.created_at).getTime();
    if (age < 55000) return res.json({ ok: true, pending: true, waitMs: 60000 - age });
    try {
      const now = await engine.price(sig.symbol);
      const up = now > Number(sig.entry_price);
      const result = (sig.direction === 'BUY') === up ? 'win' : 'loss';
      await sinais.gravarResultado(id, { exit: now, result });
      await demo.resolverTradeDemo(req.membro.email, id, result).catch(() => {});
      res.json({ ok: true, result, entry: Number(sig.entry_price), exit: now });
    } catch (e) {
      res.status(503).json({ ok: false, error: e.message });
    }
  });

  app.post('/api/signals/mark', anexarMembroProducao, async (req, res) => {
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

  app.get('/api/signals/feed', async (_req, res) => {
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

  app.get('/api/signals/ranking', anexarMembroProducao, async (req, res) => {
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

  app.get('/api/signals/briefing', async (_req, res) => {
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

  app.get('/api/signals/:symbol', async (req, res) => {
    try {
      const sym = String(req.params.symbol || '').toUpperCase();
      if (['BEST', 'HISTORY', 'FEED', 'RANKING', 'BRIEFING', 'ASSETS'].includes(sym)) {
        return res.status(404).json({ ok: false });
      }
      const data = await engine.analyze(sym.endsWith('USDT') ? sym : sym + 'USDT');
      res.set('Cache-Control', 'no-store');
      res.json({ ok: true, signal: data });
    } catch (e) {
      res.status(404).json({ ok: false, error: e.message });
    }
  });
}

module.exports = { montarRotasCashClubAlias, progressoProducao, emailPorUid };
