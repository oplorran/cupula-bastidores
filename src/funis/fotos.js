'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const WA_DIR = path.join(ROOT, 'public/funis/whatsapp-en/imagens');
const IG_DIR = path.join(ROOT, 'public/funis/instagram-en/imagens');
const TTL_MS = 6 * 60 * 60 * 1000;
const cache = new Map();

const WA_MALE = ['spy-male-1.jpg', 'spy-male-2.jpg', 'spy-male-3.jpg', 'spy-male-4.jpg', 'spy-male-5.jpg', 'spy-male-6.jpg', 'spy-male-7.jpg', 'men1.jpg', 'men2.jpg', 'men3.jpg'];
const WA_FEMALE = ['spy-female-1.jpg', 'spy-female-2.jpg', 'spy-female-3.jpg', 'spy-female-4.jpg', 'spy-female-5.jpg', 'spy-female-6.jpg', 'spy-female-7.jpg', '1mulher.jpg', '2mulher.jpg', '3mulher.jpg'];
const IG_MALE = ['fm01.jpg', 'fm02.jpg', 'fm03.jpg', 'fm04.jpg', 'fm05.jpg', 'fm06.jpg', 'fm07.jpg', 'fm08.jpg', 'men1.jpg', 'men2.jpg'];
const IG_FEMALE = ['fw01.jpg', 'fw02.jpg', 'fw03.jpg', 'fw04.jpg', 'fw05.jpg', 'fw06.jpg', 'fw07.jpg', 'fw08.jpg', '1mulher.jpg', '2mulher.jpg'];
const IG_CONVERSA_MALE = ['fm01.jpg', 'fm02.jpg', 'fm03.jpg', 'fm04.jpg', 'fm05.jpg', 'fm06.jpg', 'fm07.jpg', 'fm08.jpg', 'fm09.jpg', 'fm10.jpg', 'fm11.jpg', 'fm12.jpg', 'men1.jpg', 'men2.jpg', 'men3.jpg', 'men4.jpg'];
const IG_CONVERSA_FEMALE = ['fw01.jpg', 'fw02.jpg', 'fw03.jpg', 'fw04.jpg', 'fw05.jpg', 'fw06.jpg', 'fw07.jpg', 'fw08.jpg', 'fw09.jpg', 'fw10.jpg', 'fw11.jpg', 'fw12.jpg', '1mulher.jpg', '2mulher.jpg', '3mulher.jpg', '4mulher.jpg'];
const GALERIA_FEMALE = ['1mulher.jpg', '2mulher.jpg', '3mulher.jpg', '4mulher.jpg', '5mulher.jpg', '6mulher.jpg', 'motel3.jpg', 'car2.png', '7mulher.jpg', '8mulher.jpg', '9mulher.jpg', 'motel5.jpg'];
const GALERIA_MALE = ['men1.jpg', 'men2.jpg', 'men3.jpg', 'men4.jpg', 'men5.jpg', 'men6.jpg', 'men7.jpg', 'men8.jpg', 'motel.png', 'car1.png', 'motel5.jpg', 'motel3.jpg'];
const WA_CONVERSA_FEMALE = ['spy-female-1.jpg', 'spy-female-2.jpg', 'spy-female-3.jpg', 'spy-female-4.jpg', 'spy-female-5.jpg', 'spy-female-6.jpg', 'spy-female-7.jpg', '1mulher.jpg', '2mulher.jpg', '3mulher.jpg', '4mulher.jpg', '5mulher.jpg', '6mulher.jpg', '7mulher.jpg', '8mulher.jpg', '9mulher.jpg', '10mulher.jpg', 'mulher1.jpg', 'mulher2.jpg', 'mulher3.jpg', 'mulher4.jpg', 'mulher5.jpg', 'mulher6.jpg', 'mulher7.jpg', 'mulher8.jpg', 'mulher9.jpg', 'blocked-female-1.png', 'blocked-female-2.png', 'blocked-female-3.png', 'blocked-female-4.png', 'blocked-female-5.png', 'blocked-female-6.png'];
const WA_CONVERSA_MALE = ['spy-male-1.jpg', 'spy-male-2.jpg', 'spy-male-3.jpg', 'spy-male-4.jpg', 'spy-male-5.jpg', 'spy-male-6.jpg', 'spy-male-7.jpg', 'men1.jpg', 'men2.jpg', 'men3.jpg', 'men4.jpg', 'men5.jpg', 'men6.jpg', 'men7.jpg', 'men8.jpg', 'homem1.jpg', 'homem2.jpg', 'homem3.jpg', 'homem4.jpg', 'homem5.jpg', 'blocked-male-1.png', 'blocked-male-2.png', 'blocked-male-3.png', 'blocked-male-4.png', 'blocked-male-5.png', 'blocked-male-6.png', 'avatar-depoimento-1.jpg', 'avatar-depoimento-2.jpg', 'avatar-depoimento-3.jpg', 'playboy.jpg', 'relacionamentoadois2.jpg', 'fotoblur1.jpg'];

function hash(texto) {
  const s = String(texto || '');
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function generoAlvo(valor) {
  const g = String(valor || '').toLowerCase();
  if (g === 'female' || g === 'f' || g === 'woman') return 'female';
  return 'male';
}

function poolAlvo(canal, gender) {
  const g = generoAlvo(gender);
  if (canal === 'instagram') return g === 'female' ? IG_FEMALE : IG_MALE;
  return g === 'female' ? WA_FEMALE : WA_MALE;
}

function poolOposto(canal, gender) {
  const g = generoAlvo(gender);
  if (canal === 'instagram') return g === 'female' ? IG_MALE : IG_FEMALE;
  return g === 'female' ? WA_MALE : WA_FEMALE;
}

function arquivoExiste(dir, nome) {
  try { return fs.statSync(path.join(dir, nome)).isFile(); } catch { return false; }
}

function urlEstoque(canal, nome) {
  if (canal === 'instagram') return '/instagram-en/imagens/' + nome;
  return '/whatsapp-en/imagens/' + nome;
}

function fallbackArquivo(canal) {
  const dir = canal === 'instagram' ? IG_DIR : WA_DIR;
  if (arquivoExiste(dir, 'perfil-sem-foto.jpeg')) return urlEstoque(canal, 'perfil-sem-foto.jpeg');
  return urlEstoque(canal, 'perfil-espionado.jpeg');
}

function fotoEstoqueAlvo(canal, gender, seed) {
  const pool = poolAlvo(canal, gender).filter((n) => arquivoExiste(canal === 'instagram' ? IG_DIR : WA_DIR, n));
  if (!pool.length) return fallbackArquivo(canal);
  return urlEstoque(canal, pool[hash(seed) % pool.length]);
}

function fotoEstoqueConversa(canal, gender, seed, indice, genderContato) {
  const dir = canal === 'instagram' ? IG_DIR : WA_DIR;
  let pool;
  if (canal === 'whatsapp') {
    const g = generoAlvo(gender);
    pool = (g === 'female' ? WA_CONVERSA_MALE : WA_CONVERSA_FEMALE).filter((n) => arquivoExiste(dir, n));
  } else if (genderContato) {
    const g = generoAlvo(genderContato);
    pool = (g === 'female' ? IG_CONVERSA_FEMALE : IG_CONVERSA_MALE).filter((n) => arquivoExiste(dir, n));
  } else {
    const g = generoAlvo(gender);
    pool = (g === 'female' ? IG_CONVERSA_MALE : IG_CONVERSA_FEMALE).filter((n) => arquivoExiste(dir, n));
  }
  if (!pool.length) return fallbackArquivo(canal);
  return urlEstoque(canal, pool[(hash(seed) + indice) % pool.length]);
}

function galeria(canal, gender) {
  const g = generoAlvo(gender);
  const nomes = g === 'female' ? GALERIA_MALE : GALERIA_FEMALE;
  const dir = canal === 'instagram' ? IG_DIR : WA_DIR;
  return nomes.filter((n) => arquivoExiste(dir, n)).map((n) => urlEstoque(canal, n));
}

function contatoFrequente(canal, gender) {
  const lista = galeria(canal, gender);
  return lista[0] || fallbackArquivo(canal);
}

function lerCache(chave) {
  const hit = cache.get(chave);
  if (!hit) return null;
  if (Date.now() - hit.ts > TTL_MS) {
    cache.delete(chave);
    return null;
  }
  return hit;
}

function gravarCache(chave, valor) {
  cache.set(chave, Object.assign({ ts: Date.now() }, valor));
  if (cache.size > 400) {
    const first = cache.keys().next().value;
    cache.delete(first);
  }
}

async function fetchTimeout(url, ms, init) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    return await fetch(url, Object.assign({}, init || {}, { signal: ac.signal }));
  } finally {
    clearTimeout(t);
  }
}

function chaveWhatsapp() {
  return String(process.env.RAPIDAPI_KEY_WHATSAPP_DATA || process.env.RAPIDAPI_KEY || '').trim();
}

function hostWhatsapp() {
  return String(process.env.RAPIDAPI_HOST_WHATSAPP_DATA || 'whatsapp-number-validator18.p.rapidapi.com').trim();
}

function chaveInstagram() {
  return String(process.env.RAPIDAPI_KEY_INSTA_FALLBACK || process.env.RAPIDAPI_KEY_INSTA || process.env.RAPIDAPI_KEY || '').trim();
}

async function baixarImagemHttp(url) {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  const headers = {
    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
    Referer: 'https://www.instagram.com/',
  };
  const tentativas = [url];
  try {
    const limpo = url.replace(/^https?:\/\//, '');
    tentativas.unshift('https://images.weserv.nl/?url=' + encodeURIComponent(limpo) + '&w=320&h=320&fit=cover&q=82');
  } catch { /* keep original */ }
  for (const alvo of tentativas) {
    try {
      const r = await fetchTimeout(alvo, 8000, { headers });
      if (!r || !r.ok) continue;
      const tipo = String(r.headers.get('content-type') || '');
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 200 || buf[0] === 0x3c) continue;
      if (!/image\//i.test(tipo) && buf[0] !== 0xff && buf[0] !== 0x89) continue;
      return { buf, mime: /image\//i.test(tipo) ? tipo.split(';')[0] : 'image/jpeg' };
    } catch { /* next */ }
  }
  return null;
}

function nomeRealWhatsapp(j, deep) {
  if (!j || typeof j !== 'object') return '';
  const list = ['name', 'pushname', 'pushName', 'push_name', 'shortName', 'short_name', 'profileName', 'profile_name', 'verifiedName', 'verified_name', 'whatsappName'];
  for (const k of list) {
    if (j[k] && String(j[k]).trim()) return String(j[k]).trim();
  }
  if (deep && j.data && typeof j.data === 'object') return nomeRealWhatsapp(j.data, false);
  if (deep && j.result && typeof j.result === 'object') return nomeRealWhatsapp(j.result, false);
  return '';
}

async function buscarFotoWhatsapp(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  const chave = 'wa:' + digits;
  const cached = lerCache(chave);
  if (cached) return cached;
  const key = chaveWhatsapp();
  if (!key || digits.length < 8) {
    const miss = { ok: false, fonte: 'fallback' };
    gravarCache(chave, miss);
    return miss;
  }
  const host = hostWhatsapp();
  let nome = '';
  let buf = null;
  let mime = null;
  try {
    const pic = await fetchTimeout('https://' + host + '/picture/' + encodeURIComponent(digits), 6000, {
      headers: { 'x-rapidapi-key': key, 'x-rapidapi-host': host },
    });
    if (pic && pic.ok) {
      const tipo = String(pic.headers.get('content-type') || '');
      if (/image\//i.test(tipo)) {
        const b = Buffer.from(await pic.arrayBuffer());
        if (b.length >= 200 && b[0] !== 0x3c) {
          buf = b;
          mime = tipo.split(';')[0] || 'image/jpeg';
        }
      }
    }
  } catch { /* fallback below */ }

  try {
    const num = await fetchTimeout('https://' + host + '/number/' + encodeURIComponent(digits), 8000, {
      headers: { 'x-rapidapi-key': key, 'x-rapidapi-host': host },
    });
    if (num && num.ok) {
      const j = await num.json().catch(() => ({}));
      nome = nomeRealWhatsapp(j, true);
      if (!buf) {
        const url = typeof j.profilePic === 'string' ? j.profilePic : (typeof j.picture === 'string' ? j.picture : '');
        const img = await baixarImagemHttp(url);
        if (img) {
          buf = img.buf;
          mime = img.mime;
        }
      }
    }
  } catch { /* fallback */ }

  if (nome || buf) {
    const hit = { ok: true, fonte: 'real', buf, mime, nome };
    gravarCache(chave, hit);
    return hit;
  }

  const miss = { ok: false, fonte: 'fallback' };
  gravarCache(chave, miss);
  return miss;
}

function extrairPerfilInstagram(j) {
  if (!j || typeof j !== 'object') return null;
  const u = (j.user && typeof j.user === 'object') ? j.user : j;
  const pic = (u.hd_profile_pic_url_info && u.hd_profile_pic_url_info.url)
    || u.profile_pic_url_hd
    || u.profile_pic_url
    || '';
  const anon = u.has_anonymous_profile_picture === true;
  return {
    pk: String(u.pk || u.id || u.user_id || ''),
    username: String(u.username || '').replace(/^@/, ''),
    full_name: u.full_name || '',
    posts: Number(u.media_count || (u.edge_owner_to_timeline_media && u.edge_owner_to_timeline_media.count) || 0) || 0,
    followers: Number(u.follower_count || (u.edge_followed_by && u.edge_followed_by.count) || 0) || 0,
    following: Number(u.following_count || (u.edge_follow && u.edge_follow.count) || 0) || 0,
    is_private: !!u.is_private,
    is_verified: !!u.is_verified,
    pic: anon ? '' : pic,
  };
}

function hostRealtime() {
  return 'real-time-instagram-scraper-api1.p.rapidapi.com';
}

// A API de similar/following as vezes devolve 200 vazio ou {"status":"error"}.
// O original retenta ate 3x com backoff curto; sem isso a lista caia em vazio
// e o funil partia para o acervo.
async function realtimeGet(caminho, params, tentativas) {
  const key = chaveInstagram();
  if (!key) return null;
  const host = hostRealtime();
  const qs = new URLSearchParams(params || {}).toString();
  const total = Math.max(1, tentativas || 3);
  for (let tentativa = 0; tentativa < total; tentativa += 1) {
    if (tentativa > 0) await new Promise((ok) => setTimeout(ok, 1000 * tentativa));
    try {
      const r = await fetchTimeout('https://' + host + caminho + (qs ? '?' + qs : ''), 15000, {
        headers: { 'x-rapidapi-key': key, 'x-rapidapi-host': host },
      });
      if (!r || !r.ok) continue;
      const j = await r.json().catch(() => null);
      if (!j || j.status === 'error') continue;
      if (j.data !== undefined && j.data !== null && j.data !== '') return j.data;
      if (j.users || j.items || j.following || j.followers) return j;
    } catch { /* proxima tentativa */ }
  }
  return null;
}

async function montarHitPerfil(perfil) {
  let img = null;
  if (perfil.pic) img = await baixarImagemHttp(perfil.pic);
  return {
    ok: true,
    fonte: img ? 'real' : 'fallback',
    buf: img ? img.buf : null,
    mime: img ? img.mime : null,
    perfil,
  };
}

async function buscarPerfilInstagram(username) {
  const u = String(username || '').replace(/^@/, '').toLowerCase();
  const chave = 'ig:' + u;
  const cached = lerCache(chave);
  if (cached) return cached;
  const key = chaveInstagram();
  if (!key || !u) {
    const miss = { ok: false, fonte: 'fallback' };
    gravarCache(chave, miss);
    return miss;
  }
  const host = 'instagram-scraper-stable-api.p.rapidapi.com';
  try {
    const body = new URLSearchParams({
      username_or_url: 'https://www.instagram.com/' + u + '/',
      data: 'basic',
    }).toString();
    const r = await fetchTimeout('https://' + host + '/ig_get_fb_profile.php', 9000, {
      method: 'POST',
      headers: {
        'x-rapidapi-key': key,
        'x-rapidapi-host': host,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body,
    });
    if (r && r.status === 429) {
      return { ok: false, fonte: 'fallback', busy: true };
    }
    if (r && r.ok) {
      const j = await r.json().catch(() => null);
      const perfil = extrairPerfilInstagram(j);
      if (perfil && (perfil.username || perfil.full_name || perfil.pic)) {
        const hit = await montarHitPerfil(perfil);
        gravarCache(chave, hit);
        return hit;
      }
    }
  } catch { /* fallback abaixo */ }
  try {
    const data = await realtimeGet('/v1/user_info', { username_or_id: u });
    const perfil = extrairPerfilInstagram(data && (data.user || data));
    if (perfil && (perfil.username || perfil.full_name || perfil.pic)) {
      const hit = await montarHitPerfil(perfil);
      gravarCache(chave, hit);
      return hit;
    }
  } catch { /* fallback */ }
  const miss = { ok: false, fonte: 'fallback' };
  gravarCache(chave, miss);
  return miss;
}

function listaSeguidores(j) {
  if (!j) return [];
  if (Array.isArray(j)) return j;
  if (Array.isArray(j.users)) return j.users;
  if (Array.isArray(j.followers)) return j.followers;
  if (Array.isArray(j.following)) return j.following;
  if (Array.isArray(j.items)) return j.items;
  if (j.data && Array.isArray(j.data.users)) return j.data.users;
  if (j.data && Array.isArray(j.data.followers)) return j.data.followers;
  if (j.data && Array.isArray(j.data.following)) return j.data.following;
  if (j.data && Array.isArray(j.data.items)) return j.data.items;
  if (j.edge_follow && Array.isArray(j.edge_follow.edges)) return j.edge_follow.edges.map((e) => (e && e.node) || e);
  if (j.edge_followed_by && Array.isArray(j.edge_followed_by.edges)) return j.edge_followed_by.edges.map((e) => (e && e.node) || e);
  if (Array.isArray(j.data)) return j.data;
  return [];
}

// Conta sem foto numa lista: o IG omite profile_pic_id em quem nao tem foto.
// So da para inferir quando OUTROS itens da mesma lista trazem profile_pic_id.
function listaTemPicIds(arr) {
  return Array.isArray(arr) && arr.some((u) => u && u.profile_pic_id);
}

function normalizarPessoas(arr) {
  const picIdConhecido = listaTemPicIds(arr);
  return (arr || []).map((item) => {
    const usernameSeg = String((item && item.username) || '').replace(/^@/, '').toLowerCase();
    const anon = !!(item && (item.has_anonymous_profile_picture === true
      || (picIdConhecido && !item.profile_pic_id)));
    const pic = anon ? '' : picDoUsuario(item);
    if (usernameSeg && pic) gravarCache('igpic:' + usernameSeg, { url: pic });
    return {
      username: usernameSeg,
      full_name: String((item && item.full_name) || '').trim(),
      pic,
      is_verified: !!(item && item.is_verified),
      is_private: !!(item && item.is_private),
      has_anonymous_profile_picture: anon,
    };
  }).filter((item) => item.username);
}

function cursorDe(data) {
  if (!data || typeof data !== 'object') return null;
  return data.next_max_id || data.pagination_token || data.max_id
    || (data.page_info && data.page_info.end_cursor) || null;
}

async function listaRealtime(caminho, id) {
  if (!id) return [];
  try {
    const data = await realtimeGet(caminho, { username_or_id: id, count: '50' });
    return normalizarPessoas(listaSeguidores(data));
  } catch {
    return [];
  }
}

// Quem o alvo SEGUE, paginado (meia-duzia de paginas, como o original). A 1a
// pagina com filtro de genero deixa poucos perfis uteis; sem paginar o funil
// cai cedo no acervo. Grava progressivo e para quando o cursor repete.
async function listaFollowingPaginada(id, maxPaginas) {
  if (!id) return [];
  const limite = Math.max(1, maxPaginas || 4);
  let todos = [];
  const vistos = new Set();
  let cursor = null;
  for (let pg = 0; pg < limite; pg += 1) {
    const params = { username_or_id: id, count: '50' };
    if (cursor) params.max_id = cursor;
    const data = await realtimeGet('/v1/user_following', params);
    const pagina = normalizarPessoas(listaSeguidores(data));
    if (!pagina.length) break;
    pagina.forEach((p) => {
      if (vistos.has(p.username)) return;
      vistos.add(p.username);
      todos.push(p);
    });
    const prox = cursorDe(data);
    if (!prox || String(prox) === String(cursor)) break;
    cursor = prox;
  }
  return todos;
}

async function listaStable(username, data) {
  const key = chaveInstagram();
  if (!key || !username) return [];
  const host = 'instagram-scraper-stable-api.p.rapidapi.com';
  for (let tentativa = 0; tentativa < 2; tentativa += 1) {
    try {
      const body = new URLSearchParams({
        username_or_url: 'https://www.instagram.com/' + username + '/',
        data,
        amount: '50',
      }).toString();
      const r = await fetchTimeout('https://' + host + '/get_ig_user_followers_v2.php', 12000, {
        method: 'POST',
        headers: {
          'x-rapidapi-key': key,
          'x-rapidapi-host': host,
          'content-type': 'application/x-www-form-urlencoded',
        },
        body,
      });
      if (!r || !r.ok) continue;
      const j = await r.json().catch(() => null);
      if (j && j.error && /try again/i.test(String(j.error))) {
        await new Promise((ok) => setTimeout(ok, 1200));
        continue;
      }
      const lista = normalizarPessoas(listaSeguidores(j));
      if (lista.length) return lista;
    } catch { /* próxima tentativa */ }
  }
  return [];
}

function picDoUsuario(u) {
  if (!u || typeof u !== 'object') return '';
  if (u.has_anonymous_profile_picture === true) return '';
  return (u.hd_profile_pic_url_info && u.hd_profile_pic_url_info.url)
    || u.profile_pic_url_hd
    || u.profile_pic_url
    || '';
}

// Busca quem o alvo SEGUE. "seguidores" (quem segue o alvo) nunca entram como
// suspeitos: o lead reconhece na hora que ela nao segue aquela pessoa. Conta
// privada usa similar users (o IG esconde as listas). A lista retornada pode
// ser de "similares" e por isso e marcada em `fonte`.
async function buscarSeguidoresInstagram(username, pk, privado) {
  const u = String(username || '').replace(/^@/, '').toLowerCase();
  const chave = 'igf:' + u;
  const cached = lerCache(chave);
  if (cached) {
    if (Array.isArray(cached.lista)) cached.lista.forEach((p) => { p.fonte = cached.fonte || 'following'; });
    return cached.lista || [];
  }
  const key = chaveInstagram();
  if (!key || !u) return [];
  const id = String(pk || u);
  let lista = [];
  let fonte = 'following';
  if (!privado) {
    lista = await listaFollowingPaginada(id, 4);
    if (!lista.length && id !== u) lista = await listaFollowingPaginada(u, 4);
    if (!lista.length) lista = await listaStable(u, 'following');
    if (lista.length) fonte = 'following';
  }
  if (!lista.length) {
    lista = await listaSimilar(id);
    if (!lista.length && id !== u) lista = await listaSimilar(u);
    if (lista.length) fonte = 'similar';
  }
  if (lista.length) {
    lista.forEach((p) => { p.fonte = fonte; });
    gravarCache(chave, { lista, fonte });
  }
  return lista;
}

async function listaSimilar(id) {
  if (!id) return [];
  try {
    const data = await realtimeGet('/v1/similar_users_v2', { username_or_id: id });
    return normalizarPessoas(listaSeguidores(data));
  } catch {
    return [];
  }
}

const SEMENTE_SIMILAR = {
  female: ['2730876', '29866126'],
  male: ['1565065195'],
};

// Semente de "pessoas comuns" (beco sem saida de conta privada/sem lista).
// Só gente nao-verificada, com foto, sem cara de marca. O original embaralha os
// seeds; aqui mantemos ordem estavel (cache) mas aplicamos os mesmos filtros.
function filtroSemente(lista) {
  const vistos = new Set();
  return (lista || []).filter((p) => {
    if (!p || !p.username || !p.pic || p.is_verified) return false;
    if (p.pic.length < 20 || !/^https?:\/\//.test(p.pic)) return false;
    const k = p.username.toLowerCase();
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

async function buscarSementeInstagram(wantGender) {
  const want = wantGender === 'male' ? 'male' : 'female';
  const chave = 'igseed:' + want;
  const cached = lerCache(chave);
  if (cached) return cached.lista || [];
  const seeds = SEMENTE_SIMILAR[want] || [];
  let lista = [];
  for (let i = 0; i < seeds.length; i += 1) {
    const parte = await listaSimilar(seeds[i]);
    lista = lista.concat(parte);
    if (lista.length >= 24) break;
  }
  lista = filtroSemente(lista).slice(0, 24);
  if (lista.length) gravarCache(chave, { lista });
  return lista;
}

// Acervo de nomes/fotos (ultimo recurso, como o FALLBACK_F/M do original).
// Fotos fw01..fw16 / fm01..fm16 locais e nomes comuns do idioma do funil.
const ACERVO_NOMES = {
  en: {
    female: ['Sophia Bennett', 'Emma Carter', 'Chloe Walker', 'Hannah Cole', 'Olivia Brooks', 'Mia Robinson', 'Ava Mitchell', 'Grace Turner', 'Lily Parker', 'Ella Hughes', 'Zoe Bennett', 'Lauren Scott', 'Nina Reed', 'Ruby Collins', 'Isla Morgan', 'Daisy Ward'],
    male: ['Lucas Bennett', 'Ryan Cole', 'Marcus Johnson', 'Matthew Brooks', 'Ethan Carter', 'Noah Mitchell', 'Liam Turner', 'Jack Parker', 'Dylan Hughes', 'Nathan Scott', 'Caleb Reed', 'Owen Collins', 'Luke Morgan', 'Aaron Ward', 'Jacob Hayes', 'Connor Bell'],
  },
  pt: {
    female: ['Mariana Silva', 'Júlia Ferreira', 'Amanda Rocha', 'Rafaela Oliveira', 'Isabela Moreira', 'Camila Torres', 'Larissa Souza', 'Beatriz Costa', 'Gabriela Lima', 'Letícia Alves', 'Fernanda Dias', 'Carolina Mendes', 'Aline Ramos', 'Natália Rocha', 'Patrícia Nunes', 'Bruna Martins'],
    male: ['Lucas Oliveira', 'Thiago Alves', 'Bruno Costa', 'Rafael Lima', 'Pedro Alves', 'Caio Santos', 'Felipe Moreira', 'Gabriel Reis', 'Matheus Souza', 'Rodrigo Dias', 'André Santos', 'Vinícius Rocha', 'Diego Ramos', 'Leonardo Martins', 'Guilherme Nunes', 'Eduardo Lima'],
  },
  es: {
    female: ['Sofía Martínez', 'Valentina Cruz', 'Camila Torres', 'Lucía Fernández', 'Daniela Gómez', 'Mariana López', 'Paula Ramírez', 'Carla Díaz', 'Andrea Morales', 'Natalia Castro', 'Elena Ruiz', 'Laura Jiménez', 'Marta Vargas', 'Sara Romero', 'Alba Navarro', 'Clara Ortega'],
    male: ['Diego Ramírez', 'Mateo Torres', 'Javier Gómez', 'Carlos Fernández', 'Sergio Morales', 'Andrés López', 'Pablo Díaz', 'Alejandro Ruiz', 'Daniel Castro', 'Fernando Vargas', 'Hugo Romero', 'Álvaro Navarro', 'Iván Ortega', 'Rubén Jiménez', 'Marcos Herrera', 'Adrián Gil'],
  },
};

function usuarioDeAcervo(nome) {
  return semAcentoSimples(nome).replace(/[^a-z ]/g, '').trim().split(/\s+/).slice(0, 2).join('.');
}

function semAcentoSimples(texto) {
  try {
    return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  } catch {
    return String(texto || '').toLowerCase();
  }
}

function pessoasDeAcervo(gender, idioma) {
  const g = generoAlvo(gender);
  const set = ACERVO_NOMES[idioma] || ACERVO_NOMES.en;
  const nomes = set[g] || ACERVO_NOMES.en[g];
  const prefixo = g === 'female' ? 'fw' : 'fm';
  return nomes.map((nome, i) => {
    const num = (i + 1 < 10 ? '0' : '') + (i + 1);
    return {
      username: usuarioDeAcervo(nome),
      full_name: nome,
      pic: '/instagram-en/imagens/' + prefixo + num + '.jpg',
      is_verified: false,
      _acervo: true,
    };
  });
}

function enviarArquivo(res, canal, urlPath) {
  const nome = path.basename(String(urlPath || ''));
  const dir = canal === 'instagram' ? IG_DIR : WA_DIR;
  const arquivo = path.join(dir, nome);
  if (!arquivo.startsWith(dir) || !fs.existsSync(arquivo)) {
    const fb = path.join(dir, 'perfil-sem-foto.jpeg');
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.end(fs.readFileSync(fb));
  }
  const ext = path.extname(arquivo).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.end(fs.readFileSync(arquivo));
}

async function servirFotoWhatsapp(req, res) {
  const phone = String(req.query.phone || '').replace(/\D/g, '');
  const gender = req.query.gender;
  const foto = await buscarFotoWhatsapp(phone);
  if (foto && foto.ok && foto.buf) {
    res.setHeader('Content-Type', foto.mime || 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.end(foto.buf);
  }
  return enviarArquivo(res, 'whatsapp', fotoEstoqueAlvo('whatsapp', gender, phone));
}

async function servirFotoInstagram(req, res) {
  const username = String(req.query.username || '').replace(/^@/, '');
  const gender = req.query.gender;
  const picCache = lerCache('igpic:' + String(username || '').toLowerCase());
  if (picCache && picCache.url) {
    const img = await baixarImagemHttp(picCache.url);
    if (img) {
      res.setHeader('Content-Type', img.mime || 'image/jpeg');
      res.setHeader('Cache-Control', 'private, max-age=300');
      return res.end(img.buf);
    }
  }
  const foto = await buscarPerfilInstagram(username);
  if (foto && foto.ok && foto.buf) {
    res.setHeader('Content-Type', foto.mime || 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.end(foto.buf);
  }
  const contato = String(req.query.contato || '') === '1';
  const fallback = contato
    ? fotoEstoqueConversa('instagram', gender, username, 0, gender)
    : fotoEstoqueAlvo('instagram', gender, username);
  return enviarArquivo(res, 'instagram', fallback);
}

function urlFotoWhatsapp(phone, gender) {
  return '/api/consulta/foto/whatsapp?phone=' + encodeURIComponent(String(phone || '').replace(/\D/g, ''))
    + '&gender=' + encodeURIComponent(generoAlvo(gender));
}

function urlFotoInstagram(username, gender, contato) {
  return '/api/consulta/foto/instagram?username=' + encodeURIComponent(String(username || '').replace(/^@/, ''))
    + '&gender=' + encodeURIComponent(generoAlvo(gender))
    + (contato ? '&contato=1' : '');
}

module.exports = {
  generoAlvo,
  fotoEstoqueAlvo,
  fotoEstoqueConversa,
  galeria,
  contatoFrequente,
  fallbackArquivo,
  buscarFotoWhatsapp,
  buscarPerfilInstagram,
  buscarSeguidoresInstagram,
  buscarSementeInstagram,
  pessoasDeAcervo,
  servirFotoWhatsapp,
  servirFotoInstagram,
  urlFotoWhatsapp,
  urlFotoInstagram,
};
