'use strict';

const mailer = require('./mailer');
const store = require('./store');
const { lerProgresso } = require('../membros/store');

const last = {};
function due(name, ms) {
  const now = Date.now();
  if (!last[name] || now - last[name] >= ms) {
    last[name] = now;
    return true;
  }
  return false;
}
const log = (...a) => console.log('[cashclub-email]', ...a);

function ctxDoProgresso(progresso) {
  const p = progresso || {};
  const lessons = Object.keys(p).filter((k) => k.startsWith('aula-')).length;
  const sinais = p.sinais && typeof p.sinais === 'object' ? p.sinais : {};
  const pocket = p.pocket && typeof p.pocket === 'object' ? p.pocket : {};
  return {
    lessons,
    hasPlan: Boolean(p.plano),
    signals: Number(sinais.n || 0),
    wins: Number(sinais.wins || 0),
    losses: Number(sinais.losses || 0),
    deposit: Boolean(pocket.deposit),
    clicked: Boolean(pocket.clicked),
    loginCount: Number((p.login && p.login.count) || 0),
    lastLogin: (p.login && p.login.at) || null,
  };
}

const KINDS = [['D14', 14], ['D7', 7], ['D3', 3], ['D1', 1]];

async function onboardingEmails() {
  const buyers = await store.compradoresAcesso(20);
  const sentRows = await store.emailsDoTipo('D');
  const sent = new Set(sentRows.map((r) => String(r.email).toLowerCase() + '|' + r.kind));
  let n = 0;
  for (const b of buyers) {
    const email = store.emailNorm(b.email);
    const days = (Date.now() - new Date(b.created_at).getTime()) / 86400000;
    const kind = KINDS.find(([k, d]) => days >= d && !sent.has(email + '|' + k));
    if (!kind) continue;
    const progresso = await lerProgresso(email, store.FUNIL);
    const ctx = ctxDoProgresso(progresso);
    const name = await store.nomeDaVenda(email);
    const tpl = mailer.onboardingEmail(kind[0], name, ctx);
    if (!tpl) continue;
    if (await store.emailSuprimido(email)) continue;
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    for (const [k, d] of KINDS) if (d <= kind[1]) await store.logEmail(email, k);
    if (r.sent) n++;
    else log('onboarding fail', email, r.reason);
    if (n >= 40) break;
  }
  if (n) log('onboarding sent', n);
}

async function pocketReminders() {
  const buyers = await store.compradoresAcesso(14);
  const sentRows = await store.emailsDoTipo('POCKET');
  const sent = new Set(sentRows.map((r) => String(r.email).toLowerCase() + '|' + r.kind));
  let n = 0;
  for (const b of buyers) {
    const email = store.emailNorm(b.email);
    const progresso = await lerProgresso(email, store.FUNIL);
    const ctx = ctxDoProgresso(progresso);
    const days = (Date.now() - new Date(b.created_at).getTime()) / 86400000;
    let kind = null;
    if (!ctx.deposit) {
      if (!sent.has(email + '|POCKET1') && days >= 1 && (ctx.lessons >= 3 || ctx.hasPlan)) kind = 'POCKET1';
      else if (sent.has(email + '|POCKET1') && !sent.has(email + '|POCKET2') && days >= 3) kind = 'POCKET2';
    }
    if (!kind) continue;
    if (await store.emailSuprimido(email)) continue;
    const name = await store.nomeDaVenda(email);
    const tpl = mailer.pocketReminderEmail(kind, name, ctx);
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    await store.logEmail(email, kind);
    if (r.sent) {
      n++;
      log('pocket reminder', kind, email);
    }
    if (n >= 40) break;
  }
}

async function accessReminders() {
  const buyers = await store.compradoresAcesso(14);
  const sentRows = await store.emailsDoTipo('ACCESS');
  const byEmail = {};
  for (const r of sentRows) {
    const e = String(r.email).toLowerCase();
    const st = byEmail[e] || { max: 0, last: 0 };
    const num = parseInt(String(r.kind).replace('ACCESS', ''), 10) || 0;
    if (num > st.max) st.max = num;
    const t = new Date(r.sent_at).getTime();
    if (t > st.last) st.last = t;
    byEmail[e] = st;
  }
  let n = 0;
  for (const b of buyers) {
    const email = store.emailNorm(b.email);
    if (await store.emailSuprimido(email)) continue;
    const progresso = await lerProgresso(email, store.FUNIL);
    const ctx = ctxDoProgresso(progresso);
    if (ctx.loginCount > 0 || ctx.lastLogin) continue;
    const st = byEmail[email] || { max: 0, last: 0 };
    const next = st.max + 1;
    if (next > 2) continue;
    if (st.last && Date.now() - st.last < 20 * 3600 * 1000) continue;
    const days = (Date.now() - new Date(b.created_at).getTime()) / 86400000;
    const gate = next === 1 ? 0.12 : 2;
    if (days < gate) continue;
    let nm = await store.nomeDaVenda(email);
    if (nm && (String(nm).includes('@') || String(nm).length < 2)) nm = null;
    const tpl = mailer.accessReminderEmail(next, nm);
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    await store.logEmail(email, 'ACCESS' + next);
    if (r.sent) n++;
    else log('access fail', email, r.reason);
    if (n >= 40) break;
  }
  if (n) log('access reminders sent', n);
}

async function recoveryEmails() {
  const r1 = await store.recoveryPendente(1);
  for (const r of r1) {
    const tpl = mailer.recoveryEmail(1, r.name, r.product_code, r.status, r.email);
    const s = await mailer.sendEmail(r.email, tpl.subject, tpl.html);
    await store.marcarRecoveryEmail(r.email, r.product_code, 1);
    log('recovery#1', r.email, r.product_code, s.sent ? 'ok' : s.reason);
  }
  const r2 = await store.recoveryPendente(2);
  for (const r of r2) {
    const tpl = mailer.recoveryEmail(2, r.name, r.product_code, r.status, r.email);
    const s = await mailer.sendEmail(r.email, tpl.subject, tpl.html);
    await store.marcarRecoveryEmail(r.email, r.product_code, 2);
    log('recovery#2', r.email, r.product_code, s.sent ? 'ok' : s.reason);
  }
}

async function leadRecoveryEmails() {
  if (process.env.LEADREC_ENABLED !== '1') return;
  const leads = await store.leadsCashClub();
  const sentRows = await store.emailsDoTipo('LEADREC');
  const byEmail = {};
  for (const r of sentRows) {
    const e = String(r.email).toLowerCase();
    const st = byEmail[e] || { max: 0, last: 0 };
    const num = parseInt(String(r.kind).replace('LEADREC', ''), 10) || 0;
    if (num > st.max) st.max = num;
    const t = new Date(r.sent_at).getTime();
    if (t > st.last) st.last = t;
    byEmail[e] = st;
  }
  let n = 0;
  for (const l of leads) {
    const email = store.emailNorm(l.email);
    if (await store.acessoJaEnviado(email)) continue;
    if (await store.jaComprouProduto(email, 'PPU38CQIEA9')) continue;
    if (await store.emailSuprimido(email)) continue;
    const st = byEmail[email] || { max: 0, last: 0 };
    const next = st.max + 1;
    if (next > 3) continue;
    if (st.last && Date.now() - st.last < 20 * 3600 * 1000) continue;
    const days = (Date.now() - new Date(l.created).getTime()) / 86400000;
    const gate = next === 1 ? 0.04 : next === 2 ? 1 : 3;
    if (days < gate) continue;
    const tpl = mailer.leadRecoveryEmail(next, l.name, email);
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    await store.logEmail(email, 'LEADREC' + next);
    if (r.sent) n++;
    else log('leadrec fail', email, r.reason);
    if (n >= 40) break;
  }
  if (n) log('lead recovery sent', n);
}

async function tick() {
  const run = async (name, ms, fn) => {
    if (!due(name, ms)) return;
    try {
      await fn();
    } catch (e) {
      log(name, 'error', e.message);
    }
  };
  await run('onboarding', 3600_000, onboardingEmails);
  await run('pocket', 30 * 60_000, pocketReminders);
  await run('access', 30 * 60_000, accessReminders);
  await run('recovery', 5 * 60_000, recoveryEmails);
  await run('leadrec', 60 * 60_000, leadRecoveryEmails);
}

function start() {
  if (process.env.SCHEDULER === '0') return log('disabled');
  setTimeout(() => { tick().catch((e) => log('tick', e.message)); }, 15_000);
  setInterval(() => { tick().catch((e) => log('tick', e.message)); }, 60_000);
  log('started');
}

module.exports = { start, tick, ctxDoProgresso };
