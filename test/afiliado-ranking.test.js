'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { semearCatalogo } = require('../src/catalogo/seed');
const { migrate } = require('../src/db/migrate');
const { temBanco, query } = require('../src/db/pool');
const memoria = require('../src/catalogo/memoria');
const { processarPostback, recalcularCodigosAfiliado } = require('../src/perfectpay/webhook');
const { codigoAfiliadoDaVenda } = require('../src/perfectpay/afiliado-venda');
const { listarVendas, rankingAfiliados } = require('../src/admin/store');
const { buscarPorCodigo, afiliadoPorEmail } = require('../src/afiliados/store');

const TX_AFILIADO = 'PPTESTAFLRANK1';
const TX_PRODUTOR = 'PPTESTAFLRANK2';
const TX_REEMBOLSO = 'PPTESTAFLRANK3';
const TX_IRMA = 'PPTESTAFLRANK4';
const EMAIL_AFL = 'afiliado.ranking@exemplo.com';
const EMAIL_PROD = 'produtor.ranking@exemplo.com';

function postback(extra) {
  return {
    token: 'token-teste-ranking',
    sale_status_enum: 2,
    sale_amount: 47,
    currency_enum: 2,
    product: { code: 'PPU38CQIJ6R', name: 'WhatsApp' },
    plan: { code: 'PPU38CQIJ6R', name: 'Completo' },
    customer: { email: 'comprador.ranking@exemplo.com', full_name: 'Comprador Ranking' },
    metadata: {},
    ...extra,
  };
}

async function limpar() {
  const ids = [TX_AFILIADO, TX_PRODUTOR, TX_REEMBOLSO, TX_IRMA];
  if (!temBanco()) {
    ids.forEach((id) => memoria.vendas.delete(id));
    memoria.codigos.delete('PPARANKTEST1');
    memoria.codigos.delete('PPARANKTEST2');
    memoria.codigos.delete('PPAPRODUTOR1');
    memoria.afiliados.delete(EMAIL_AFL);
    memoria.afiliados.delete(EMAIL_PROD);
    return;
  }
  await query('DELETE FROM vendas WHERE transaction_id = ANY($1)', [ids]);
  await query('DELETE FROM afiliado_codigos WHERE codigo = ANY($1)', [['PPARANKTEST1', 'PPARANKTEST2', 'PPAPRODUTOR1']]);
  await query('DELETE FROM afiliados WHERE email = ANY($1)', [[EMAIL_AFL, EMAIL_PROD]]);
}

describe('afiliado nas vendas e ranking', () => {
  before(async () => {
    process.env.PERFECTPAY_WEBHOOK_TOKEN = 'token-teste-ranking';
    await migrate();
    await semearCatalogo();
    await limpar();
  });

  after(async () => {
    await limpar();
  });

  it('escolhe o codigo tipo 5 mesmo quando o produtor vem primeiro', () => {
    const codigo = codigoAfiliadoDaVenda({
      commission: [
        { affiliation_type_enum: 1, affiliation_code: 'PPAPRODUTOR1', email: EMAIL_PROD, name: 'Produtor' },
        { affiliation_type_enum: 5, affiliation_code: 'PPARANKTEST1', email: EMAIL_AFL, name: 'Afiliado Ranking' },
      ],
    });
    assert.equal(codigo, 'PPARANKTEST1');
  });

  it('usa o src PPA quando a comissao nao traz afiliado', () => {
    const codigo = codigoAfiliadoDaVenda({
      commission: [],
      metadata: { src: 'PPARANKTEST1' },
    });
    assert.equal(codigo, 'PPARANKTEST1');
  });

  it('nao trata venda so com produtor como venda de afiliado', () => {
    const codigo = codigoAfiliadoDaVenda({
      commission: [
        { affiliation_type_enum: 1, affiliation_code: 'PPAPRODUTOR1', email: EMAIL_PROD, name: 'Produtor' },
      ],
      metadata: { src: 'PPAPRODUTOR1' },
    });
    assert.equal(codigo, null);
  });

  it('grava o afiliado tipo 5, mostra o nome na venda e monta o ranking por pessoa', async () => {
    await processarPostback(postback({
      code: TX_AFILIADO,
      commission: [
        { affiliation_type_enum: 1, affiliation_code: 'PPAPRODUTOR1', email: EMAIL_PROD, name: 'Produtor' },
        { affiliation_type_enum: 5, affiliation_code: 'pparanktest1', email: EMAIL_AFL, name: 'Afiliado Ranking' },
      ],
    }));
    await processarPostback(postback({
      code: TX_IRMA,
      sale_amount: 37,
      commission: [
        { affiliation_type_enum: 5, affiliation_code: 'PPARANKTEST2', email: EMAIL_AFL, name: 'Afiliado Ranking' },
      ],
    }));
    await processarPostback(postback({
      code: TX_PRODUTOR,
      commission: [
        { affiliation_type_enum: 1, affiliation_code: 'PPAPRODUTOR1', email: EMAIL_PROD, name: 'Produtor' },
      ],
    }));
    await processarPostback(postback({
      code: TX_REEMBOLSO,
      sale_status_enum: 7,
      commission: [
        { affiliation_type_enum: 5, affiliation_code: 'PPARANKTEST1', email: EMAIL_AFL, name: 'Afiliado Ranking' },
      ],
    }));

    const gravado = await buscarPorCodigo('PPARANKTEST1');
    assert.equal(gravado && gravado.email, EMAIL_AFL);
    const produtorComoAfiliado = await buscarPorCodigo('PPAPRODUTOR1');
    assert.equal(produtorComoAfiliado, null);
    const pessoa = await afiliadoPorEmail(EMAIL_AFL);
    assert.equal(pessoa && pessoa.nome, 'Afiliado Ranking');

    const vendas = await listarVendas({ periodo: 'tudo', busca: 'PPTESTAFLRANK' });
    const daAfiliado = vendas.find((v) => v.transaction_id === TX_AFILIADO);
    const doProdutor = vendas.find((v) => v.transaction_id === TX_PRODUTOR);
    assert.equal(daAfiliado.affiliate_code, 'PPARANKTEST1');
    assert.equal(daAfiliado.afiliado_nome, 'Afiliado Ranking');
    assert.equal(daAfiliado.afiliado_email, EMAIL_AFL);
    assert.equal(doProdutor.affiliate_code, null);
    assert.equal(doProdutor.afiliado_nome, '');

    const ranking = await rankingAfiliados({ periodo: 'tudo', busca: EMAIL_AFL });
    assert.equal(ranking.length, 1);
    assert.equal(ranking[0].email, EMAIL_AFL);
    assert.equal(ranking[0].aprovadas, 2);
    assert.equal(ranking[0].reembolsos, 1);
    assert.deepEqual(ranking[0].codigos, ['PPARANKTEST1', 'PPARANKTEST2']);
    assert.equal(ranking[0].receita_por_moeda.USD, 84);
  });

  it('recalcula codigo antigo gravado com o produtor', async () => {
    const antigo = {
      transaction_id: TX_PRODUTOR,
      status: 'approved',
      affiliate_code: 'PPAPRODUTOR1',
      src: null,
      funil_id: 'whatsapp-en',
      produto_codigo: 'PPU38CQIJ6R',
      plano_codigo: 'PPU38CQIJ6R',
      raw_json: {
        commission: [
          { affiliation_type_enum: 1, affiliation_code: 'PPAPRODUTOR1', email: EMAIL_PROD, name: 'Produtor' },
        ],
      },
      criado_em: new Date().toISOString(),
    };
    if (!temBanco()) memoria.vendas.set(TX_PRODUTOR, antigo);
    else {
      await query(
        `INSERT INTO vendas (transaction_id, status, affiliate_code, produto_codigo, plano_codigo, funil_id, raw_json)
         VALUES ($1,'approved',$2,$3,$4,$5,$6)
         ON CONFLICT (transaction_id) DO UPDATE SET affiliate_code = EXCLUDED.affiliate_code, raw_json = EXCLUDED.raw_json`,
        [TX_PRODUTOR, 'PPAPRODUTOR1', 'PPU38CQIJ6R', 'PPU38CQIJ6R', 'whatsapp-en', antigo.raw_json]
      );
    }
    await recalcularCodigosAfiliado();
    const vendas = await listarVendas({ periodo: 'tudo', busca: TX_PRODUTOR });
    assert.equal(vendas[0].affiliate_code, null);
  });
});
