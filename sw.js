// Guarda la app en el aparato para que abra sin internet.
// Con internet siempre busca la versión nueva primero.
// Al publicar una versión nueva, cambiar CACHE al mismo número que version.json.
const CACHE = 'nova-3.18';
const ARCHIVOS = [
  './', 'index.html', 'intro.js', 'saber.js', 'manifest.json', 'logo.svg', 'logo-grow.svg', 'iconos/favicon.svg', 'logo.png',
  'fuentes/inter-latin.woff2', 'fuentes/plus-jakarta-sans-latin.woff2',
  'iconos/logo-ig-192.png', 'iconos/logo-ig-512.png', 'iconos/logo-ig-mask-192.png', 'iconos/logo-ig-mask-512.png', 'iconos/qr-instalar.svg',
  'privacidad.html', 'terminos.html', 'instalar.html', 'paginas.css', 'paginas.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('empanadas-real-') || k.startsWith('nova-')) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json')) return; // siempre directo del servidor, sin guardar
  if (req.headers.has('range') || /\.(webm|mp4)$/.test(url.pathname)) return; // el video lo maneja el navegador (necesita rangos)
  if (/\/(pedir|catalogo|market)\//.test(url.pathname)) return; // la página de los clientes no es parte de la app
  const esApp = req.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname);
  const clave = esApp ? 'index.html' : req;
  e.respondWith(
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
      return res;
    }).catch(() => caches.match(clave, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});

/* Solo las ventanas de Grow: GROW Marketplace es otra app en el mismo sitio (/marketplace/) y no se toca desde aquí */
const esGrow = c => c.url.startsWith(self.registration.scope) && !/\/(pedir|market)\//.test(new URL(c.url).pathname);
/* Aviso de pedido nuevo: llega a este aparato aunque la app esté cerrada */
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil((async () => {
    /* La notificación sale SIEMPRE: el iPhone la exige en cada aviso (si no, deja de mandarlos)
       y una app en segundo plano puede parecer abierta. Si la app está abierta, además se actualiza sola. */
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    cs.filter(esGrow).forEach(c => c.postMessage({ tipo: 'pedido-nuevo', ...m }));
    await self.registration.showNotification(m.title || 'Pedido nuevo', {
      body: m.body || 'Llegó un pedido en línea.', tag: m.tag || 'pedido-nuevo', renotify: true, lang: 'es',
      icon: 'iconos/logo-ig-192.png', badge: 'iconos/insignia-96.png', vibrate: [150, 80, 150, 80, 150],
      data: { url: m.url || './?vista=enlinea', version: m.version || '' },
    });
  })());
});
/* Un aviso solo puede abrir páginas de esta misma app: si trajera un enlace externo, se ignora */
const urlPropia = u => { try { const x = new URL(u, self.registration.scope); return x.origin === self.location.origin && x.pathname.startsWith(new URL(self.registration.scope).pathname) ? x.href : new URL(self.registration.scope).href; } catch (e) { return new URL(self.registration.scope).href; } };
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data || {}).url || './?vista=enlinea', self.registration.scope).href;
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const c = cs.find(esGrow);
    if (c) { await c.focus(); c.postMessage({ tipo: (e.notification.data || {}).version ? 'abrir-version' : /vista=market/.test((e.notification.data || {}).url || '') ? 'abrir-market' : 'abrir-enlinea' }); return; }
    await self.clients.openWindow(urlPropia(url));
  })());
});
