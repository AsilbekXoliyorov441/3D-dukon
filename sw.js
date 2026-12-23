// Internetsiz ochilish. Dastur, sahifa va rasmlar avval tarmoqdan olinadi (eskirib qolmaydi), tarmoq bo'lmasa saqlangani ishlaydi.
const C = 'rasta-1', KEEP = /\/(vendor|assets\/hd|assets\/people)\/|\/assets\/p_|\.woff2$/; // kam o'zgaradigan fayllar: darhol saqlangani, fonda yangilanadi
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rasta-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const key = r.mode === 'navigate' ? u.origin + u.pathname : u.origin + u.pathname + (u.search || ''), net = () => fetch(r.mode === 'navigate' ? r : new Request(r, { cache: 'no-cache' })).then(q => { if (q.ok && q.status === 200) { const c = q.clone(); e.waitUntil(caches.open(C).then(s => s.put(key, c)).catch(() => {})); } return q; }), old = () => caches.open(C).then(s => s.match(key));
  e.respondWith(KEEP.test(u.pathname) ? old().then(o => { const n = net(); if (o) { e.waitUntil(n.catch(() => {})); return o; } return n; }) : net().catch(x => old().then(o => { if (o) return o; throw x; })));
});
