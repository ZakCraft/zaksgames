// Lets the Zak's Games home page open without the internet.
// Online, the newest home page is always used, so new games show up by themselves.
// Games in folders (like /toymaker/) look after themselves: this file leaves them alone.
const CACHE = 'zakshome-5';
const HOME = '/index.html';
const FILES = [HOME, '/manifest.webmanifest', '/zakphoto.jpeg', '/app/app.js', '/fonts/titan-one.woff2', '/fonts/baloo-2.woff2', '/app/icon-192.png', '/app/icon-512.png', '/app/apple-touch-icon.png', '/wigglyline/card.jpg', '/skybright/card.jpg', '/catdog/card.jpg'];
const HELPERS = ['cdnjs.cloudflare.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('zakshome-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

async function get(url, options) {
  const r = await fetch(url, options);
  if (r.ok) await (await caches.open(CACHE)).put(url, r.clone());
  return r;
}

// The page sends its fonts and chart code here to be saved too.
self.addEventListener('message', e => {
  if (!Array.isArray(e.data)) return;
  e.waitUntil(Promise.all(e.data.filter(u => HELPERS.includes(new URL(u).hostname)).map(async u => {
    if (!await (await caches.open(CACHE)).match(u)) await get(u, { mode: 'cors', credentials: 'omit' }).catch(() => { });
  })));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && (u.pathname === '/' || u.pathname === HOME)) {
    // Home page: newest first, saved copy if there's no internet or it's very slow
    const fresh = get(HOME, { cache: 'no-cache' });
    e.waitUntil(fresh.catch(() => { }));
    e.respondWith((async () => {
      const saved = await caches.match(HOME, { cacheName: CACHE });
      if (!saved) return fresh;
      const slow = new Promise(r => setTimeout(r, 4000, saved));
      return Promise.race([fresh.then(r => r.ok ? r : saved, () => saved), slow]);
    })());
  } else if (u.origin === location.origin ? FILES.includes(u.pathname) : HELPERS.includes(u.hostname)) {
    // Pictures, fonts and charts: saved copy first
    const key = u.origin === location.origin ? u.pathname : u.href;
    e.respondWith(caches.match(key, { cacheName: CACHE }).then(saved => {
      if (saved && u.origin === location.origin) e.waitUntil(get(key, { cache: 'no-cache' }).catch(() => { }));
      return saved || fetch(e.request);
    }));
  }
});
