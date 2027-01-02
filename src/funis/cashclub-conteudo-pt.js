'use strict';

function conteudoCashClubPt(vip) {
  return {
    produto: 'Cash Club',
    vip: Boolean(vip),
    aulas: [
      { id: 1, titulo: 'Aula 1 – Boas-vindas!', minutos: 2, texto: 'Veja como a IA lê o mercado e por que a primeira aula vem antes de qualquer operação.' },
      { id: 2, titulo: 'Aula 2 – Crie sua conta', minutos: 2, texto: 'Abra a área de membros, confirme seu e-mail e conclua a lista de ativação.' },
      { id: 3, titulo: 'Aula 3 – Ative a Inteligência Artificial', minutos: 2, texto: 'Acompanhe um sinal do início ao fim, com o risco exibido antes de você entrar.' },
      { id: 4, titulo: 'Aula 4 – Operando na prática', minutos: 2, texto: 'Defina uma meta, um ritmo mensal e o capital que você realmente vai usar.' },
      { id: 5, titulo: 'Aula 5 – Multiplicador de renda', minutos: 2, texto: 'Mantenha a rotina: aula, sinal, revisão. O VIP libera os limites maiores.' },
    ],
    sinais: [
      { ticker: 'BTC', nome: 'Bitcoin', direcao: 'COMPRA', prazo: '1m', confianca: 86 },
      { ticker: 'ETH', nome: 'Ethereum', direcao: 'VENDA', prazo: '1m', confianca: 81 },
      { ticker: 'SOL', nome: 'Solana', direcao: 'COMPRA', prazo: '1m', confianca: 78 },
      { ticker: 'BNB', nome: 'BNB', direcao: 'COMPRA', prazo: '1m', confianca: 84 },
    ],
    ranking: [
      { nome: 'James M.', valor: 47820 },
      { nome: 'Mary G.', valor: 46350 },
      { nome: 'John P.', valor: 45180 },
      { nome: 'Linda K.', valor: 43910 },
    ],
    acelerador: {
      meta: vip ? 250000 : 100000,
      meses: '6 meses',
      capital: vip ? 250 : 100,
    },
  };
}

module.exports = { conteudoCashClubPt };
