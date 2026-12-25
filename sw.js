// sw.js — IponHub Service Worker (safe version)
const CACHE_NAME = 'iponhub-v1';

// Install: skip waiting agad
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

// Activate: linisin ang lumang caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((k) => k !== CACHE_NAME)
                    .map((k) => caches.delete(k))
            )
        ).then(() => self.clients.claim())
    );
});

// Fetch: network-first para laging fresh ang page
self.addEventListener('fetch', (event) => {
    // Huwag i-intercept ang Firebase / API / external requests
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // I-cache ang successful GET responses
                if (event.request.method === 'GET' && response.status === 200) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, copy);
                    });
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
