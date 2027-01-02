'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { uidDoEmail, isSeed, seedName, publicName } = require('./comunidade');
const { membroPorEmail } = require('./store');

function rowPublico(row) {
  return {
    id: row.id,
    uid: row.uid,
    ticker: row.ticker,
    direction: row.direction,
    entry_price: row.entry_price != null ? Number(row.entry_price) : null,
    exit_price: row.exit_price != null ? Number(row.exit_price) : null,
    confidence: row.confidence,
    agreement: row.agreement,
    result: row.result,
    created_at: row.created_at,
    resolved_at: row.resolved_at || null,
    symbol: row.symbol,
    email: row.email || null,
  };
}

async function inserirSinal(row) {
  if (!temBanco()) {
    const item = {
      id: memoria.nextSinalId(),
      uid: row.uid,
      email: row.email || null,
      symbol: row.symbol,
      ticker: row.ticker,
      direction: row.direction,
      entry_price: row.entry_price,
      exit_price: row.exit_price || null,
      confidence: row.confidence,
      agreement: row.agreement,
      result: row.result || null,
      resolved_at: row.resolved_at || null,
      created_at: row.created_at || new Date().toISOString(),
    };
    memoria.sinais.push(item);
    return item;
  }
  const r = await query(
    `INSERT INTO cashclub_signal_history
      (uid, email, symbol, ticker, direction, entry_price, exit_price, confidence, agreement, result, resolved_at, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,COALESCE($12, NOW()))
     RETURNING *`,
    [
      row.uid, row.email || null, row.symbol, row.ticker, row.direction, row.entry_price,
      row.exit_price || null, row.confidence, row.agreement, row.result || null,
      row.resolved_at || null, row.created_at || null,
    ]
  );
  return rowPublico(r.rows[0]);
}

async function sinalPorId(id) {
  const n = Number(id);
  if (!n) return null;
  if (!temBanco()) return memoria.sinais.find((s) => s.id === n) || null;
  const r = await query('SELECT * FROM cashclub_signal_history WHERE id = $1', [n]);
  return r.rows[0] ? rowPublico(r.rows[0]) : null;
}

async function gravarResultado(id, { exit, result }) {
  if (!temBanco()) {
    const item = memoria.sinais.find((s) => s.id === Number(id));
    if (!item || item.result) return item || null;
    item.exit_price = exit;
    item.result = result;
    item.resolved_at = new Date().toISOString();
    return item;
  }
  const r = await query(
    `UPDATE cashclub_signal_history
        SET exit_price = $2, result = $3, resolved_at = NOW()
      WHERE id = $1 AND result IS NULL
      RETURNING *`,
    [id, exit, result]
  );
  return r.rows[0] ? rowPublico(r.rows[0]) : sinalPorId(id);
}

async function historicoDoUid(uid, limite) {
  const n = limite || 30;
  if (!temBanco()) {
    return memoria.sinais.filter((s) => s.uid === uid).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, n);
  }
  const r = await query(
    `SELECT * FROM cashclub_signal_history WHERE uid = $1 ORDER BY created_at DESC LIMIT $2`,
    [uid, n]
  );
  return r.rows.map(rowPublico);
}

async function statsDoUid(uid) {
  const items = temBanco()
    ? (await query(
      `SELECT count(*) FILTER (WHERE result = 'win')::int AS wins,
              count(*) FILTER (WHERE result = 'loss')::int AS losses,
              count(*)::int AS total
         FROM cashclub_signal_history WHERE uid = $1`,
      [uid]
    )).rows[0]
    : (() => {
      const rows = memoria.sinais.filter((s) => s.uid === uid);
      return {
        wins: rows.filter((s) => s.result === 'win').length,
        losses: rows.filter((s) => s.result === 'loss').length,
        total: rows.length,
      };
    })();
  const decided = Number(items.wins || 0) + Number(items.losses || 0);
  return {
    total: Number(items.total || 0),
    wins: Number(items.wins || 0),
    losses: Number(items.losses || 0),
    winRate: decided ? Math.round((Number(items.wins || 0) / decided) * 100) : null,
  };
}

async function ultimoSinalDoUid(uid) {
  const items = await historicoDoUid(uid, 1);
  return items[0] || null;
}

async function feedResolvido(limite) {
  const n = limite || 20;
  if (!temBanco()) {
    return memoria.sinais.filter((s) => s.result).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, n);
  }
  const r = await query(
    `SELECT * FROM cashclub_signal_history WHERE result IS NOT NULL ORDER BY created_at DESC LIMIT $1`,
    [n]
  );
  return r.rows.map(rowPublico);
}

async function totais24h() {
  const desde = Date.now() - 86400000;
  if (!temBanco()) {
    const rows = memoria.sinais.filter((s) => new Date(s.created_at).getTime() > desde);
    return {
      total: rows.length,
      wins: rows.filter((s) => s.result === 'win').length,
      decided: rows.filter((s) => s.result).length,
    };
  }
  const r = await query(
    `SELECT count(*)::int total,
            count(*) FILTER (WHERE result='win')::int wins,
            count(*) FILTER (WHERE result IS NOT NULL)::int decided
       FROM cashclub_signal_history
      WHERE created_at > NOW() - INTERVAL '24 hours'`
  );
  return r.rows[0];
}

async function melhorAtivo24h() {
  if (!temBanco()) {
    const desde = Date.now() - 86400000;
    const map = new Map();
    memoria.sinais.filter((s) => s.result && new Date(s.created_at).getTime() > desde).forEach((s) => {
      const cur = map.get(s.ticker) || { ticker: s.ticker, n: 0, wins: 0 };
      cur.n += 1;
      if (s.result === 'win') cur.wins += 1;
      map.set(s.ticker, cur);
    });
    const rows = [...map.values()].filter((x) => x.n >= 3)
      .sort((a, b) => (b.wins / b.n) - (a.wins / a.n) || b.n - a.n);
    return rows[0] ? { ticker: rows[0].ticker, winRate: Math.round((rows[0].wins / rows[0].n) * 100), n: rows[0].n } : null;
  }
  const b = await query(
    `SELECT ticker, count(*)::int n, count(*) FILTER (WHERE result='win')::int wins
       FROM cashclub_signal_history
      WHERE created_at > NOW() - INTERVAL '24 hours' AND result IS NOT NULL
      GROUP BY ticker HAVING count(*) >= 3
      ORDER BY (count(*) FILTER (WHERE result='win'))::float/count(*) DESC, count(*) DESC
      LIMIT 1`
  );
  return b.rowCount ? { ticker: b.rows[0].ticker, winRate: Math.round((b.rows[0].wins / b.rows[0].n) * 100), n: b.rows[0].n } : null;
}

async function rankingSemanal() {
  const desde = Date.now() - 7 * 86400000;
  let grupos;
  if (!temBanco()) {
    const map = new Map();
    memoria.sinais.filter((s) => s.result && new Date(s.created_at).getTime() > desde).forEach((s) => {
      const cur = map.get(s.uid) || { uid: s.uid, wins: 0, losses: 0 };
      if (s.result === 'win') cur.wins += 1;
      if (s.result === 'loss') cur.losses += 1;
      map.set(s.uid, cur);
    });
    grupos = [...map.values()].filter((x) => x.wins + x.losses >= 3);
  } else {
    const r = await query(
      `SELECT uid,
              count(*) FILTER (WHERE result='win')::int wins,
              count(*) FILTER (WHERE result='loss')::int losses
         FROM cashclub_signal_history
        WHERE created_at > NOW() - INTERVAL '7 days' AND result IS NOT NULL
        GROUP BY uid HAVING count(*) >= 3`
    );
    grupos = r.rows;
  }
  grupos.sort((a, b) => {
    const ra = a.wins / (a.wins + a.losses);
    const rb = b.wins / (b.wins + b.losses);
    return rb - ra || b.wins - a.wins;
  });
  return grupos.map((x, i) => ({
    uid: x.uid,
    position: i + 1,
    wins: x.wins,
    losses: x.losses,
    winRate: Math.round((x.wins / (x.wins + x.losses)) * 100),
  }));
}

async function statsSemanaUid(uid) {
  const desde = Date.now() - 7 * 86400000;
  if (!temBanco()) {
    const rows = memoria.sinais.filter((s) => s.uid === uid && s.result && new Date(s.created_at).getTime() > desde);
    return {
      decided: rows.length,
      wins: rows.filter((s) => s.result === 'win').length,
      losses: rows.filter((s) => s.result === 'loss').length,
    };
  }
  const m = await query(
    `SELECT count(*) FILTER (WHERE result IS NOT NULL)::int decided,
            count(*) FILTER (WHERE result='win')::int wins,
            count(*) FILTER (WHERE result='loss')::int losses
       FROM cashclub_signal_history
      WHERE uid = $1 AND created_at > NOW() - INTERVAL '7 days'`,
    [uid]
  );
  return m.rows[0];
}

async function pendentesParaResolver(idadeMs) {
  const corte = Date.now() - (idadeMs || 90000);
  if (!temBanco()) {
    return memoria.sinais.filter((s) => !s.result && new Date(s.created_at).getTime() < corte).slice(0, 50);
  }
  const r = await query(
    `SELECT * FROM cashclub_signal_history
      WHERE result IS NULL AND created_at < NOW() - INTERVAL '90 seconds'
      ORDER BY created_at LIMIT 50`
  );
  return r.rows.map(rowPublico);
}

async function contarSeedAntigo() {
  if (!temBanco()) {
    return memoria.sinais.filter((s) => isSeed(s.uid) && new Date(s.created_at).getTime() < Date.now() - 12 * 3600000).length;
  }
  const c = await query(
    `SELECT count(*)::int n FROM cashclub_signal_history
      WHERE uid LIKE 'seed:%' AND created_at < NOW() - INTERVAL '12 hours'`
  );
  return c.rows[0].n;
}

async function nomeDoUid(uid) {
  if (isSeed(uid)) return seedName(uid);
  const ehCash = (f) => f === 'cash-club-en' || f === 'cash-club-pt';
  if (!temBanco()) {
    const hit = memoria.sinais.find((s) => s.uid === uid && s.email);
    if (hit && hit.email) {
      const membro = (await membroPorEmail(hit.email, 'cash-club-en'))
        || (await membroPorEmail(hit.email, 'cash-club-pt'));
      return publicName(membro && membro.nome);
    }
    for (const m of memoria.membros.values()) {
      if (ehCash(m.funil_id) && uidDoEmail(m.email) === uid) return publicName(m.nome);
    }
    return 'Membro';
  }
  const r = await query(
    `SELECT email, nome FROM membros WHERE funil_id IN ('cash-club-en', 'cash-club-pt') AND status = 'ativo'`
  );
  const hit = r.rows.find((row) => uidDoEmail(row.email) === uid);
  return hit ? publicName(hit.nome) : 'Membro';
}

async function nomesPara(uids) {
  const out = {};
  for (const uid of uids) out[uid] = await nomeDoUid(uid);
  return out;
}

module.exports = {
  inserirSinal,
  sinalPorId,
  gravarResultado,
  historicoDoUid,
  statsDoUid,
  ultimoSinalDoUid,
  feedResolvido,
  totais24h,
  melhorAtivo24h,
  rankingSemanal,
  statsSemanaUid,
  pendentesParaResolver,
  contarSeedAntigo,
  nomesPara,
};
