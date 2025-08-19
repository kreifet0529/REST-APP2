const CACHE_NAME = 'restaurant-crm-cache-v3';
// List of local files that form the "app shell". Using relative paths for better compatibility.
const APP_SHELL_URLS = [
  './',
  './index.html',
  './index.tsx',
  './App.tsx',
  './types.ts',
  './icon.svg',
  './manifest.json',
  './hooks/useLocalStorage.ts',
  './services/geminiService.ts',
  './components/Dashboard.tsx',
  './components/Sidebar.tsx',
  './components/ClientManager.tsx',
  './components/SalespersonManager.tsx',
  './components/ProductManager.tsx',
  './components/VentasManager.tsx',
  './components/CajaManager.tsx',
  './components/Reports.tsx',
  './components/SettingsManager.tsx',
  './components/DailyCloseout.tsx'
];

// Install event: cache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache and caching app shell');
        return cache.addAll(APP_SHELL_URLS);
      })
      .then(() => self.skipWaiting()) // Force the waiting service worker to become the active service worker.
  );
});

// Fetch event: implement a cache-first strategy
self.addEventListener('fetch', event => {
  if (event.request.url.startsWith('chrome-extension://')) {
      return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(event.request).then(networkResponse => {
            if (!networkResponse || networkResponse.status !== 200) {
              return networkResponse;
            }
            
            if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
                return networkResponse;
            }

            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return networkResponse;
          }
        );
      })
  );
});

// Activate event: clean up old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => self.clients.claim())
  );
});