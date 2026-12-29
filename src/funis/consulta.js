'use strict';

const {
  generoAlvo,
  fotoEstoqueConversa,
  galeria,
  contatoFrequente,
  buscarFotoWhatsapp,
  buscarPerfilInstagram,
  buscarSeguidoresInstagram,
  buscarSementeInstagram,
  urlFotoWhatsapp,
  urlFotoInstagram,
} = require('./fotos');
const { generoDoNome } = require('./genero-nome');

function hash(texto) {
  const s = String(texto || '');
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function faixa(h, min, max) {
  return min + (h % (max - min + 1));
}

function iniciais(nome) {
  return String(nome || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || '?';
}

function conversasWhatsapp(phone, gender) {
  const digits = String(phone || '').replace(/\D/g, '');
  const lista = [
    { name: '❤️ My L***', preview: 'You: Love you t**!', hora: '09:19', unread: 0, locked: false, grupo: false, pinned: true, blur: 'full', tags: [] },
    { name: 'Best Fr***', preview: 'You: Call you lat**!', hora: '10:45', unread: 0, locked: false, grupo: false, pinned: true, blur: 'full', tags: [] },
    { name: '+1 ***-***-**47', preview: "Delete this after reading, I don't want an***...", hora: '01:22', unread: 13, locked: true, grupo: false, blur: 'semi', tags: ['recovered', 'latenight'] },
    { name: '+1 ***-***-**83', preview: "Come over, they're not ho***...", hora: '02:34', unread: 8, locked: true, grupo: false, blur: 'full', tags: ['deleted', 'flagged', 'latenight'] },
    { name: 'Jam**', preview: 'You: Thanks m**!', hora: '08:30', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'Kev** (Work)', preview: 'Photo (view on**)', hora: '23:45', unread: 5, locked: true, grupo: false, blur: 'full', tags: ['hidden', 'flagged'] },
    { name: 'Ash***', preview: 'When are you com*** ton***?', hora: '01:33', unread: 9, locked: true, grupo: false, blur: 'full', tags: ['recovered', 'latenight'] },
    { name: 'Emi**', preview: 'You: See you lat**!', hora: '10:15', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'Weekend Plans 🎉', preview: 'You: Good mor**!', hora: '09:30', unread: 0, locked: false, grupo: true, blur: 'full', tags: [] },
    { name: 'J', preview: 'I need to see you toni***...', hora: '03:12', unread: 15, locked: true, grupo: false, blur: 'semi', tags: ['deleted', 'flagged', 'latenight'] },
    { name: 'M', preview: 'Is our secr*** saf***...', hora: '23:58', unread: 7, locked: true, grupo: false, blur: 'full', tags: ['hidden', 'suspicious', 'flagged'] },
    { name: 'Mik*', preview: 'Game ton***?', hora: '15:45', unread: 2, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'Do Not Answer', preview: "Why aren't you replyi*** me?", hora: '02:15', unread: 6, locked: true, grupo: false, blur: 'full', tags: ['recovered', 'flagged', 'latenight'] },
    { name: 'Ale** (Gym)', preview: 'Audio (2:34)', hora: '22:15', unread: 3, locked: true, grupo: false, blur: 'full', tags: ['suspicious', 'hidden'] },
    { name: 'Jes**', preview: "OMG you won't beli***...", hora: '13:20', unread: 5, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'Work Team', preview: '~ Mike: Meeting tom***?', hora: '16:00', unread: 0, locked: false, grupo: true, muted: true, blur: 'full', tags: [] },
    { name: 'Blocked Contact', preview: 'I still thin* abo** us...', hora: '03:45', unread: 18, locked: true, grupo: false, blur: 'full', tags: ['recovered', 'flagged', 'latenight'] },
    { name: 'Deleted Contact', preview: 'I never stop** lov*** you...', hora: '03:30', unread: 16, locked: true, grupo: false, blur: 'full', tags: ['hidden', 'suspicious', 'flagged'] },
    { name: 'Dav** (Boss)', preview: 'Report due tom***', hora: '17:00', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'Rya*', preview: 'You: Will do!', hora: '16:30', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: '+1 ***-***-**62', preview: 'Location shar*****', hora: '00:45', unread: 2, locked: true, grupo: false, blur: 'full', tags: ['recovered', 'latenight'] },
    { name: 'Sam**', preview: 'Left my earrin** at your pla***', hora: '02:05', unread: 4, locked: true, grupo: false, blur: 'full', tags: ['deleted', 'latenight'] },
    { name: 'Aman**', preview: 'Lunch bre**?', hora: '12:00', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'Friends', preview: '~ Sarah: This Sat*** at my pla**!', hora: '15:30', unread: 47, locked: false, grupo: true, blur: 'full', tags: [] },
    { name: 'Babe', preview: 'Same pla** as last ti**?', hora: '01:15', unread: 6, locked: true, grupo: false, blur: 'full', tags: ['hidden', 'latenight'] },
    { name: 'Clinic', preview: 'Appointment conf*** for...', hora: 'Yesterday', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'New Contact', preview: 'Drinks after wo***?', hora: '12:45', unread: 2, locked: true, grupo: false, blur: 'full', tags: ['suspicious'] },
    { name: 'Gaming Squad', preview: '~ Alex: Anyone on ton***?', hora: '22:15', unread: 12, locked: false, grupo: true, blur: 'full', tags: [] },
    { name: 'Chris', preview: 'You: Happy birth***!', hora: 'Friday', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: 'Maria', preview: 'Recipe you ask** for...', hora: 'Last week', unread: 0, locked: false, grupo: false, blur: 'full', tags: [] },
    { name: '(Blocked)', preview: "Why did you blo** me? I didn't do any***...", hora: '04:30', unread: 22, locked: true, grupo: false, blur: 'full', tags: ['recovered', 'flagged', 'latenight'] },
    { name: 'Hotel Booking', preview: 'Reservation conf*** for 2 gue***...', hora: '11:30', unread: 1, locked: true, grupo: false, blur: 'full', tags: ['suspicious', 'flagged'] },
  ];
  return lista.map((item, i) => ({
    id: 'c' + (i + 1),
    name: item.name,
    preview: item.preview,
    hora: item.hora,
    unread: item.unread,
    locked: item.locked,
    grupo: item.grupo,
    pinned: !!item.pinned,
    muted: !!item.muted,
    blur: item.blur,
    tags: item.tags || [],
    avatar: fotoEstoqueConversa('whatsapp', gender, digits, i),
  }));
}

const PREVIEWS_IG = ['You: had such a good time last night 😊', 'sent a voice message · 0:47', 'can we talk later? 🙈', 'don\'t tell anyone about this 🤫', 'You: still thinking about you', 'sent a photo', 'are you around tonight?', 'reacted 🔥 to your photo', '2 missed video calls · 01:12 am', 'delete this after you read 👀', 'You: you looked amazing 😍', 'call me when you\'re alone 🌙'];

const CONTATOS_IG_FEMALE = [
  { name: 'amanda.r', full_name: 'Amanda Rocha' },
  { name: 'carla.m', full_name: 'Carla Mendes' },
  { name: 'sofia.l', full_name: 'Sofia Lima' },
  { name: 'nina.k', full_name: 'Nina Klein' },
  { name: 'maya.s', full_name: 'Maya Souza' },
  { name: 'elena.v', full_name: 'Elena Vieira' },
  { name: 'chloe.m', full_name: 'Chloe Martins' },
  { name: 'laura.p', full_name: 'Laura Pinto' },
  { name: 'julia.s', full_name: 'Julia Santos' },
  { name: 'beatriz.a', full_name: 'Beatriz Alves' },
  { name: 'camila.f', full_name: 'Camila Freitas' },
  { name: 'larissa.n', full_name: 'Larissa Nunes' },
];

const CONTATOS_IG_MALE = [
  { name: 'bruno.d', full_name: 'Bruno Dias' },
  { name: 'diego.r', full_name: 'Diego Ramos' },
  { name: 'lucas.p', full_name: 'Lucas Prado' },
  { name: 'ryan.t', full_name: 'Ryan Torres' },
  { name: 'noah.b', full_name: 'Noah Barbosa' },
  { name: 'pedro.m', full_name: 'Pedro Martins' },
  { name: 'rafael.c', full_name: 'Rafael Costa' },
  { name: 'gabriel.s', full_name: 'Gabriel Souza' },
  { name: 'thiago.l', full_name: 'Thiago Lima' },
  { name: 'andre.f', full_name: 'Andre Ferreira' },
  { name: 'felipe.a', full_name: 'Felipe Alves' },
  { name: 'mateus.r', full_name: 'Mateus Rocha' },
];

function conversasInstagram(username, gender) {
  const u = String(username || 'perfil').replace(/^@/, '').toLowerCase() || 'perfil';
  const g = generoAlvo(gender);
  const pessoas = g === 'female' ? CONTATOS_IG_MALE : CONTATOS_IG_FEMALE;
  const genderContato = g === 'female' ? 'male' : 'female';
  return pessoas.map((pessoa, i) => ({
    id: 'd' + (i + 1),
    name: pessoa.name,
    full_name: pessoa.full_name,
    preview: PREVIEWS_IG[i],
    unread: i < 5 ? (i === 3 ? 0 : 1) : 0,
    gender: genderContato,
    avatar: fotoEstoqueConversa('instagram', g, u, i, genderContato),
  }));
}

function escolherPessoasReais(seguidores, gender, alvo) {
  const g = generoAlvo(gender);
  const want = g === 'female' ? 'male' : 'female';
  const alvoUser = String(alvo || '').replace(/^@/, '').toLowerCase();
  const vistos = new Set();
  const comFoto = [];
  (seguidores || []).forEach((p) => {
    if (!p || !p.username || !p.pic || vistos.has(p.username) || p.username === alvoUser) return;
    vistos.add(p.username);
    comFoto.push(p);
  });
  const oposto = [];
  const desconhecido = [];
  comFoto.forEach((p) => {
    const gd = generoDoNome(p.full_name, p.username);
    if (gd === want) oposto.push(p);
    else if (!gd && String(p.full_name || '').trim().split(/\s+/).filter(Boolean).length >= 2) desconhecido.push(p);
  });
  return (oposto.length >= 6 ? oposto : oposto.concat(desconhecido)).slice(0, 12);
}

function conversasDeSeguidores(username, gender, seguidores) {
  const u = String(username || 'perfil').replace(/^@/, '').toLowerCase() || 'perfil';
  const g = generoAlvo(gender);
  return escolherPessoasReais(seguidores, g, u).map((pessoa, i) => {
    const genderContato = generoDoNome(pessoa.full_name, pessoa.username) || (g === 'female' ? 'male' : 'female');
    return {
      id: 'd' + (i + 1),
      name: pessoa.username,
      full_name: pessoa.full_name || pessoa.username,
      preview: PREVIEWS_IG[i % PREVIEWS_IG.length],
      unread: i < 5 ? (i === 3 ? 0 : 1) : 0,
      gender: genderContato,
      avatar: pessoa.pic
        ? urlFotoInstagram(pessoa.username, genderContato, true)
        : fotoEstoqueConversa('instagram', g, u + pessoa.username, i, genderContato),
      avatar_fonte: pessoa.pic ? 'real' : 'acervo',
    };
  });
}

function perfilWhatsapp(phone, gender) {
  const digits = String(phone || '').replace(/\D/g, '');
  const h = hash(digits || 'anon');
  const nomes = ['Alex Morgan', 'Jordan Lee', 'Sam Rivera', 'Casey Brooks', 'Riley Chen'];
  const nome = nomes[h % nomes.length];
  const g = generoAlvo(gender);
  return {
    ok: true,
    phone: digits,
    exists: digits.length >= 8,
    name: nome,
    about: 'Available',
    gender: g,
    avatar: urlFotoWhatsapp(digits, g),
    avatar_fonte: 'consulta',
    conversas: conversasWhatsapp(digits, g),
    galeria: galeria('whatsapp', g),
    contato_frequente: contatoFrequente('whatsapp', g),
    stats: {
      mensagens: faixa(h, 212, 389),
      midias: faixa(h >>> 3, 38, 127),
      contatos: faixa(h >>> 5, 6, 14),
      madrugada: faixa(h >>> 7, 19, 46),
    },
  };
}

function perfilInstagram(username, gender) {
  const u = String(username || 'perfil').replace(/^@/, '').toLowerCase() || 'perfil';
  const h = hash(u);
  const nomes = ['Alex Morgan', 'Jordan Lee', 'Sam Rivera', 'Casey Brooks', 'Riley Chen'];
  const nome = nomes[h % nomes.length];
  const g = generoAlvo(gender);
  return {
    ok: true,
    username: u,
    full_name: nome,
    initials: iniciais(nome),
    gender: g,
    posts: faixa(h, 18, 86),
    followers: faixa(h >>> 2, 420, 4800),
    following: faixa(h >>> 4, 180, 920),
    is_private: h % 5 === 0,
    is_verified: false,
    found: false,
    busy: false,
    avatar: urlFotoInstagram(u, g),
    avatar_fonte: 'consulta',
    conversas: conversasInstagram(u, g),
    conversas_fonte: 'acervo',
    versao: 4,
    galeria: galeria('instagram', g),
    stats: {
      mensagens: faixa(h, 48, 160),
      midias: faixa(h >>> 3, 12, 54),
      contatos: faixa(h >>> 5, 5, 16),
      madrugada: faixa(h >>> 7, 8, 29),
      risco: faixa(h >>> 1, 62, 91),
    },
  };
}

async function consultaWhatsapp(phone, gender) {
  const perfil = perfilWhatsapp(phone, gender);
  try {
    const foto = await buscarFotoWhatsapp(perfil.phone);
    perfil.avatar_fonte = foto && foto.ok ? 'real' : 'acervo';
    if (foto && foto.nome) perfil.name = foto.nome;
  } catch {
    perfil.avatar_fonte = 'acervo';
  }
  return perfil;
}

async function consultaInstagram(username, gender) {
  const perfil = perfilInstagram(username, gender);
  try {
    const foto = await buscarPerfilInstagram(perfil.username);
    if (foto && foto.perfil) {
      if (foto.perfil.full_name) {
        perfil.full_name = foto.perfil.full_name;
        perfil.initials = iniciais(foto.perfil.full_name);
      }
      if (foto.perfil.posts) perfil.posts = foto.perfil.posts;
      if (foto.perfil.followers) perfil.followers = foto.perfil.followers;
      if (foto.perfil.following) perfil.following = foto.perfil.following;
      if (foto.perfil.pk) perfil.pk = foto.perfil.pk;
      perfil.is_private = !!foto.perfil.is_private;
      perfil.is_verified = !!foto.perfil.is_verified;
    }
    perfil.found = !!(foto && foto.perfil);
    perfil.busy = !!(foto && foto.busy);
    perfil.avatar_fonte = foto && foto.buf ? 'real' : 'acervo';
    if (perfil.found) {
      let seguidores = await buscarSeguidoresInstagram(perfil.username, perfil.pk, perfil.is_private);
      const want = perfil.gender === 'female' ? 'male' : 'female';
      const opostos = seguidores.filter((p) => p && p.pic && generoDoNome(p.full_name, p.username) === want).length;
      if (opostos < 6) {
        const semente = await buscarSementeInstagram(want);
        if (semente.length) seguidores = seguidores.concat(semente);
      }
      const conversasReais = conversasDeSeguidores(perfil.username, perfil.gender, seguidores);
      if (conversasReais.length) {
        perfil.conversas = conversasReais;
        perfil.conversas_fonte = 'real';
      }
    }
  } catch {
    perfil.avatar_fonte = 'acervo';
    perfil.found = false;
    perfil.busy = false;
  }
  perfil.versao = 4;
  return perfil;
}

module.exports = {
  perfilWhatsapp,
  perfilInstagram,
  consultaWhatsapp,
  consultaInstagram,
};
