/* Service worker: keeps the carols available without a signal. */
'use strict';

// Page, styles, code and lyrics: the network is tried first, so a new deploy shows up right away.
const APP_FILES = ['/', '/style.css', '/app.js', '/songs.json'];

// Third-party files: always served from the cache.
// If you change anything in /vendor, bump the number in CACHE so phones download it again.
const VENDOR_FILES = [
    '/vendor/fonts.css',
    '/vendor/bootstrap.min.css',
    '/vendor/bootstrap-icons.min.css',
    '/vendor/fonts/eb-garamond.woff2',
    '/vendor/fonts/mate-sc.woff2',
    '/vendor/fonts/bootstrap-icons.woff2'
];

const CACHE = 'carols-v1';
const NETWORK_TIMEOUT = 3000; // ms to wait on a weak signal before using the saved copy
const SLOW_PERIOD = 30000;    // ms to go straight to the saved copy after a timeout
let slowUntil = 0;

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll([...APP_FILES, ...VENDOR_FILES].map(url => new Request(url, { cache: 'no-cache' })));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names.filter(name => name !== CACHE).map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

    // the path alone is the cache key, so links with ?tracking=params still work offline
    if (APP_FILES.includes(url.pathname)) event.respondWith(networkFirst(event, url.pathname));
    else if (VENDOR_FILES.includes(url.pathname)) event.respondWith(cacheFirst(event, url.pathname));
});

async function cacheFirst(event, key) {
    const cache = await caches.open(CACHE);
    return (await cache.match(key)) || fetch(event.request);
}

async function networkFirst(event, key) {
    const network = fetchAndStore(event.request, key);
    event.waitUntil(network.catch(() => {})); // let a slow download finish and update the cache

    // one timeout is enough: without this, the page, script and lyrics would each wait in turn
    const wait = Date.now() < slowUntil ? 0 : NETWORK_TIMEOUT;
    const timeout = new Promise(resolve => setTimeout(resolve, wait));
    const response = await Promise.race([network, timeout]).catch(() => undefined);
    if (response && (response.ok || response.type === 'opaqueredirect')) return response;

    if (!response && wait) slowUntil = Date.now() + SLOW_PERIOD;

    const cache = await caches.open(CACHE);
    return (await cache.match(key)) || network;
}

async function fetchAndStore(request, key) {
    const response = await fetch(request);
    if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(key, response.clone());
    }
    return response;
}
