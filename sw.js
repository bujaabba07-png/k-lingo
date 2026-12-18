/* K-Lingo service worker — offline-first cache for the whole PWA */

const CACHE_NAME = 'klingo-app-v2-3d';

const PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './aiClient.js',
  './vendor/three.min.js',
  './street3d.js',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './images/stores/gs25.jpg',
  './images/stores/cafe.jpg',
  './images/stores/bunsik.jpg',
  './images/stores/hotel.jpg',
  './images/avatars/guest.jpg',
  './images/avatars/clerk-gs25.jpg',
  './images/avatars/clerk-cafe.jpg',
  './images/avatars/clerk-bunsik.jpg',
  './images/avatars/clerk-hotel.jpg',
  './audio/arirang.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle same-origin requests (never cache live AI calls to OpenAI/Gemini/proxy).
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached || Response.error());
    })
  );
});
