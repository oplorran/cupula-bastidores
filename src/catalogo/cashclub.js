'use strict';

// Funis da marca Cash Club. O sufixo indica o idioma do funil.
const EN = 'cash-club-en';
const PT = 'cash-club-pt';
const FUNIS = [EN, PT];

function ehCashClub(funilId) {
  return funilId === EN || funilId === PT;
}

function irmao(funilId) {
  if (funilId === EN) return PT;
  if (funilId === PT) return EN;
  return null;
}

function idiomaDe(funilId) {
  return funilId === PT ? 'pt' : 'en';
}

function prefixoDe(funilId) {
  return '/' + (funilId || EN);
}

module.exports = { EN, PT, FUNIS, ehCashClub, irmao, idiomaDe, prefixoDe };
