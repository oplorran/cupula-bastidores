'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { uidDoEmail } = require('./comunidade');
const { emailNorm, membroPorEmail } = require('./store');
const { concederPro } = require('./jornada');
const { EN, PT, ehCashClub } = require('../catalogo/cashclub');

const CODE_RE = /^[a-z0-9]{3,20}$/;

async function emailDoCodigo(code) {
  const alvo = String(code || '').toLowerCase();
  if (!CODE_RE.test(alvo)) return null;
  if (!temBanco()) {
    for (const m of memoria.membros.values()) {
      if (ehCashClub(m.funil_id) && m.status === 'ativo' && uidDoEmail(m.email) === alvo) return m.email;
    }
    return null;
  }
  const r = await query(`SELECT email FROM membros WHERE funil_id IN ($1, $2) AND status = 'ativo'`, [EN, PT]);
  const hit = r.rows.find((row) => uidDoEmail(row.email) === alvo);
  return hit ? hit.email : null;
}

async function registrarVisita(code, visitorId) {
  const c = String(code || '').toLowerCase();
  if (!CODE_RE.test(c)) return false;
  const vid = String(visitorId || '').slice(0, 120) || null;
  if (!temBanco()) {
    const recente = memoria.referrals.find((r) => r.code === c && r.visitor_id === vid && r.status === 'visit'
      && Date.now() - new Date(r.created_at).getTime() < 86400000);
    if (!recente) {
      memoria.referrals.push({
        id: memoria.nextReferralId(), code: c, visitor_id: vid, status: 'visit', created_at: new Date().toISOString(),
      });
    }
    return true;
  }
  const dup = await query(
    `SELECT 1 FROM cashclub_referrals
      WHERE code = $1 AND visitor_id = $2 AND status = 'visit' AND created_at > NOW() - INTERVAL '1 day'`,
    [c, vid]
  );
  if (!dup.rowCount) {
    await query(`INSERT INTO cashclub_referrals (code, visitor_id, status) VALUES ($1,$2,'visit')`, [c, vid]);
  }
  return true;
}

async function registrarLead(code, email) {
  const c = String(code || '').toLowerCase();
  const e = emailNorm(email);
  if (!CODE_RE.test(c) || !e) return false;
  if (!temBanco()) {
    const dup = memoria.referrals.find((r) => r.buyer_email === e && (r.status === 'lead' || r.status === 'paid'));
    if (!dup) {
      memoria.referrals.push({
        id: memoria.nextReferralId(), code: c, buyer_email: e, status: 'lead', created_at: new Date().toISOString(),
      });
    }
    return true;
  }
  const dup = await query(
    `SELECT 1 FROM cashclub_referrals WHERE buyer_email = $1 AND status IN ('lead','paid')`,
    [e]
  );
  if (!dup.rowCount) {
    await query(`INSERT INTO cashclub_referrals (code, buyer_email, status) VALUES ($1,$2,'lead')`, [c, e]);
  }
  return true;
}

async function resumoReferral(email) {
  const e = emailNorm(email);
  const code = uidDoEmail(e);
  let visits = 0;
  let leads = 0;
  let paid = 0;
  if (!temBanco()) {
    memoria.referrals.forEach((r) => {
      if (r.code !== code) return;
      if (r.status === 'visit') visits += 1;
      if (r.status === 'lead') leads += 1;
      if (r.status === 'paid') paid += 1;
    });
  } else {
    const r = await query(
      `SELECT count(*) FILTER (WHERE status='visit')::int visits,
              count(*) FILTER (WHERE status='lead')::int leads,
              count(*) FILTER (WHERE status='paid')::int paid
         FROM cashclub_referrals WHERE code = $1`,
      [code]
    );
    visits = r.rows[0].visits;
    leads = r.rows[0].leads;
    paid = r.rows[0].paid;
  }
  return { code, visits, leads, paid };
}

async function creditarReferral({ buyerEmail, src, tx, funilId }) {
  const funil = ehCashClub(funilId) ? funilId : EN;
  const buyer = emailNorm(buyerEmail);
  if (!buyer) return null;
  let code = null;
  const m = /^ref_([a-z0-9]{3,20})$/i.exec(String(src || ''));
  if (m) code = m[1].toLowerCase();
  if (!code) {
    if (!temBanco()) {
      const lead = [...memoria.referrals].reverse().find((r) => r.buyer_email === buyer && r.status === 'lead');
      if (lead) code = lead.code;
    } else {
      const l = await query(
        `SELECT code FROM cashclub_referrals WHERE buyer_email = $1 AND status = 'lead' ORDER BY created_at DESC LIMIT 1`,
        [buyer]
      );
      if (l.rowCount) code = l.rows[0].code;
    }
  }
  if (!code) return null;
  const jaPago = !temBanco()
    ? memoria.referrals.some((r) => r.buyer_email === buyer && r.status === 'paid')
    : (await query(`SELECT 1 FROM cashclub_referrals WHERE buyer_email = $1 AND status = 'paid'`, [buyer])).rowCount > 0;
  if (jaPago) return null;
  const refEmail = await emailDoCodigo(code);
  if (!refEmail || refEmail === buyer) return null;
  const membro = await membroPorEmail(refEmail, funil);
  if (!membro || membro.status !== 'ativo') return null;
  if (!temBanco()) {
    const lead = memoria.referrals.find((r) => r.buyer_email === buyer && r.code === code && r.status === 'lead');
    if (lead) {
      lead.status = 'paid';
      lead.referrer_email = refEmail;
      lead.tx = tx || null;
      lead.paid_at = new Date().toISOString();
    } else {
      memoria.referrals.push({
        id: memoria.nextReferralId(),
        code,
        referrer_email: refEmail,
        buyer_email: buyer,
        status: 'paid',
        tx: tx || null,
        created_at: new Date().toISOString(),
        paid_at: new Date().toISOString(),
      });
    }
  } else {
    await query(
      `UPDATE cashclub_referrals
          SET status = 'paid', referrer_email = $3, tx = $4, paid_at = NOW()
        WHERE buyer_email = $1 AND code = $2 AND status = 'lead'`,
      [buyer, code, refEmail, tx || null]
    );
    await query(
      `INSERT INTO cashclub_referrals (code, referrer_email, buyer_email, status, tx, paid_at)
       SELECT $1, $2, $3, 'paid', $4, NOW()
       WHERE NOT EXISTS (SELECT 1 FROM cashclub_referrals WHERE buyer_email = $3 AND status = 'paid')`,
      [code, refEmail, buyer, tx || null]
    );
  }
  const until = await concederPro(refEmail, funil, 7);
  return { referrer: refEmail, code, pro_until: until };
}

module.exports = {
  CODE_RE,
  emailDoCodigo,
  registrarVisita,
  registrarLead,
  resumoReferral,
  creditarReferral,
};
