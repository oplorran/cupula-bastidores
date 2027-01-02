'use strict';

/**
 * Health check do serviço de e-mail.
 * Um template por funil, só para a allowlist, sem gravar log de cliente.
 */

const mailer = require('./mailer');
const pt = require('./mailer-pt');
const rec = require('./recuperacao');

const DESTINOS = ['gvempdigital@gmail.com', 'pedroitalodev@gmail.com'];

const FUNIS = [
  'cash-club-en',
  'cash-club-pt',
  'instagram-en',
  'whatsapp-en',
  'lovetrack-gram-en',
  'lovetrack-zap-en',
  'vireon-en',
];

const NOME = 'Teste';
const ALVO = 'perfil.teste';

let emCurso = false;

const log = (...a) => console.log('[email-health]', ...a);

function ligado() {
  return process.env.EMAIL_HEALTH_ENABLED === '1';
}

function intervaloMs() {
  const n = Number(process.env.EMAIL_HEALTH_INTERVAL_MS || 18_000_000);
  return Number.isFinite(n) && n >= 60_000 ? n : 18_000_000;
}

function atrasoMs() {
  const n = Number(process.env.EMAIL_HEALTH_DELAY_MS || 200);
  return Number.isFinite(n) && n >= 0 ? n : 200;
}

function destinos() {
  const bruto = String(process.env.EMAIL_HEALTH_TO || DESTINOS.join(','));
  const pedidos = bruto.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
  const permitidos = new Set(DESTINOS);
  return [...new Set(pedidos.filter((e) => permitidos.has(e)))];
}

function carimbo(agora) {
  const d = agora || new Date();
  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const pegar = (tipo) => (partes.find((p) => p.type === tipo) || {}).value || '';
  return `${pegar('day')}/${pegar('month')} ${pegar('hour')}:${pegar('minute')}`;
}

function assuntoTeste(funilId, assunto, agora) {
  return `[TESTE ${carimbo(agora)}] ${funilId} · ${assunto}`;
}

function modeloDoFunil(funilId, email) {
  if (funilId === 'cash-club-en') {
    return {
      funilId,
      subject: '✅ Your Cash Club access is ready',
      html: mailer.accessEmailHtml(NOME),
      from: null,
    };
  }
  if (funilId === 'cash-club-pt') {
    return {
      funilId,
      subject: '✅ Seu acesso ao Cash Club está liberado',
      html: pt.accessEmailHtml(NOME),
      from: null,
    };
  }
  const tpl = rec.montarEmail({
    funilId,
    categoria: 'checkout_abandon',
    toque: 1,
    nome: NOME,
    email,
    alvo: ALVO,
  });
  if (!tpl) return null;
  return { funilId, subject: tpl.subject, html: tpl.html, from: tpl.from };
}

function listarLote(email, agora) {
  return FUNIS.map((funilId) => {
    const modelo = modeloDoFunil(funilId, email);
    if (!modelo) return null;
    return {
      ...modelo,
      subject: assuntoTeste(funilId, modelo.subject, agora),
    };
  }).filter(Boolean);
}

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function dispararLote(opcoes) {
  const opts = opcoes || {};
  if (!opts.forcar && !ligado()) return { skipped: true, reason: 'disabled' };
  if (emCurso) return { skipped: true, reason: 'em_curso' };

  const enviar = opts.enviar || ((to, subject, html, from) => mailer.sendEmail(to, subject, html, from));
  const agora = opts.agora || new Date();
  const para = destinos();
  if (!para.length) {
    log('sem destinatario permitido');
    return { skipped: true, reason: 'sem_destino' };
  }

  emCurso = true;
  const resultados = [];
  try {
    for (const email of para) {
      const lote = listarLote(email, agora);
      for (const item of lote) {
        const r = await enviar(email, item.subject, item.html, item.from);
        resultados.push({
          email,
          funilId: item.funilId,
          sent: Boolean(r && r.sent),
          reason: r && r.sent ? null : ((r && r.reason) || 'falha'),
        });
        if (!r || !r.sent) log('fail', item.funilId, email, (r && r.reason) || 'falha');
        const pausa = atrasoMs();
        if (pausa) await esperar(pausa);
      }
    }
  } finally {
    emCurso = false;
  }

  const enviados = resultados.filter((r) => r.sent).length;
  const falhas = resultados.length - enviados;
  log('lote', `enviados=${enviados}`, `falhas=${falhas}`, `destinos=${para.length}`, `funis=${FUNIS.length}`);
  return { skipped: false, enviados, falhas, total: resultados.length, resultados };
}

module.exports = {
  DESTINOS,
  FUNIS,
  ligado,
  intervaloMs,
  destinos,
  carimbo,
  listarLote,
  dispararLote,
};
