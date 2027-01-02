'use strict';

/**
 * Gera previews locais de todos os templates de e-mail do catálogo.
 * Uso: node scripts/preview-emails.js
 * Saída: email-previews/index.html (abre no navegador)
 */

const fs = require('fs');
const path = require('path');
const mailer = require('../src/email/mailer');

function esc(s) {
  return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

const EMAIL = 'cliente.demo@exemplo.com';
const NOME = 'John';

// [id, label, from, assunto, html]
const emails = [];

function add(id, label, fn) {
  const tpl = fn();
  if (!tpl) return;
  emails.push({ id, label, subject: tpl.subject, html: tpl.html });
}

// 1. E-mail de acesso
emails.push({
  id: 'access',
  label: 'Acesso pós-compra',
  subject: '✅ Your Cash Club access is ready',
  html: mailer.accessEmailHtml(NOME),
});

// 2. Onboarding D1/D3/D7/D14 — todas as variantes
const ctxs = [
  { id: 'd1-zero', label: 'D1 — sem aula assistida', ctx: { lessons: 0, hasPlan: false, signals: 0, wins: 0, losses: 0 } },
  { id: 'd1-watched', label: 'D1 — já assistiu aulas', ctx: { lessons: 2, hasPlan: false, signals: 0, wins: 0, losses: 0 } },
  { id: 'd3-noplan', label: 'D3 — sem plano', ctx: { lessons: 2, hasPlan: false, signals: 0, wins: 0, losses: 0 } },
  { id: 'd3-nosignal', label: 'D3 — com plano, sem sinal', ctx: { lessons: 2, hasPlan: true, signals: 0, wins: 0, losses: 0 } },
  { id: 'd3-complete', label: 'D3 — plano + sinal', ctx: { lessons: 2, hasPlan: true, signals: 2, wins: 1, losses: 0 } },
  { id: 'd7-nosignal', label: 'D7 — sem sinal', ctx: { lessons: 1, hasPlan: true, signals: 0, wins: 0, losses: 0 } },
  { id: 'd7-comsignals', label: 'D7 — com sinais', ctx: { lessons: 3, hasPlan: true, signals: 5, wins: 4, losses: 1 } },
];
ctxs.forEach(({ id, label, ctx }) => {
  const kind = id.startsWith('d1') ? 'D1' : id.startsWith('d3') ? 'D3' : 'D7';
  add('onb-' + id, 'Onboarding — ' + label, () => mailer.onboardingEmail(kind, NOME, ctx));
});
add('onb-d14', 'Onboarding — D14 (Pro grátis)', () => mailer.onboardingEmail('D14', NOME, {}));

// 3. Lembretes Pocket
const pocketCtxs = [
  { id: 'pocket-1', label: 'Pocket — ainda não abriu conta', ctx: { deposit: false, clicked: false } },
  { id: 'pocket-2', label: 'Pocket — criou conta, sem depósito', ctx: { deposit: false, clicked: true } },
  { id: 'pocket-3', label: 'Pocket — depósito confirmado', ctx: { deposit: true, clicked: true } },
];
pocketCtxs.forEach(({ id, label, ctx }) => {
  add(id, label, () => mailer.pocketReminderEmail('POCKET1', NOME, ctx));
});

// 4. Lembretes de acesso
add('access-rem-1', 'Acesso — passo 1', () => mailer.accessReminderEmail(1, NOME));
add('access-rem-2', 'Acesso — passo 2', () => mailer.accessReminderEmail(2, NOME));

// 5. Recuperação de compra
add('rec-dep-1', 'Recuperação — cartão recusado (passo 1)', () => mailer.recoveryEmail(1, NOME, 'PPU38CQIEA9', '5', EMAIL));
add('rec-aband-1', 'Recuperação — abandonou checkout (passo 1)', () => mailer.recoveryEmail(1, NOME, 'PPU38CQIEA9', '12', EMAIL));
add('rec-last', 'Recuperação — last call (passo 2)', () => mailer.recoveryEmail(2, NOME, 'PPU38CQIEA9', '12', EMAIL));

// 6. Recuperação de lead
add('lead-1', 'Lead — passo 1', () => mailer.leadRecoveryEmail(1, NOME, EMAIL));
add('lead-2', 'Lead — passo 2', () => mailer.leadRecoveryEmail(2, NOME, EMAIL));
add('lead-3', 'Lead — passo 3', () => mailer.leadRecoveryEmail(3, NOME, EMAIL));

const outDir = path.join(__dirname, '..', 'email-previews');
fs.mkdirSync(outDir, { recursive: true });

// Salva cada HTML individual
for (const e of emails) {
  fs.writeFileSync(path.join(outDir, e.id + '.html'), e.html);
}

const links = emails.map((e) => (
  '<li><a href="' + e.id + '.html" target="_blank">' + esc(e.label) + '</a>' +
  '<span class="subj">' + esc(e.subject) + '</span></li>'
)).join('\n');

const index = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Modelos de e-mail — Cash Club</title>
<style>
body{margin:0;background:#090909;color:#eaeaea;font-family:Arial,Helvetica,sans-serif}
.wrap{max-width:760px;margin:0 auto;padding:32px 20px}
h1{font-size:22px;margin:0 0 6px}
p.lead{color:#888;font-size:13px;margin:0 0 22px}
ul{list-style:none;padding:0;margin:0}
li{background:#111;border:1px solid #262626;border-radius:12px;padding:14px 16px;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline}
li a{color:#a8ff16;font-weight:700;text-decoration:none;font-size:14px}
li a:hover{text-decoration:underline}
.subj{color:#999;font-size:12.5px}
</style></head><body><div class="wrap">
<h1>Modelos de e-mail — Cash Club</h1>
<p class="lead">${emails.length} variações geradas a partir de <code>src/email/mailer.js</code> com dados de exemplo (${esc(EMAIL)}). Clique para abrir cada uma em uma aba nova.</p>
<ul>${links}</ul>
</div></body></html>`;

fs.writeFileSync(path.join(outDir, 'index.html'), index);

console.log(JSON.stringify({
  ok: true,
  pasta: outDir,
  index: path.join(outDir, 'index.html'),
  modelos: emails.map((e) => ({ id: e.id, label: e.label, subject: e.subject })),
}, null, 2));
