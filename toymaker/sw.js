// Made by tools/update-sw.py. Keeps the whole game on the tablet so it plays without the internet.
const CACHE = 'toymaker-a5601cd039';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "fonts/chango-latin-400-normal.woff2",
  "fonts/jost-latin-500-normal.woff2",
  "fonts/jost-latin-600-normal.woff2",
  "fonts/jost-latin-700-normal.woff2",
  "fonts/jost-latin-800-normal.woff2",
  "fonts/shrikhand-latin-400-normal.woff2",
  "fonts/yellowtail-latin-400-normal.woff2",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "icons/screenshot.jpg",
  "js/art.js",
  "js/core.js",
  "js/decades.js",
  "js/game.js",
  "js/holidays.js",
  "js/parts2.js",
  "js/people.js",
  "js/places.js",
  "js/rival.js",
  "js/shop.js",
  "js/shows.js",
  "js/sound.js",
  "js/tablet.js",
  "js/town.js",
  "js/toys.js",
  "js/upstairs.js",
  "lib/three.min.js"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
// A new version takes over the next time the game is opened. Only this game's old copies are removed.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('toymaker-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
