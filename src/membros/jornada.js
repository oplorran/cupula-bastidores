'use strict';

const { gravarProgresso, lerProgresso } = require('./store');

function hojeUtc() {
  return new Date().toISOString().slice(0, 10);
}

function ontemUtc() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function proAtivo(progresso, vip) {
  if (vip) return true;
  const until = progresso && progresso.pro && progresso.pro.until;
  return Boolean(until && new Date(until).getTime() > Date.now());
}

async function tocarStreak(email, funilId) {
  const atual = await lerProgresso(email, funilId);
  const streak = (atual && atual.streak) || {};
  const last = streak.last_active || null;
  const hoje = hojeUtc();
  let days = 1;
  if (last === hoje) days = Number(streak.days || 1);
  else if (last === ontemUtc()) days = Number(streak.days || 0) + 1;
  const best = Math.max(Number(streak.best || 0), days);
  const valor = { days, last_active: hoje, best };
  await gravarProgresso(email, funilId, 'streak', valor);
  return valor;
}

async function concederPro(email, funilId, dias) {
  const atual = await lerProgresso(email, funilId);
  const agora = Date.now();
  const atualUntil = atual && atual.pro && atual.pro.until ? new Date(atual.pro.until).getTime() : 0;
  const base = Math.max(agora, atualUntil || 0);
  const until = new Date(base + Number(dias || 7) * 86400000).toISOString();
  await gravarProgresso(email, funilId, 'pro', { until });
  return until;
}

async function confirmarDeposito(email, funilId) {
  const atual = await lerProgresso(email, funilId);
  const pocket = (atual && atual.pocket) || {};
  await gravarProgresso(email, funilId, 'pocket', {
    ...pocket,
    clicked: true,
    deposit: true,
    at: new Date().toISOString(),
  });
  const until = await concederPro(email, funilId, 7);
  return { deposit: true, pro_until: until };
}

module.exports = {
  hojeUtc,
  ontemUtc,
  proAtivo,
  tocarStreak,
  concederPro,
  confirmarDeposito,
};
