const CACHE_NAME = 'xxresizer-v1';
const ASSETS = [
  '/Xxresizer/',
  '/Xxresizer/index.html',
  '/Xxresizer/privacy.html',
  '/Xxresizer/manifest.json',
  '/Xxresizer/icon-192.png',
  '/Xxresizer/icon-512.png',
  '/Xxresizer/lib/pdf.min.js',
  '/Xxresizer/lib/pdf-lib.min.js',
  '/Xxresizer/lib/pdf.worker.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(()=>{});
        return res;
      }).catch(() => caches.match('/Xxresizer/index.html'));
    })
  );
});
