const CACHE_NAME = 'studypilot-v2';
const OFFLINE_URL = '/StudyPilot/index.html';
const ASSETS = [
  '/StudyPilot/',
  '/StudyPilot/index.html',
  '/StudyPilot/manifest.json',
  '/StudyPilot/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

/* Offline Support */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        return cached || caches.match(OFFLINE_URL);
      })
  );
});

/* Background Sync */
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-study-decks') {
    event.waitUntil(Promise.resolve());
  }
});

/* Periodic Sync */
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'daily-study-reminder') {
    event.waitUntil(Promise.resolve());
  }
});

/* Push Notifications */
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.text() : 'Time for your daily StudyPilot review!';
  event.waitUntil(
    self.registration.showNotification('StudyPilot AI', {
      body: data,
      icon: '/StudyPilot/icon-512.png',
      badge: '/StudyPilot/icon-512.png'
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(OFFLINE_URL));
});
