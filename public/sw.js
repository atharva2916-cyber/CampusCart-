self.addEventListener('install', event => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
// Never cache private application pages or account data.
self.addEventListener('fetch', event => {
  const u = new URL(event.request.url);
  if (event.request.method === 'GET' && u.origin === self.location.origin && (u.pathname.startsWith('/images/') || u.pathname.startsWith('/icon-'))) {
    event.respondWith(caches.open('campuscart-assets-v1').then(async c => {
      const hit = await c.match(event.request); if (hit) return hit;
      const res = await fetch(event.request); if (res.ok) c.put(event.request, res.clone()); return res;
    }));
  }
});
