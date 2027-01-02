'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { produtosDoFunil, codigosDoProduto } = require('../catalogo/store');

const { ehCashClub } = require('../catalogo/cashclub');

const FRONTS = {
  'vireon-en': ['PPU38CQHQEA', 'PPU38CQHQEG', 'PPU38CQHH9E'],
  'cash-club-en': ['PPU38CQIEA9', 'PPPBFSJS', 'PPLQQR8K0'],
};

async function codigosFrontDoFunil(funilId) {
  const produtos = await produtosDoFunil(funilId);
  const fronts = produtos.filter((p) => p.tipo === 'front');
  if (fronts.length) return [...new Set(fronts.flatMap((p) => codigosDoProduto(p)))];
  return FRONTS[funilId] || [];
}

function emailNorm(email) {
  return String(email || '').trim().toLowerCase();
}

function chaveMembro(email, funilId) {
  return emailNorm(email) + '|' + funilId;
}

function chaveProgresso(email, funilId, chave) {
  return chaveMembro(email, funilId) + '|' + chave;
}

function ehFront(funilId, codigo) {
  const lista = FRONTS[funilId] || [];
  return lista.includes(String(codigo || '').toUpperCase());
}

async function vendaAprovadaDoFront(email, funilId) {
  const e = emailNorm(email);
  const fronts = await codigosFrontDoFunil(funilId);
  if (!e || !fronts.length) return null;
  if (!temBanco()) {
    return [...memoria.vendas.values()].find((v) => {
      const codigo = String(v.plano_codigo || v.produto_codigo || '').toUpperCase();
      return v.status === 'approved'
        && v.funil_id === funilId
        && String(v.email_comprador || '').toLowerCase() === e
        && fronts.includes(codigo);
    }) || null;
  }
  const r = await query(
    `SELECT * FROM vendas
     WHERE LOWER(email_comprador) = $1 AND funil_id = $2 AND status = 'approved'
       AND (UPPER(plano_codigo) = ANY($3) OR UPPER(produto_codigo) = ANY($3))
     ORDER BY atualizado_em DESC LIMIT 1`,
    [e, funilId, fronts]
  );
  return r.rows[0] || null;
}

async function membroPorEmail(email, funilId) {
  const e = emailNorm(email);
  if (!e || !funilId) return null;
  if (!temBanco()) return memoria.membros.get(chaveMembro(e, funilId)) || null;
  const r = await query('SELECT * FROM membros WHERE email = $1 AND funil_id = $2', [e, funilId]);
  return r.rows[0] || null;
}

async function ativarMembro({ email, funilId, nome, vendaId, vip }) {
  const e = emailNorm(email);
  if (!e || !funilId) return null;
  const atual = await membroPorEmail(e, funilId);
  const row = {
    email: e,
    funil_id: funilId,
    nome: nome || (atual && atual.nome) || null,
    status: 'ativo',
    vip: Boolean(vip || (atual && atual.vip)),
    venda_id: vendaId || (atual && atual.venda_id) || null,
  };
  if (!temBanco()) {
    memoria.membros.set(chaveMembro(e, funilId), { ...(atual || {}), ...row, atualizado_em: new Date().toISOString() });
    return memoria.membros.get(chaveMembro(e, funilId));
  }
  await query(
    `INSERT INTO membros (email, funil_id, nome, status, vip, venda_id)
     VALUES ($1,$2,$3,'ativo',$4,$5)
     ON CONFLICT (email, funil_id) DO UPDATE SET
       nome = COALESCE(EXCLUDED.nome, membros.nome),
       status = 'ativo',
       vip = membros.vip OR EXCLUDED.vip,
       venda_id = COALESCE(EXCLUDED.venda_id, membros.venda_id),
       atualizado_em = NOW()`,
    [e, funilId, row.nome, row.vip, row.venda_id]
  );
  return membroPorEmail(e, funilId);
}

async function revogarMembro(email, funilId) {
  const e = emailNorm(email);
  if (!e || !funilId) return;
  if (!temBanco()) {
    const atual = memoria.membros.get(chaveMembro(e, funilId));
    if (atual) memoria.membros.set(chaveMembro(e, funilId), { ...atual, status: 'revogado', vip: false });
    return;
  }
  await query(
    `UPDATE membros SET status = 'revogado', vip = FALSE, atualizado_em = NOW()
     WHERE email = $1 AND funil_id = $2`,
    [e, funilId]
  );
}

async function definirVip(email, funilId, vip) {
  const e = emailNorm(email);
  const atual = await membroPorEmail(e, funilId);
  if (!atual || atual.status !== 'ativo') return null;
  if (!temBanco()) {
    memoria.membros.set(chaveMembro(e, funilId), { ...atual, vip: Boolean(vip) });
    return memoria.membros.get(chaveMembro(e, funilId));
  }
  await query(
    'UPDATE membros SET vip = $3, atualizado_em = NOW() WHERE email = $1 AND funil_id = $2',
    [e, funilId, Boolean(vip)]
  );
  return membroPorEmail(e, funilId);
}

async function gravarProgresso(email, funilId, chave, valor) {
  const e = emailNorm(email);
  if (!e || !funilId || !chave) return;
  if (!temBanco()) {
    memoria.progresso.set(chaveProgresso(e, funilId, chave), valor);
    return;
  }
  await query(
    `INSERT INTO membro_progresso (email, funil_id, chave, valor)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
    [e, funilId, chave, valor]
  );
}

async function lerProgresso(email, funilId) {
  const e = emailNorm(email);
  if (!temBanco()) {
    const prefixo = chaveMembro(e, funilId) + '|';
    const out = {};
    for (const [k, v] of memoria.progresso.entries()) {
      if (k.startsWith(prefixo)) out[k.slice(prefixo.length)] = v;
    }
    return out;
  }
  const r = await query(
    'SELECT chave, valor FROM membro_progresso WHERE email = $1 AND funil_id = $2',
    [e, funilId]
  );
  const out = {};
  r.rows.forEach((row) => { out[row.chave] = row.valor; });
  return out;
}

async function sincronizarAcessoDaVenda(venda, produto) {
  if (!venda || !venda.email_comprador || !venda.funil_id) return;
  const codigo = String(venda.plano_codigo || venda.produto_codigo || (produto && produto.checkout_codigo) || '').toUpperCase();
  const ehFrontVenda = (produto && produto.funil_id === venda.funil_id && produto.tipo === 'front')
    || ehFront(venda.funil_id, codigo)
    || (await codigosFrontDoFunil(venda.funil_id)).includes(codigo);
  const ehVip = ehCashClub(venda.funil_id) && (
    codigo === 'PPU38CQIFIM'
    || (produto && produto.plano === 'vip')
  );
  if (venda.status === 'approved') {
    if (ehFrontVenda) {
      await ativarMembro({
        email: venda.email_comprador,
        funilId: venda.funil_id,
        nome: venda.nome_comprador,
        vendaId: venda.transaction_id,
      });
    }
    if (ehVip) {
      const front = await vendaAprovadaDoFront(venda.email_comprador, venda.funil_id);
      if (front) await definirVip(venda.email_comprador, venda.funil_id, true);
    }
    return;
  }
  if (venda.status === 'refunded' || venda.status === 'chargeback') {
    if (ehFrontVenda) {
      await revogarMembro(venda.email_comprador, venda.funil_id);
    } else if (ehVip) {
      await definirVip(venda.email_comprador, venda.funil_id, false);
    }
  }
}

module.exports = {
  FRONTS,
  emailNorm,
  ehFront,
  vendaAprovadaDoFront,
  membroPorEmail,
  ativarMembro,
  revogarMembro,
  definirVip,
  gravarProgresso,
  lerProgresso,
  sincronizarAcessoDaVenda,
};
