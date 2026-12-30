'use strict';

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const { semearCatalogo } = require('../src/catalogo/seed');
const memoria = require('../src/catalogo/memoria');
const { ativarMembro, gravarProgresso, lerProgresso } = require('../src/membros/store');
const { acharEmail, maskEmail } = require('../src/membros/achar-email');
const { tocarStreak, confirmarDeposito, proAtivo } = require('../src/membros/jornada');
const { inserirSinal, rankingSemanal, gravarResultado } = require('../src/membros/sinais-store');
const { iniciarDemo, abrirTradeDemo, resolverTradeDemo } = require('../src/membros/demo-store');
const { registrarLead, creditarReferral, resumoReferral } = require('../src/membros/referral-store');
const { uidDoEmail } = require('../src/membros/comunidade');
const { conteudoCashClub } = require('../src/funis/cashclub-conteudo');

describe('membro cash club', () => {
  before(async () => {
    await semearCatalogo();
    memoria.vendas.set('TEST-FRONT-1', {
      transaction_id: 'TEST-FRONT-1',
      status: 'approved',
      produto_codigo: 'PPPBFSJS',
      plano_codigo: 'PPLQQR8K0',
      email_comprador: 'ana.silva@exemplo.com',
      nome_comprador: 'Ana Silva',
      funil_id: 'cash-club-en',
    });
    await ativarMembro({
      email: 'ana.silva@exemplo.com',
      funilId: 'cash-club-en',
      nome: 'Ana Silva',
      vendaId: 'TEST-FRONT-1',
    });
  });

  it('mascara o e-mail encontrado pelo nome do checkout', async () => {
    const matches = await acharEmail('Ana Silva');
    assert.equal(matches.length, 1);
    assert.equal(matches[0], maskEmail('ana.silva@exemplo.com'));
    assert.equal(matches[0].includes('ana.silva@exemplo.com'), false);
  });

  it('confirma deposito, grava pocket.deposit e libera Pro', async () => {
    const out = await confirmarDeposito('ana.silva@exemplo.com', 'cash-club-en');
    const progresso = await lerProgresso('ana.silva@exemplo.com', 'cash-club-en');
    assert.equal(progresso.pocket.deposit, true);
    assert.equal(Boolean(out.pro_until), true);
    assert.equal(proAtivo(progresso, false), true);
  });

  it('conta streak no mesmo dia UTC sem duplicar', async () => {
    const a = await tocarStreak('ana.silva@exemplo.com', 'cash-club-en');
    const b = await tocarStreak('ana.silva@exemplo.com', 'cash-club-en');
    assert.equal(a.days, b.days);
    assert.equal(a.last_active, b.last_active);
  });

  it('abre demo com 50 e desconta 1 no trade', async () => {
    const conta = await iniciarDemo('ana.silva@exemplo.com');
    assert.equal(Number(conta.balance), 50);
    const sinal = await inserirSinal({
      uid: uidDoEmail('ana.silva@exemplo.com'),
      email: 'ana.silva@exemplo.com',
      symbol: 'BTCUSDT',
      ticker: 'BTC',
      direction: 'BUY',
      entry_price: 100,
      confidence: 80,
      agreement: '2/3',
    });
    const trade = await abrirTradeDemo('ana.silva@exemplo.com', sinal.id);
    assert.equal(Number(trade.account.balance), 49);
    await gravarResultado(sinal.id, { exit: 101, result: 'win' });
    const resolvido = await resolverTradeDemo('ana.silva@exemplo.com', sinal.id, 'win');
    assert.equal(Number(resolvido.account.balance) > 49, true);
  });

  it('monta ranking semanal com minimo de 3 sinais resolvidos', async () => {
    const uid = 'seed:0';
    for (let i = 0; i < 3; i++) {
      const row = await inserirSinal({
        uid,
        symbol: 'ETHUSDT',
        ticker: 'ETH',
        direction: 'BUY',
        entry_price: 10,
        confidence: 80,
        agreement: '3/3',
        result: 'win',
        created_at: new Date().toISOString(),
      });
      await gravarResultado(row.id, { exit: 11, result: 'win' });
    }
    const ranking = await rankingSemanal();
    assert.equal(ranking.some((r) => r.uid === uid && r.wins >= 3), true);
  });

  it('credita 7 dias de Pro para quem indicou', async () => {
    await ativarMembro({
      email: 'bia@exemplo.com',
      funilId: 'cash-club-en',
      nome: 'Bia',
      vendaId: 'TEST-FRONT-2',
    });
    memoria.vendas.set('TEST-FRONT-2', {
      transaction_id: 'TEST-FRONT-2',
      status: 'approved',
      produto_codigo: 'PPPBFSJS',
      plano_codigo: 'PPLQQR8K0',
      email_comprador: 'bia@exemplo.com',
      nome_comprador: 'Bia',
      funil_id: 'cash-club-en',
    });
    await registrarLead(uidDoEmail('ana.silva@exemplo.com'), 'bia@exemplo.com');
    const credito = await creditarReferral({ buyerEmail: 'bia@exemplo.com', src: '', tx: 'TX-BIA' });
    assert.equal(credito.referrer, 'ana.silva@exemplo.com');
    const resumo = await resumoReferral('ana.silva@exemplo.com');
    assert.equal(resumo.paid >= 1, true);
  });

  it('usa os titulos das aulas iguais aos videos', () => {
    const aulas = conteudoCashClub(false).aulas.map((a) => a.titulo);
    assert.deepEqual(aulas, [
      'Class 1 – Welcome!',
      'Class 2 – Create Your Account',
      'Class 3 – Activate Artificial Intelligence',
      'Class 4 – Operating in Practice',
      'Class 5 – Income Multiplier',
    ]);
  });
});
