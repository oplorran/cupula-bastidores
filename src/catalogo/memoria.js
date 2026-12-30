'use strict';

const funis = new Map();
const produtos = new Map();
const afiliados = new Map();
const codigos = new Map();
const jornadas = new Map();
const vendas = new Map();
const capi = new Map();
const eventos = [];
const webhookLogs = [];
const admins = new Map();
const sessoes = new Map();
const segredos = new Map();
const membros = new Map();
const progresso = new Map();
const sinais = [];
const demoContas = new Map();
const demoTrades = [];
const pushSubs = new Map();
const referrals = [];
let sinalSeq = 1;
let demoTradeSeq = 1;
let referralSeq = 1;

module.exports = {
  funis,
  produtos,
  afiliados,
  codigos,
  jornadas,
  vendas,
  capi,
  eventos,
  webhookLogs,
  admins,
  sessoes,
  segredos,
  membros,
  progresso,
  sinais,
  demoContas,
  demoTrades,
  pushSubs,
  referrals,
  nextSinalId() { return sinalSeq++; },
  nextDemoTradeId() { return demoTradeSeq++; },
  nextReferralId() { return referralSeq++; },
};
