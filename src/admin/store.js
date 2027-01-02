'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { emailNorm, mapaAfiliadosPorCodigo } = require('../afiliados/store');
const { codigoAfiliadoDaVenda, dadosAfiliadoDaVenda } = require('../perfectpay/afiliado-venda');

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

function parseDataDia(valor, fimDoDia) {
  const s = String(valor || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [ano, mes, dia] = s.split('-').map(Number);
  const d = new Date(ano, mes - 1, dia, fimDoDia ? 23 : 0, fimDoDia ? 59 : 0, fimDoDia ? 59 : 0, fimDoDia ? 999 : 0);
  return Number.isFinite(d.getTime()) ? d : null;
}

function intervaloPeriodo({ periodo, de, ate } = {}) {
  const customDe = parseDataDia(de, false);
  const customAte = parseDataDia(ate, true);
  if (periodo === 'custom' || customDe || customAte) {
    let inicio = customDe;
    let fim = customAte;
    if (inicio && fim && inicio.getTime() > fim.getTime()) {
      inicio = parseDataDia(ate, false);
      fim = parseDataDia(de, true);
    }
    return { inicio, fim };
  }
  return { inicio: inicioPeriodo(periodo), fim: null };
}

function noPeriodo(iso, inicio, fim) {
  if (!inicio && !fim) return true;
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return false;
  if (inicio && t < inicio.getTime()) return false;
  if (fim && t > fim.getTime()) return false;
  return true;
}

function noIntervalo(iso, intervalo) {
  const faixa = intervalo || {};
  return noPeriodo(iso, faixa.inicio, faixa.fim);
}

function paginar(lista, pagina, porPagina) {
  const por = Math.min(100, Math.max(5, Number(porPagina) || 20));
  const total = Array.isArray(lista) ? lista.length : 0;
  const paginas = Math.max(1, Math.ceil(total / por) || 1);
  const pag = Math.min(paginas, Math.max(1, Number(pagina) || 1));
  const inicio = (pag - 1) * por;
  return {
    itens: (lista || []).slice(inicio, inicio + por),
    total,
    pagina: pag,
    por_pagina: por,
    paginas,
  };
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

function fichaAfiliadoDaVenda(venda, mapa) {
  const dados = dadosAfiliadoDaVenda(venda);
  const codigo = dados.codigo || codigoAfiliadoDaVenda(venda);
  if (!codigo) {
    return {
      affiliate_code: null,
      afiliado_nome: '',
      afiliado_email: '',
      afiliado_cadastrado: false,
      afiliado_removido: false,
    };
  }
  const cadastro = mapa.get(codigo) || null;
  return {
    affiliate_code: codigo,
    afiliado_nome: (cadastro && cadastro.nome) || dados.nome || '',
    afiliado_email: (cadastro && cadastro.email) || dados.email || '',
    afiliado_cadastrado: Boolean(cadastro),
    afiliado_removido: Boolean(cadastro && cadastro.removido),
  };
}

async function carregarVendasBrutas() {
  if (!temBanco()) return [...memoria.vendas.values()];
  const r = await query(
    `SELECT transaction_id, status, valor, moeda, produto_codigo, plano_codigo,
            email_comprador, nome_comprador, affiliate_code, src, funil_id, raw_json, criado_em
     FROM vendas
     ORDER BY criado_em DESC`
  );
  return r.rows;
}

async function listarVendas({ funilId, status, periodo, busca, de, ate }) {
  const intervalo = intervaloPeriodo({ periodo, de, ate });
  const [rows, mapa] = await Promise.all([carregarVendasBrutas(), mapaAfiliadosPorCodigo()]);
  const q = String(busca || '').trim().toLowerCase();
  return rows
    .filter((v) => !funilId || v.funil_id === funilId)
    .filter((v) => !status || v.status === status)
    .filter((v) => noIntervalo(v.criado_em, intervalo))
    .map((v) => {
      const afiliado = fichaAfiliadoDaVenda(v, mapa);
      return {
        transaction_id: v.transaction_id,
        status: v.status,
        valor: Number(v.valor || 0),
        moeda: v.moeda || 'USD',
        produto_codigo: v.produto_codigo,
        plano_codigo: v.plano_codigo,
        email_comprador: v.email_comprador,
        nome_comprador: v.nome_comprador,
        funil_id: v.funil_id,
        criado_em: v.criado_em,
        ...afiliado,
      };
    })
    .filter((v) => {
      if (!q) return true;
      return [v.transaction_id, v.email_comprador, v.affiliate_code, v.nome_comprador, v.afiliado_nome, v.afiliado_email]
        .join(' ')
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em));
}

function chaveRanking(venda) {
  if (venda.afiliado_email) return 'email:' + venda.afiliado_email;
  if (venda.affiliate_code) return 'codigo:' + venda.affiliate_code;
  return '';
}

async function rankingAfiliados({ periodo, de, ate, busca } = {}) {
  const vendas = await listarVendas({ periodo, de, ate });
  const q = String(busca || '').trim().toLowerCase();
  const grupos = new Map();
  for (const venda of vendas) {
    const chave = chaveRanking(venda);
    if (!chave) continue;
    const atual = grupos.get(chave) || {
      chave,
      nome: venda.afiliado_nome || '',
      email: venda.afiliado_email || '',
      cadastrado: Boolean(venda.afiliado_cadastrado),
      removido: Boolean(venda.afiliado_removido),
      codigos: new Set(),
      aprovadas: 0,
      reembolsos: 0,
      chargebacks: 0,
      receita_por_moeda: {},
    };
    if (venda.affiliate_code) atual.codigos.add(venda.affiliate_code);
    if (!atual.nome && venda.afiliado_nome) atual.nome = venda.afiliado_nome;
    if (!atual.email && venda.afiliado_email) atual.email = venda.afiliado_email;
    atual.cadastrado = atual.cadastrado || Boolean(venda.afiliado_cadastrado);
    atual.removido = atual.removido || Boolean(venda.afiliado_removido);
    if (venda.status === 'approved') {
      atual.aprovadas += 1;
      const moeda = venda.moeda || 'USD';
      atual.receita_por_moeda[moeda] = (atual.receita_por_moeda[moeda] || 0) + Number(venda.valor || 0);
    } else if (venda.status === 'refunded') atual.reembolsos += 1;
    else if (venda.status === 'chargeback') atual.chargebacks += 1;
    grupos.set(chave, atual);
  }
  const lista = [...grupos.values()]
    .map((item) => ({
      ...item,
      nome: item.nome || (item.cadastrado ? '' : 'Não cadastrado'),
      codigos: [...item.codigos].sort(),
    }))
    .filter((item) => item.aprovadas || item.reembolsos || item.chargebacks)
    .filter((item) => {
      if (!q) return true;
      return [item.nome, item.email, item.codigos.join(' ')].join(' ').toLowerCase().includes(q);
    })
    .sort((a, b) => b.aprovadas - a.aprovadas || b.reembolsos - a.reembolsos || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  return lista.map((item, i) => ({ ...item, posicao: i + 1 }));
}

async function listarEventos({ funilId, periodo, nome, de, ate, busca }) {
  const intervalo = intervaloPeriodo({ periodo, de, ate });
  const q = String(busca || '').trim().toLowerCase();
  let rows;
  if (!temBanco()) rows = memoria.eventos;
  else {
    const r = await query(
      'SELECT id, visitor_id, funil_id, nome, page_url, event_id, payload, criado_em FROM eventos_funil ORDER BY criado_em DESC LIMIT 20000'
    );
    rows = r.rows;
  }
  return rows
    .filter((e) => (!funilId || e.funil_id === funilId) && (!nome || e.nome === nome) && noIntervalo(e.criado_em || e.em, intervalo))
    .filter((e) => {
      if (!q) return true;
      const ficha = fichaEvento(e);
      return [ficha.visitor_id, ficha.page_url, ficha.email, ficha.transaction_id, ficha.checkout_codigo, ficha.funil_id, ficha.nome]
        .join(' ')
        .toLowerCase()
        .includes(q);
    })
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

async function listarCapi({ periodo, de, ate }) {
  const intervalo = intervaloPeriodo({ periodo, de, ate });
  let rows;
  if (!temBanco()) rows = [...memoria.capi.values()].map((c) => ({ ...c, criado_em: c.criado_em || new Date().toISOString() }));
  else {
    const r = await query('SELECT event_name, event_id, transaction_id, pixel_id, sucesso, criado_em FROM capi_envios ORDER BY criado_em DESC LIMIT 5000');
    rows = r.rows;
  }
  return rows.filter((c) => noIntervalo(c.criado_em, intervalo));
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

async function metricas({ funilId, periodo, de, ate }) {
  const vendas = await listarVendas({ funilId, periodo, de, ate });
  const eventos = await listarEventos({ funilId, periodo, de, ate });
  const capi = await listarCapi({ periodo, de, ate });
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
  rankingAfiliados,
  listarEventos,
  fichaEvento,
  metricas,
  webhookRecentes,
  redigir,
  inicioPeriodo,
  intervaloPeriodo,
  paginar,
};
