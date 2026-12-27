// El Marketplace se mudó a /marketplace/. Este archivo reemplaza al que quedó en los aparatos que usaban la dirección vieja:
// borra su copia guardada, deja pasar a la dirección nueva y sigue entregando los avisos hasta que la app nueva se haga cargo y lo quite.
const NUEVO = new URL('/marketplace/', self.location.origin).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('grow-market-')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => Response.redirect(NUEVO))); });
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title || 'Tu pedido cambió', { body: m.body || '', tag: m.tag || 'mk', renotify: true, lang: 'es', icon: NUEVO + 'iconos/marketplace-192.png', badge: NUEVO + 'iconos/insignia-96.png', data: { url: m.url || './#/pedidos' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); let u; try { u = new URL((e.notification.data || {}).url || './', NUEVO); } catch (x) {} if (!u || !u.href.startsWith(NUEVO)) u = new URL(NUEVO);
  e.waitUntil(self.clients.openWindow(u.href));
});
