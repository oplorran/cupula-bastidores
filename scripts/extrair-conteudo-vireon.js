'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/herme/cupula/guardnest-app/dfc/lib';

function ler(nome) {
  return fs.readFileSync(path.join(ROOT, nome), 'utf8');
}

function limpar(src) {
  return src
    .replace(/^import[\s\S]*?;$/gm, '')
    .replace(/^type [\s\S]*?;$/gm, '')
    .replace(/^export type [\s\S]*?^};$/gm, '')
    .replace(/^const t3 = .*$/gm, '')
    .replace(/export const /g, 'const ')
    .replace(/: Category\[\]/g, '')
    .replace(/: EdItem\[\]/g, '')
    .replace(/: Item\[\]/g, '')
    .replace(/: Record<[\s\S]*?> =/g, ' =')
    .replace(/ as const/g, '');
}

const content = ler('content.ts');
const inicioCats = content.indexOf('const FOODS');
const inicioFoods = content.search(/\/\* -+ Nutrition -+/);
const fimCats = content.indexOf('export function findItem');
const inicioProg = content.indexOf('/* ------------------------------- Programs');
if (inicioFoods < 0 || fimCats < 0 || inicioProg < 0) {
  throw new Error('Não achei os blocos de conteúdo original.');
}

const codigo = [
  'const t3 = (en, pt, es) => ({ en, pt, es });',
  limpar(ler('ed-content.ts')),
  limpar(content.slice(inicioFoods, fimCats)),
  limpar(content.slice(inicioProg)),
  'return { CATEGORIES, PROGRAMS_DATA };',
].join('\n');

let dados;
try {
  dados = Function(codigo)();
} catch (err) {
  fs.writeFileSync(path.join(__dirname, '_conteudo-erro.js'), codigo);
  throw err;
}

const categorias = (dados.CATEGORIES || []).map((c) => ({
  slug: c.slug,
  titleKey: c.titleKey,
  textKey: c.textKey,
  tags: c.tags,
  items: (c.items || []).map((item) => ({
    slug: item.slug,
    tag: item.tag,
    title: item.title,
    text: item.text,
    body: item.body || null,
    nutrition: item.nutrition || null,
  })),
}));

const programas = {};
Object.keys(dados.PROGRAMS_DATA || {}).forEach((slug) => {
  const p = dados.PROGRAMS_DATA[slug];
  programas[slug] = {
    slug: p.slug,
    days: (p.days || []).map((d) => ({ title: d.title, week: d.week || null })),
  };
});

const dest = path.join(__dirname, '../public/funis/vireon-en/js/conteudo-dict.js');
fs.writeFileSync(dest, 'window.VIREON_CONTEUDO = ' + JSON.stringify({ categorias, programas }) + ';\n');
const erro = path.join(__dirname, '_conteudo-erro.js');
if (fs.existsSync(erro)) fs.unlinkSync(erro);
const lixo = path.join(__dirname, '../public/funis/vireon-en/js/_conteudo-erro.js');
if (fs.existsSync(lixo)) fs.unlinkSync(lixo);
console.log(JSON.stringify({
  categorias: categorias.length,
  itens: categorias.reduce((n, c) => n + c.items.length, 0),
  programas: Object.keys(programas).length,
  salmon: categorias.find((c) => c.slug === 'nutrition').items.find((i) => i.slug === 'salmon').title,
  dest,
}));
