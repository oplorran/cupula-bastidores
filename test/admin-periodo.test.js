'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { intervaloPeriodo, paginar } = require('../src/admin/store');

describe('admin periodo e paginacao', () => {
  it('monta intervalo personalizado com inicio e fim do dia', () => {
    const faixa = intervaloPeriodo({ periodo: 'custom', de: '2026-12-01', ate: '2026-12-10' });
    assert.equal(faixa.inicio.getFullYear(), 2026);
    assert.equal(faixa.inicio.getMonth(), 11);
    assert.equal(faixa.inicio.getDate(), 1);
    assert.equal(faixa.inicio.getHours(), 0);
    assert.equal(faixa.fim.getDate(), 10);
    assert.equal(faixa.fim.getHours(), 23);
    assert.equal(faixa.fim.getMinutes(), 59);
  });

  it('inverte datas personalizadas quando o fim vem antes do inicio', () => {
    const faixa = intervaloPeriodo({ periodo: 'custom', de: '2026-12-20', ate: '2026-12-10' });
    assert.equal(faixa.inicio.getDate(), 10);
    assert.equal(faixa.fim.getDate(), 20);
  });

  it('pagina a lista e limita a pagina ao total', () => {
    const lista = Array.from({ length: 25 }, (_, i) => i + 1);
    const p1 = paginar(lista, 1, 10);
    assert.deepEqual(p1.itens, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.equal(p1.total, 25);
    assert.equal(p1.paginas, 3);
    const p3 = paginar(lista, 9, 10);
    assert.equal(p3.pagina, 3);
    assert.deepEqual(p3.itens, [21, 22, 23, 24, 25]);
  });
});
