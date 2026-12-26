// RINGFLUCHT Service Worker – offline play, fast start, automatic update.
// The build stamp below is replaced by tools/build-site.mjs with a timestamp.
const BUILD = '1797985845469';
const CACHE = 'ringflucht-' + BUILD;
const CORE = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png', '/icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  // Cache entries one by one: a single missing file must not block the offline install.
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ringflucht-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (e.data && e.data.type === 'GET_VERSION') e.source && e.source.postMessage({ type: 'VERSION', build: BUILD });
});

// Network status for the page (online leaderboards need the network).
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin && req.mode === 'navigate') {
    // Keep document caches separate: legal/support pages must never replace the game shell.
    const isShell = url.pathname === '/' || url.pathname === '/index.html';
    const key = isShell ? '/index.html' : url.pathname;
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res.ok) await cache.put(key, res.clone()).catch(() => {});
        return res;
      } catch (_) {
        return (await cache.match(key)) || (isShell && await cache.match('/')) ||
          new Response('Offline: Diese Seite ist noch nicht gespeichert. Bitte verbinde dich mit dem Internet.', {
            status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
      }
    })());
    return;
  }
  if (sameOrigin) {
    // Static assets: cache first, refresh in background. Icons/screenshots are content-stable.
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res.clone())).catch(() => {});
        return res;
      }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // Cross-origin (API, ad SDKs, portals): never cache, network only.
});
