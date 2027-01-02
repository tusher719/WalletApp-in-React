// Shows offline.html when a page can't be opened because there is no internet. Nothing else is kept, so no data of anybody stays on the device.
// Give CACHE a new number when offline.html changes.
const CACHE = 'offline-1';
const PAGE = '/offline.html';

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.add(new Request(PAGE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith('offline-') && name !== CACHE).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
    // Only pages that are opened. Everything else goes its normal way.
    if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return;
    event.respondWith(fetch(event.request).catch(async (error) => {
        const page = await caches.match(PAGE);
        if (page) return page;
        throw error;
    }));
});
