'use strict';

const mailer = require('./mailer');
const store = require('./store');
const { lerProgresso } = require('../membros/store');
const { EN, PT, ehCashClub, FUNIS } = require('../catalogo/cashclub');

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

async function onboardingEmails(funil) {
  const f = funil || EN;
  const buyers = await store.compradoresAcesso(20, f);
  const sentRows = await store.emailsDoTipo('D', f);
  const sent = new Set(sentRows.map((r) => String(r.email).toLowerCase() + '|' + r.kind));
  let n = 0;
  for (const b of buyers) {
    const email = store.emailNorm(b.email);
    const days = (Date.now() - new Date(b.created_at).getTime()) / 86400000;
    const kind = KINDS.find(([k, d]) => days >= d && !sent.has(email + '|' + k));
    if (!kind) continue;
    const progresso = await lerProgresso(email, f);
    const ctx = ctxDoProgresso(progresso);
    const name = await store.nomeDaVenda(email, f);
    const tpl = mailer.onboardingEmail(kind[0], name, ctx, f);
    if (!tpl) continue;
    if (await store.emailSuprimido(email)) continue;
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    for (const [k, d] of KINDS) if (d <= kind[1]) await store.logEmail(email, k, f);
    if (r.sent) n++;
    else log('onboarding fail', email, r.reason);
    if (n >= 40) break;
  }
  if (n) log('onboarding sent', n, f);
}

async function pocketReminders(funil) {
  const f = funil || EN;
  const buyers = await store.compradoresAcesso(14, f);
  const sentRows = await store.emailsDoTipo('POCKET', f);
  const sent = new Set(sentRows.map((r) => String(r.email).toLowerCase() + '|' + r.kind));
  let n = 0;
  for (const b of buyers) {
    const email = store.emailNorm(b.email);
    const progresso = await lerProgresso(email, f);
    const ctx = ctxDoProgresso(progresso);
    const days = (Date.now() - new Date(b.created_at).getTime()) / 86400000;
    let kind = null;
    if (!ctx.deposit) {
      if (!sent.has(email + '|POCKET1') && days >= 1 && (ctx.lessons >= 3 || ctx.hasPlan)) kind = 'POCKET1';
      else if (sent.has(email + '|POCKET1') && !sent.has(email + '|POCKET2') && days >= 3) kind = 'POCKET2';
    }
    if (!kind) continue;
    if (await store.emailSuprimido(email)) continue;
    const name = await store.nomeDaVenda(email, f);
    const tpl = mailer.pocketReminderEmail(kind, name, ctx, f);
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    await store.logEmail(email, kind, f);
    if (r.sent) {
      n++;
      log('pocket reminder', kind, email);
    }
    if (n >= 40) break;
  }
}

async function accessReminders(funil) {
  const f = funil || EN;
  const buyers = await store.compradoresAcesso(14, f);
  const sentRows = await store.emailsDoTipo('ACCESS', f);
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
    const progresso = await lerProgresso(email, f);
    const ctx = ctxDoProgresso(progresso);
    if (ctx.loginCount > 0 || ctx.lastLogin) continue;
    const st = byEmail[email] || { max: 0, last: 0 };
    const next = st.max + 1;
    if (next > 2) continue;
    if (st.last && Date.now() - st.last < 20 * 3600 * 1000) continue;
    const days = (Date.now() - new Date(b.created_at).getTime()) / 86400000;
    const gate = next === 1 ? 0.12 : 2;
    if (days < gate) continue;
    let nm = await store.nomeDaVenda(email, f);
    if (nm && (String(nm).includes('@') || String(nm).length < 2)) nm = null;
    const tpl = mailer.accessReminderEmail(next, nm, f);
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    await store.logEmail(email, 'ACCESS{next}'.replace('{next}', String(next)), f);
    if (r.sent) n++;
    else log('access fail', email, r.reason);
    if (n >= 40) break;
  }
  if (n) log('access reminders sent', n, f);
}

async function recoveryEmails(funil) {
  const f = funil || EN;
  const r1 = await store.recoveryPendente(1, f);
  for (const r of r1) {
    const tpl = mailer.recoveryEmail(1, r.name, r.product_code, r.status, r.email, f);
    const s = await mailer.sendEmail(r.email, tpl.subject, tpl.html);
    await store.marcarRecoveryEmail(r.email, r.product_code, 1, f);
    log('recovery#1', r.email, r.product_code, s.sent ? 'ok' : s.reason);
  }
  const r2 = await store.recoveryPendente(2, f);
  for (const r of r2) {
    const tpl = mailer.recoveryEmail(2, r.name, r.product_code, r.status, r.email, f);
    const s = await mailer.sendEmail(r.email, tpl.subject, tpl.html);
    await store.marcarRecoveryEmail(r.email, r.product_code, 2, f);
    log('recovery#2', r.email, r.product_code, s.sent ? 'ok' : s.reason);
  }
}

async function leadRecoveryEmails(funil) {
  const f = funil || EN;
  if (process.env.LEADREC_ENABLED !== '1') return;
  const leads = await store.leadsCashClub(f);
  const sentRows = await store.emailsDoTipo('LEADREC', f);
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
    if (await store.acessoJaEnviado(email, f)) continue;
    if (await store.jaComprouProduto(email, 'PPU38CQIEA9', f)) continue;
    if (await store.emailSuprimido(email)) continue;
    const st = byEmail[email] || { max: 0, last: 0 };
    const next = st.max + 1;
    if (next > 3) continue;
    if (st.last && Date.now() - st.last < 20 * 3600 * 1000) continue;
    const days = (Date.now() - new Date(l.created).getTime()) / 86400000;
    const gate = next === 1 ? 0.04 : next === 2 ? 1 : 3;
    if (days < gate) continue;
    const tpl = mailer.leadRecoveryEmail(next, l.name, email, f);
    const r = await mailer.sendEmail(email, tpl.subject, tpl.html);
    await store.logEmail(email, 'LEADREC' + next, f);
    if (r.sent) n++;
    else log('leadrec fail', email, r.reason);
    if (n >= 40) break;
  }
  if (n) log('lead recovery sent', n, f);
}

async function recoveryMultifunil() {
  const recStore = require('./recuperacao-store');
  const rec = require('./recuperacao');
  const MARCADA = [0, 15 * 60_000, 24 * 3600_000, 72 * 3600_000, 120 * 3600_000];
  const pend = await recStore.pendentes();
  let n = 0;
  for (const r of pend) {
    if (ehCashClub(r.funil_id)) continue;
    const toque = Number(r.toques_enviados || 0);
    if (toque >= 4) continue;
    const criado = new Date(r.criado_em || Date.now()).getTime();
    const ultimo = r.ultimo_envio_em ? new Date(r.ultimo_envio_em).getTime() : criado;
    const espera = MARCADA[toque + 1] - MARCADA[toque];
    if (Date.now() - ultimo < espera) continue;
    const tpl = rec.montarEmail({ funilId: r.funil_id, categoria: r.categoria, toque: toque + 1, nome: r.nome, email: r.email });
    if (!tpl) continue;
    const s = await mailer.sendEmail(r.email, tpl.subject, tpl.html, tpl.from);
    await recStore.marcarEnvio(r.email, r.funil_id, r.categoria);
    if (s.sent) n++;
    else log('recuperacao fail', r.funil_id, r.email, s.reason);
    if (n >= 40) break;
  }
  if (n) log('recuperacao sent', n);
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
  for (const f of FUNIS) {
    await run('onboarding:' + f, 3600_000, () => onboardingEmails(f));
    await run('pocket:' + f, 30 * 60_000, () => pocketReminders(f));
    await run('access:' + f, 30 * 60_000, () => accessReminders(f));
    await run('recovery:' + f, 5 * 60_000, () => recoveryEmails(f));
    await run('leadrec:' + f, 60 * 60_000, () => leadRecoveryEmails(f));
  }
  await run('recuperacao', 5 * 60_000, recoveryMultifunil);
  const saude = require('./saude');
  await run('email-health', saude.intervaloMs(), () => saude.dispararLote());
}

function start() {
  if (process.env.SCHEDULER === '0') return log('disabled');
  setTimeout(() => { tick().catch((e) => log('tick', e.message)); }, 15_000);
  setInterval(() => { tick().catch((e) => log('tick', e.message)); }, 60_000);
  log('started');
}

module.exports = { start, tick, ctxDoProgresso };
