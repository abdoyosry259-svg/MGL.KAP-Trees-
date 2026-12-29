// KAP Trees Cockpit v11.6 CrossLinked-v55 — Offline-First PWA Service Worker (IndexedDB + v51 Sync)
const CACHE_NAME = 'kap-trees-cockpit-v11-6-cache';
const CORE_ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const isNav = event.request.mode === 'navigate';
  event.respondWith(
    fetch(event.request).then(resp => {
      if (resp && resp.status === 200 && resp.type === 'basic') {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
      }
      return resp;
    }).catch(() => caches.match(event.request).then(cached => {
      if (cached) return cached;
      if (isNav) return caches.match('./index.html');
      return new Response('', { status: 404, statusText: 'Offline Not Found' });
    }))
  );
});
