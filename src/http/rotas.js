'use strict';

const path = require('path');
const {
  funilPorHost,
  funilPorCaminho,
  funilDoCaminhoPublico,
  funilPorId,
  produtosDoFunil,
  codigosDoProduto,
  frontsAtivos,
  linkAfiliado,
  urlPublicaFunil,
} = require('../catalogo/store');
const {
  codigoValido,
  codigoNorm,
  emailNorm,
  buscarPorCodigo,
  afiliadoPorEmail,
  codigosDoEmail,
  gravarSenha,
} = require('../afiliados/store');
const { salvarJornada, jornadaPorVisitor } = require('../jornada/store');
const { enviarCapi, userDataDe } = require('../capi/enviar');
const { processarPostback } = require('../perfectpay/webhook');
const { temBanco, query } = require('../db/pool');
const memoria = require('../catalogo/memoria');
const { registrarEvento } = require('../funis/eventos');
const { senhaValida, hashSenha, conferirSenha } = require('../auth/senha');
const { criarSessao, lerSessao, apagarSessao, apagarSessoesDoEmail, cookieNome, cookieOpts } = require('../auth/sessao');
const { bloqueado, registrarFalha, limparFalhas, exigirAfiliado, exigirMembro } = require('./guarda');
const { consultaWhatsapp, consultaInstagram } = require('../funis/consulta');
const { geoDoPedido } = require('../funis/geo');
const { servirFotoWhatsapp, servirFotoInstagram } = require('../funis/fotos');
const {
  emailNorm: emailMembro,
  vendaAprovadaDoFront,
  membroPorEmail,
  ativarMembro,
  gravarProgresso,
  lerProgresso,
} = require('../membros/store');
const { conteudoVireon } = require('../funis/vireon-conteudo');
const { conteudoCashClub } = require('../funis/cashclub-conteudo');
const { conteudoCashClubPt } = require('../funis/cashclub-conteudo-pt');
const { ehCashClub } = require('../catalogo/cashclub');
const { shortHash } = require('../email/uid');
const { suprimirEmail } = require('../email/store');
const { montarRotasCashClub } = require('./rotas-cashclub');
const { montarRotasCashClubAlias } = require('./rotas-cashclub-alias');
const { tocarStreak, proAtivo } = require('../membros/jornada');
const { uidDoEmail } = require('../membros/comunidade');

async function resolverFunil(req) {
  const peloCaminho = await funilPorCaminho(req.path);
  if (peloCaminho) return peloCaminho;
  const caminhoQuery = req.query && (req.query.caminho || req.query.funil);
  if (caminhoQuery) {
    const bruto = '/' + String(caminhoQuery).replace(/^\//, '');
    const peloQuery = await funilPorCaminho(bruto) || await funilDoCaminhoPublico(bruto, req.headers.host);
    if (peloQuery) return peloQuery;
  }
  const pagina = req.body && (req.body.page_url || req.body.landing_url);
  if (pagina) {
    try {
      const caminhoPagina = new URL(String(pagina), 'http://local').pathname;
      const peloPagina = await funilPorCaminho(caminhoPagina) || await funilDoCaminhoPublico(caminhoPagina, req.headers.host);
      if (peloPagina) return peloPagina;
    } catch (e) {}
  }
  const ref = String(req.headers.referer || req.headers.referrer || '');
  try {
    const caminhoRef = new URL(ref).pathname;
    const peloRef = await funilPorCaminho(caminhoRef) || await funilDoCaminhoPublico(caminhoRef, req.headers.host);
    if (peloRef) return peloRef;
  } catch (e) {}
  const peloHostCurto = await funilDoCaminhoPublico(req.path, req.headers.host);
  if (peloHostCurto) return peloHostCurto;
  return funilPorHost(req.headers.host);
}

async function autenticarPrimeiroAcesso(email, codigo) {
  const linha = await buscarPorCodigo(codigo);
  const pessoa = await afiliadoPorEmail(email);
  if (!linha || !pessoa || pessoa.removido || linha.email !== email) return null;
  return pessoa;
}

function montarRotas(app) {
  app.get('/api/saude', (_req, res) => {
    res.json({ ok: true, projeto: 'cupula-catalogo' });
  });

  app.get('/api/funil', async (req, res) => {
    const funil = await resolverFunil(req);
    if (!funil) return res.status(404).json({ error: 'funil_nao_encontrado' });
    const produtos = await produtosDoFunil(funil.id);
    res.json({
      id: funil.id,
      slug: funil.slug,
      nome: funil.nome,
      canal: funil.canal,
      idioma: funil.idioma,
      pixel_id: funil.pixel_id || '',
      caminho_entrada: funil.caminho_entrada,
      url_canonica: urlPublicaFunil(funil),
      produtos: produtos.map((p) => ({
        id: p.id,
        tipo: p.tipo,
        plano: p.plano,
        nome: p.nome,
        preco: Number(p.preco),
        moeda: p.moeda,
        checkout_url: p.checkout_url,
        checkout_codigo: p.checkout_codigo,
      })),
    });
  });

  app.get('/api/upsell-mode', async (req, res) => {
    try {
      const funil = await resolverFunil(req);
      const email = String(req.query.email || req.query.e || '').trim().toLowerCase();
      const ppayId = String(req.query.ppayId || req.query.ppayid || '').trim();
      if (!funil || !email) {
        return res.json({ mode: 'review', pending: Boolean(ppayId) });
      }
      const produtos = await produtosDoFunil(funil.id);
      const fronts = produtos
        .filter((p) => p.tipo === 'front' && p.plano !== 'backredirect')
        .flatMap((p) => codigosDoProduto(p));
      let venda = null;
      if (!temBanco()) {
        venda = [...memoria.vendas.values()].find((v) => {
          const codigo = String(v.plano_codigo || v.produto_codigo || '').toUpperCase();
          return v.status === 'approved'
            && v.funil_id === funil.id
            && String(v.email_comprador || '').toLowerCase() === email
            && (!fronts.length || fronts.includes(codigo));
        }) || null;
      } else {
        const r = await query(
          `SELECT * FROM vendas
           WHERE LOWER(email_comprador) = $1 AND funil_id = $2 AND status = 'approved'
           ORDER BY atualizado_em DESC LIMIT 8`,
          [email, funil.id]
        );
        venda = (r.rows || []).find((v) => {
          const codigo = String(v.plano_codigo || v.produto_codigo || '').toUpperCase();
          return !fronts.length || fronts.includes(codigo);
        }) || null;
      }
      if (venda) return res.json({ mode: 'customer', pending: false });
      res.json({ mode: 'review', pending: Boolean(ppayId) });
    } catch (err) {
      console.error('upsell-mode', err.message);
      res.json({ mode: 'review', pending: false });
    }
  });

  app.get('/api/geo', async (req, res) => {
    try {
      res.json(await geoDoPedido(req));
    } catch (err) {
      console.error('geo', err.message);
      res.json({ success: false, message: 'Error fetching geolocation' });
    }
  });

  app.get('/api/consulta/whatsapp', async (req, res) => {
    try {
      res.json(await consultaWhatsapp(req.query.phone, req.query.gender));
    } catch (err) {
      console.error('consulta whatsapp', err.message);
      res.status(500).json({ ok: false, error: 'consulta_falhou' });
    }
  });

  app.get('/api/consulta/instagram', async (req, res) => {
    try {
      res.json(await consultaInstagram(req.query.username, req.query.gender));
    } catch (err) {
      console.error('consulta instagram', err.message);
      res.status(500).json({ ok: false, error: 'consulta_falhou' });
    }
  });

  app.get('/api/consulta/foto/whatsapp', (req, res) => {
    servirFotoWhatsapp(req, res).catch((err) => {
      console.error('foto whatsapp', err.message);
      res.status(500).end();
    });
  });

  app.get('/api/consulta/foto/instagram', (req, res) => {
    servirFotoInstagram(req, res).catch((err) => {
      console.error('foto instagram', err.message);
      res.status(500).end();
    });
  });

  app.post('/api/lead', async (req, res) => {
    const funil = await resolverFunil(req);
    const body = req.body || {};
    await salvarJornada({
      visitor_id: body.visitor_id,
      funil_id: funil ? funil.id : body.funil_id,
      lead_email: body.email,
      lead_nome: body.nome,
      lead_telefone: body.telefone,
    });
    try {
      const email = String(body.email || '').trim().toLowerCase();
      const funilId = funil ? funil.id : body.funil_id;
      if (email && funilId && !ehCashClub(funilId)) {
        const recStore = require('../email/recuperacao-store');
        await recStore.enfileirar({ email, funilId, categoria: 'funnel_abandon', status: null, tx: null, nome: body.nome || null });
      }
    } catch (e) {
      console.error('[recuperacao] lead', e.message);
    }
    res.json({ ok: true });
  });

  app.post('/api/jornada', async (req, res) => {
    const funil = await resolverFunil(req);
    const body = req.body || {};
    await salvarJornada({ ...body, funil_id: funil ? funil.id : body.funil_id });
    res.json({ ok: true });
  });

  app.post('/api/eventos', async (req, res) => {
    const funil = await resolverFunil(req);
    const body = req.body || {};
    await registrarEvento({
      visitor_id: body.visitor_id,
      funil_id: funil ? funil.id : null,
      nome: body.event_name || body.nome,
      page_url: body.page_url,
      event_id: body.event_id,
      payload: body,
    });
    res.json({ ok: true });
  });

  app.post('/api/capi', async (req, res) => {
    const funil = await resolverFunil(req);
    if (!funil) return res.status(404).json({ error: 'funil_nao_encontrado' });
    const body = req.body || {};
    const eventName = body.event_name;
    const eventId = body.event_id;
    if (!eventName || !eventId) return res.status(400).json({ error: 'event_id obrigatorio' });
    if (eventName === 'Purchase') {
      return res.status(400).json({ error: 'Purchase so no webhook' });
    }
    // O Purchase do webhook usa o visitor_id como external_id; sem ele aqui o
    // Meta nao liga a compra aos eventos anteriores da mesma visita.
    const visitorId = body.visitor_id || null;
    let jornada = null;
    if (visitorId) {
      try {
        jornada = await jornadaPorVisitor(visitorId);
      } catch (err) {
        console.error('[capi] jornada', err.message);
      }
    }
    const result = await enviarCapi({
      funil,
      eventName,
      eventId,
      eventSourceUrl: urlPublicaFunil(funil),
      userData: userDataDe({
        email: body.email || (jornada && jornada.lead_email) || null,
        phone: body.phone || (jornada && jornada.lead_telefone) || null,
        nome: body.nome || (jornada && jornada.lead_nome) || null,
        fbc: body.fbc || (jornada && jornada.fbc) || null,
        fbp: body.fbp || (jornada && jornada.fbp) || null,
        ip: req.headers['x-forwarded-for'] || req.ip,
        ua: req.headers['user-agent'],
        externalId: visitorId,
      }),
      customData: body.custom_data || {},
    });
    res.json(result);
  });

  async function receberPerfectPay(req, res) {
    if (req.method === 'GET') return res.json({ ok: true, webhook: 'perfectpay' });
    try {
      const result = await processarPostback(req.body || {});
      res.json({ ok: true, status: result.venda && result.venda.status });
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message });
    }
  }
  app.all('/api/postback/perfectpay', receberPerfectPay);
  app.all('/api/webhook/perfectpay', receberPerfectPay);

  app.post('/afiliados/api/sessao', async (req, res) => {
    const email = emailNorm(req.body && req.body.email);
    const senha = String((req.body && req.body.senha) || '');
    const ip = req.headers['x-forwarded-for'] || req.ip;
    if (!email || !senha) return res.status(400).json({ error: 'Informe o e-mail e a senha.' });
    if (bloqueado(ip, email)) return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });

    const pessoa = await afiliadoPorEmail(email);
    if (!pessoa || pessoa.removido || !pessoa.senha_hash || !(await conferirSenha(senha, pessoa.senha_hash))) {
      registrarFalha(ip, email);
      if (pessoa && !pessoa.removido && !pessoa.senha_hash) {
        return res.status(401).json({ error: 'Esta conta ainda não tem senha. Use o primeiro acesso.', precisa_senha: true });
      }
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }
    limparFalhas(ip, email);
    const id = await criarSessao('afiliado', email);
    res.cookie(cookieNome('afiliado'), id, cookieOpts('afiliado'));
    res.json({ ok: true, nome: pessoa.nome || '' });
  });

  app.post('/afiliados/api/primeiro-acesso', async (req, res) => {
    const email = emailNorm(req.body && req.body.email);
    const codigo = codigoNorm(req.body && req.body.codigo);
    const senha = String((req.body && req.body.senha) || '');
    const ip = req.headers['x-forwarded-for'] || req.ip;
    if (!email || !codigoValido(codigo)) return res.status(400).json({ error: 'Informe o e-mail e o código PPA.' });
    if (!senhaValida(senha)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres.' });
    if (bloqueado(ip, email)) return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });

    const pessoa = await autenticarPrimeiroAcesso(email, codigo);
    if (!pessoa) {
      registrarFalha(ip, email);
      return res.status(401).json({ error: 'Esse e-mail não é o dono desse código.' });
    }
    if (pessoa.senha_hash) {
      return res.status(409).json({ error: 'Esta conta já tem senha. Entre com e-mail e senha.' });
    }
    await gravarSenha(email, await hashSenha(senha));
    limparFalhas(ip, email);
    const id = await criarSessao('afiliado', email);
    res.cookie(cookieNome('afiliado'), id, cookieOpts('afiliado'));
    res.json({ ok: true, nome: pessoa.nome || '' });
  });

  app.post('/afiliados/api/senha', exigirAfiliado, async (req, res) => {
    const atual = String((req.body && req.body.senha_atual) || '');
    const nova = String((req.body && req.body.senha_nova) || '');
    if (!senhaValida(nova)) return res.status(400).json({ error: 'A senha nova precisa ter pelo menos 8 caracteres.' });
    if (!(await conferirSenha(atual, req.afiliado.senha_hash))) {
      return res.status(401).json({ error: 'Senha atual incorreta.' });
    }
    await gravarSenha(req.afiliado.email, await hashSenha(nova));
    await apagarSessoesDoEmail(req.afiliado.email, 'afiliado');
    const id = await criarSessao('afiliado', req.afiliado.email);
    res.cookie(cookieNome('afiliado'), id, cookieOpts('afiliado'));
    res.json({ ok: true });
  });

  app.post('/afiliados/api/sair', async (req, res) => {
    await apagarSessao(req, 'afiliado');
    res.clearCookie(cookieNome('afiliado'));
    res.json({ ok: true });
  });

  app.get('/afiliados/api/links', exigirAfiliado, async (req, res) => {
    const pessoa = req.afiliado;
    const meus = await codigosDoEmail(pessoa.email);
    const fronts = await frontsAtivos();
    const porFunil = new Map();

    for (const codigo of meus) {
      const produto = fronts.find((p) => p.id === codigo.produto_id)
        || fronts.find((p) => p.funil_id === (codigo.funil_id || ''));
      const funilId = produto ? produto.funil_id : null;
      if (!funilId) continue;
      if (!porFunil.has(funilId)) {
        const funil = await funilPorId(funilId);
        if (!funil || funil.ativo === false) continue;
        porFunil.set(funilId, {
          funil_id: funil.id,
          nome: funil.nome,
          canal: funil.canal,
          idioma: funil.idioma,
          codigo: codigo.codigo,
          link: linkAfiliado(funil, codigo.codigo),
        });
      }
    }

    const links = [...porFunil.values()];
    const ig = porFunil.get('instagram-en');
    if (ig) {
      const funil = await funilPorId('instagram-en');
      const base = funil.dominio
        ? ('https://' + String(funil.dominio).replace(/^https?:\/\//, '').replace(/\/$/, '') + '/gram/index.html')
        : ((process.env.PUBLIC_CATALOG_HOST || 'http://localhost:3080').replace(/\/$/, '') + '/instagram-en/gram/index.html');
      const url = new URL(base);
      url.searchParams.set('ref', ig.codigo);
      links.push({
        funil_id: 'instagram-en',
        nome: 'LoveTrack Gram Inglês',
        canal: 'instagram',
        idioma: 'en',
        codigo: ig.codigo,
        link: url.toString(),
      });
    }
    const wa = porFunil.get('whatsapp-en');
    if (wa) {
      const funil = await funilPorId('whatsapp-en');
      const base = funil.dominio
        ? ('https://' + String(funil.dominio).replace(/^https?:\/\//, '').replace(/\/$/, '') + '/zap/index.html')
        : ((process.env.PUBLIC_CATALOG_HOST || 'http://localhost:3080').replace(/\/$/, '') + '/whatsapp-en/zap/index.html');
      const url = new URL(base);
      url.searchParams.set('ref', wa.codigo);
      links.push({
        funil_id: 'whatsapp-en',
        nome: 'LoveTrack Zap Inglês',
        canal: 'whatsapp',
        idioma: 'en',
        codigo: wa.codigo,
        link: url.toString(),
      });
    }

    res.json({
      nome: pessoa.nome || '',
      email: pessoa.email,
      links,
    });
  });

  app.post('/api/membro/sessao', async (req, res) => {
    const funil = await resolverFunil(req);
    const email = emailMembro(req.body && req.body.email);
    const ip = String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim();
    if (!funil || (funil.id !== 'vireon-en' && !ehCashClub(funil.id))) {
      return res.status(404).json({ error: 'funil_nao_encontrado' });
    }
    if (bloqueado(ip, email || 'membro')) {
      return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
    }
    if (!email) return res.status(400).json({ error: 'Informe o e-mail da compra.' });
    const venda = await vendaAprovadaDoFront(email, funil.id);
    if (!venda) {
      registrarFalha(ip, email);
      return res.status(401).json({ error: 'Não encontramos uma compra aprovada com este e-mail.' });
    }
    limparFalhas(ip, email);
    await ativarMembro({
      email,
      funilId: funil.id,
      nome: venda.nome_comprador,
      vendaId: venda.transaction_id,
    });
    if (ehCashClub(funil.id)) {
      const atual = await lerProgresso(email, funil.id);
      const login = (atual && atual.login) || {};
      await gravarProgresso(email, funil.id, 'login', {
        at: new Date().toISOString(),
        count: Number(login.count || 0) + 1,
      });
      await tocarStreak(email, funil.id);
    }
    const id = await criarSessao('membro', email, { funil_id: funil.id });
    res.cookie(cookieNome('membro'), id, cookieOpts('membro'));
    res.json({ ok: true, email, funil_id: funil.id });
  });

  app.post('/api/membro/sair', async (req, res) => {
    await apagarSessao(req, 'membro');
    res.clearCookie(cookieNome('membro'));
    res.json({ ok: true });
  });

  app.get('/api/membro/eu', exigirMembro, async (req, res) => {
    if (ehCashClub(req.membro.funil_id)) await tocarStreak(req.membro.email, req.membro.funil_id);
    const progresso = await lerProgresso(req.membro.email, req.membro.funil_id);
    const streak = (progresso && progresso.streak) || {};
    res.json({
      email: req.membro.email,
      nome: req.membro.nome || '',
      funil_id: req.membro.funil_id,
      vip: Boolean(req.membro.vip),
      status: req.membro.status,
      progresso,
      uid: uidDoEmail(req.membro.email),
      pro: proAtivo(progresso, req.membro.vip),
      pro_until: (progresso && progresso.pro && progresso.pro.until) || null,
      streak: Number(streak.days || 0),
    });
  });

  app.get('/api/membro/conteudo', exigirMembro, async (req, res) => {
    if (req.membro.funil_id === 'vireon-en') return res.json(conteudoVireon());
    if (req.membro.funil_id === 'cash-club-pt') return res.json(conteudoCashClubPt(Boolean(req.membro.vip)));
    if (req.membro.funil_id === 'cash-club-en') return res.json(conteudoCashClub(Boolean(req.membro.vip)));
    return res.status(404).json({ error: 'conteudo_nao_encontrado' });
  });

  app.post('/api/membro/progresso', exigirMembro, async (req, res) => {
    const chave = String((req.body && req.body.chave) || '').trim();
    if (!chave) return res.status(400).json({ error: 'chave obrigatoria' });
    await gravarProgresso(req.membro.email, req.membro.funil_id, chave, req.body.valor || {});
    res.json({ ok: true });
  });

  montarRotasCashClub(app);
  montarRotasCashClubAlias(app);

  app.get(['/afiliados', '/afiliados/'], (_req, res) => {
    res.sendFile(path.join(__dirname, '../../public/afiliados/index.html'));
  });

  app.get(['/u', '/cash-club-en/u', '/cash-club-pt/u'], async (req, res) => {
    const email = String(req.query.e || '').trim().toLowerCase();
    const k = String(req.query.k || '');
    const ok = !!email && k === shortHash(email);
    if (!ok) {
      return res.status(400).type('html').send('<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;background:#090909;color:#fff;display:grid;place-items:center;height:100vh;margin:0">Invalid link.</body>');
    }
    try {
      await suprimirEmail(email, 'unsubscribe');
    } catch (e) {
      console.error('[unsub]', e.message);
    }
    res.type('html').send('<!doctype html><meta charset="utf-8"><title>Unsubscribed</title><body style="font-family:system-ui;background:#090909;color:#eaeaea;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center;max-width:360px;padding:24px"><div style="display:inline-block;background:#a8ff16;color:#090909;font-weight:900;padding:8px 14px;border-radius:10px;margin-bottom:18px">Cash Club</div><h1 style="font-size:20px;margin:0 0 8px">You are unsubscribed</h1><p style="color:#888;font-size:14px;line-height:1.6;margin:0">You will not receive any more e-mails from us. You can close this page.</p></div></body>');
  });
}

module.exports = { montarRotas, resolverFunil };
