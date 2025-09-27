// A version number for your cache. Change this to a new version to force an update.
const CACHE_NAME = 'pdf-compress-cache-v1';

// A list of all the files and assets your applet needs to run offline.
// IMPORTANT: Make sure every file your applet needs is listed here.
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/assets/tailwind_output.css',
  '/assets/fav.png',
  '/assets/pdf-lib.min.js',
  '/assets/background-worker.js',
  '/assets/gs-worker.js',
  '/assets/gs-worker.wasm'
];

// 1. Install the service worker and cache all the app's files.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache. Caching all assets...');
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

// 2. Activate the service worker and clean up old caches.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // If a cache is found that doesn't match the current version, delete it.
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// 3. Intercept fetch requests and serve from the cache.
// This is a "cache-first" strategy.
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // If a cached version is found, return it.
        if (response) {
          return response;
        }
        // Otherwise, try to fetch it from the network.
        return fetch(event.request);
      })
  );
});