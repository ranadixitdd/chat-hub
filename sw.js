const CACHE_NAME = 'chathub-studio-v3.9.0';
const SHELL_ASSETS = [
  './',
  './index.html',
  './style.css?v=3.4.8',
  './marketplace.css?v=1.1',
  './system-windows.css?v=1.0',
  './stage-scene.css?v=2.0',
  './motion-engine.css?v=1.0',
  './mobile-home.css?v=1.0',
  './storage.js?v=1.3',
  './motion-engine.js?v=1.0',
  './mobile-home.js?v=1.0',
  './sakuga-vfx/core.js?v=1.6',
  './app.js?v=3.4.8',
  './system-windows.js?v=1.0',
  './stage-cutout.js?v=1.0',
  './canva-elements.js?v=1.0',
  './sheet-slicer.js?v=1.0',
  './stage-scene.js?v=2.0',
  './sakuga-vfx/sakuga-studio.js?v=1.5',
  './sakuga-vfx/chathub-vfx.js?v=1.7',
  './marketplace-catalog.js?v=1.1',
  './marketplace.js?v=1.2',
  './manifest.json',
  './assets/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => {})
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
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Network-first so fresh edits load immediately, with offline cache fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
