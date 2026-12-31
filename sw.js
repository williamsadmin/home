// Home service worker: makes the app installable and lets it open offline.
const CACHE = 'home-v59';
const SHELL = [
  './',
  './index.html',
  './offline.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './icons/keeper.png',
  './icons/fuel.png',
  './icons/todo.png',
  './icons/gift.png',
  './icons/wishlist.png',
  './icons/tournaments.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // The Supabase library: the saved copy straight away (so the app opens
  // offline), refreshed in the background for next time.
  if (url.href.startsWith('https://cdn.jsdelivr.net/npm/@supabase/supabase-js')) {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((cached) => {
      const fresh = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; });
      if (cached) { fresh.catch(() => {}); return cached; }
      return fresh;
    })));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Pages: network first so updates show straight away, cached copy when offline.
  // Only Home itself is saved as Home: other pages (privacy, about, add/)
  // are kept under their own address.
  if (req.mode === 'navigate') {
    const scope = new URL(self.registration.scope).pathname;
    const isHome = url.pathname === scope || url.pathname === scope + 'index.html';
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(isHome ? './index.html' : req, copy));
          }
          return res;
        })
        .catch(() => caches.match(isHome ? './index.html' : req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(caches.match(req).then((cached) => cached || fetch(req)));
});
