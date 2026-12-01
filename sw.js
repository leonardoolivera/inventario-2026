// Cache para abrir o app mesmo com internet fraca: busca sempre a versão nova (rede primeiro) e usa o cache só como reserva.
const CACHE = 'inv26-v2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./']))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const same = u.origin === location.origin;
  if (!same && u.hostname !== 'cdn.jsdelivr.net' && !u.hostname.includes('tessdata')) return;
  const net = same ? fetch(req, { cache: 'no-cache' }) : fetch(req);
  e.respondWith(net.then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
    .catch(() => caches.match(req).then(m => m || caches.match('./'))));
});
