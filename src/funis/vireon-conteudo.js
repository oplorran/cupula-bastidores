'use strict';

function conteudoVireon() {
  return {
    produto: 'Vireon Protocol',
    medico: 'Dr Michael Thompson',
    protocolo: {
      titulo: 'Your 7-day kitchen protocol',
      passos: [
        'Mix 1/2 teaspoon of baking soda in a glass of water.',
        'Add a squeeze of fresh lemon.',
        'Finish with a pinch of ginger, cinnamon or pepper, according to your quiz.',
        'Drink it once a day, at the time that fits your routine.',
      ],
    },
    programas: [
      {
        slug: 'firmness-7',
        nome: '7-Day Firmness Reset',
        dias: [
          { dia: 1, titulo: 'Day 1 — Start the mix', texto: 'Prepare the protocol, drink it in the morning, and note how you feel.' },
          { dia: 2, titulo: 'Day 2 — Circulation', texto: 'Walk for 20 minutes and repeat the mix at the same time.' },
          { dia: 3, titulo: 'Day 3 — Sleep window', texto: 'Protect 7 hours of sleep. The protocol works better with recovery.' },
          { dia: 4, titulo: 'Day 4 — Hydration', texto: 'Drink water through the day. Keep the mix consistent.' },
          { dia: 5, titulo: 'Day 5 — Pelvic routine', texto: 'Do a short Kegel set: 10 slow contractions, twice today.' },
          { dia: 6, titulo: 'Day 6 — Stay the course', texto: 'Repeat the mix. Avoid alcohol tonight.' },
          { dia: 7, titulo: 'Day 7 — Review', texto: 'Compare how you feel with day 1 and keep the routine going.' },
        ],
      },
    ],
    trick: [
      { slug: 'tonic', titulo: 'Morning tonic', texto: 'The 3-ingredient mix, prepared the same way every morning.' },
      { slug: 'kegel', titulo: 'Kegel basics', texto: 'Short daily contractions to support firmness without equipment.' },
      { slug: 'recipes', titulo: 'Kitchen recipes', texto: 'Simple combinations using lemon, baking soda and one spice.' },
      { slug: 'doctor', titulo: 'Doctor notes', texto: 'Dr Michael Thompson explains why the dose stays small and daily.' },
      { slug: 'lessons', titulo: 'Lessons', texto: 'Short lessons on routine, sleep and consistency.' },
      { slug: 'secrets', titulo: 'Secrets', texto: 'What to avoid in the first week: late meals, excess alcohol, skipped doses.' },
    ],
    discover: [
      { slug: 'circulation', titulo: 'Circulation', texto: 'Daily walking and hydration support the protocol.' },
      { slug: 'sleep', titulo: 'Sleep', texto: 'A regular sleep window helps the body respond.' },
      { slug: 'food', titulo: 'Food', texto: 'Keep dinner lighter on protocol days.' },
    ],
  };
}

module.exports = { conteudoVireon };
