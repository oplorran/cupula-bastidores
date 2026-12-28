'use strict';

function ipDoPedido(req) {
  const bruto = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || req.ip || '')
    .split(',')[0]
    .trim()
    .replace(/^::ffff:/, '');
  return bruto;
}

function ipPrivado(ip) {
  if (!ip) return true;
  if (ip === '::1' || ip === '127.0.0.1') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.')) return true;
  return /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip);
}

function dispositivo(ua) {
  const texto = String(ua || '');
  let device = 'Unknown Device';
  if (/iPhone/.test(texto)) device = (texto.match(/iPhone[^;)]*/) || ['iPhone'])[0];
  else if (/iPad/.test(texto)) device = 'iPad';
  else if (/Android/.test(texto)) {
    const m = texto.match(/Android[^;]*;\s*([^)]+)\)/);
    device = m ? m[1].trim() : 'Android Device';
  } else if (/Mac OS X/.test(texto)) device = 'Mac';
  else if (/Windows/.test(texto)) device = 'Windows PC';
  else if (/Linux/.test(texto)) device = 'Linux PC';

  let browser = 'Unknown Browser';
  if (/CriOS|Chrome/.test(texto) && !/Edg/.test(texto)) browser = 'Chrome';
  else if (/Safari/.test(texto) && !/Chrome/.test(texto)) browser = 'Safari';
  else if (/Firefox|FxiOS/.test(texto)) browser = 'Firefox';
  else if (/Edg/.test(texto)) browser = 'Edge';
  else if (/OPR|Opera/.test(texto)) browser = 'Opera';
  return { device, browser };
}

function locaisSuspeitos(city) {
  const nome = String(city || 'Unknown');
  let seed = 0;
  for (let i = 0; i < nome.length; i += 1) seed += nome.charCodeAt(i);
  const hp = ['Grand', 'Royal', 'Sunset', 'Paradise', 'Golden', 'Silver'];
  const hs = ['Hotel', 'Inn', 'Suites', 'Resort'];
  const mn = ['Motel', 'Motor Inn'];
  const rs = ['Bistro', 'Grill', 'Lounge', 'Bar & Grill'];
  const rp = ['The', 'Old', 'Downtown', 'Harbor'];
  const last = ['Seen recently', 'Seen in recent weeks', 'Recurring activity', 'Frequent visits', 'Seen this month', 'Recurring pattern'];
  const pk = (arr, o) => arr[(seed + o) % arr.length];
  return [
    { type: 'hotel', name: pk(hp, 0) + ' ' + nome + ' ' + pk(hs, 1), visits: (seed % 5) + 2, lastSeen: last[0] },
    { type: 'motel', name: nome + ' ' + pk(mn, 2), visits: (seed % 3) + 1, lastSeen: last[4] },
    { type: 'hotel', name: pk(hp, 3) + ' ' + pk(hs, 4), visits: (seed % 4) + 1, lastSeen: last[5] },
    { type: 'restaurant', name: pk(rp, 5) + ' ' + pk(rs, 6), visits: (seed % 6) + 3, lastSeen: last[1] },
    { type: 'motel', name: pk(hp, 7) + ' ' + pk(mn, 0), visits: (seed % 2) + 1, lastSeen: last[2] },
    { type: 'restaurant', name: pk(rp, 1) + ' ' + nome + ' ' + pk(rs, 2), visits: (seed % 7) + 2, lastSeen: last[0] },
  ];
}

async function buscarGeo(ip) {
  const alvo = ipPrivado(ip) ? '' : ip;
  const url = 'http://ip-api.com/json/' + encodeURIComponent(alvo) + '?fields=status,country,countryCode,regionName,city,lat,lon';
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 2500);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    const d = await r.json();
    if (!d || d.status !== 'success' || !d.city) return null;
    return {
      city: d.city,
      state: d.regionName || '',
      country: d.country || '',
      country_code: d.countryCode || '',
      latitude: d.lat,
      longitude: d.lon,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function geoDoPedido(req) {
  const ua = dispositivo(req.headers['user-agent']);
  const geo = await buscarGeo(ipDoPedido(req));
  if (!geo) {
    return { success: false, message: 'Could not determine location', device: ua.device, browser: ua.browser };
  }
  return {
    success: true,
    city: geo.city,
    state: geo.state,
    country: geo.country,
    country_code: geo.country_code,
    latitude: geo.latitude,
    longitude: geo.longitude,
    device: ua.device,
    browser: ua.browser,
    locations: locaisSuspeitos(geo.city),
  };
}

module.exports = { geoDoPedido, locaisSuspeitos };
