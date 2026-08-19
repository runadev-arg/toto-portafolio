// Lápida del service worker de Toto·Plan.
// Este origen servía una PWA con un SW de scope "/". Los browsers que la tengan
// instalada siguen sirviendo el app shell viejo desde cache y nunca verían el
// portfolio. Este archivo lo reemplaza, borra las caches y se desregistra.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const client of clients) client.navigate(client.url);
  })());
});
