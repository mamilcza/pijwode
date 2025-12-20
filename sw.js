const CACHE_NAME = 'h2o-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// Instalacja i cachowanie plików
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

// Działanie offline
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});