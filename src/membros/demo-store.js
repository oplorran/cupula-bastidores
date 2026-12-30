'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { emailNorm } = require('./store');

const BANCA = 50;
const STAKE = 1;
const PAYOUT = 0.92;

async function contaDemo(email) {
  const e = emailNorm(email);
  if (!e) return null;
  if (!temBanco()) return memoria.demoContas.get(e) || null;
  const r = await query('SELECT * FROM cashclub_demo_accounts WHERE email = $1', [e]);
  return r.rows[0] || null;
}

async function iniciarDemo(email) {
  const e = emailNorm(email);
  const atual = await contaDemo(e);
  if (atual) return atual;
  const row = { email: e, balance: BANCA, started_at: new Date().toISOString(), updated_at: new Date().toISOString() };
  if (!temBanco()) {
    memoria.demoContas.set(e, row);
    return row;
  }
  await query(
    `INSERT INTO cashclub_demo_accounts (email, balance) VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING`,
    [e, BANCA]
  );
  return contaDemo(e);
}

async function tradeAberto(email, signalId) {
  const e = emailNorm(email);
  if (!temBanco()) {
    return memoria.demoTrades.find((t) => t.email === e && t.signal_id === Number(signalId) && !t.result) || null;
  }
  const r = await query(
    `SELECT * FROM cashclub_demo_trades WHERE email = $1 AND signal_id = $2 AND result IS NULL LIMIT 1`,
    [e, signalId]
  );
  return r.rows[0] || null;
}

async function abrirTradeDemo(email, signalId) {
  const e = emailNorm(email);
  const conta = await iniciarDemo(e);
  if (Number(conta.balance) < STAKE) {
    const err = new Error('insufficient_demo_balance');
    err.code = 'insufficient_demo_balance';
    throw err;
  }
  const aberto = await tradeAberto(e, signalId);
  if (aberto) return { account: conta, trade: aberto };
  const saldo = Number(conta.balance) - STAKE;
  if (!temBanco()) {
    conta.balance = saldo;
    conta.updated_at = new Date().toISOString();
    memoria.demoContas.set(e, conta);
    const trade = {
      id: memoria.nextDemoTradeId(),
      email: e,
      signal_id: Number(signalId),
      stake: STAKE,
      result: null,
      payout: null,
      created_at: new Date().toISOString(),
    };
    memoria.demoTrades.push(trade);
    return { account: conta, trade };
  }
  await query(
    'UPDATE cashclub_demo_accounts SET balance = $2, updated_at = NOW() WHERE email = $1',
    [e, saldo]
  );
  const r = await query(
    `INSERT INTO cashclub_demo_trades (email, signal_id, stake) VALUES ($1,$2,$3) RETURNING *`,
    [e, signalId, STAKE]
  );
  return { account: await contaDemo(e), trade: r.rows[0] };
}

async function resolverTradeDemo(email, signalId, result) {
  const e = emailNorm(email);
  const trade = await tradeAberto(e, signalId);
  if (!trade) return { account: await contaDemo(e), trade: null };
  const ganhou = result === 'win';
  const payout = ganhou ? STAKE + STAKE * PAYOUT : 0;
  const conta = await contaDemo(e);
  const saldo = Number(conta.balance) + payout;
  if (!temBanco()) {
    trade.result = result;
    trade.payout = payout;
    trade.resolved_at = new Date().toISOString();
    conta.balance = saldo;
    conta.updated_at = new Date().toISOString();
    memoria.demoContas.set(e, conta);
    return { account: conta, trade };
  }
  await query(
    `UPDATE cashclub_demo_trades SET result = $3, payout = $4, resolved_at = NOW()
      WHERE email = $1 AND signal_id = $2 AND result IS NULL`,
    [e, signalId, result, payout]
  );
  await query(
    'UPDATE cashclub_demo_accounts SET balance = $2, updated_at = NOW() WHERE email = $1',
    [e, saldo]
  );
  return { account: await contaDemo(e), trade: { ...trade, result, payout } };
}

module.exports = {
  BANCA,
  STAKE,
  PAYOUT,
  contaDemo,
  iniciarDemo,
  abrirTradeDemo,
  resolverTradeDemo,
};
