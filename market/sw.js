// Marketplace: con internet siempre trae lo nuevo; sin internet abre la última página guardada.
// Los negocios, los pedidos y las cuentas van directo al servidor: aquí no se guarda ningún dato de nadie.
const CACHE = 'grow-market-9';
const BASE = ['./', 'estilo.css', 'app.js', 'temporada.js', 'referencia.js', 'bienvenida.js', 'manifest.json', '../fuentes/nunito-latin.woff2', 'img/negocio.svg', 'iconos/marketplace-192.png',
  ...['comida', 'colmado', 'ferreteria', 'barberia', 'salon', 'spa', 'salud', 'tienda', 'tecnologia', 'taller', 'hogar', 'otro', 'bebidas', 'mascotas'].map(c => `ilus/${c}.svg`),
  ...['comida', 'mercados', 'bebidas', 'farmacias', 'tiendas', 'ferreterias', 'salones', 'mascotas'].map(c => `img/${c}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE.map(a => new Request(a, { cache: 'reload' })))).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('grow-market-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  const nav = q.mode === 'navigate', clave = nav ? './' : q;
  e.respondWith(fetch(nav ? q.url : q, nav ? { cache: 'no-cache', credentials: 'same-origin' } : undefined).then(r => { if (r.ok && r.type === 'basic') { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(clave, c))); } return r; }).catch(() => caches.match(clave, { ignoreSearch: true }).then(r => r || Response.error())));
});
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil((async () => {
    (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).forEach(c => c.postMessage({ tipo: 'cambio' }));
    await self.registration.showNotification(m.title || 'Tu pedido cambió', { body: m.body || '', tag: m.tag || 'mk', renotify: true, lang: 'es', icon: 'iconos/marketplace-192.png', badge: '../iconos/insignia-96.png', data: { url: m.url || './#/pedidos' } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const base = self.registration.scope; let u;
  try { u = new URL((e.notification.data || {}).url || './', base); } catch (x) {} if (!u || !u.href.startsWith(base)) u = new URL(base);
  e.waitUntil((async () => { const c = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(x => x.url.startsWith(base)); if (c) { await c.focus(); c.postMessage({ tipo: 'abrir', hash: u.hash }); } else await self.clients.openWindow(u.href); })());
});
