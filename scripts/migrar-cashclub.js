'use strict';

/**
 * Transforma s_cashclub no schema do catálogo (s_cupula_bastidores).
 * Idempotente. Não copia tabelas por cima. Não imprime dado pessoal.
 *
 * Env:
 *   DATABASE_URL              destino (catálogo)
 *   CASHCLUB_DATABASE_URL     origem (produção)
 *   MIGRAR_CASHCLUB_OUT       arquivo JSON só com contagens (opcional)
 */

const fs = require('fs');
const { Pool } = require('pg');

const FUNIL = 'cash-club-en';
const FRONTS = new Set(['PPU38CQIEA9', 'PPPBFSJS', 'PPLQQR8K0']);
const UPSELLS = new Set([
  'PPPBFSJT', 'PPPBFSK0', 'PPPBFSK1',
  'PPU38CQIEAL', 'PPU38CQIEAP', 'PPU38CQIEAS', 'PPU38CQIFIM',
  'PPLQQR8KB', 'PPLQQR8KE', 'PPLQQR8KG',
]);
const APROVADOS = new Set(['2', '8', '10']);

function poolDe(url, ssl) {
  return new Pool({
    connectionString: url,
    ssl: ssl ? { rejectUnauthorized: false } : false,
    max: 4,
  });
}

async function abrirPool(url) {
  const tentativas = [false, true];
  let ultimo = null;
  for (const ssl of tentativas) {
    const pool = poolDe(url, ssl);
    try {
      await pool.query('SELECT 1');
      return pool;
    } catch (err) {
      ultimo = err;
      await pool.end().catch(() => {});
    }
  }
  throw ultimo;
}

function emailNorm(v) {
  return String(v || '').trim().toLowerCase();
}

function asObj(body) {
  let v = body;
  for (let i = 0; i < 3 && typeof v === 'string'; i++) {
    try { v = JSON.parse(v); } catch { return {}; }
  }
  if (v && typeof v === 'object') return v;
  return {};
}

function codigoDe(body) {
  const product = String((body.product && body.product.code) || '').toUpperCase();
  const plan = String((body.plan && body.plan.code) || '').toUpperCase();
  return { product, plan };
}

function ehFront(product, plan) {
  return FRONTS.has(product) || FRONTS.has(plan);
}

function ehCashClub(product, plan) {
  return ehFront(product, plan) || UPSELLS.has(product) || UPSELLS.has(plan);
}

function statusVenda(enumVal) {
  const s = String(enumVal ?? '');
  if (APROVADOS.has(s)) return 'approved';
  if (s === '7' || s === '9') return 'refunded';
  return 'pending';
}

function shortHash(s) {
  let h = 5381;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

async function contar(pool, sql, params) {
  const r = await pool.query(sql, params);
  return Number((r.rows[0] && (r.rows[0].n || r.rows[0].count)) || 0);
}

async function tabelaExiste(pool, nome) {
  const r = await pool.query(
    `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1`,
    [nome]
  );
  return r.rowCount > 0;
}

async function migrar() {
  const origemUrl = process.env.CASHCLUB_DATABASE_URL;
  const destinoUrl = process.env.DATABASE_URL;
  if (!origemUrl || !destinoUrl) {
    throw new Error('DATABASE_URL e CASHCLUB_DATABASE_URL são obrigatórios');
  }

  const origem = await abrirPool(origemUrl);
  const destino = await abrirPool(destinoUrl);
  const relatorio = { ok: false, origem: {}, destino: {}, gravados: {}, avisos: [] };

  try {
    const pingO = await origem.query('SELECT current_database() AS db');
    const pingD = await destino.query('SELECT current_database() AS db');
    if (pingO.rows[0].db === pingD.rows[0].db) {
      throw new Error('origem e destino apontam para o mesmo banco');
    }
    if (pingO.rows[0].db !== 's_cashclub') {
      relatorio.avisos.push('origem_db_inesperado');
    }
    if (pingD.rows[0].db !== 's_cupula_bastidores') {
      relatorio.avisos.push('destino_db_inesperado');
    }

    const tabelasOrigem = [
      'access_sent', 'app_progress', 'signal_history', 'demo_accounts',
      'push_subscriptions', 'referrals', 'email_log', 'recovery',
      'email_suppression', 'leads', 'webhook_logs',
    ];
    for (const t of tabelasOrigem) {
      relatorio.origem[t] = (await tabelaExiste(origem, t))
        ? await contar(origem, `SELECT count(*)::int AS n FROM ${t}`)
        : 0;
    }

    // 1) Histórico de envio ANTES de qualquer disparo do catálogo
    if (await tabelaExiste(origem, 'email_log')) {
      const rows = (await origem.query('SELECT email, kind, sent_at FROM email_log')).rows;
      let n = 0;
      for (const row of rows) {
        const email = emailNorm(row.email);
        const kind = String(row.kind || '').slice(0, 40);
        if (!email || !kind) continue;
        await destino.query(
          `INSERT INTO cashclub_email_log (email, kind, sent_at)
           VALUES ($1,$2,COALESCE($3, NOW()))
           ON CONFLICT (email, kind) DO NOTHING`,
          [email, kind, row.sent_at || null]
        );
        n += 1;
      }
      relatorio.gravados.email_log = n;
    }

    if (await tabelaExiste(origem, 'access_sent')) {
      const rows = (await origem.query('SELECT email, tx_id, value, created_at FROM access_sent')).rows;
      let n = 0;
      for (const row of rows) {
        const email = emailNorm(row.email);
        if (!email) continue;
        await destino.query(
          `INSERT INTO cashclub_access_sent (email, tx_id, value, created_at)
           VALUES ($1,$2,$3,COALESCE($4, NOW()))
           ON CONFLICT (email) DO NOTHING`,
          [email, row.tx_id || null, row.value || null, row.created_at || null]
        );
        n += 1;
      }
      relatorio.gravados.access_sent = n;
    }

    if (await tabelaExiste(origem, 'email_suppression')) {
      const rows = (await origem.query('SELECT email, reason, created_at FROM email_suppression')).rows;
      let n = 0;
      for (const row of rows) {
        const email = emailNorm(row.email);
        if (!email) continue;
        await destino.query(
          `INSERT INTO cashclub_email_suppression (email, reason, created_at)
           VALUES ($1,$2,COALESCE($3, NOW()))
           ON CONFLICT (email) DO NOTHING`,
          [email, row.reason || null, row.created_at || null]
        );
        n += 1;
      }
      relatorio.gravados.email_suppression = n;
    }

    if (await tabelaExiste(origem, 'recovery')) {
      const rows = (await origem.query(
        'SELECT email, product_code, status, tx, name, created_at, email1_at, email2_at, recovered_at FROM recovery'
      )).rows;
      let n = 0;
      for (const row of rows) {
        const email = emailNorm(row.email);
        const code = String(row.product_code || '').toUpperCase();
        if (!email || !code) continue;
        await destino.query(
          `INSERT INTO cashclub_recovery
             (email, product_code, status, tx, name, created_at, email1_at, email2_at, recovered_at)
           VALUES ($1,$2,$3,$4,$5,COALESCE($6, NOW()),$7,$8,$9)
           ON CONFLICT (email, product_code) DO UPDATE SET
             status = COALESCE(EXCLUDED.status, cashclub_recovery.status),
             tx = COALESCE(EXCLUDED.tx, cashclub_recovery.tx),
             name = COALESCE(EXCLUDED.name, cashclub_recovery.name),
             email1_at = COALESCE(cashclub_recovery.email1_at, EXCLUDED.email1_at),
             email2_at = COALESCE(cashclub_recovery.email2_at, EXCLUDED.email2_at),
             recovered_at = COALESCE(cashclub_recovery.recovered_at, EXCLUDED.recovered_at)`,
          [email, code, row.status || null, row.tx || null, row.name || null,
            row.created_at || null, row.email1_at || null, row.email2_at || null, row.recovered_at || null]
        );
        n += 1;
      }
      relatorio.gravados.recovery = n;
    }

    // 2) Vendas aprovadas / cash club a partir de webhook_logs
    const vendasPorEmail = new Map();
    if (await tabelaExiste(origem, 'webhook_logs')) {
      const logs = (await origem.query(
        `SELECT id, body, created_at FROM webhook_logs
          WHERE source = 'perfectpay' OR source IS NULL
          ORDER BY created_at ASC`
      )).rows;
      let n = 0;
      for (const log of logs) {
        const body = asObj(log.body);
        const { product, plan } = codigoDe(body);
        if (!ehCashClub(product, plan) && !ehFront(product, plan)) continue;
        const customer = body.customer || {};
        const email = emailNorm(customer.email);
        const tx = String(body.code || ('wh_' + log.id));
        const statusEnum = String(body.sale_status_enum ?? '');
        const status = statusVenda(statusEnum);
        const nome = String(customer.full_name || '').slice(0, 180) || null;
        const valor = body.sale_amount != null ? Number(body.sale_amount) : null;
        await destino.query(
          `INSERT INTO vendas (
             transaction_id, status, status_enum, produto_codigo, plano_codigo,
             valor, moeda, email_comprador, nome_comprador, funil_id, raw_json,
             criado_em, atualizado_em
           ) VALUES ($1,$2,$3,$4,$5,$6,'USD',$7,$8,$9,NULL,COALESCE($10, NOW()),COALESCE($10, NOW()))
           ON CONFLICT (transaction_id) DO UPDATE SET
             status = EXCLUDED.status,
             status_enum = COALESCE(EXCLUDED.status_enum, vendas.status_enum),
             produto_codigo = COALESCE(EXCLUDED.produto_codigo, vendas.produto_codigo),
             plano_codigo = COALESCE(EXCLUDED.plano_codigo, vendas.plano_codigo),
             email_comprador = COALESCE(EXCLUDED.email_comprador, vendas.email_comprador),
             nome_comprador = COALESCE(EXCLUDED.nome_comprador, vendas.nome_comprador),
             funil_id = COALESCE(vendas.funil_id, EXCLUDED.funil_id),
             atualizado_em = NOW()`,
          [tx, status, statusEnum || null, product || null, plan || product || null,
            Number.isFinite(valor) ? valor : null, email || null, nome, FUNIL, log.created_at || null]
        );
        n += 1;
        if (email && status === 'approved' && ehFront(product, plan)) {
          vendasPorEmail.set(email, { tx, nome, valor });
        }
      }
      relatorio.gravados.vendas_webhook = n;
    }

    // 3) access_sent sem venda front → venda sintética para o login do catálogo
    const acessos = (await destino.query('SELECT email, tx_id, value FROM cashclub_access_sent')).rows;
    let sinteticas = 0;
    for (const row of acessos) {
      const email = emailNorm(row.email);
      if (!email) continue;
      const existente = await destino.query(
        `SELECT transaction_id, nome_comprador FROM vendas
          WHERE LOWER(email_comprador) = $1 AND funil_id = $2 AND status = 'approved'
            AND (UPPER(COALESCE(plano_codigo,'')) = ANY($3) OR UPPER(COALESCE(produto_codigo,'')) = ANY($3))
          LIMIT 1`,
        [email, FUNIL, [...FRONTS]]
      );
      let tx = existente.rows[0] && existente.rows[0].transaction_id;
      let nome = (existente.rows[0] && existente.rows[0].nome_comprador) || (vendasPorEmail.get(email) || {}).nome || null;
      if (!tx) {
        tx = String(row.tx_id || ('migrated_' + shortHash(email)));
        await destino.query(
          `INSERT INTO vendas (
             transaction_id, status, status_enum, produto_codigo, plano_codigo,
             valor, moeda, email_comprador, nome_comprador, funil_id
           ) VALUES ($1,'approved','2','PPPBFSJS','PPLQQR8K0',$2,'USD',$3,$4,$5)
           ON CONFLICT (transaction_id) DO UPDATE SET
             status = 'approved',
             email_comprador = COALESCE(vendas.email_comprador, EXCLUDED.email_comprador),
             funil_id = COALESCE(vendas.funil_id, EXCLUDED.funil_id),
             produto_codigo = COALESCE(vendas.produto_codigo, EXCLUDED.produto_codigo),
             plano_codigo = COALESCE(vendas.plano_codigo, EXCLUDED.plano_codigo)`,
          [tx, row.value || null, email, nome, FUNIL]
        );
        sinteticas += 1;
      }
      await destino.query(
        `INSERT INTO membros (email, funil_id, nome, status, venda_id)
         VALUES ($1,$2,$3,'ativo',$4)
         ON CONFLICT (email, funil_id) DO UPDATE SET
           nome = COALESCE(EXCLUDED.nome, membros.nome),
           status = 'ativo',
           venda_id = COALESCE(membros.venda_id, EXCLUDED.venda_id),
           atualizado_em = NOW()`,
        [email, FUNIL, nome, tx]
      );
    }
    relatorio.gravados.vendas_sinteticas = sinteticas;
    relatorio.gravados.membros = acessos.length;

    // 4) Progresso
    if (await tabelaExiste(origem, 'app_progress')) {
      const rows = (await origem.query('SELECT * FROM app_progress')).rows;
      let n = 0;
      for (const row of rows) {
        const email = emailNorm(row.email);
        if (!email) continue;
        if (row.name) {
          await destino.query(
            `INSERT INTO membros (email, funil_id, nome, status)
             VALUES ($1,$2,$3,'ativo')
             ON CONFLICT (email, funil_id) DO UPDATE SET
               nome = COALESCE(EXCLUDED.nome, membros.nome),
               atualizado_em = NOW()`,
            [email, FUNIL, String(row.name).slice(0, 120)]
          );
        }
        const watched = Array.isArray(row.watched) ? row.watched : [];
        for (const item of watched) {
          const id = Number(item);
          if (!Number.isInteger(id) || id < 1) continue;
          await destino.query(
            `INSERT INTO membro_progresso (email, funil_id, chave, valor)
             VALUES ($1,$2,$3,$4::jsonb)
             ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
            [email, FUNIL, 'aula-' + id, JSON.stringify({ watched: true })]
          );
        }
        if (row.plan) {
          await destino.query(
            `INSERT INTO membro_progresso (email, funil_id, chave, valor)
             VALUES ($1,$2,'plano',$3::jsonb)
             ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
            [email, FUNIL, JSON.stringify(row.plan)]
          );
        }
        const steps = row.steps && typeof row.steps === 'object' ? row.steps : {};
        if (steps.pocket || steps.pocket_deposit || row.pocket_deposit_at) {
          await destino.query(
            `INSERT INTO membro_progresso (email, funil_id, chave, valor)
             VALUES ($1,$2,'pocket',$3::jsonb)
             ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
            [email, FUNIL, JSON.stringify({
              clicked: Boolean(steps.pocket || steps.pocket_deposit || row.pocket_deposit_at),
              deposit: Boolean(steps.pocket_deposit || row.pocket_deposit_at),
              at: row.pocket_deposit_at || null,
            })]
          );
        }
        await destino.query(
          `INSERT INTO membro_progresso (email, funil_id, chave, valor)
           VALUES ($1,$2,'sinais',$3::jsonb)
           ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
          [email, FUNIL, JSON.stringify({ n: Number(row.signals || 0), wins: 0, losses: 0 })]
        );
        await destino.query(
          `INSERT INTO membro_progresso (email, funil_id, chave, valor)
           VALUES ($1,$2,'streak',$3::jsonb)
           ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
          [email, FUNIL, JSON.stringify({
            days: Number(row.streak_days || 0),
            last_active: row.last_active ? String(row.last_active).slice(0, 10) : null,
            best: Number(row.best_streak || row.streak_days || 0),
          })]
        );
        if (row.pro_until) {
          await destino.query(
            `INSERT INTO membro_progresso (email, funil_id, chave, valor)
             VALUES ($1,$2,'pro',$3::jsonb)
             ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
            [email, FUNIL, JSON.stringify({ until: new Date(row.pro_until).toISOString() })]
          );
        }
        if (row.login_count || row.last_login_at) {
          await destino.query(
            `INSERT INTO membro_progresso (email, funil_id, chave, valor)
             VALUES ($1,$2,'login',$3::jsonb)
             ON CONFLICT (email, funil_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = NOW()`,
            [email, FUNIL, JSON.stringify({
              count: Number(row.login_count || 0),
              at: row.last_login_at || null,
            })]
          );
        }
        n += 1;
      }
      relatorio.gravados.app_progress = n;
    }

    // mapa uid → email
    const uidEmail = new Map();
    const emailsMembros = (await destino.query(
      `SELECT email FROM membros WHERE funil_id = $1
       UNION
       SELECT email_comprador FROM vendas WHERE funil_id = $1 AND email_comprador IS NOT NULL`,
      [FUNIL]
    )).rows;
    for (const row of emailsMembros) {
      const email = emailNorm(row.email);
      if (email) uidEmail.set(shortHash(email), email);
    }
    if (await tabelaExiste(origem, 'demo_accounts')) {
      const demos = (await origem.query('SELECT uid, email FROM demo_accounts')).rows;
      for (const row of demos) {
        const email = emailNorm(row.email);
        if (row.uid && email) uidEmail.set(String(row.uid), email);
      }
    }

    // 5) Sinais, mantendo uid e id
    if (await tabelaExiste(origem, 'signal_history')) {
      const rows = (await origem.query('SELECT * FROM signal_history ORDER BY id ASC')).rows;
      let n = 0;
      let demoN = 0;
      for (const row of rows) {
        const uid = String(row.uid || '').slice(0, 80);
        if (!uid) continue;
        const email = uidEmail.get(uid) || null;
        const existente = await destino.query(
          `SELECT id FROM cashclub_signal_history
            WHERE uid = $1 AND created_at = $2
              AND COALESCE(ticker,'') = COALESCE($3,'')
              AND COALESCE(direction,'') = COALESCE($4,'')
            LIMIT 1`,
          [uid, row.created_at || null, row.ticker || null, row.direction || null]
        );
        let novoId = existente.rows[0] && existente.rows[0].id;
        if (!novoId) {
          const inserido = await destino.query(
            `INSERT INTO cashclub_signal_history
               (uid, email, symbol, ticker, direction, entry_price, exit_price,
                confidence, agreement, result, resolved_at, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,COALESCE($12, NOW()))
             RETURNING id`,
            [uid, email, row.symbol || null, row.ticker || null, row.direction || null,
              row.entry_price, row.exit_price, row.confidence, row.agreement || null,
              row.result || null, row.resolved_at || null, row.created_at || null]
          );
          novoId = inserido.rows[0].id;
        }
        n += 1;
        if (String(row.source || '') === 'demo' && email && novoId) {
          const existeTrade = await destino.query(
            'SELECT 1 FROM cashclub_demo_trades WHERE email = $1 AND signal_id = $2 LIMIT 1',
            [email, novoId]
          );
          if (!existeTrade.rowCount) {
            await destino.query(
              `INSERT INTO cashclub_demo_trades (email, signal_id, stake, result, payout, created_at, resolved_at)
               VALUES ($1,$2,$3,$4,$5,COALESCE($6, NOW()),$7)`,
              [email, novoId, row.stake != null ? row.stake : 1, row.result || null,
                row.result === 'win' ? 0.92 : (row.result === 'loss' ? -1 : null),
                row.created_at || null, row.resolved_at || null]
            );
            demoN += 1;
          }
        }
      }
      relatorio.gravados.signal_history = n;
      relatorio.gravados.demo_trades = demoN;
    }

    if (await tabelaExiste(origem, 'demo_accounts')) {
      const rows = (await origem.query('SELECT * FROM demo_accounts')).rows;
      let n = 0;
      for (const row of rows) {
        const email = emailNorm(row.email) || uidEmail.get(String(row.uid || '')) || null;
        if (!email) continue;
        await destino.query(
          `INSERT INTO cashclub_demo_accounts (email, balance, started_at, updated_at)
           VALUES ($1,$2,COALESCE($3, NOW()),COALESCE($4, NOW()))
           ON CONFLICT (email) DO UPDATE SET
             balance = EXCLUDED.balance,
             updated_at = EXCLUDED.updated_at`,
          [email, row.balance != null ? row.balance : 50, row.created_at || null, row.updated_at || null]
        );
        n += 1;
      }
      relatorio.gravados.demo_accounts = n;
    }

    if (await tabelaExiste(origem, 'push_subscriptions')) {
      const rows = (await origem.query('SELECT endpoint, email, sub, tz_offset, created_at FROM push_subscriptions')).rows;
      let n = 0;
      for (const row of rows) {
        if (!row.endpoint || !row.sub) continue;
        await destino.query(
          `INSERT INTO cashclub_push_subscriptions (endpoint, email, sub, tz_offset, created_at)
           VALUES ($1,$2,$3::jsonb,$4,COALESCE($5, NOW()))
           ON CONFLICT (endpoint) DO UPDATE SET
             email = COALESCE(EXCLUDED.email, cashclub_push_subscriptions.email),
             sub = EXCLUDED.sub,
             tz_offset = EXCLUDED.tz_offset`,
          [row.endpoint, emailNorm(row.email) || null, JSON.stringify(row.sub),
            Number(row.tz_offset || 0), row.created_at || null]
        );
        n += 1;
      }
      relatorio.gravados.push_subscriptions = n;
    }

    if (await tabelaExiste(origem, 'referrals')) {
      const rows = (await origem.query('SELECT * FROM referrals ORDER BY id ASC')).rows;
      let n = 0;
      for (const row of rows) {
        const existe = await destino.query(
          `SELECT 1 FROM cashclub_referrals
            WHERE code = $1
              AND COALESCE(visitor_id,'') = COALESCE($2,'')
              AND COALESCE(buyer_email,'') = COALESCE($3,'')
              AND COALESCE(referrer_email,'') = COALESCE($4,'')
              AND status = $5
              AND COALESCE(tx,'') = COALESCE($6,'')
              AND created_at = COALESCE($7, created_at)
            LIMIT 1`,
          [row.code, row.visitor_id || null, emailNorm(row.buyer_email) || null,
            emailNorm(row.referrer_email) || null, row.status || 'visit', row.tx || null,
            row.created_at || null]
        );
        if (existe.rowCount) continue;
        await destino.query(
          `INSERT INTO cashclub_referrals
             (code, visitor_id, buyer_email, referrer_email, status, tx, created_at, paid_at)
           VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7, NOW()),$8)`,
          [row.code, row.visitor_id || null, emailNorm(row.buyer_email) || null,
            emailNorm(row.referrer_email) || null, row.status || 'visit', row.tx || null,
            row.created_at || null, row.paid_at || null]
        );
        n += 1;
      }
      relatorio.gravados.referrals = n;
    }

    if (await tabelaExiste(origem, 'leads')) {
      const rows = (await origem.query(
        `SELECT DISTINCT ON (LOWER(email)) email, first_name, created_at
           FROM leads
          WHERE email IS NOT NULL AND email <> ''
          ORDER BY LOWER(email), created_at DESC`
      )).rows;
      let n = 0;
      for (const row of rows) {
        const email = emailNorm(row.email);
        if (!email) continue;
        const visitor = 'lead:' + shortHash(email);
        await destino.query(
          `INSERT INTO jornadas (visitor_id, funil_id, lead_email, lead_nome, atualizado_em)
           VALUES ($1,$2,$3,$4,NOW())
           ON CONFLICT (visitor_id) DO UPDATE SET
             funil_id = COALESCE(jornadas.funil_id, EXCLUDED.funil_id),
             lead_email = COALESCE(EXCLUDED.lead_email, jornadas.lead_email),
             lead_nome = COALESCE(EXCLUDED.lead_nome, jornadas.lead_nome),
             atualizado_em = NOW()`,
          [visitor, FUNIL, email, row.first_name || null]
        );
        n += 1;
      }
      relatorio.gravados.leads = n;
    }

    relatorio.destino.vendas_front = await contar(
      destino,
      `SELECT count(*)::int AS n FROM vendas
        WHERE funil_id = $1 AND status = 'approved'
          AND (UPPER(COALESCE(plano_codigo,'')) = ANY($2) OR UPPER(COALESCE(produto_codigo,'')) = ANY($2))`,
      [FUNIL, [...FRONTS]]
    );
    relatorio.destino.membros = await contar(
      destino,
      `SELECT count(*)::int AS n FROM membros WHERE funil_id = $1 AND status = 'ativo'`,
      [FUNIL]
    );
    relatorio.destino.access_sent = await contar(destino, 'SELECT count(*)::int AS n FROM cashclub_access_sent');
    relatorio.destino.email_log = await contar(destino, 'SELECT count(*)::int AS n FROM cashclub_email_log');
    relatorio.destino.signal_history = await contar(destino, 'SELECT count(*)::int AS n FROM cashclub_signal_history');
    relatorio.destino.demo_accounts = await contar(destino, 'SELECT count(*)::int AS n FROM cashclub_demo_accounts');
    relatorio.destino.push = await contar(destino, 'SELECT count(*)::int AS n FROM cashclub_push_subscriptions');
    relatorio.destino.ranking_elegiveis = await contar(
      destino,
      `SELECT count(*)::int AS n FROM (
         SELECT uid FROM cashclub_signal_history
          WHERE created_at > NOW() - INTERVAL '7 days' AND result IS NOT NULL
          GROUP BY uid HAVING count(*) >= 3
       ) t`
    );
    relatorio.origem.ranking_elegiveis = await contar(
      origem,
      `SELECT count(*)::int AS n FROM (
         SELECT uid FROM signal_history
          WHERE created_at > NOW() - INTERVAL '7 days' AND result IS NOT NULL
          GROUP BY uid HAVING count(*) >= 3
       ) t`
    );
    const amostra = await destino.query('SELECT email FROM cashclub_access_sent ORDER BY created_at ASC LIMIT 1');
    if (amostra.rows[0]) {
      const emailAmostra = emailNorm(amostra.rows[0].email);
      const vendaAmostra = await destino.query(
        `SELECT 1 FROM vendas
          WHERE LOWER(email_comprador) = $1 AND funil_id = $2 AND status = 'approved'
            AND (UPPER(COALESCE(plano_codigo,'')) = ANY($3) OR UPPER(COALESCE(produto_codigo,'')) = ANY($3))
          LIMIT 1`,
        [emailAmostra, FUNIL, [...FRONTS]]
      );
      relatorio.destino.login_amostra = vendaAmostra.rowCount > 0;
    } else {
      relatorio.destino.login_amostra = false;
    }
    relatorio.destino.referrals = await contar(destino, 'SELECT count(*)::int AS n FROM cashclub_referrals');
    relatorio.destino.login_pronto = await contar(
      destino,
      `SELECT count(*)::int AS n FROM cashclub_access_sent a
        WHERE EXISTS (
          SELECT 1 FROM vendas v
           WHERE LOWER(v.email_comprador) = LOWER(a.email)
             AND v.funil_id = $1 AND v.status = 'approved'
             AND (UPPER(COALESCE(v.plano_codigo,'')) = ANY($2) OR UPPER(COALESCE(v.produto_codigo,'')) = ANY($2))
        )`,
      [FUNIL, [...FRONTS]]
    );

    relatorio.ok = relatorio.destino.login_pronto === relatorio.origem.access_sent
      || relatorio.destino.login_pronto >= relatorio.origem.access_sent;
    if (relatorio.destino.access_sent < relatorio.origem.access_sent) {
      relatorio.ok = false;
      relatorio.avisos.push('access_sent_incompleto');
    }
    if (relatorio.destino.email_log < relatorio.origem.email_log) {
      relatorio.avisos.push('email_log_destino_menor');
    }
    if (!relatorio.destino.login_amostra) {
      relatorio.ok = false;
      relatorio.avisos.push('login_amostra_falhou');
    }
    if (relatorio.destino.ranking_elegiveis !== relatorio.origem.ranking_elegiveis) {
      relatorio.avisos.push('ranking_elegiveis_diferente');
    }
  } finally {
    await origem.end().catch(() => {});
    await destino.end().catch(() => {});
  }

  const out = process.env.MIGRAR_CASHCLUB_OUT;
  if (out) fs.writeFileSync(out, JSON.stringify(relatorio, null, 2));
  return relatorio;
}

if (require.main === module) {
  migrar()
    .then((r) => {
      console.log(JSON.stringify({
        ok: r.ok,
        origem: r.origem,
        destino: r.destino,
        gravados: r.gravados,
        avisos: r.avisos,
      }));
      process.exit(r.ok ? 0 : 2);
    })
    .catch((err) => {
      console.error(JSON.stringify({ ok: false, error: err.message }));
      process.exit(1);
    });
}

module.exports = { migrar };
