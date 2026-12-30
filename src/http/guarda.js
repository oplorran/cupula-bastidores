'use strict';

const { lerSessao } = require('../auth/sessao');
const { afiliadoPorEmail } = require('../afiliados/store');
const { adminPorEmail } = require('../admin/store');
const { membroPorEmail, vendaAprovadaDoFront } = require('../membros/store');
const { funilPorCaminho, funilPorHost, funilDoCaminhoPublico } = require('../catalogo/store');

const TENTATIVAS = new Map();

function chaveTentativa(ip, email) {
  return String(ip || '') + '|' + String(email || '').toLowerCase();
}

function bloqueado(ip, email) {
  const k = chaveTentativa(ip, email);
  const row = TENTATIVAS.get(k);
  if (!row) return false;
  if (row.ate < Date.now()) {
    TENTATIVAS.delete(k);
    return false;
  }
  return row.n >= 8;
}

function registrarFalha(ip, email) {
  const k = chaveTentativa(ip, email);
  const row = TENTATIVAS.get(k) || { n: 0, ate: Date.now() + 15 * 60 * 1000 };
  row.n += 1;
  row.ate = Date.now() + 15 * 60 * 1000;
  TENTATIVAS.set(k, row);
}

function limparFalhas(ip, email) {
  TENTATIVAS.delete(chaveTentativa(ip, email));
}

async function exigirAfiliado(req, res, next) {
  try {
    const sessao = await lerSessao(req, 'afiliado');
    if (!sessao) return res.status(401).json({ error: 'Sessão expirada. Entre de novo.' });
    const pessoa = await afiliadoPorEmail(sessao.email);
    if (!pessoa || pessoa.removido) return res.status(401).json({ error: 'Afiliação encerrada.' });
    req.sessaoAfiliado = sessao;
    req.afiliado = pessoa;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function exigirAdmin(req, res, next) {
  try {
    const sessao = await lerSessao(req, 'admin');
    if (!sessao) return res.status(401).json({ error: 'Sessão expirada. Entre de novo.' });
    const admin = await adminPorEmail(sessao.email);
    if (!admin || admin.ativo === false) return res.status(401).json({ error: 'Acesso administrativo encerrado.' });
    req.sessaoAdmin = sessao;
    req.admin = admin;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function exigirMembro(req, res, next) {
  try {
    const sessao = await lerSessao(req, 'membro');
    if (!sessao || !sessao.funil_id) return res.status(401).json({ error: 'Entre com o e-mail da compra.' });
    const membro = await membroPorEmail(sessao.email, sessao.funil_id);
    const venda = await vendaAprovadaDoFront(sessao.email, sessao.funil_id);
    if (!membro || membro.status !== 'ativo' || !venda) {
      return res.status(401).json({ error: 'Acesso liberado só depois da compra aprovada.' });
    }
    let funilPedido = null;
    if (req.query && req.query.funil) {
      const caminhoFunil = '/' + String(req.query.funil).replace(/^\//, '') + '/';
      funilPedido = await funilPorCaminho(caminhoFunil) || await funilDoCaminhoPublico(caminhoFunil, req.headers.host);
    }
    if (!funilPedido) {
      try {
        const ref = new URL(String(req.headers.referer || req.headers.referrer || ''));
        funilPedido = await funilPorCaminho(ref.pathname) || await funilDoCaminhoPublico(ref.pathname, req.headers.host);
      } catch (e) {}
    }
    if (!funilPedido) funilPedido = await funilPorHost(req.headers.host);
    if (funilPedido && funilPedido.id !== sessao.funil_id) {
      return res.status(401).json({ error: 'Esta sessão pertence a outro funil.' });
    }
    req.sessaoMembro = sessao;
    req.membro = membro;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  bloqueado,
  registrarFalha,
  limparFalhas,
  exigirAfiliado,
  exigirAdmin,
  exigirMembro,
};
