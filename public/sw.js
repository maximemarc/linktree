/**
 * Service Worker pour le mode PWA
 * Stratégie : Cache First, puis Network
 */

const CACHE_NAME = 'linktree-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Installation du service worker
self.addEventListener('install', (event) => {
  console.log('[SW] Install');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .catch((err) => {
        console.error('[SW] Cache failed:', err);
      })
  );
  
  // Activer immédiatement
  self.skipWaiting();
});

// Activation du service worker
self.addEventListener('activate', (event) => {
  console.log('[SW] Activate');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    })
  );
  
  self.clients.claim();
});

// Vérifie si une URL peut être mise en cache
const isCacheable = (url) => {
  // Ne pas cacher les extensions chrome
  if (url.protocol === 'chrome-extension:') return false;
  if (url.protocol === 'chrome:') return false;
  if (url.protocol === 'edge:') return false;
  if (url.protocol === 'moz-extension:') return false;
  
  // Ne pas cacher les requêtes API ou analytics
  if (url.pathname.startsWith('/api/')) return false;
  if (url.pathname.includes('analytics')) return false;
  
  return true;
};

// Interception des requêtes
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Ignorer les requêtes non cacheables
  if (!isCacheable(url)) {
    return;
  }
  
  // Stratégie : Cache First pour les assets statiques
  if (request.method === 'GET') {
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            // Retourner le cache et mettre à jour en arrière-plan
            fetch(request)
              .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                  caches.open(CACHE_NAME).then((cache) => {
                    cache.put(request, networkResponse.clone());
                  });
                }
              })
              .catch(() => {});
            
            return cachedResponse;
          }
          
          // Pas en cache, aller sur le réseau
          return fetch(request)
            .then((networkResponse) => {
              if (!networkResponse || networkResponse.status !== 200) {
                return networkResponse;
              }
              
              // Vérifier à nouveau si cacheable avant de mettre en cache
              if (!isCacheable(new URL(request.url))) {
                return networkResponse;
              }
              
              // Mettre en cache
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(request, responseToCache);
              });
              
              return networkResponse;
            })
            .catch((error) => {
              console.error('[SW] Fetch failed:', error);
              // Retourner une page offline si disponible
              if (request.mode === 'navigate') {
                return caches.match('/index.html');
              }
              throw error;
            });
        })
    );
  }
});

// Gestion des notifications push (optionnel)
self.addEventListener('push', (event) => {
  const options = {
    body: event.data?.text() || 'Nouvelle notification',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      url: '/'
    }
  };
  
  event.waitUntil(
    self.registration.showNotification('Linktree', options)
  );
});

// Clic sur notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow(event.notification.data?.url || '/')
  );
});
