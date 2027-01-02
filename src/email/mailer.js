'use strict';

const { shortHash } = require('./uid');
const pt = require('./mailer-pt');
const { PT } = require('../catalogo/cashclub');

function ehPt(funil) {
  return String(funil || '') === PT;
}

function sitePublico() {
  const dominio = String(process.env.PUBLIC_SITE_URL || process.env.DOMINIO_CASH_CLUB_EN || 'cashclubai.com')
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '');
  if (/^https?:\/\//i.test(process.env.PUBLIC_SITE_URL || '')) {
    return String(process.env.PUBLIC_SITE_URL).replace(/\/+$/, '');
  }
  return 'https://' + dominio;
}

function loginUrl() {
  return sitePublico() + '/app/login';
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function accessLoveTrackEmailHtml(firstName, link) {
  const safe = esc(String(firstName || '').slice(0, 40));
  const hi = safe ? `Hi ${safe},` : 'Hi,';
  const url = esc(String(link || ''));
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#09090b;font-family:Arial,Helvetica,sans-serif;color:#e4e4e7">
  <div style="max-width:520px;margin:0 auto;padding:32px 22px">
    <div style="text-align:center;margin-bottom:22px">
      <span style="display:inline-block;background:#f43f5e;color:#fff;font-weight:900;font-size:18px;padding:10px 16px;border-radius:12px">LoveTrack</span>
    </div>
    <div style="background:#111113;border:1px solid #27272a;border-radius:18px;padding:26px 22px">
      <h1 style="color:#fff;font-size:21px;margin:0 0 10px">Your LoveTrack access is ready</h1>
      <p style="color:#b8b8b8;font-size:14px;line-height:1.6;margin:0 0 18px">${hi}<br>Your purchase is confirmed. Open your LoveTrack Console with the same e-mail you used at checkout — no password needed.</p>
      <a href="${url}" style="display:block;text-align:center;background:#f43f5e;color:#fff;font-weight:800;font-size:16px;text-decoration:none;padding:15px;border-radius:14px;margin:0 0 16px">Open my console →</a>
      <p style="color:#888;font-size:13px;line-height:1.6;margin:0">Use the same e-mail from your purchase. If you have any problem, reply to this e-mail.</p>
      <div style="border-top:1px solid #27272a;margin:20px 0 0;padding-top:16px">
        <p style="color:#666;font-size:12px;line-height:1.6;margin:0">Or copy this link:<br><span style="color:#fb7185;word-break:break-all">${url}</span></p>
      </div>
    </div>
    <p style="color:#555;font-size:11px;text-align:center;margin:18px 0 0">You received this because you purchased LoveTrack.</p>
  </div></body></html>`;
}

function accessLoveTrackEmail(firstName, link) {
  return { subject: 'Your LoveTrack access is ready', html: accessLoveTrackEmailHtml(firstName, link) };
}

function accessEmailHtml(firstName) {
  const safe = esc(String(firstName || '').slice(0, 40));
  const hi = safe ? `Hi ${safe},` : 'Hi,';
  const APP_LOGIN = loginUrl();
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#090909;font-family:Arial,Helvetica,sans-serif;color:#eaeaea">
  <div style="max-width:520px;margin:0 auto;padding:32px 22px">
    <div style="text-align:center;margin-bottom:22px">
      <span style="display:inline-block;background:#a8ff16;color:#090909;font-weight:900;font-size:18px;padding:10px 16px;border-radius:12px">Cash Club</span>
    </div>
    <div style="background:#111;border:1px solid #262626;border-radius:18px;padding:26px 22px">
      <h1 style="color:#fff;font-size:21px;margin:0 0 10px">✅ Your access is ready</h1>
      <p style="color:#b8b8b8;font-size:14px;line-height:1.6;margin:0 0 18px">${hi}<br>Your purchase is confirmed and your Cash Club account is active. Tap below to open your app and start using the AI.</p>
      <a href="${APP_LOGIN}" style="display:block;text-align:center;background:#a8ff16;color:#090909;font-weight:800;font-size:16px;text-decoration:none;padding:15px;border-radius:14px;margin:0 0 16px">Access my account →</a>
      <p style="color:#b8b8b8;font-size:14px;line-height:1.6;margin:0 0 14px">To start trading with the AI signals, complete these 3 steps in the app:</p>
      <ol style="margin:0 0 16px;padding-left:18px;color:#b8b8b8;font-size:14px;line-height:1.65">
        <li>Watch the 5 lessons (22 min)</li>
        <li>Set your goals plan (1 min)</li>
        <li>Open your <b style="color:#eaeaea">Pocket Option</b> account and deposit with bonus code <b style="color:#a8ff16">50START</b></li>
      </ol>
      <p style="color:#888;font-size:13px;line-height:1.6;margin:0">Sign in with <b style="color:#eaeaea">the same e-mail you used at checkout</b>. No password needed.</p>
      <div style="border-top:1px solid #262626;margin:20px 0 0;padding-top:16px">
        <p style="color:#666;font-size:12px;line-height:1.6;margin:0">Or copy this link:<br><span style="color:#a8ff16;word-break:break-all">${APP_LOGIN}</span></p>
      </div>
    </div>
    <p style="color:#555;font-size:11px;text-align:center;margin:18px 0 0">You received this because you purchased Cash Club AI.</p>
  </div></body></html>`;
}

async function sendAccessEmail(to, firstName, funil) {
  if (ehPt(funil)) return sendEmail(to, '✅ Seu acesso ao Cash Club está liberado', pt.accessEmailHtml(firstName));
  return sendEmail(to, '✅ Your Cash Club access is ready', accessEmailHtml(firstName));
}

function unsubUrl(email) {
  return sitePublico() + '/u?e=' + encodeURIComponent(email || '') + '&k=' + shortHash(String(email || '').toLowerCase());
}

function unsubUrlPara(email, funil) {
  return ehPt(funil) ? pt.unsubUrlPt(email) : unsubUrl(email);
}
function layout({ title, intro, bullets, cta, ctaUrl, foot, badge, unsub }) {
  const SITE = sitePublico();
  const li = (bullets || []).map((b) => `<li style="margin:0 0 8px;color:#c8c8c8;font-size:14px;line-height:1.55">${b}</li>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#090909;font-family:Arial,Helvetica,sans-serif;color:#eaeaea">
  <div style="max-width:520px;margin:0 auto;padding:32px 22px">
    <div style="text-align:center;margin-bottom:22px"><span style="display:inline-block;background:#a8ff16;color:#090909;font-weight:900;font-size:18px;padding:10px 16px;border-radius:12px">Cash Club</span></div>
    <div style="background:#111;border:1px solid #262626;border-radius:18px;padding:26px 22px">
      ${badge ? `<p style="margin:0 0 10px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#a8ff16;font-weight:800">${badge}</p>` : ''}
      <h1 style="color:#fff;font-size:21px;margin:0 0 10px;line-height:1.3">${title}</h1>
      <p style="color:#b8b8b8;font-size:14px;line-height:1.6;margin:0 0 ${li ? '14px' : '18px'}">${intro}</p>
      ${li ? `<ul style="margin:0 0 18px;padding-left:18px">${li}</ul>` : ''}
      ${cta ? `<a href="${ctaUrl}" style="display:block;text-align:center;background:#a8ff16;color:#090909;font-weight:800;font-size:16px;text-decoration:none;padding:15px;border-radius:14px;margin:0 0 16px">${cta}</a>` : ''}
      ${foot ? `<p style="color:#888;font-size:13px;line-height:1.6;margin:0">${foot}</p>` : ''}
    </div>
    <p style="color:#555;font-size:11px;text-align:center;margin:18px 0 0">Cash Club AI · <a href="${SITE}/app/perfil.html" style="color:#777">Manage preferences</a>${unsub ? ` · <a href="${unsubUrl(unsub)}" style="color:#777">Unsubscribe</a>` : ''}</p>
  </div></body></html>`;
}

async function sendEmail(to, subject, html, de) {
  const key = process.env.RESEND_API_KEY;
  const from = de || process.env.RESEND_FROM || 'Cash Club AI <access@gramcloud.site>';
  if (!key) return { sent: false, reason: 'resend_not_configured' };
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i.test(to)) return { sent: false, reason: 'invalid_email' };
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    if (r.ok) return { sent: true };
    return { sent: false, reason: `resend_${r.status}: ${(await r.text().catch(() => '')).slice(0, 120)}` };
  } catch (e) {
    return { sent: false, reason: e.message };
  }
}

const hi = (n) => {
  const s = esc(String(n || '').split(/\s+/)[0].slice(0, 40));
  return s ? `Hi ${s},` : 'Hi,';
};

function onboardingEmail(kind, name, ctx, funil) {
  if (ehPt(funil)) return pt.onboardingEmail(kind, name, ctx);
  const SITE = sitePublico();
  const c = ctx || {};
  const L = c.lessons || 0;
  const S = c.signals || 0;
  const wr = (c.wins + c.losses) ? Math.round((c.wins / (c.wins + c.losses)) * 100) : null;
  if (kind === 'D1') {
    if (L === 0) return { subject: 'Your first lesson takes 3 minutes', html: layout({ badge: 'Day 1', title: 'Start with Lesson 01 — it\'s 3 minutes', intro: `${hi(name)}<br>Members who watch the first lesson on day one are 3× more likely to generate their first signal this week. Lesson 01 is short and shows exactly how the AI works.`, cta: 'Watch Lesson 01 →', ctaUrl: `${SITE}/app/inicio.html#lessons`, foot: 'Sign in with the same e-mail you used at checkout.' }) };
    return { subject: 'Nice start — here\'s your next step', html: layout({ badge: 'Day 1', title: `You've watched ${L} of 5 lessons`, intro: `${hi(name)}<br>Good pace. The next step is your Goals plan: it takes 1 minute and tells you exactly how much to start with and what to expect per month.`, cta: 'Build my plan →', ctaUrl: `${SITE}/app/accelerator.html` }) };
  }
  if (kind === 'D3') {
    if (!c.hasPlan) return { subject: 'Your plan is missing (1 minute)', html: layout({ badge: 'Day 3', title: 'Set your goal before your first trade', intro: `${hi(name)}<br>Trading without a plan is how people lose money. The Goals tool asks 3 questions and gives you a recommended starting capital and a realistic monthly target.`, cta: 'Set my goal →', ctaUrl: `${SITE}/app/accelerator.html` }) };
    if (S === 0) return { subject: 'Your first AI signal is waiting', html: layout({ badge: 'Day 3', title: 'Generate your first signal today', intro: `${hi(name)}<br>Your plan is set. Now tap <b>Generate signal</b>: 3 engines scan 9 live markets and show you the best entry with a 60-second window. Start on a demo account if you prefer.`, cta: 'Generate a signal →', ctaUrl: `${SITE}/app/trade.html` }) };
    return { subject: 'Your week 1 checklist', html: layout({ badge: 'Day 3', title: 'You\'re ahead of 80% of members', intro: `${hi(name)}<br>Lessons, plan and signals — you've touched all three. Here is what the top members do next:`, bullets: ['Trade only signals with <b>3/3 consensus</b> when starting out', 'Use the <b>suggested entry</b> shown in each signal (2% of your capital)', 'Mark Win/Loss after each trade so your stats are real'], cta: 'Open the app →', ctaUrl: `${SITE}/app/trade.html` }) };
  }
  if (kind === 'D7') {
    if (S > 0) return { subject: 'Your first week in numbers', html: layout({ badge: 'Week 1', title: `${S} signals${wr != null ? ` · ${wr}% win rate` : ''}`, intro: `${hi(name)}<br>That's your first week. ${wr != null && wr >= 60 ? 'Strong start — keep the same discipline.' : 'Consistency beats intensity: 2–3 high-consensus signals a day is the pace that works.'} Check the community ranking to see where you stand.`, cta: 'See my ranking →', ctaUrl: `${SITE}/app/ranking.html` }) };
    return { subject: 'Still no signal? Here\'s the 2-minute version', html: layout({ badge: 'Week 1', title: 'Generate one signal — just to see it', intro: `${hi(name)}<br>You don't need to trade it. Open Trade, tap Generate, and watch the 3 engines vote. Most people get it instantly once they see one real signal.`, cta: 'Try it now →', ctaUrl: `${SITE}/app/trade.html` }) };
  }
  if (kind === 'D14') {
    return { subject: 'Get 7 days of Pro for free', html: layout({ badge: 'Day 14', title: 'Invite a friend, unlock Pro', intro: `${hi(name)}<br>Every friend who joins through your link gives you <b>7 days of Pro</b>: no cooldown between signals, 3 extra markets and priority opportunity alerts. Your link is in your Profile.`, bullets: ['Install the app on your home screen (Profile → Install)', 'Turn on notifications to get 3/3-consensus alerts', 'Share your link from Profile → Invite friends'], cta: 'Get my invite link →', ctaUrl: `${SITE}/app/perfil.html` }) };
  }
  return null;
}

function pocketReminderEmail(kind, name, ctx, funil) {
  if (ehPt(funil)) return pt.pocketReminderEmail(kind, name, ctx);
  const SITE = sitePublico();
  const c = ctx || {};
  if (c.deposit) {
    return { subject: '✅ Your Pocket account is active — start trading', html: layout({ badge: 'Step 3 complete', title: 'You are fully activated', intro: `${hi(name)}<br>Your Pocket Option account and deposit are confirmed. Open Trade and generate your first signal with the AI.`, bullets: ['Use signals with 3/3 consensus when starting out', 'Use the suggested entry (2% of your capital)', 'Mark Win/Loss after each trade so your stats are real'], cta: 'Open Trade →', ctaUrl: `${SITE}/app/trade.html` }) };
  }
  if (c.clicked) {
    return { subject: 'One step left: confirm your Pocket deposit', html: layout({ badge: 'Almost there', title: 'You created the account — now the deposit', intro: `${hi(name)}<br>Your Pocket Option account is created. To trade the AI signals you need to deposit at least <b>$50</b> and tap <b>"I already created my account &amp; deposited"</b> in the app.`, bullets: ['Use bonus code <b style="color:#a8ff16">50START</b> on your first deposit', 'Start small: $50 minimum', 'Confirm the deposit in the app to reach 100%'], cta: 'Confirm my deposit →', ctaUrl: `${SITE}/app/inicio.html#pocket` }) };
  }
  return { subject: 'Your AI is ready — activate your Pocket account', html: layout({ badge: 'Step 3', title: 'The last step: open your Pocket Option account', intro: `${hi(name)}<br>You watched the lessons and set your plan. The signals only make sense if you can trade them: open your broker account with the <b>same e-mail</b> you used at checkout and deposit at least <b>$50</b>.`, bullets: ['Create your account in 2 minutes', 'Use bonus code <b style="color:#a8ff16">50START</b> on your first deposit', 'Confirm the deposit in the app'], cta: 'Activate my Pocket account →', ctaUrl: `${SITE}/app/inicio.html#pocket` }) };
}

function accessReminderEmail(step, name, funil) {
  if (ehPt(funil)) return pt.accessReminderEmail(step, name);
  const APP_LOGIN = loginUrl();
  if (step === 1) return { subject: "Your Cash Club app is waiting — you haven't opened it yet", html: layout({ badge: 'Access ready', title: 'You paid, but your app is still closed', intro: `${hi(name)}<br>Your Cash Club account is active and the AI is already scanning the markets — but you haven't signed in yet. It takes 10 seconds: use the same e-mail you bought with, no password.`, bullets: ['AI signal engine — 3 engines, 9 live markets', '5 short lessons — zero to your first trade', 'Your $200 starting balance is waiting inside'], cta: 'Open my app →', ctaUrl: APP_LOGIN, foot: 'Sign in with the same e-mail you used at checkout.' }) };
  return { subject: 'Your AI is sitting idle — turn it on', html: layout({ badge: 'Reminder', title: "The AI is ready. You just haven't turned it on.", intro: `${hi(name)}<br>You bought Cash Club but still haven't opened the app. Every day you wait is a day the AI isn't working for you. Open it now — one minute to activate.`, cta: 'Activate my app →', ctaUrl: APP_LOGIN, foot: 'Same e-mail you used at checkout · no password needed.' }) };
}

const CHECKOUTS = {
  PPU38CQIEA9: { name: 'Hub AI', url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true', front: true },
  PPU38CQIEAL: { name: 'Hub AI Plans', url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true' },
  PPU38CQIEAP: { name: 'Hub AI Income', url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true' },
  PPU38CQIEAS: { name: 'Hub AI Eternal', url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true' },
  PPPBFSJS: { name: 'Hub AI', url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true', front: true },
  PPPBFSJT: { name: 'Hub AI Plans', url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true' },
  PPPBFSK0: { name: 'Hub AI Income', url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true' },
  PPPBFSK1: { name: 'Hub AI Eternal', url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true' },
  PPLQQR8K0: { name: 'Hub AI', url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true', front: true },
  PPLQQR8KB: { name: 'Hub AI Plans', url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true' },
  PPLQQR8KE: { name: 'Hub AI Income', url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true' },
  PPLQQR8KG: { name: 'Hub AI Eternal', url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true' },
};

function recoveryEmail(step, name, productCode, status, email, funil) {
  if (ehPt(funil)) return pt.recoveryEmail(step, name, productCode, status, email);
  const SITE = sitePublico();
  const p = CHECKOUTS[String(productCode || '').toUpperCase()] || CHECKOUTS.PPU38CQIEA9;
  const declined = String(status) === '5';
  const payUrl = p.url + '&email=' + encodeURIComponent(email || '') + '&src=recovery' + step;
  const pageUrl = SITE + '/r?src=recovery' + step + '&email=' + encodeURIComponent(email || '');
  const coupon = process.env.RECOVERY_COUPON || '';
  if (step === 1) {
    if (declined) return { subject: 'Your payment didn\'t go through', html: layout({ title: 'Your card was declined — nothing was charged', intro: `${hi(name)}<br>The bank blocked the payment for <b>${p.name}</b>. This usually means a daily limit or an international-purchase lock. Try again with another card, or the same card after approving it in your bank app.`, cta: 'Try again →', ctaUrl: payUrl, foot: 'Your spot and price are held for 24 hours.', unsub: email }) };
    return { subject: 'You left before finishing', html: layout({ title: `Your ${p.name} access is one step away`, intro: `${hi(name)}<br>Your order wasn't completed. Everything is still here: the AI signals, the 5 lessons and your activation plan. See exactly what's waiting:`, bullets: ['3 AI engines scanning 9 live markets', '5 short lessons (22 min total)', 'Access e-mail arrives instantly after payment'], cta: 'See what\'s waiting →', ctaUrl: pageUrl, foot: 'Your price is locked for the next 24 hours.', unsub: email }) };
  }
  const url2 = declined ? payUrl : pageUrl;
  const bullets = coupon ? [`Use code <b style="color:#a8ff16">${esc(coupon)}</b> at checkout`, 'Valid for the next 24 hours only'] : ['Instant access after payment', '7-day guarantee — zero risk'];
  return { subject: coupon ? `Last call — code ${coupon} inside` : 'Last call for your access', html: layout({ badge: 'Expires in 24h', title: coupon ? 'A discount to finish today' : 'Your price lock ends today', intro: `${hi(name)}<br>This is the last reminder about your <b>${p.name}</b> order. ${coupon ? 'We added a discount code for you:' : 'After today the current price is gone.'}`, bullets, cta: 'Finish now →', ctaUrl: url2, unsub: email }) };
}

function leadRecoveryEmail(step, name, email, funil) {
  if (ehPt(funil)) return pt.leadRecoveryEmail(step, name, email);
  const url = sitePublico() + '/r?src=leadrec' + step + '&email=' + encodeURIComponent(email || '');
  if (step === 1) return { subject: 'The AI is holding your free license', html: layout({ badge: 'Your free license', title: 'You started — the AI is holding your spot', intro: `${hi(name)}<br>You asked for access to the Cash Club AI but didn't finish. Your free license and $200 starting balance are still reserved. See what the AI found while you were away:`, bullets: ['3 AI engines (GPT, Gemini, Copilot) scanning 9 live markets', '~83% historical accuracy — it even tells you when NOT to trade', 'Start with as little as $50'], cta: 'See my reserved access →', ctaUrl: url, foot: '7-day money-back guarantee — zero risk.', unsub: email }) };
  if (step === 2) return { subject: 'Is the AI really worth it? (members answer)', html: layout({ badge: 'Still deciding?', title: 'The 3 questions everyone asks before starting', intro: `${hi(name)}<br>Most people hesitate for the same reasons — "is it a scam?", "do I need experience?", "what if I lose?". We answer all three, with real members' results. Watch the short presentation and decide for yourself.`, cta: 'Watch the presentation →', ctaUrl: url, foot: 'No experience needed · cancel anytime · 7-day guarantee.', unsub: email }) };
  return { subject: 'Last call — your free license is about to be released', html: layout({ badge: 'Expires soon', title: 'Your reserved license is about to open to someone else', intro: `${hi(name)}<br>We held your free Cash Club AI license and $200 balance as long as we could, but we can't keep it reserved forever. This is the last reminder before it's released.`, bullets: ['Instant access the moment you activate', 'One-time $27 — no subscription', '7-day money-back guarantee'], cta: 'Claim my license now →', ctaUrl: url, unsub: email }) };
}

module.exports = {
  sitePublico,
  sendAccessEmail,
  accessLoveTrackEmailHtml,
  accessLoveTrackEmail,
  accessEmailHtml,
  sendEmail,
  onboardingEmail,
  recoveryEmail,
  leadRecoveryEmail,
  accessReminderEmail,
  pocketReminderEmail,
  CHECKOUTS,
};
