const VERSION = 'cc-catalogo-pt-v1';
const SHELL = [
  '/cash-club-pt/app/login.html',
  '/cash-club-pt/app/inicio.html',
  '/cash-club-pt/app/inicio',
  '/cash-club-pt/js/app.js',
  '/js/membro.js',
  '/cash-club-pt/icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== VERSION && !k.startsWith('cc-catalogo-v'))
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match('/cash-club-pt/app/login') || caches.match('/cash-club-pt/app/login.html')))
    );
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()));
      return res;
    }).catch(() => caches.match(req))
  );
});

self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = { title: 'Cash Club', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(data.title || 'Cash Club', {
    body: data.body || '',
    icon: '/cash-club-pt/icons/icon-192.png',
    badge: '/cash-club-pt/icons/icon-192.png',
    tag: data.tag || 'cashclub',
    data: { url: data.url || '/cash-club-pt/app/trade' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/cash-club-pt/app/inicio';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if ((c.url.includes('/cash-club-pt/app/') || c.url.includes('/app/')) && 'focus' in c) {
        c.navigate(url);
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
