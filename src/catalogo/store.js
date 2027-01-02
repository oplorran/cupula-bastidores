'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('./memoria');
const { catalogoBase } = require('./seed');

function hostLimpo(host) {
  return String(host || '')
    .split(':')[0]
    .replace(/^www\./, '')
    .toLowerCase();
}

async function listarFunis() {
  if (!temBanco()) return [...memoria.funis.values()].filter((f) => f.ativo !== false);
  const r = await query('SELECT * FROM funis WHERE ativo = TRUE ORDER BY nome');
  return r.rows;
}

async function listarFunisAdmin() {
  if (!temBanco()) return [...memoria.funis.values()].sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  const r = await query('SELECT * FROM funis ORDER BY nome');
  return r.rows;
}

async function funilPorId(id) {
  if (!temBanco()) return memoria.funis.get(id) || null;
  const r = await query('SELECT * FROM funis WHERE id = $1', [id]);
  return r.rows[0] || null;
}

function funilDonoDoHost(funil) {
  return Boolean(funil) && funil.id !== 'credits-en';
}

async function funilPorHost(host) {
  const h = hostLimpo(host);
  const funis = await listarFunis();
  const matches = funis.filter((f) => f.dominio && hostLimpo(f.dominio) === h);
  const donos = matches.filter(funilDonoDoHost);
  const lista = donos.length ? donos : matches;
  lista.sort((a, b) => String(a.slug || a.id || '').length - String(b.slug || b.id || '').length);
  return lista[0] || null;
}

async function funilPorCaminho(pathname) {
  const p = String(pathname || '');
  if (p === '/lovetrack-gram-en' || p.startsWith('/lovetrack-gram-en/') || p === '/instagram-en/gram' || p.startsWith('/instagram-en/gram/') || p === '/gram' || p.startsWith('/gram/')) {
    return funilPorId('lovetrack-gram-en');
  }
  if (p === '/lovetrack-zap-en' || p.startsWith('/lovetrack-zap-en/') || p === '/whatsapp-en/zap' || p.startsWith('/whatsapp-en/zap/') || p === '/zap' || p.startsWith('/zap/')) {
    return funilPorId('lovetrack-zap-en');
  }
  if (p === '/whatsapp-en' || p.startsWith('/whatsapp-en/')) return funilPorId('whatsapp-en');
  if (p === '/instagram-en' || p.startsWith('/instagram-en/')) return funilPorId('instagram-en');
  if (p === '/vireon-en' || p.startsWith('/vireon-en/')) return funilPorId('vireon-en');
  if (p === '/cash-club-en' || p.startsWith('/cash-club-en/')) return funilPorId('cash-club-en');
  if (p === '/cash-club-pt' || p.startsWith('/cash-club-pt/')) return funilPorId('cash-club-pt');
  if (p === '/r' || p.startsWith('/r/') || p === '/u' || p.startsWith('/u?')) return funilPorId('cash-club-en');
  if (p === '/credits' || p.startsWith('/credits/') || p === '/credits-en' || p.startsWith('/credits-en/')) return funilPorId('credits-en');
  return null;
}

function prefixoDoFunil(funil) {
  if (!funil) return '';
  return '/' + String(funil.slug || funil.id || '').replace(/^\//, '');
}

function noPrefixo(pathname, prefix) {
  const p = String(pathname || '');
  const pre = String(prefix || '');
  if (!pre) return false;
  return p === pre || p.startsWith(pre + '/');
}

async function funilDeEntradaDoHost(funil) {
  if (!funil) return null;
  if (funil.id === 'instagram-en') {
    const gram = await funilPorId('lovetrack-gram-en');
    if (gram && gram.ativo !== false && gram.caminho_entrada) return gram;
  }
  if (funil.id === 'whatsapp-en') {
    const zap = await funilPorId('lovetrack-zap-en');
    if (zap && zap.ativo !== false && zap.caminho_entrada) return zap;
  }
  return funil;
}

async function entradaDoHost(funil) {
  const entrada = await funilDeEntradaDoHost(funil);
  return (entrada && entrada.caminho_entrada) || '';
}

async function caminhoInternoDoHost(funilHost, pathname) {
  const p = String(pathname || '') || '/';
  if (!funilHost) return p;
  if (funilHost.id === 'vireon-en') {
    const upCurto = p.match(/^(?:\/vireon-en)?\/up([1-7])\/?$/);
    if (upCurto) return '/vireon-en/up' + upCurto[1] + '.html';
  }
  const prefixHost = prefixoDoFunil(funilHost);
  if (noPrefixo(p, prefixHost)) return p;
  if (funilHost.id === 'cash-club-pt' && (p === '/app' || p.startsWith('/app/'))) return '/cash-club-pt' + p;
  if (funilHost.id === 'instagram-en' && noPrefixo(p, '/gram')) return '/instagram-en' + p;
  if (funilHost.id === 'whatsapp-en' && noPrefixo(p, '/zap')) return '/whatsapp-en' + p;
  if (p === '/') return p;
  const entrada = await funilDeEntradaDoHost(funilHost);
  const prefixEntrada = prefixoDoFunil(entrada || funilHost);
  return prefixEntrada + p;
}

async function funilDoCaminhoPublico(pathname, host) {
  const direto = await funilPorCaminho(pathname);
  if (direto) return direto;
  const p = String(pathname || '');
  if (!p || p.startsWith('/api/') || p.startsWith('/admin') || p.startsWith('/afiliados')) return null;
  const hostFunil = await funilPorHost(host);
  if (!hostFunil) return null;
  const interno = await caminhoInternoDoHost(hostFunil, p);
  return (await funilPorCaminho(interno)) || (await funilDeEntradaDoHost(hostFunil));
}

async function produtosDoFunil(funilId) {
  if (!temBanco()) {
    return [...memoria.produtos.values()].filter((p) => p.funil_id === funilId && p.ativo !== false);
  }
  const r = await query('SELECT * FROM produtos WHERE funil_id = $1 AND ativo = TRUE', [funilId]);
  return r.rows;
}

async function produtosDoFunilAdmin(funilId) {
  if (!temBanco()) {
    return [...memoria.produtos.values()].filter((p) => p.funil_id === funilId);
  }
  const r = await query('SELECT * FROM produtos WHERE funil_id = $1 ORDER BY tipo, plano, nome', [funilId]);
  return r.rows;
}

async function atualizarMarcacaoProduto(id, marcacao) {
  const valor = ['vermelho', 'amarelo', 'verde'].includes(marcacao) ? marcacao : null;
  if (!temBanco()) {
    const atual = memoria.produtos.get(id);
    if (!atual) return null;
    const row = { ...atual, marcacao: valor };
    memoria.produtos.set(id, row);
    return row;
  }
  const r = await query('UPDATE produtos SET marcacao = $2 WHERE id = $1 RETURNING *', [id, valor]);
  return r.rows[0] || null;
}

async function atualizarFunil(id, dados) {
  const atual = await funilPorId(id);
  if (!atual) return null;
  const dominio = dados.dominio !== undefined ? String(dados.dominio || '').replace(/^https?:\/\//, '').replace(/\/$/, '') : atual.dominio;
  const pixel = dados.pixel_id !== undefined ? String(dados.pixel_id || '').trim() : atual.pixel_id;
  const nome = dados.nome !== undefined ? String(dados.nome || atual.nome) : atual.nome;
  const ativo = dados.ativo !== undefined ? Boolean(dados.ativo) : atual.ativo !== false;
  if (!temBanco()) {
    const row = {
      ...atual,
      nome,
      dominio: dominio || '',
      pixel_id: pixel || '',
      ativo,
      editado_admin: true,
    };
    memoria.funis.set(id, row);
    return row;
  }
  await query(
    `UPDATE funis SET nome = $2, dominio = $3, pixel_id = $4, ativo = $5, editado_admin = TRUE, atualizado_em = NOW()
     WHERE id = $1`,
    [id, nome, dominio || null, pixel || null, ativo]
  );
  return funilPorId(id);
}

function codigosDoProduto(produto) {
  if (!produto) return [];
  return [...new Set(
    [produto.checkout_codigo, produto.codigo_perfectpay, produto.plano_perfectpay]
      .map((v) => String(v || '').toUpperCase())
      .filter(Boolean)
  )];
}

function produtoCasaCodigo(produto, codigo) {
  const c = String(codigo || '').toUpperCase();
  return Boolean(c) && codigosDoProduto(produto).includes(c);
}

function ordenarProdutosPorCodigo(lista, codigo) {
  const c = String(codigo || '').toUpperCase();
  return [...lista].sort((a, b) => {
    const pa = String(a.plano_perfectpay || '').toUpperCase() === c ? 0 : 1;
    const pb = String(b.plano_perfectpay || '').toUpperCase() === c ? 0 : 1;
    if (pa !== pb) return pa - pb;
    const ca = String(a.checkout_codigo || '').toUpperCase() === c ? 0 : 1;
    const cb = String(b.checkout_codigo || '').toUpperCase() === c ? 0 : 1;
    return ca - cb;
  });
}

async function produtoPorCheckout(codigo, funilId) {
  const c = String(codigo || '').toUpperCase();
  const funil = String(funilId || '').trim();
  if (!c) return null;
  if (!temBanco()) {
    const lista = ordenarProdutosPorCodigo(
      [...memoria.produtos.values()].filter((p) => produtoCasaCodigo(p, c)),
      c
    );
    if (funil) {
      const doFunil = lista.find((p) => p.funil_id === funil);
      if (doFunil) return doFunil;
    }
    return lista[0] || null;
  }
  const sql = `SELECT * FROM produtos
     WHERE UPPER(checkout_codigo) = $1
        OR UPPER(codigo_perfectpay) = $1
        OR UPPER(COALESCE(plano_perfectpay, '')) = $1
     ORDER BY CASE
       WHEN UPPER(COALESCE(plano_perfectpay, '')) = $1 THEN 0
       WHEN UPPER(checkout_codigo) = $1 THEN 1
       ELSE 2
     END`;
  if (funil) {
    const doFunil = await query(`${sql} LIMIT 8`, [c]);
    const escolhido = (doFunil.rows || []).find((p) => p.funil_id === funil);
    if (escolhido) return escolhido;
  }
  const r = await query(`${sql} LIMIT 1`, [c]);
  return r.rows[0] || null;
}

async function frontsAtivos() {
  if (!temBanco()) {
    return [...memoria.produtos.values()].filter((p) => p.tipo === 'front');
  }
  const r = await query(`SELECT p.*, f.nome AS funil_nome, f.canal, f.idioma, f.dominio, f.caminho_entrada, f.slug
    FROM produtos p JOIN funis f ON f.id = p.funil_id
    WHERE p.tipo = 'front' AND p.ativo = TRUE AND f.ativo = TRUE
    ORDER BY f.nome, p.plano`);
  return r.rows;
}

function urlPublicaFunil(funil) {
  const base = (process.env.PUBLIC_CATALOG_HOST || 'http://localhost:3080').replace(/\/$/, '');
  if (funil.dominio) {
    const host = String(funil.dominio).replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (funil.id === 'instagram-en' || funil.id === 'whatsapp-en' || funil.id === 'credits-en') {
      return `https://${host}${funil.caminho_entrada}`;
    }
    return `https://${host}/`;
  }
  return `${base}${funil.caminho_entrada}`;
}

function linkAfiliado(funil, codigo) {
  const url = new URL(urlPublicaFunil(funil));
  url.searchParams.set('ref', codigo);
  return url.toString();
}

module.exports = {
  hostLimpo,
  listarFunis,
  listarFunisAdmin,
  funilPorId,
  funilPorHost,
  funilPorCaminho,
  prefixoDoFunil,
  funilDeEntradaDoHost,
  entradaDoHost,
  caminhoInternoDoHost,
  funilDoCaminhoPublico,
  produtosDoFunil,
  produtosDoFunilAdmin,
  atualizarMarcacaoProduto,
  produtoPorCheckout,
  codigosDoProduto,
  produtoCasaCodigo,
  frontsAtivos,
  urlPublicaFunil,
  linkAfiliado,
  atualizarFunil,
  catalogoBase,
};
