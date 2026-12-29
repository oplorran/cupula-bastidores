'use strict';

const NOMES_MASCULINOS = new Set([
  'juan', 'carlos', 'miguel', 'jose', 'luis', 'pedro', 'jorge', 'antonio', 'manuel', 'francisco',
  'david', 'daniel', 'pablo', 'alejandro', 'sergio', 'fernando', 'ricardo', 'eduardo', 'andres',
  'mario', 'diego', 'raul', 'oscar', 'roberto', 'alberto', 'gabriel', 'victor', 'adrian', 'ivan',
  'marcos', 'mateo', 'santiago', 'sebastian', 'nicolas', 'lucas', 'martin', 'tomas', 'felipe',
  'gonzalo', 'emilio', 'john', 'michael', 'william', 'james', 'robert', 'richard', 'joseph',
  'thomas', 'charles', 'christopher', 'matthew', 'anthony', 'mark', 'steven', 'paul', 'andrew',
  'brian', 'kevin', 'jason', 'jeff', 'alex', 'chris', 'mike', 'nick', 'ryan', 'tyler', 'josh',
  'jake', 'eric', 'adam', 'luan', 'bruno', 'gustavo', 'rafael', 'leandro', 'marcelo', 'thiago',
  'vinicius', 'henrique', 'rodrigo', 'guilherme', 'andre', 'caio', 'yago', 'joao', 'matheus',
  'leonardo', 'arthur', 'bernardo', 'heitor', 'davi', 'lorenzo', 'theo', 'samuel', 'enzo',
  'benicio', 'joaquim', 'murilo', 'pietro', 'renan', 'wesley', 'wallace', 'wellington', 'wendel',
  'yan', 'yuri', 'igor', 'iago', 'italo', 'ismael', 'israel', 'everton', 'elton', 'erick',
  'emerson', 'edson', 'douglas', 'denilson', 'cleber', 'claudio', 'cristiano', 'cesar', 'celso',
  'cassio', 'caua', 'breno', 'alessandro', 'alan', 'adriano', 'anderson', 'artur', 'augusto',
  'beto', 'betinho', 'caique', 'danilo', 'denis', 'diogo', 'edgar', 'edu', 'elias', 'elvis',
  'enrique', 'fabiano', 'fabio', 'fabricio', 'flavio', 'gil', 'gilberto', 'gilmar', 'gilson',
  'giovani', 'helio', 'humberto', 'jailson', 'jadison', 'jean', 'jefferson', 'jonas', 'jonathan',
  'julio', 'junior', 'kaio', 'luciano', 'luiz', 'maicon', 'manoel', 'marcel', 'marcio', 'marco',
  'marcus', 'mauro', 'michel', 'moises', 'natan', 'neto', 'patrick', 'paulo', 'renato', 'robson',
  'rogerio', 'ronaldo', 'sandro', 'silvio', 'tiago', 'vagner', 'vitor', 'allan', 'eloy', 'hugo',
  'noah', 'mateus', 'glauber', 'philipe', 'philip', 'phil',
]);

const NOMES_FEMININOS = new Set([
  'maria', 'carmen', 'laura', 'rosa', 'elena', 'lucia', 'isabel', 'cristina', 'sara', 'marta',
  'sofia', 'andrea', 'claudia', 'monica', 'raquel', 'silvia', 'alicia', 'julia', 'natalia',
  'beatriz', 'diana', 'irene', 'teresa', 'pilar', 'eva', 'valentina', 'camila', 'daniela',
  'gabriela', 'mariana', 'fernanda', 'isabella', 'carolina', 'victoria', 'mary', 'patricia',
  'jennifer', 'linda', 'elizabeth', 'barbara', 'susan', 'jessica', 'sarah', 'karen', 'nancy',
  'lisa', 'margaret', 'sandra', 'ashley', 'kimberly', 'emily', 'donna', 'emma', 'olivia', 'ava',
  'sophia', 'mia', 'charlotte', 'amelia', 'harper', 'evelyn', 'abigail', 'priscila', 'pamela',
  'elisa', 'debora', 'juliana', 'amanda', 'bruna', 'larissa', 'leticia', 'bianca', 'luciana',
  'renata', 'vanessa', 'carla', 'simone', 'tatiana', 'adriana', 'fabiana', 'ana', 'paula',
  'aline', 'alice', 'alana', 'alessandra', 'alexandra', 'andreia', 'andressa', 'angela',
  'angelica', 'aparecida', 'ariane', 'bia', 'brenda', 'carina', 'carol', 'cassia', 'catia',
  'cecilia', 'celia', 'cintia', 'clara', 'cristiane', 'daiane', 'daniele', 'deborah', 'denise',
  'elaine', 'eliane', 'erica', 'fatima', 'flavia', 'franciele', 'gabi', 'gisele', 'heloisa',
  'ingrid', 'iris', 'isabela', 'isabelle', 'isadora', 'jacqueline', 'jaqueline', 'jenifer',
  'joana', 'joyce', 'karina', 'karla', 'katia', 'kelly', 'lais', 'lara', 'leila', 'lilian',
  'livia', 'luana', 'luiza', 'maira', 'manuela', 'marcela', 'marcia', 'marina', 'mayara',
  'melissa', 'michele', 'milena', 'miriam', 'nadia', 'nayara', 'nina', 'paloma', 'poliana',
  'rafaela', 'raissa', 'rebeca', 'regina', 'rita', 'roberta', 'sabrina', 'samara', 'samantha',
  'sheila', 'sonia', 'sueli', 'tais', 'talita', 'tania', 'tatiane', 'thais', 'valeria', 'vera',
  'veronica', 'vitoria', 'vivian', 'viviane', 'yasmin', 'helena', 'nicole', 'maya', 'chloe',
  'eduarda', 'lorena', 'luana', 'pietra', 'agatha', 'antonella', 'melissa',
]);

function limparToken(texto) {
  return String(texto || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .split(/[\s._\-|/]+/)[0]
    .replace(/[^a-z]/g, '');
}

function generoDoNome(nome, username) {
  const candidatos = [limparToken(nome), limparToken(username)].filter((t) => t.length >= 3);
  for (let i = 0; i < candidatos.length; i += 1) {
    const clean = candidatos[i];
    const exF = NOMES_FEMININOS.has(clean);
    const exM = NOMES_MASCULINOS.has(clean);
    if (exF && !exM) return 'female';
    if (exM && !exF) return 'male';
    if (exF && exM) return '';
    let bestM = '';
    let bestF = '';
    NOMES_MASCULINOS.forEach((n) => {
      if (n.length >= 4 && clean.indexOf(n) === 0 && n.length > bestM.length) bestM = n;
    });
    NOMES_FEMININOS.forEach((n) => {
      if (n.length >= 4 && clean.indexOf(n) === 0 && n.length > bestF.length) bestF = n;
    });
    if (bestM.length > bestF.length) return 'male';
    if (bestF.length > bestM.length) return 'female';
    if (clean.length <= 12 && clean.endsWith('a') && !clean.endsWith('ia')) return 'female';
    if (clean.length <= 12 && (clean.endsWith('o') || clean.endsWith('os'))) return 'male';
  }
  return '';
}

module.exports = {
  generoDoNome,
};
