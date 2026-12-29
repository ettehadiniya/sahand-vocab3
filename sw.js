const CACHE_NAME = 'vocab3-kasraplus-v5.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = event.request.url;
  const isGoogleFont = reqUrl.includes('fonts.googleapis.com') || reqUrl.includes('fonts.gstatic.com');

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (
          networkResponse &&
          (networkResponse.status === 200 || (isGoogleFont && networkResponse.type === 'opaque')) &&
          (networkResponse.type === 'basic' || networkResponse.type === 'cors' || isGoogleFont)
        ) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      }).catch(() => cached);
      if (event.request.mode === 'navigate' || reqUrl.endsWith('/index.html')) {
        return fetchPromise.then((res) => res || cached);
      }
      return cached || fetchPromise;
    })
  );
});
