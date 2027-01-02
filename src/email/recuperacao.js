'use strict';

/**
 * E-mails de recuperação multi-funil (Instagram/Zap/Vireon).
 * Copy migrada das esteiras do lovetrack-backend (EN) para o catálogo.
 * Os links de retomada apontam para as páginas de recovery dedicadas
 * (/instagram-en/recovery/, /whatsapp-en/recovery/, /vireon-en/recovery/).
 */

const SITE = String(process.env.PUBLIC_SITE_URL || 'https://cashclubai.com').replace(/\/+$/, '');

const MARCAS = {
  'instagram-en': { nome: 'LoveTrack', host: 'lovetrackinsta.com', cor: '#fb7185', grad: 'linear-gradient(135deg,#f43f5e,#ec4899)' },
  'whatsapp-en': { nome: 'LoveTrack', host: 'lovetrackzap.com', cor: '#fb7185', grad: 'linear-gradient(135deg,#f43f5e,#ec4899)' },
  'lovetrack-gram-en': { nome: 'LoveTrack', host: 'lovetrackinsta.com', cor: '#fb7185', grad: 'linear-gradient(135deg,#f43f5e,#ec4899)' },
  'lovetrack-zap-en': { nome: 'LoveTrack', host: 'lovetrackzap.com', cor: '#fb7185', grad: 'linear-gradient(135deg,#f43f5e,#ec4899)' },
  'vireon-en': { nome: 'Vireon Max', host: 'vireonmax.com', cor: '#2a9d6f', grad: 'linear-gradient(135deg,#2a9d6f,#1b7a52)' },
};

const SEQ = {
  checkout_abandon: {
    1: { assunto: 'You left right before your report', pre: 'Your checkout is still open. It takes 30 seconds to finish.', titulo: 'You were one click away',
      texto: ['You reached the checkout for your {MARCA} report on {ALVO} but did not finish.', 'Your analysis is saved. Finish now and the full report opens instantly:'],
      lista: 'evidencia', botao: 'Finish my access' },
    2: { assunto: 'Still thinking about {ALVO_TXT}?', pre: 'Private, anonymous and instant. Here is how it works.', titulo: 'Here is what you get',
      texto: ['Your report on {ALVO} brings everything the scan found into one private dashboard you open on your phone.', 'No app to install, no access to their phone, and they are never notified.'],
      lista: 'evidencia', botao: 'Open my report' },
    3: { assunto: '50% off to finish your checkout', pre: 'Your report for $18.50 instead of $37.', titulo: 'Half price, today only',
      texto: ['You were so close that we unlocked a private discount on your report about {ALVO}.', 'Full access for <strong style="color:#ffffff;">$18.50</strong> <span style="color:#71717a;text-decoration:line-through;">$37</span>.'],
      botao: 'Unlock for $18.50' },
    4: { assunto: 'Last chance at half price', pre: 'The discount ends tonight.', titulo: 'This is our last email',
      texto: ['Your half-price access to the report on {ALVO} ends tonight.', 'After that it goes back to $37.'],
      botao: 'Get my report for $18.50' },
  },
  sale_cancelled: {
    1: { assunto: 'Your payment did not go through — nothing was charged', pre: 'Your report is saved. Try again in 30 seconds.', titulo: 'Your payment was declined',
      texto: ['Your bank declined the payment for your {MARCA} report on {ALVO}. <strong style="color:#ffffff;">Nothing was charged.</strong>', 'This usually happens with international payments. Your analysis is saved, so you can try again right now.'],
      dicas: true, botao: 'Try again' },
    2: { assunto: 'Your report is still waiting', pre: 'A different card usually works on the first try.', titulo: 'Your report is still saved',
      texto: ['Your report on {ALVO} is still saved and waiting for you.', 'Most people get through on the second try by using a different card or enabling international purchases in their bank app.'],
      dicas: true, botao: 'Finish my access' },
    3: { assunto: '50% off so you can finish today', pre: 'Your report for $18.50 instead of $37.', titulo: 'Half price to make up for it',
      texto: ['Sorry the payment did not go through. To make it easier, your report on {ALVO} is now half price.', 'Full access for <strong style="color:#ffffff;">$18.50</strong> <span style="color:#71717a;text-decoration:line-through;">$37</span>.'],
      botao: 'Unlock for $18.50' },
    4: { assunto: 'Last chance at half price', pre: 'The discount ends tonight.', titulo: 'This is our last email',
      texto: ['Your half-price access to the report on {ALVO} ends tonight.', 'After that it goes back to $37.'],
      botao: 'Get my report for $18.50' },
  },
  funnel_abandon: {
    1: { assunto: 'Your {MARCA} report on {ALVO_TXT} is ready', pre: 'The analysis finished. Your results are saved, but still locked.', titulo: 'Your report is ready',
      texto: ['You started a {MARCA} analysis of {ALVO} but left before opening the results.', 'The scan finished and found activity worth looking at. Here is a preview of what is inside:'],
      lista: 'evidencia', botao: 'Open my report' },
    2: { assunto: 'New activity on {ALVO_TXT} since your search', pre: 'Our system logged new activity after you left.', titulo: 'Something changed since yesterday',
      texto: ['Since your search, {MARCA} logged new activity on {ALVO}.', 'Your report updates automatically, so the newest conversations are already in it. It only takes a minute to see.'],
      lista: 'evidencia', botao: 'See what changed' },
    3: { assunto: '50% off your {MARCA} report — today only', pre: 'Unlock the full report for $18.50 instead of $37.', titulo: '50% off, just for you',
      texto: ['You came this far for a reason. To make the last step easier, we unlocked a private discount on your report about {ALVO}.', 'Full access for <strong style="color:#ffffff;">$18.50</strong> <span style="color:#71717a;text-decoration:line-through;">$37</span>. Same report, instant access, completely anonymous.'],
      botao: 'Unlock for $18.50' },
    4: { assunto: 'Last chance: your 50% off ends tonight', pre: 'After tonight the discount is gone and the report goes back to full price.', titulo: 'This is our last email',
      texto: ['Your discounted access to the report on {ALVO} ends tonight.', 'After that it goes back to $37. If you still want answers, this is the cheapest it will ever be.'],
      botao: 'Get my report for $18.50' },
  },
  price_abandon: {
    1: { assunto: 'Was the price the problem?', pre: 'You saw the plans and stopped. Here is what you actually get.', titulo: 'You were one step away',
      texto: ['You finished the {MARCA} analysis of {ALVO} and reached the plans, but did not pick one.', 'With full access you see everything the scan found, in one private report:'],
      lista: 'evidencia', botao: 'See my report' },
    2: { assunto: 'Private, anonymous and instant', pre: 'They will never know you looked.', titulo: 'Nobody will know you checked',
      texto: ['{MARCA} works without touching their phone and without notifying anyone. Your search on {ALVO} stays between you and us.', 'Payment is processed securely and the report opens right away, on your phone.'],
      botao: 'Open my report' },
    3: { assunto: '50% off your report — today only', pre: 'Full access for $18.50 instead of $37.', titulo: 'We cut the price in half',
      texto: ['Since the price held you back, here is a private discount on your report about {ALVO}.', 'Full access for <strong style="color:#ffffff;">$18.50</strong> <span style="color:#71717a;text-decoration:line-through;">$37</span>, today only.'],
      botao: 'Unlock for $18.50' },
  },
};

// Vireon do mecanismo próprio (o Vireon não tem esteira no lovetrack).
const VIREON = {
  sale_cancelled: {
    1: { assunto: "Your payment didn't go through — nothing was charged", titulo: 'Your card was declined',
      texto: ['Your bank declined the payment for your Vireon protocol. <strong style="color:#ffffff;">Nothing was charged.</strong>', 'This usually happens with international payments. Your protocol is saved — try again right now.'],
      dicas: true, botao: 'Try again' },
    2: { assunto: 'Your Vireon protocol is still waiting', titulo: 'Your protocol is still saved',
      texto: ['Your Vireon protocol is still saved and waiting for you.', 'Most people get through on the second try with a different card or by enabling international purchases in their bank app.'],
      dicas: true, botao: 'Finish my access' },
  },
  checkout_abandon: {
    1: { assunto: 'You left right before your protocol', titulo: 'You were one click away',
      texto: ['You reached the checkout for your Vireon protocol but did not finish.', 'Your protocol is saved. Finish now and get instant access.'],
      botao: 'Finish my access' },
    2: { assunto: 'Your Vireon protocol is still waiting', titulo: 'Your protocol is still saved',
      texto: ['Your personalized protocol is still reserved for you.', 'Complete the checkout to unlock your protocol and private app access.'],
      botao: 'Open my protocol' },
    3: { assunto: '50% off to finish your Vireon protocol', titulo: 'Half price, today only',
      texto: ['You were so close that we unlocked a private discount on your Vireon protocol.', 'Full access for <strong style="color:#ffffff;">$14.90</strong> <span style="color:#71717a;text-decoration:line-through;">$23</span>.'],
      botao: 'Unlock for $14.90' },
    4: { assunto: 'Last chance at half price', titulo: 'This is our last email',
      texto: ['Your discounted access to your Vireon protocol ends tonight.', 'After that it goes back to $23.'],
      botao: 'Get my protocol for $14.90' },
  },
  funnel_abandon: {
    1: { assunto: 'Your Vireon protocol is ready', titulo: 'Your protocol is ready',
      texto: ['You completed the Vireon assessment but left before unlocking your protocol.', 'Your personalized protocol is saved and still locked. Here is what is inside:'],
      lista: 'vireon', botao: 'Open my protocol' },
    2: { assunto: 'Your Vireon protocol is still waiting', titulo: 'Still saved for you',
      texto: ['Your personalized protocol is still reserved for you.', 'It takes one minute to unlock it and start your 7-day protocol today.'],
      lista: 'vireon', botao: 'Open my protocol' },
    3: { assunto: '50% off your Vireon protocol — today only', titulo: '50% off, just for you',
      texto: ['You came this far for a reason. We unlocked a private discount on your Vireon protocol.', 'Full access for <strong style="color:#ffffff;">$14.90</strong> <span style="color:#71717a;text-decoration:line-through;">$23</span>.'],
      botao: 'Unlock for $14.90' },
    4: { assunto: 'Last chance: your 50% off ends tonight', titulo: 'This is our last email',
      texto: ['Your discounted access to your Vireon protocol ends tonight.', 'After that it goes back to $23. If you still want it, this is the cheapest it will ever be.'],
      botao: 'Get my protocol for $14.90' },
  },
  price_abandon: {
    1: { assunto: 'Was the price the problem?', titulo: 'You were one step away',
      texto: ['You finished the Vireon assessment and reached the plans, but did not pick one.', 'With full access you get your complete personalized protocol:'],
      lista: 'vireon', botao: 'See my protocol' },
    2: { assunto: 'Private, anonymous and instant', titulo: 'Your protocol is ready when you are',
      texto: ['Your personalized Vireon protocol is saved and waiting.', 'Payment is processed securely and access is instant, on any device.'],
      botao: 'Open my protocol' },
    3: { assunto: '50% off your Vireon protocol — today only', titulo: 'We cut the price in half',
      texto: ['Since the price held you back, here is a private discount on your Vireon protocol.', 'Full access for <strong style="color:#ffffff;">$14.90</strong> <span style="color:#71717a;text-decoration:line-through;">$23</span>, today only.'],
      botao: 'Unlock for $14.90' },
  },
};

const EV = [
  '<tr><td style="padding:9px 14px;font-family:Arial,sans-serif;font-size:14px;color:#d4d4d8;border-left:3px solid %COR%;">&#128172; Hidden conversations: <strong style="color:%COR%;">locked</strong></td></tr>',
  '<tr><td style="padding:9px 14px;font-family:Arial,sans-serif;font-size:14px;color:#d4d4d8;border-left:3px solid %COR%;">&#128465; Deleted messages: <strong style="color:%COR%;">locked</strong></td></tr>',
  '<tr><td style="padding:9px 14px;font-family:Arial,sans-serif;font-size:14px;color:#d4d4d8;border-left:3px solid %COR%;">&#127769; Late-night activity: <strong style="color:%COR%;">locked</strong></td></tr>',
];
const EV_VIREON = [
  '<tr><td style="padding:9px 14px;font-family:Arial,sans-serif;font-size:14px;color:#d4d4d8;border-left:3px solid %COR%;">&#128203; Personalized protocol and doses: <strong style="color:%COR%;">locked</strong></td></tr>',
  '<tr><td style="padding:9px 14px;font-family:Arial,sans-serif;font-size:14px;color:#d4d4d8;border-left:3px solid %COR%;">&#129514; Step-by-step preparation guide: <strong style="color:%COR%;">locked</strong></td></tr>',
  '<tr><td style="padding:9px 14px;font-family:Arial,sans-serif;font-size:14px;color:#d4d4d8;border-left:3px solid %COR%;">&#128197; Daily action plan and tracker: <strong style="color:%COR%;">locked</strong></td></tr>',
];
const DICAS = [
  'Use a different card (debit cards often work best)',
  'Turn on international or online purchases in your bank app',
  'Make sure the billing details match your card',
];

function esc(s) {
  return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function recuperacaoUrl(funilId, categoria, toque, email) {
  const host = MARCAS[funilId] ? `https://${MARCAS[funilId].host}` : SITE;
  const base = funilId === 'lovetrack-gram-en' ? 'instagram-en/gram' : (funilId === 'lovetrack-zap-en' ? 'whatsapp-en/zap' : funilId);
  const q = new URLSearchParams({ m: 'rec', c: categoria, n: String(toque) });
  if (email) q.set('email', String(email).toLowerCase());
  return `${host}/${base}/recovery/?${q.toString()}`;
}

function montaHtml(marca, t, href, toque) {
  const cor = marca.cor;
  const parag = t.texto.map((p) => `<p style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#d4d4d8;">${p}</p>`).join('');
  const linhas = t.lista === 'vireon' ? EV_VIREON : EV;
  const lista = (t.lista === 'evidencia' || t.lista === 'vireon')
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 24px;background:#18181b;border-radius:12px;">${linhas.join('').replace(/%COR%/g, cor)}</table>`
    : '';
  const dicas = t.dicas
    ? `<p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:14px;color:#a1a1aa;">What usually fixes it:</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;">${DICAS.map((d) => `<tr><td style="padding:9px 14px;font-family:Arial,sans-serif;font-size:14px;color:#d4d4d8;border-left:3px solid #a78bfa;">${esc(d)}</td></tr>`).join('')}</table>`
    : '';
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${esc(marca.nome)}</title></head>
<body style="margin:0;padding:0;background:#09090b;">
<div style="display:none;font-size:1px;color:#09090b;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${esc(t.pre || '')}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#09090b;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;">
<tr><td align="center" style="padding:0 0 22px;"><span style="font-family:Arial,sans-serif;font-size:22px;font-weight:bold;color:#ffffff;">${esc(marca.nome)}</span></td></tr>
<tr><td style="background:#111113;border:1px solid #27272a;border-radius:16px;padding:32px 28px;">
<h1 style="margin:0 0 18px;font-family:Arial,sans-serif;font-size:24px;line-height:1.3;color:#ffffff;">${esc(t.titulo)}</h1>
${parag}${lista}${dicas}
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" style="padding:6px 0 8px;">
<a href="${href}" target="_blank" style="display:inline-block;padding:16px 34px;border-radius:12px;background:${marca.grad};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;">${esc(t.botao)} &rarr;</a>
</td></tr></table>
<p style="margin:18px 0 0;text-align:center;font-family:Arial,sans-serif;font-size:12px;color:#71717a;">&#128274; Secure payment &nbsp;&bull;&nbsp; 100% anonymous &nbsp;&bull;&nbsp; Instant access</p>
</td></tr>
<tr><td align="center" style="padding:22px 10px 0;font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#52525b;">
You are receiving this because you started an analysis on ${esc(marca.nome)}.<br><a href="%UNSUBSCRIBELINK%" style="color:#71717a;text-decoration:underline;">Unsubscribe</a>
</td></tr></table></td></tr></table></body></html>`;
}

function montarEmail({ funilId, categoria, toque, nome, email, alvo }) {
  const marca = MARCAS[funilId];
  if (!marca) return null;
  const tabela = (funilId === 'vireon-en' && VIREON[categoria]) ? VIREON[categoria] : (SEQ[categoria] || null);
  let t = tabela && tabela[toque];
  if (!t) {
    // últimos toques (3/4) do Vireon caem na esteira genérica, com texto próprio
    const fallback = (funilId === 'vireon-en' ? VIREON[categoria] : SEQ[categoria]) || {};
    t = fallback[toque] || null;
  }
  if (!t) return null;
  const alvoHtml = alvo ? `<strong style="color:#ffffff;">${esc(alvo)}</strong>` : 'the profile you searched';
  const alvoTxt = alvo || 'the profile you searched';
  const troca = (s) => String(s || '')
    .split('{ALVO}').join(alvoHtml)
    .split('{ALVO_TXT}').join(alvoTxt)
    .split('{MARCA}').join(marca.nome)
    .split('{SUJEITO}').join(funilId === 'vireon-en' ? 'Your Vireon protocol' : `Your ${marca.nome} report on ${alvoTxt}`);
  const href = recuperacaoUrl(funilId, categoria, toque, email);
  const tpl = { ...t, texto: t.texto.map(troca), titulo: troca(t.titulo), pre: troca(t.pre || '') };
  return {
    subject: troca(t.assunto),
    html: montaHtml(marca, tpl, href, toque),
    from: `${marca.nome} <access@gramcloud.site>`,
  };
}

module.exports = { MARCAS, SEQ, VIREON, montarEmail, recuperacaoUrl };
