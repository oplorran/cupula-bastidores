'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { emailNorm } = require('../afiliados/store');

function inicioPeriodo(periodo) {
  const agora = new Date();
  if (periodo === 'hoje') {
    const d = new Date(agora);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  if (periodo === '7d') return new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000);
  if (periodo === '30d') return new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);
  return null;
}

function noPeriodo(iso, inicio) {
  if (!inicio) return true;
  const t = new Date(iso).getTime();
  return Number.isFinite(t) && t >= inicio.getTime();
}

async function adminPorEmail(email) {
  const e = emailNorm(email);
  if (!temBanco()) return memoria.admins.get(e) || null;
  const r = await query('SELECT * FROM admins WHERE email = $1', [e]);
  return r.rows[0] || null;
}

function redigir(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const copia = Array.isArray(obj) ? [] : {};
  for (const [k, v] of Object.entries(obj)) {
    if (/token|senha|password|authorization/i.test(k)) {
      copia[k] = v ? '***' : v;
    } else if (v && typeof v === 'object') {
      copia[k] = redigir(v);
    } else {
      copia[k] = v;
    }
  }
  return copia;
}

async function listarVendas({ funilId, status, periodo, busca }) {
  const inicio = inicioPeriodo(periodo);
  let rows;
  if (!temBanco()) {
    rows = [...memoria.vendas.values()];
  } else {
    const r = await query('SELECT * FROM vendas ORDER BY criado_em DESC LIMIT 2000');
    rows = r.rows;
  }
  const q = String(busca || '').trim().toLowerCase();
  return rows
    .filter((v) => !funilId || v.funil_id === funilId)
    .filter((v) => !status || v.status === status)
    .filter((v) => noPeriodo(v.criado_em, inicio))
    .filter((v) => {
      if (!q) return true;
      return [v.transaction_id, v.email_comprador, v.affiliate_code, v.nome_comprador]
        .join(' ')
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em))
    .map((v) => ({
      transaction_id: v.transaction_id,
      status: v.status,
      valor: Number(v.valor || 0),
      moeda: v.moeda || 'USD',
      produto_codigo: v.produto_codigo,
      plano_codigo: v.plano_codigo,
      email_comprador: v.email_comprador,
      nome_comprador: v.nome_comprador,
      affiliate_code: v.affiliate_code,
      funil_id: v.funil_id,
      criado_em: v.criado_em,
    }));
}

async function listarEventos({ funilId, periodo, nome }) {
  const inicio = inicioPeriodo(periodo);
  let rows;
  if (!temBanco()) rows = memoria.eventos;
  else {
    const r = await query(
      'SELECT id, visitor_id, funil_id, nome, page_url, event_id, payload, criado_em FROM eventos_funil ORDER BY criado_em DESC LIMIT 20000'
    );
    rows = r.rows;
  }
  return rows
    .filter((e) => (!funilId || e.funil_id === funilId) && (!nome || e.nome === nome) && noPeriodo(e.criado_em || e.em, inicio))
    .sort((a, b) => new Date(b.criado_em || b.em) - new Date(a.criado_em || a.em));
}

function fichaEvento(e) {
  const payload = e.payload && typeof e.payload === 'object' ? e.payload : {};
  const custom = payload.custom_data && typeof payload.custom_data === 'object' ? payload.custom_data : {};
  const checkout = payload.checkout_codigo
    || (Array.isArray(custom.content_ids) && custom.content_ids[0])
    || '';
  return {
    criado_em: e.criado_em || e.em || null,
    funil_id: e.funil_id || '',
    nome: e.nome || '',
    visitor_id: e.visitor_id || '',
    page_url: e.page_url || '',
    event_id: e.event_id || '',
    valor: payload.valor != null ? Number(payload.valor) : (custom.value != null ? Number(custom.value) : null),
    moeda: payload.moeda || custom.currency || '',
    checkout_codigo: checkout,
    email: payload.email || '',
    transaction_id: payload.transaction_id || '',
  };
}

async function listarCapi({ periodo }) {
  const inicio = inicioPeriodo(periodo);
  let rows;
  if (!temBanco()) rows = [...memoria.capi.values()].map((c) => ({ ...c, criado_em: c.criado_em || new Date().toISOString() }));
  else {
    const r = await query('SELECT event_name, event_id, transaction_id, pixel_id, sucesso, criado_em FROM capi_envios ORDER BY criado_em DESC LIMIT 5000');
    rows = r.rows;
  }
  return rows.filter((c) => noPeriodo(c.criado_em, inicio));
}

function agregarVendas(vendas) {
  const porMoeda = {};
  const out = {
    total: vendas.length,
    aprovadas: 0,
    pendentes: 0,
    reembolsos: 0,
    chargebacks: 0,
    receita_por_moeda: porMoeda,
    ticket_medio_por_moeda: {},
  };
  const somaAprov = {};
  for (const v of vendas) {
    if (v.status === 'approved') {
      out.aprovadas += 1;
      const m = v.moeda || 'USD';
      porMoeda[m] = (porMoeda[m] || 0) + Number(v.valor || 0);
      somaAprov[m] = (somaAprov[m] || 0) + 1;
    } else if (v.status === 'pending') out.pendentes += 1;
    else if (v.status === 'refunded') out.reembolsos += 1;
    else if (v.status === 'chargeback') out.chargebacks += 1;
  }
  for (const m of Object.keys(porMoeda)) {
    out.ticket_medio_por_moeda[m] = somaAprov[m] ? porMoeda[m] / somaAprov[m] : 0;
  }
  return out;
}

async function metricas({ funilId, periodo }) {
  const vendas = await listarVendas({ funilId, periodo });
  const eventos = await listarEventos({ funilId, periodo });
  const capi = await listarCapi({ periodo });
  const pixelIds = new Set();
  if (funilId) {
    const { funilPorId } = require('../catalogo/store');
    const funil = await funilPorId(funilId);
    if (funil && funil.pixel_id) pixelIds.add(String(funil.pixel_id));
  }
  const capiFunil = funilId
    ? capi.filter((c) => pixelIds.has(String(c.pixel_id)))
    : capi;
  const pageviews = eventos.filter((e) => e.nome === 'PageView').length;
  const checkouts = eventos.filter((e) => e.nome === 'InitiateCheckout').length;
  const purchaseOk = capiFunil.filter((c) => c.event_name === 'Purchase' && c.sucesso).length;
  const purchaseFalha = capiFunil.filter((c) => c.event_name === 'Purchase' && !c.sucesso).length;
  return {
    ...agregarVendas(vendas),
    pageviews,
    checkouts,
    purchase_capi_ok: purchaseOk,
    purchase_capi_falha: purchaseFalha,
    vendas_sem_funil: vendas.filter((v) => !v.funil_id).length,
  };
}

async function webhookRecentes() {
  let rows;
  if (!temBanco()) {
    rows = memoria.webhookLogs.slice(-20).reverse();
  } else {
    const r = await query('SELECT id, token_ok, criado_em FROM webhook_logs ORDER BY id DESC LIMIT 20');
    rows = r.rows;
  }
  return rows.map((w) => ({
    id: w.id || null,
    token_ok: Boolean(w.token_ok ?? w.tokenOk),
    criado_em: w.criado_em || w.em,
  }));
}

module.exports = {
  adminPorEmail,
  listarVendas,
  listarEventos,
  fichaEvento,
  metricas,
  webhookRecentes,
  redigir,
  inicioPeriodo,
};
