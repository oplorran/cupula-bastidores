'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { emailNorm } = require('./store');
const { produtosDoFunil, codigosDoProduto } = require('../catalogo/store');

function normName(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function maskEmail(e) {
  const [u, d] = String(e).split('@');
  if (!d) return '***';
  const dom = d.split('.');
  const tld = dom.pop();
  const mu = u.length <= 2 ? u[0] + '*' : u[0] + '*'.repeat(Math.min(6, u.length - 2)) + u[u.length - 1];
  const md = dom.join('.');
  const mdm = md.length <= 2 ? md[0] + '*' : md[0] + '*'.repeat(Math.min(5, md.length - 2)) + md[md.length - 1];
  return mu + '@' + mdm + '.' + tld;
}

async function frontsCashClub() {
  const produtos = await produtosDoFunil('cash-club-en');
  const fronts = produtos.filter((p) => p.tipo === 'front');
  if (fronts.length) return [...new Set(fronts.flatMap((p) => codigosDoProduto(p)))];
  return ['PPU38CQIEA9', 'PPPBFSJS', 'PPLQQR8K0'];
}

async function comprasAprovadas() {
  const fronts = await frontsCashClub();
  if (!temBanco()) {
    return [...memoria.vendas.values()].filter((v) => {
      const codigo = String(v.plano_codigo || v.produto_codigo || '').toUpperCase();
      return v.status === 'approved' && v.funil_id === 'cash-club-en' && fronts.includes(codigo);
    }).map((v) => ({ email: emailNorm(v.email_comprador), nome: v.nome_comprador || '' }));
  }
  const r = await query(
    `SELECT DISTINCT LOWER(email_comprador) AS email, nome_comprador AS nome
       FROM vendas
      WHERE funil_id = 'cash-club-en' AND status = 'approved'
        AND (UPPER(plano_codigo) = ANY($1) OR UPPER(produto_codigo) = ANY($1))`,
    [fronts]
  );
  return r.rows;
}

async function acharEmail(consulta) {
  const bruto = String(consulta || '').trim();
  if (bruto.length < 2) return [];
  const rows = await comprasAprovadas();
  const matches = [];
  if (bruto.includes('@') || /[0-9._-]/.test(bruto) || bruto.length >= 3 && !/\s/.test(bruto) && rows.some((r) => String(r.email).includes(bruto.toLowerCase()))) {
    const q = bruto.toLowerCase();
    rows.forEach((r) => {
      if (r.email && r.email.includes(q)) matches.push(r.email);
    });
  } else {
    const words = normName(bruto).split(' ').filter((w) => w.length >= 2);
    if (!words.length) return [];
    rows.forEach((r) => {
      const full = ' ' + normName(r.nome) + ' ';
      if (words.every((w) => full.includes(' ' + w + ' ') || full.includes(' ' + w))) matches.push(r.email);
    });
  }
  return [...new Set(matches.filter(Boolean))].slice(0, 3).map(maskEmail);
}

module.exports = { acharEmail, maskEmail, normName };
