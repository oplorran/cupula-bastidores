'use strict';

function conteudoCashClub(vip) {
  return {
    produto: 'Cash Club',
    vip: Boolean(vip),
    aulas: [
      { id: 1, titulo: 'Class 1 – Welcome!', minutos: 2, texto: 'See how the AI reads the market and why the first lesson comes before any trade.' },
      { id: 2, titulo: 'Class 2 – Create Your Account', minutos: 2, texto: 'Open the member area, confirm your e-mail and finish the activation checklist.' },
      { id: 3, titulo: 'Class 3 – Activate Artificial Intelligence', minutos: 2, texto: 'Follow one signal from start to finish, with the risk shown before you enter.' },
      { id: 4, titulo: 'Class 4 – Operating in Practice', minutos: 2, texto: 'Set a goal, a monthly pace and the capital you will actually use.' },
      { id: 5, titulo: 'Class 5 – Income Multiplier', minutos: 2, texto: 'Keep the routine: lesson, signal, review. VIP unlocks the wider limits.' },
    ],
    sinais: [
      { ticker: 'BTC', nome: 'Bitcoin', direcao: 'BUY', prazo: '1m', confianca: 86 },
      { ticker: 'ETH', nome: 'Ethereum', direcao: 'SELL', prazo: '1m', confianca: 81 },
      { ticker: 'SOL', nome: 'Solana', direcao: 'BUY', prazo: '1m', confianca: 78 },
      { ticker: 'BNB', nome: 'BNB', direcao: 'BUY', prazo: '1m', confianca: 84 },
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
