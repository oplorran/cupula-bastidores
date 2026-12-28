'use strict';

function conteudoCashClub(vip) {
  return {
    produto: 'Cash Club',
    vip: Boolean(vip),
    aulas: [
      { id: 1, titulo: 'How AI Works (Start Here)', minutos: 2, texto: 'See how the AI reads the market and why the first lesson comes before any trade.' },
      { id: 2, titulo: 'Activate Your Account in 5 Minutes', minutos: 2, texto: 'Open the member area, confirm your e-mail and finish the activation checklist.' },
      { id: 3, titulo: 'Your First AI Trade', minutos: 2, texto: 'Follow one signal from start to finish, with the risk shown before you enter.' },
      { id: 4, titulo: 'Plan $100 → $250,000 in 6 Months', minutos: 2, texto: 'Set a goal, a monthly pace and the capital you will actually use.' },
      { id: 5, titulo: 'Next steps with your AI strategy', minutos: 2, texto: 'Keep the routine: lesson, signal, review. VIP unlocks the wider limits.' },
    ],
    sinais: [
      { ticker: 'AAPL', nome: 'Apple', direcao: 'BUY', prazo: '15m', confianca: 86 },
      { ticker: 'TSLA', nome: 'Tesla', direcao: 'SELL', prazo: '15m', confianca: 81 },
      { ticker: 'AMZN', nome: 'Amazon', direcao: 'BUY', prazo: '30m', confianca: 78 },
      { ticker: 'META', nome: 'Facebook', direcao: 'BUY', prazo: '15m', confianca: 84 },
    ],
    ranking: [
      { nome: 'James M.', valor: 47820 },
      { nome: 'Mary G.', valor: 46350 },
      { nome: 'John P.', valor: 45180 },
      { nome: 'Linda K.', valor: 43910 },
    ],
    acelerador: {
      meta: vip ? 250000 : 100000,
      meses: '6 months',
      capital: vip ? 250 : 100,
    },
  };
}

module.exports = { conteudoCashClub };
