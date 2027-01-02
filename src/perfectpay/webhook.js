'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { produtoPorCheckout, funilPorId, urlPublicaFunil } = require('../catalogo/store');
const { gravarAfiliado } = require('../afiliados/store');
const { itemAfiliado, codigoAfiliadoDaVenda } = require('./afiliado-venda');
const { jornadaPorVisitor, jornadaPorEmail } = require('../jornada/store');
const { enviarCapi, userDataDe } = require('../capi/enviar');
const { sincronizarAcessoDaVenda } = require('../membros/store');
const { creditarReferral } = require('../membros/referral-store');
const { registrarEvento } = require('../funis/eventos');
const { tratarEmailCashClub } = require('../email/fluxo');
const { tratarEmailLoveTrack } = require('../email/fluxo-lovetrack');
const recStore = require('../email/recuperacao-store');
const { ehCashClub } = require('../catalogo/cashclub');

const APROVADOS = new Set(['2', '8', '10']);
const REEMBOLSO = new Set(['7', '9']);
const RECUPERAVEIS = new Set(['5', '12']);

async function tratarRecuperacaoMultifunil(venda, funil) {
  const email = String(venda.email_comprador || '').trim().toLowerCase();
  if (!email || !venda.funil_id) return;
  const status = String(venda.status_enum || '');
  if (RECUPERAVEIS.has(status)) {
    const categoria = status === '5' ? 'sale_cancelled' : 'checkout_abandon';
    await recStore.enfileirar({ email, funilId: venda.funil_id, categoria, status, tx: venda.transaction_id, nome: venda.nome_comprador });
    return;
  }
  if (venda.status === 'approved') {
    await recStore.marcarRecuperada(email, venda.funil_id);
  }
}

function tokensValidos() {
  return [process.env.PERFECTPAY_WEBHOOK_TOKEN, process.env.PERFECTPAY_WEBHOOK_TOKEN_EXTRA]
    .filter(Boolean)
    .flatMap((v) => String(v).split(/[\s,]+/))
    .map((v) => v.trim())
    .filter(Boolean);
}

function temSinalPago({ fbc, fbclid, utmSource }) {
  if (fbc && /^fb\.1\./i.test(String(fbc))) return true;
  if (fbclid && String(fbclid).trim()) return true;
  const src = String(utmSource || '').trim();
  if (!src || /email|activecampaign|recovery|organic|direct|blast/i.test(src)) return false;
  return /^(fb|facebook|ig|instagram|meta|an)([._-]|$)/i.test(src);
}

function moedaDoPostback(body, produto) {
  if (String(body.currency_enum || '') === '1') return 'BRL';
  return (produto && produto.moeda) || 'USD';
}

async function vendaAnteriorDoEmail(email) {
  if (!email) return null;
  const e = String(email).trim().toLowerCase();
  if (!temBanco()) {
    return [...memoria.vendas.values()]
      .filter((v) => v.status === 'approved' && String(v.email_comprador || '').toLowerCase() === e)[0] || null;
  }
  const r = await query(
    "SELECT * FROM vendas WHERE LOWER(email_comprador) = $1 AND status = 'approved' AND atualizado_em >= NOW() - INTERVAL '2 hours' ORDER BY atualizado_em DESC LIMIT 1",
    [e]
  );
  return r.rows[0] || null;
}

async function logWebhook(tokenOk, corpo) {
  if (!temBanco()) {
    memoria.webhookLogs.push({ tokenOk, corpo, em: new Date().toISOString() });
    return;
  }
  await query('INSERT INTO webhook_logs (token_ok, corpo) VALUES ($1, $2)', [tokenOk, corpo]);
}

async function upsertVenda(venda) {
  if (!temBanco()) {
    const atual = memoria.vendas.get(venda.transaction_id) || {};
    const agora = new Date().toISOString();
    const comissaoInformada = Array.isArray(venda.raw_json && venda.raw_json.commission);
    memoria.vendas.set(venda.transaction_id, {
      ...atual,
      ...venda,
      affiliate_code: comissaoInformada ? venda.affiliate_code : (venda.affiliate_code || atual.affiliate_code || null),
      criado_em: atual.criado_em || venda.criado_em || agora,
      atualizado_em: agora,
    });
    return;
  }
  await query(
    `INSERT INTO vendas (
        transaction_id, status, status_enum, produto_codigo, plano_codigo, valor, moeda,
        email_comprador, nome_comprador, telefone_comprador, affiliate_code, src, sck, funil_id, raw_json
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
     ON CONFLICT (transaction_id) DO UPDATE SET
        status = EXCLUDED.status,
        status_enum = EXCLUDED.status_enum,
        produto_codigo = COALESCE(EXCLUDED.produto_codigo, vendas.produto_codigo),
        plano_codigo = COALESCE(EXCLUDED.plano_codigo, vendas.plano_codigo),
        valor = EXCLUDED.valor,
        email_comprador = COALESCE(EXCLUDED.email_comprador, vendas.email_comprador),
        nome_comprador = COALESCE(EXCLUDED.nome_comprador, vendas.nome_comprador),
        affiliate_code = CASE
          WHEN jsonb_typeof(EXCLUDED.raw_json->'commission') = 'array' THEN EXCLUDED.affiliate_code
          ELSE COALESCE(EXCLUDED.affiliate_code, vendas.affiliate_code)
        END,
        funil_id = COALESCE(EXCLUDED.funil_id, vendas.funil_id),
        raw_json = EXCLUDED.raw_json,
        atualizado_em = NOW()`,
    [
      venda.transaction_id, venda.status, venda.status_enum, venda.produto_codigo, venda.plano_codigo,
      venda.valor, venda.moeda, venda.email_comprador, venda.nome_comprador, venda.telefone_comprador,
      venda.affiliate_code, venda.src, venda.sck, venda.funil_id, venda.raw_json,
    ]
  );
}

async function vendaJaTemPurchase(transactionId) {
  if (!temBanco()) {
    return [...memoria.capi.values()].some((c) => c.transactionId === transactionId && c.eventName === 'Purchase' && c.sucesso);
  }
  const r = await query(
    `SELECT 1 FROM capi_envios WHERE transaction_id = $1 AND event_name = 'Purchase' AND sucesso = TRUE LIMIT 1`,
    [transactionId]
  );
  return r.rows.length > 0;
}

async function processarPostback(body) {
  const token = body && body.token;
  const lista = tokensValidos();
  const tokenOk = lista.length > 0 && lista.includes(token);
  await logWebhook(tokenOk, body || {});
  if (!tokenOk) {
    const err = new Error('Invalid webhook token');
    err.status = 403;
    throw err;
  }

  const code = body.code;
  if (!code) {
    const err = new Error('code ausente');
    err.status = 400;
    throw err;
  }

  const statusEnum = String(body.sale_status_enum || '0');
  const product = body.product || {};
  const plan = body.plan || {};
  const customer = body.customer || {};
  const metadata = body.metadata || {};
  const commission = Array.isArray(body.commission) ? body.commission : [];

  const checkoutCodigo = plan.code || product.code || '';
  const jornadaPrevia = (metadata.sck && await jornadaPorVisitor(metadata.sck))
    || (customer.email && await jornadaPorEmail(customer.email))
    || {};
  const produto = await produtoPorCheckout(checkoutCodigo, jornadaPrevia.funil_id)
    || await produtoPorCheckout(product.code, jornadaPrevia.funil_id);
  const funil = produto ? await funilPorId(produto.funil_id) : null;

  const afiliadoComissao = itemAfiliado({ commission, metadata, src: metadata.src });
  const affiliate = codigoAfiliadoDaVenda({ commission, metadata, src: metadata.src });

  if (affiliate && produto && afiliadoComissao && afiliadoComissao.email) {
    await gravarAfiliado({
      email: afiliadoComissao.email,
      nome: afiliadoComissao.name,
      codigo: affiliate,
      produtoId: produto.id,
    });
  }

  const status = APROVADOS.has(statusEnum)
    ? 'approved'
    : REEMBOLSO.has(statusEnum)
      ? (statusEnum === '9' ? 'chargeback' : 'refunded')
      : statusEnum === '1' ? 'pending' : 'other';

  const venda = {
    transaction_id: String(code),
    status,
    status_enum: statusEnum,
    produto_codigo: product.code || null,
    plano_codigo: plan.code || null,
    valor: Number(body.sale_amount || 0),
    moeda: moedaDoPostback(body, produto),
    email_comprador: customer.email || null,
    nome_comprador: customer.full_name || null,
    telefone_comprador: [customer.phone_area_code, customer.phone_number].filter(Boolean).join('') || null,
    affiliate_code: affiliate,
    src: metadata.src || null,
    sck: metadata.sck || null,
    funil_id: funil ? funil.id : null,
    raw_json: body,
  };
  await upsertVenda(venda);
  await sincronizarAcessoDaVenda(venda, produto);
  if (venda.status === 'approved' && ehCashClub(venda.funil_id)) {
    try {
      await creditarReferral({ buyerEmail: venda.email_comprador, src: venda.src, tx: venda.transaction_id, funilId: venda.funil_id });
    } catch (err) {
      console.error('[referral]', err.message);
    }
  }
  try {
    await tratarEmailCashClub(venda);
  } catch (err) {
    console.error('[mailer]', err.message);
  }
  try {
    await tratarEmailLoveTrack(venda);
  } catch (err) {
    console.error('[mailer-lovetrack]', err.message);
  }
  if (venda.funil_id && !ehCashClub(venda.funil_id)) {
    try {
      await tratarRecuperacaoMultifunil(venda, funil);
    } catch (err) {
      console.error('[recuperacao]', err.message);
    }
  }

  const jornada = jornadaPrevia;
  const visitorId = metadata.sck || jornada.visitor_id || null;
  const eventSourceUrl = funil ? urlPublicaFunil(funil) : null;
  const payloadEvento = {
    transaction_id: venda.transaction_id,
    valor: venda.valor,
    moeda: venda.moeda,
    checkout_codigo: checkoutCodigo,
    email: venda.email_comprador,
    affiliate_code: venda.affiliate_code,
    status: venda.status,
  };

  if (APROVADOS.has(statusEnum)) {
    await registrarEvento({
      visitor_id: visitorId,
      funil_id: funil ? funil.id : null,
      nome: 'Purchase',
      page_url: eventSourceUrl,
      event_id: `perfectpay_${venda.transaction_id}_purchase`,
      payload: payloadEvento,
    });
  } else if (REEMBOLSO.has(statusEnum)) {
    await registrarEvento({
      visitor_id: visitorId,
      funil_id: funil ? funil.id : null,
      nome: 'Refund',
      page_url: eventSourceUrl,
      event_id: `perfectpay_${venda.transaction_id}_refund`,
      payload: payloadEvento,
    });
  }

  if (!funil) return { ok: true, venda, capi: { skipped: true, motivo: 'funil_nao_mapeado' } };

  let fbc = metadata._fbc || metadata.fbc || jornada.fbc || null;
  let fbp = metadata._fbp || metadata.fbp || jornada.fbp || null;
  let fbclid = metadata.fbclid || jornada.fbclid || null;
  let utmSource = metadata.utm_source || jornada.utm_source || null;
  if (customer.email && (!fbc || !utmSource)) {
    const anterior = await vendaAnteriorDoEmail(customer.email);
    const metaAnt = (anterior && anterior.raw_json && anterior.raw_json.metadata) || {};
    fbc = fbc || metaAnt._fbc || metaAnt.fbc || null;
    fbp = fbp || metaAnt._fbp || metaAnt.fbp || null;
    fbclid = fbclid || metaAnt.fbclid || null;
    utmSource = utmSource || metaAnt.utm_source || null;
  }

  if (APROVADOS.has(statusEnum)) {
    if (await vendaJaTemPurchase(venda.transaction_id)) {
      return { ok: true, venda, capi: { dedup: true } };
    }
    if (!temSinalPago({ fbc, fbclid, utmSource })) {
      return { ok: true, venda, capi: { skipped: true, motivo: 'sem_sinal_pago' } };
    }
    const eventId = `perfectpay_${venda.transaction_id}_purchase`;
    const capi = await enviarCapi({
      funil,
      eventName: 'Purchase',
      eventId,
      eventSourceUrl,
      transactionId: venda.transaction_id,
      userData: userDataDe({
        email: customer.email,
        phone: venda.telefone_comprador,
        nome: customer.full_name,
        cidade: customer.city,
        estado: customer.state,
        pais: customer.country,
        fbc: fbc || (fbclid ? `fb.1.${Date.now()}.${fbclid}` : null),
        fbp,
        ip: customer.ip,
        ua: customer.user_agent,
        externalId: visitorId,
      }),
      customData: {
        currency: venda.moeda,
        value: venda.valor,
        content_ids: [checkoutCodigo],
        content_type: 'product',
      },
    });
    return { ok: true, venda, capi };
  }

  if (REEMBOLSO.has(statusEnum)) {
    const eventId = `perfectpay_${venda.transaction_id}_refund`;
    const capi = await enviarCapi({
      funil,
      eventName: 'Refund',
      eventId,
      eventSourceUrl,
      transactionId: venda.transaction_id,
      userData: userDataDe({ email: customer.email, nome: customer.full_name, fbc, fbp }),
      customData: { currency: venda.moeda, value: venda.valor },
    });
    return { ok: true, venda, capi };
  }

  return { ok: true, venda, capi: { skipped: true, motivo: 'status_sem_purchase' } };
}

async function vendasParaCatchUp() {
  if (!temBanco()) {
    return [...memoria.vendas.values()].filter((v) => v.status === 'approved' || !v.funil_id);
  }
  const r = await query(`SELECT * FROM vendas WHERE status = 'approved' OR funil_id IS NULL`);
  return r.rows;
}

async function catchUpPurchases() {
  const vendas = await vendasParaCatchUp();
  for (const venda of vendas) {
    if (venda.status === 'approved' && venda.funil_id && await vendaJaTemPurchase(venda.transaction_id)) continue;
    if (!venda.raw_json) continue;
    try {
      await processarPostback(typeof venda.raw_json === 'string' ? JSON.parse(venda.raw_json) : venda.raw_json);
    } catch (err) {
      console.error('catch-up', venda.transaction_id, err.message);
    }
  }
}

async function recalcularCodigosAfiliado() {
  let rows;
  if (!temBanco()) rows = [...memoria.vendas.values()];
  else {
    const r = await query('SELECT transaction_id, affiliate_code, src, raw_json, produto_codigo, plano_codigo, funil_id FROM vendas');
    rows = r.rows;
  }
  const { produtoPorCheckout } = require('../catalogo/store');
  let atualizadas = 0;
  for (const venda of rows) {
    const codigo = codigoAfiliadoDaVenda(venda);
    const atual = venda.affiliate_code ? String(venda.affiliate_code).trim().toUpperCase() : null;
    if (atual !== (codigo || null)) {
      if (!temBanco()) {
        const gravada = memoria.vendas.get(venda.transaction_id);
        if (gravada) memoria.vendas.set(venda.transaction_id, { ...gravada, affiliate_code: codigo });
      } else {
        await query('UPDATE vendas SET affiliate_code = $2 WHERE transaction_id = $1', [venda.transaction_id, codigo]);
      }
      atualizadas += 1;
    }
    const item = itemAfiliado(venda);
    if (codigo && item && item.email) {
      const produto = await produtoPorCheckout(venda.plano_codigo || venda.produto_codigo, venda.funil_id)
        || await produtoPorCheckout(venda.produto_codigo, venda.funil_id);
      if (produto) {
        await gravarAfiliado({
          email: item.email,
          nome: item.name,
          codigo,
          produtoId: produto.id,
        });
      }
    }
  }
  return { atualizadas, total: rows.length };
}

module.exports = { processarPostback, catchUpPurchases, tokensValidos, recalcularCodigosAfiliado };
