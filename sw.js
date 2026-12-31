/* çevrimdışı açılma: dosyalar sürümlü saklanır, sayfa önce internetten denenir. Oyuncunun kaydına dokunmaz. */
const AD = 'ucbeyi-b0cb960443', L = ['./','manifest.webmanifest','ikon-192.png','ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => Promise.all(L.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(q => q.startsWith('ucbeyi-') && q !== AD).map(q => caches.delete(q)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(y => { if (y.ok) { const k = y.clone(); caches.open(AD).then(c => c.put('./', k)); } return y; }).catch(() => caches.match('./').then(y => y || Response.error()))); return; }
  e.respondWith(caches.match(r).then(y => y || fetch(r).then(q => { if (q.ok || q.type === 'opaque') { const k = q.clone(); caches.open(AD).then(c => c.put(r, k)); } return q; })));
});
