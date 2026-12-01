// Cache simples para abrir o app mesmo com internet fraca (rede primeiro, cache como reserva).
const CACHE = 'inv26-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./']))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const cacheable = u.origin === location.origin || u.hostname === 'cdn.jsdelivr.net' || u.hostname.includes('tessdata');
  if (!cacheable) return;
  e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
    .catch(() => caches.match(req).then(m => m || caches.match('./'))));
});
