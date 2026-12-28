/* Service Worker — Modo Fantasma PWA
 * - Recebe Web Push real (VAPID) mesmo com app fechado / tela bloqueada
 * - Usa badge monocromático 96x96 PNG32 transparente para a barra de status Android
 * - NUNCA faz cache de /api/* para garantir isolamento total entre contas
 */

const CACHE_NAME = 'modo-fantasma-static-v1';
const STATIC_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/logo.webp',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-badge-96.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Isolamento: nunca cachear API, webhooks ou requisições não-GET
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Navegação HTML: network-first com fallback para shell '/'
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/'))
    );
    return;
  }

  // Assets estáticos: stale-while-revalidate leve
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

// Web Push real (VAPID)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Modo Fantasma',
    body: 'Você tem um novo alerta no aplicativo.',
    url: '/',
    tag: 'modo-fantasma-push',
  };

  if (event.data) {
    try {
      const data = event.data.json();
      payload = { ...payload, ...data };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = {
    body: payload.body,
    icon: '/icon-192.png',
    badge: '/icon-badge-96.png', // 96x96 PNG32 silhueta branca em fundo transparente
    tag: payload.tag || 'modo-fantasma-push',
    renotify: Boolean(payload.renotify),
    vibrate: [120, 60, 120],
    data: {
      url: payload.url || '/',
    },
    actions: payload.actions || [
      { action: 'open', title: 'Abrir app' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(payload.title || 'Modo Fantasma', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client && targetUrl !== '/') {
            client.navigate(targetUrl).catch(() => {});
          }
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
