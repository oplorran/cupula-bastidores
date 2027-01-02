'use strict';

const { shortHash } = require('../email/uid');

const SEED_NAMES = [
  'Marcus T.', 'Jenna R.', 'Tyler B.', 'Ashley M.', 'Brandon K.', 'Nicole S.', 'Derek W.', 'Megan L.',
  'Jordan P.', 'Kayla H.', 'Austin C.', 'Brittany D.', 'Carlos V.', 'Samantha J.', 'Ethan G.', 'Vanessa O.',
  'Dylan F.', 'Rachel N.', 'Andre M.', 'Chloe A.', 'Trevor S.', 'Jasmine R.', 'Kevin L.', 'Natalie B.',
];

function seedUid(i) {
  return 'seed:' + (i % SEED_NAMES.length);
}

function isSeed(uid) {
  return typeof uid === 'string' && uid.startsWith('seed:');
}

function seedName(uid) {
  const i = parseInt(String(uid).split(':')[1], 10);
  return SEED_NAMES[i % SEED_NAMES.length] || 'Membro';
}

function publicName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length || parts[0].includes('@')) return 'Membro';

  const first = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
  return parts.length > 1 ? `${first} ${parts[parts.length - 1].charAt(0).toUpperCase()}.` : first;
}

function uidDoEmail(email) {
  return shortHash(String(email || '').trim().toLowerCase());
}

module.exports = {
  SEED_NAMES,
  seedUid,
  isSeed,
  seedName,
  publicName,
  uidDoEmail,
  shortHash,
};
