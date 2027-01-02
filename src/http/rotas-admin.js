'use strict';

const path = require('path');
const {
  listarFunisAdmin,
  funilPorId,
  produtosDoFunilAdmin,
  atualizarMarcacaoProduto,
  urlPublicaFunil,
  atualizarFunil,
} = require('../catalogo/store');
const {
  emailNorm,
  codigoValido,
  codigoNorm,
  listarAfiliados,
  afiliadoPorEmail,
  afiliadoPublico,
  criarAfiliado,
  atualizarNome,
  marcarRemovido,
  gravarSenha,
  gravarCodigo,
  codigosDoEmail,
  buscarPorCodigo,
} = require('../afiliados/store');
const { senhaValida, hashSenha, conferirSenha } = require('../auth/senha');
const { criarSessao, apagarSessao, apagarSessoesDoEmail, cookieNome, cookieOpts } = require('../auth/sessao');
const { gravarTokenCapi, statusTokenCapi } = require('../catalogo/segredos');
const { adminPorEmail, listarVendas, rankingAfiliados, listarEventos, fichaEvento, metricas, webhookRecentes, paginar } = require('../admin/store');
const { bloqueado, registrarFalha, limparFalhas, exigirAdmin } = require('./guarda');
const { temBanco } = require('../db/pool');
const { linkDoProduto, linksDoFunil } = require('../catalogo/links');

async function fichaFunil(funil) {
  const produtos = await produtosDoFunilAdmin(funil.id);
  const token = await statusTokenCapi(funil);
  return {
    id: funil.id,
    slug: funil.slug,
    nome: funil.nome,
    canal: funil.canal,
    idioma: funil.idioma,
    dominio: funil.dominio || '',
    caminho_entrada: funil.caminho_entrada,
    pixel_id: funil.pixel_id || '',
    capi_token_env: funil.capi_token_env,
    ativo: funil.ativo !== false,
    url_canonica: urlPublicaFunil(funil),
    ...token,
    links: linksDoFunil(funil),
    produtos: produtos.map((p) => ({
      id: p.id,
      tipo: p.tipo,
      plano: p.plano,
      nome: p.nome,
      preco: Number(p.preco),
      moeda: p.moeda,
      checkout_codigo: p.checkout_codigo,
      checkout_url: p.checkout_url,
      link: linkDoProduto(funil, p),
      marcacao: p.marcacao || '',
      ativo: p.ativo !== false,
    })),
  };
}

async function fichaAfiliado(row) {
  const pub = afiliadoPublico(row);
  const codigos = await codigosDoEmail(row.email);
  return { ...pub, codigos };
}

function filtroPeriodo(req) {
  return {
    periodo: String(req.query.periodo || '7d'),
    de: String(req.query.de || ''),
    ate: String(req.query.ate || ''),
  };
}

function querPagina(req) {
  return req.query.pagina != null || req.query.por_pagina != null;
}

function montarRotasAdmin(app) {
  app.get(['/admin', '/admin/'], (_req, res) => {
    res.sendFile(path.join(__dirname, '../../public/admin/index.html'));
  });

  app.post('/admin/api/sessao', async (req, res) => {
    const email = emailNorm(req.body && req.body.email);
    const senha = String((req.body && req.body.senha) || '');
    const ip = req.headers['x-forwarded-for'] || req.ip;
    if (!email || !senha) return res.status(400).json({ error: 'Informe o e-mail e a senha.' });
    if (bloqueado(ip, email)) return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
    const admin = await adminPorEmail(email);
    if (!admin || admin.ativo === false || !(await conferirSenha(senha, admin.senha_hash))) {
      registrarFalha(ip, email);
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }
    limparFalhas(ip, email);
    const id = await criarSessao('admin', email);
    res.cookie(cookieNome('admin'), id, cookieOpts('admin'));
    res.json({ ok: true, email: admin.email, nome: admin.nome || '' });
  });

  app.post('/admin/api/sair', async (req, res) => {
    await apagarSessao(req, 'admin');
    res.clearCookie(cookieNome('admin'));
    res.json({ ok: true });
  });

  app.get('/admin/api/eu', exigirAdmin, (req, res) => {
    res.json({ email: req.admin.email, nome: req.admin.nome || '', memoria: !temBanco() });
  });

  app.get('/admin/api/resumo', exigirAdmin, async (req, res) => {
    const faixa = filtroPeriodo(req);
    const funis = await listarFunisAdmin();
    const afiliados = await listarAfiliados();
    const metricasGerais = await metricas(faixa);
    const porFunil = [];
    for (const f of funis) {
      porFunil.push({
        id: f.id,
        nome: f.nome,
        canal: f.canal,
        ...(await metricas({ funilId: f.id, ...faixa })),
        pixel_id: f.pixel_id || '',
        ...(await statusTokenCapi(f)),
      });
    }
    const vendas = await listarVendas(faixa);
    res.json({
      ...faixa,
      memoria: !temBanco(),
      afiliados_ativos: afiliados.filter((a) => !a.removido).length,
      afiliados_sem_senha: afiliados.filter((a) => !a.removido && !a.senha_hash).length,
      metricas: metricasGerais,
      funis: porFunil,
      ultimas_vendas: vendas,
      webhooks: await webhookRecentes(),
      webhook_perfectpay_configurado: Boolean(process.env.PERFECTPAY_WEBHOOK_TOKEN),
    });
  });

  app.get('/admin/api/funis', exigirAdmin, async (_req, res) => {
    const funis = await listarFunisAdmin();
    const lista = [];
    for (const f of funis) lista.push(await fichaFunil(f));
    res.json({ funis: lista });
  });

  app.get('/admin/api/funis/:id', exigirAdmin, async (req, res) => {
    const funil = await funilPorId(req.params.id);
    if (!funil) return res.status(404).json({ error: 'Funil não encontrado.' });
    const faixa = filtroPeriodo(req);
    res.json({
      funil: await fichaFunil(funil),
      metricas: await metricas({ funilId: funil.id, ...faixa }),
      vendas: await listarVendas({ funilId: funil.id, ...faixa }),
    });
  });

  app.patch('/admin/api/produtos/:id/marcacao', exigirAdmin, async (req, res) => {
    const marcacao = String((req.body && req.body.marcacao) || '').toLowerCase();
    if (marcacao && !['vermelho', 'amarelo', 'verde'].includes(marcacao)) {
      return res.status(400).json({ error: 'Marcação inválida.' });
    }
    const atualizado = await atualizarMarcacaoProduto(req.params.id, marcacao || null);
    if (!atualizado) return res.status(404).json({ error: 'Produto não encontrado.' });
    res.json({ ok: true, marcacao: atualizado.marcacao || '' });
  });

  app.patch('/admin/api/funis/:id', exigirAdmin, async (req, res) => {
    const funil = await funilPorId(req.params.id);
    if (!funil) return res.status(404).json({ error: 'Funil não encontrado.' });
    const body = req.body || {};
    const atualizado = await atualizarFunil(funil.id, {
      nome: body.nome,
      dominio: body.dominio,
      pixel_id: body.pixel_id,
      ativo: body.ativo,
    });
    if (body.capi_token) {
      try {
        await gravarTokenCapi(funil.id, String(body.capi_token).trim());
      } catch (err) {
        return res.status(err.status || 500).json({ error: err.message });
      }
    }
    res.json({ funil: await fichaFunil(atualizado) });
  });

  app.get('/admin/api/afiliados', exigirAdmin, async (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const rows = await listarAfiliados();
    const lista = [];
    for (const row of rows) {
      const ficha = await fichaAfiliado(row);
      const blob = [ficha.email, ficha.nome, ...(ficha.codigos || []).map((c) => c.codigo)].join(' ').toLowerCase();
      if (!q || blob.includes(q)) lista.push(ficha);
    }
    res.json({ afiliados: lista });
  });

  app.post('/admin/api/afiliados', exigirAdmin, async (req, res) => {
    const email = emailNorm(req.body && req.body.email);
    const nome = String((req.body && req.body.nome) || '').trim();
    const senha = String((req.body && req.body.senha) || '');
    const codigos = Array.isArray(req.body && req.body.codigos) ? req.body.codigos : [];
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Informe um e-mail válido.' });
    }
    if (senha && !senhaValida(senha)) {
      return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres.' });
    }
    await criarAfiliado({ email, nome });
    if (senha) await gravarSenha(email, await hashSenha(senha));
    for (const item of codigos) {
      const codigo = codigoNorm(item && item.codigo);
      const produtoId = item && item.produto_id;
      if (!codigo && !produtoId) continue;
      if (!codigoValido(codigo) || !produtoId) {
        return res.status(400).json({ error: 'Código PPA ou produto inválido.' });
      }
      const existente = await buscarPorCodigo(codigo);
      if (existente && existente.email !== email) {
        return res.status(409).json({ error: 'Esse código PPA já pertence a outro afiliado.' });
      }
      await gravarCodigo({ codigo, email, produtoId });
    }
    res.json({ afiliado: await fichaAfiliado(await afiliadoPorEmail(email)) });
  });

  app.patch('/admin/api/afiliados/:email', exigirAdmin, async (req, res) => {
    const email = emailNorm(decodeURIComponent(req.params.email));
    const atual = await afiliadoPorEmail(email);
    if (!atual) return res.status(404).json({ error: 'Afiliado não encontrado.' });
    const body = req.body || {};
    if (body.nome !== undefined) await atualizarNome(email, String(body.nome || '').trim());
    if (body.removido !== undefined) {
      await marcarRemovido(email, Boolean(body.removido));
      if (body.removido) await apagarSessoesDoEmail(email, 'afiliado');
    }
    if (body.senha) {
      if (!senhaValida(body.senha)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres.' });
      await gravarSenha(email, await hashSenha(body.senha));
      await apagarSessoesDoEmail(email, 'afiliado');
    }
    if (Array.isArray(body.codigos)) {
      for (const item of body.codigos) {
        const codigo = codigoNorm(item && item.codigo);
        const produtoId = item && item.produto_id;
        if (!codigoValido(codigo) || !produtoId) {
          return res.status(400).json({ error: 'Código PPA ou produto inválido.' });
        }
        const existente = await buscarPorCodigo(codigo);
        if (existente && existente.email !== email) {
          return res.status(409).json({ error: 'Esse código PPA já pertence a outro afiliado.' });
        }
        await gravarCodigo({ codigo, email, produtoId });
      }
    }
    res.json({ afiliado: await fichaAfiliado(await afiliadoPorEmail(email)) });
  });

  app.get('/admin/api/ranking-afiliados', exigirAdmin, async (req, res) => {
    const faixa = filtroPeriodo(req);
    const ranking = await rankingAfiliados({
      ...faixa,
      busca: req.query.q || '',
    });
    const aprovadas = ranking.reduce((n, item) => n + item.aprovadas, 0);
    res.json({
      ...faixa,
      ranking,
      total: ranking.length,
      aprovadas_afiliado: aprovadas,
    });
  });

  app.get('/admin/api/vendas', exigirAdmin, async (req, res) => {
    const faixa = filtroPeriodo(req);
    const vendas = await listarVendas({
      funilId: req.query.funil || '',
      status: req.query.status || '',
      busca: req.query.q || '',
      ...faixa,
    });
    if (!querPagina(req)) return res.json({ ...faixa, vendas, total: vendas.length });
    const pagina = paginar(vendas, req.query.pagina, req.query.por_pagina);
    res.json({ ...faixa, vendas: pagina.itens, ...pagina, itens: undefined });
  });

  app.get('/admin/api/eventos', exigirAdmin, async (req, res) => {
    const faixa = filtroPeriodo(req);
    const funilId = String(req.query.funil || '');
    const nome = String(req.query.nome || '');
    const busca = String(req.query.q || '');
    const noPeriodo = await listarEventos({ funilId, ...faixa });
    const filtrados = await listarEventos({ funilId, nome, busca, ...faixa });
    const totais = {};
    noPeriodo.forEach((e) => {
      totais[e.nome] = (totais[e.nome] || 0) + 1;
    });
    const fichas = filtrados.map(fichaEvento);
    res.json({
      ...faixa,
      totais,
      total: fichas.length,
      eventos: fichas.slice(0, 500),
    });
  });

  app.get('/admin/api/metricas', exigirAdmin, async (req, res) => {
    res.json(await metricas({
      funilId: req.query.funil || '',
      ...filtroPeriodo(req),
    }));
  });
}

module.exports = { montarRotasAdmin };
