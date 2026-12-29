'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { produtoPorCheckout, codigosDoProduto } = require('../catalogo/store');

const FUNIL = 'cash-club-en';

function emailNorm(email) {
  return String(email || '').trim().toLowerCase();
}

function garantirMemoria() {
  if (!memoria.cashclubAccess) memoria.cashclubAccess = new Map();
  if (!memoria.cashclubEmailLog) memoria.cashclubEmailLog = new Map();
  if (!memoria.cashclubRecovery) memoria.cashclubRecovery = new Map();
  if (!memoria.cashclubSuppression) memoria.cashclubSuppression = new Set();
}

async function acessoJaEnviado(email) {
  const e = emailNorm(email);
  if (!e) return false;
  if (!temBanco()) {
    garantirMemoria();
    return memoria.cashclubAccess.has(e);
  }
  const r = await query('SELECT 1 FROM cashclub_access_sent WHERE email = $1', [e]);
  return r.rows.length > 0;
}

async function marcarAcessoEnviado(email, tx, valor) {
  const e = emailNorm(email);
  if (!e) return;
  if (!temBanco()) {
    garantirMemoria();
    memoria.cashclubAccess.set(e, { email: e, tx_id: tx, value: valor, created_at: new Date().toISOString() });
    return;
  }
  await query(
    `INSERT INTO cashclub_access_sent (email, tx_id, value) VALUES ($1,$2,$3)
     ON CONFLICT (email) DO NOTHING`,
    [e, tx || null, valor || null]
  );
}

async function emailSuprimido(email) {
  const e = emailNorm(email);
  if (!e) return false;
  if (!temBanco()) {
    garantirMemoria();
    return memoria.cashclubSuppression.has(e);
  }
  const r = await query('SELECT 1 FROM cashclub_email_suppression WHERE email = $1', [e]);
  return r.rows.length > 0;
}

async function suprimirEmail(email, reason) {
  const e = emailNorm(email);
  if (!e) return;
  if (!temBanco()) {
    garantirMemoria();
    memoria.cashclubSuppression.add(e);
    return;
  }
  await query(
    `INSERT INTO cashclub_email_suppression (email, reason) VALUES ($1,$2)
     ON CONFLICT (email) DO NOTHING`,
    [e, reason || 'unsubscribe']
  );
}

async function jaComprouProduto(email, productCode) {
  const e = emailNorm(email);
  const codigo = String(productCode || '').toUpperCase();
  if (!e || !codigo) return false;
  const produto = await produtoPorCheckout(codigo, FUNIL);
  const codigos = produto ? codigosDoProduto(produto) : [codigo];
  if (!temBanco()) {
    return [...memoria.vendas.values()].some((v) => (
      v.status === 'approved'
      && v.funil_id === FUNIL
      && String(v.email_comprador || '').toLowerCase() === e
      && (codigos.includes(String(v.plano_codigo || '').toUpperCase()) || codigos.includes(String(v.produto_codigo || '').toUpperCase()))
    ));
  }
  const r = await query(
    `SELECT 1 FROM vendas
     WHERE LOWER(email_comprador) = $1 AND funil_id = $2 AND status = 'approved'
       AND (UPPER(plano_codigo) = ANY($3) OR UPPER(produto_codigo) = ANY($3))
     LIMIT 1`,
    [e, FUNIL, codigos]
  );
  return r.rows.length > 0;
}

async function enfileirarRecovery({ email, productCode, status, tx, name }) {
  const e = emailNorm(email);
  const codigo = String(productCode || '').toUpperCase();
  if (!e || !codigo) return;
  if (await jaComprouProduto(e, codigo)) return;
  if (!temBanco()) {
    garantirMemoria();
    const chave = e + '|' + codigo;
    const atual = memoria.cashclubRecovery.get(chave) || {};
    memoria.cashclubRecovery.set(chave, {
      email: e,
      product_code: codigo,
      status: status || atual.status || null,
      tx: tx || atual.tx || null,
      name: name || atual.name || null,
      created_at: atual.created_at || new Date().toISOString(),
      email1_at: atual.email1_at || null,
      email2_at: atual.email2_at || null,
      recovered_at: atual.recovered_at || null,
    });
    return;
  }
  await query(
    `INSERT INTO cashclub_recovery (email, product_code, status, tx, name)
     VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (email, product_code) DO UPDATE SET
       status = EXCLUDED.status,
       tx = EXCLUDED.tx,
       name = COALESCE(EXCLUDED.name, cashclub_recovery.name)`,
    [e, codigo, status || null, tx || null, name || null]
  );
}

async function marcarRecoveryFeita(email, productCode) {
  const e = emailNorm(email);
  const codigo = String(productCode || '').toUpperCase();
  if (!e || !codigo) return;
  if (!temBanco()) {
    garantirMemoria();
    const chave = e + '|' + codigo;
    const atual = memoria.cashclubRecovery.get(chave);
    if (atual) memoria.cashclubRecovery.set(chave, { ...atual, recovered_at: new Date().toISOString() });
    return;
  }
  await query(
    `UPDATE cashclub_recovery SET recovered_at = NOW()
     WHERE email = $1 AND product_code = $2 AND recovered_at IS NULL`,
    [e, codigo]
  );
}

async function recoveryPendente(passo) {
  if (!temBanco()) {
    garantirMemoria();
    const agora = Date.now();
    return [...memoria.cashclubRecovery.values()].filter((r) => {
      if (r.recovered_at) return false;
      if (memoria.cashclubSuppression.has(r.email)) return false;
      if (passo === 1) return !r.email1_at && (agora - new Date(r.created_at).getTime()) >= 15 * 60 * 1000;
      return r.email1_at && !r.email2_at && (agora - new Date(r.email1_at).getTime()) >= 24 * 60 * 60 * 1000;
    }).slice(0, 40);
  }
  if (passo === 1) {
    const r = await query(
      `SELECT * FROM cashclub_recovery
       WHERE recovered_at IS NULL AND email1_at IS NULL
         AND created_at < NOW() - INTERVAL '15 minutes'
         AND NOT EXISTS (SELECT 1 FROM cashclub_email_suppression s WHERE s.email = cashclub_recovery.email)
       LIMIT 40`
    );
    return r.rows;
  }
  const r = await query(
    `SELECT * FROM cashclub_recovery
     WHERE recovered_at IS NULL AND email1_at < NOW() - INTERVAL '24 hours' AND email2_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM cashclub_email_suppression s WHERE s.email = cashclub_recovery.email)
     LIMIT 40`
  );
  return r.rows;
}

async function marcarRecoveryEmail(email, productCode, passo) {
  const e = emailNorm(email);
  const codigo = String(productCode || '').toUpperCase();
  const campo = passo === 1 ? 'email1_at' : 'email2_at';
  if (!temBanco()) {
    garantirMemoria();
    const chave = e + '|' + codigo;
    const atual = memoria.cashclubRecovery.get(chave);
    if (atual) memoria.cashclubRecovery.set(chave, { ...atual, [campo]: new Date().toISOString() });
    return;
  }
  await query(
    `UPDATE cashclub_recovery SET ${campo} = NOW() WHERE email = $1 AND product_code = $2`,
    [e, codigo]
  );
}

async function logEmail(email, kind) {
  const e = emailNorm(email);
  if (!e || !kind) return;
  if (!temBanco()) {
    garantirMemoria();
    memoria.cashclubEmailLog.set(e + '|' + kind, { email: e, kind, sent_at: new Date().toISOString() });
    return;
  }
  await query(
    `INSERT INTO cashclub_email_log (email, kind) VALUES ($1,$2)
     ON CONFLICT (email, kind) DO NOTHING`,
    [e, kind]
  );
}

async function emailsDoTipo(prefixo) {
  if (!temBanco()) {
    garantirMemoria();
    return [...memoria.cashclubEmailLog.values()].filter((r) => String(r.kind).startsWith(prefixo));
  }
  const r = await query('SELECT email, kind, sent_at FROM cashclub_email_log WHERE kind LIKE $1', [prefixo + '%']);
  return r.rows;
}

async function compradoresAcesso(dias) {
  if (!temBanco()) {
    garantirMemoria();
    const limite = Date.now() - dias * 86400000;
    return [...memoria.cashclubAccess.values()].filter((a) => new Date(a.created_at).getTime() > limite);
  }
  const r = await query(
    `SELECT email, created_at FROM cashclub_access_sent
     WHERE created_at > NOW() - ($1 || ' days')::interval
     ORDER BY created_at`,
    [String(dias)]
  );
  return r.rows;
}

async function leadsCashClub() {
  if (!temBanco()) {
    const mapa = new Map();
    for (const j of memoria.jornadas.values()) {
      if (j.funil_id && j.funil_id !== FUNIL) continue;
      const email = emailNorm(j.lead_email);
      if (!email) continue;
      const atual = mapa.get(email);
      if (!atual) mapa.set(email, { email, name: j.lead_nome || null, created: j.atualizado_em || j.criado_em || new Date().toISOString() });
    }
    return [...mapa.values()];
  }
  const r = await query(
    `SELECT LOWER(lead_email) AS email, MIN(atualizado_em) AS created,
            (ARRAY_AGG(lead_nome) FILTER (WHERE lead_nome IS NOT NULL))[1] AS name
     FROM jornadas
     WHERE lead_email IS NOT NULL AND lead_email <> ''
       AND (funil_id = $1 OR funil_id IS NULL)
       AND atualizado_em > NOW() - INTERVAL '30 days'
     GROUP BY LOWER(lead_email)
     ORDER BY created
     LIMIT 300`,
    [FUNIL]
  );
  return r.rows;
}

async function nomeDaVenda(email) {
  const e = emailNorm(email);
  if (!e) return null;
  if (!temBanco()) {
    const venda = [...memoria.vendas.values()].find((v) => String(v.email_comprador || '').toLowerCase() === e && v.funil_id === FUNIL);
    return (venda && venda.nome_comprador) || null;
  }
  const r = await query(
    `SELECT nome_comprador FROM vendas
     WHERE LOWER(email_comprador) = $1 AND funil_id = $2 AND nome_comprador IS NOT NULL
     ORDER BY atualizado_em DESC LIMIT 1`,
    [e, FUNIL]
  );
  return (r.rows[0] && r.rows[0].nome_comprador) || null;
}

module.exports = {
  FUNIL,
  emailNorm,
  acessoJaEnviado,
  marcarAcessoEnviado,
  emailSuprimido,
  suprimirEmail,
  jaComprouProduto,
  enfileirarRecovery,
  marcarRecoveryFeita,
  recoveryPendente,
  marcarRecoveryEmail,
  logEmail,
  emailsDoTipo,
  compradoresAcesso,
  leadsCashClub,
  nomeDaVenda,
};
