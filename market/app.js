'use strict';
/* Marketplace de Grow, para clientes. Solo muestra lo que el servidor entrega: negocios publicados y lo de esta cuenta. */
(function () {
  const PRUEBA = location.host === '127.0.0.1:8766'; /* pruebas en esta computadora */
  const SERVIDOR = PRUEBA ? 'http://127.0.0.1:8799' : 'https://empanadas-whatsapp.whatsapp-servidor.workers.dev';
  const K = 'grow_market', $ = q => document.querySelector(q), V = $('#v');
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  let ST = { token: '', cuenta: null, disp: '', carritos: {} };
  try { ST = { ...ST, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch (e) {}
  const guardar = () => { try { localStorage.setItem(K, JSON.stringify(ST)); } catch (e) {} };
  const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
  if (!ST.disp) { ST.disp = rnd(16); guardar(); }
  /* Carritos de la versión anterior: {id: cantidad} pasa a una lista de líneas con opciones */
  for (const [c, x] of Object.entries(ST.carritos)) if (!Array.isArray(x.l)) { const l = Object.entries(x.i || {}).map(([id, cant]) => ({ id, cant, ops: [], ext: [] })); if (l.length) ST.carritos[c] = { n: x.n, l }; else delete ST.carritos[c]; }

  const IC = {
    inicio: '<path d="M4 11 12 4l8 7v9h-5.5v-6h-5v6H4z"/>', buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', bolsa: '<path d="M5 8h14l1 13H4zM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>', lista: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', yo: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>', izq: '<path d="m15 5-7 7 7 7"/>', der: '<path d="m9 5 7 7-7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    pin: '<path d="M12 21.5s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12z"/><circle cx="12" cy="9.5" r="2.5"/>', reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', chat: '<path d="M4 20l1.3-4A8 8 0 1 1 8.3 19z"/>', carro: '<path d="M2.5 6h11v11h-11zM13.5 10h4l4 3.5V17h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>', campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>', foto: '<rect x="3" y="6" width="18" height="14" rx="2.5"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 6 10 3.5h4L15.5 6"/>', lapiz: '<path d="m4 20 1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5"/>', filtro: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    comida: '<path d="M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 3v18M17 21v-7h-3V8c0-3 1.5-5 3-5h1v18z" transform="translate(1.5)"/>', colmado: '<path d="M3 9h18l-2 11H5zM8 9l3-6M16 9l-3-6M9 13v3.5M15 13v3.5"/>', ferreteria: '<path d="M14 7a4.5 4.5 0 0 1 6-4l-2.8 2.8 1 2 2 1L23 6a4.5 4.5 0 0 1-6 6L8 21l-4-4 9-9z" transform="translate(-1.5)"/>', barberia: '<rect x="8" y="6" width="8" height="12" rx="1"/><path d="M9.5 6V3.5h5V6M9.5 18v2.5h5V18M8 13l8-6M8 18l8-6"/>', salon: '<circle cx="6.5" cy="6.5" r="3"/><circle cx="6.5" cy="17.5" r="3"/><path d="M9 8.2 20.5 17M9 15.8 20.5 7"/>', spa: '<path d="M12 20c-5 0-9-2.5-9-7 3 0 5 1 6 2.5C8.5 11 10 7 12 4c2 3 3.5 7 3 11.5 1-1.5 3-2.5 6-2.5 0 4.5-4 7-9 7z"/>', salud: '<path d="M9 3.5h6V9h5.5v6H15v5.5H9V15H3.5V9H9z"/>', tienda: '<path d="m8.5 3.5-6 3.5 2 4.5L7 10.5v10h10v-10l2.5 1 2-4.5-6-3.5c-.8 1.5-2 2.2-3.5 2.2s-2.7-.7-3.5-2.2z"/>', tecnologia: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>', taller: '<path d="M4 17v-4.5l2-6h12l2 6V17zM4 12.5h16M5.5 17v2.5M18.5 17v2.5M7.5 14.8h.01M16.5 14.8h.01"/>', hogar: '<path d="M4 11 12 4l8 7v9H4zM12 17.5s-3-1.9-3-3.9c0-2 2.3-2.3 3-.8.7-1.5 3-1.2 3 .8 0 2-3 3.9-3 3.9z"/>', otro: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>',
  };
  Object.assign(IC, { bajar: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', subir: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', cuadro: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>', puntos: '<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.5"/>' });
  IC.tiendita = IC.otro;
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const CAT = { comida: 'Comida', colmado: 'Colmados', ferreteria: 'Ferreterías', barberia: 'Barberías', salon: 'Salones y uñas', spa: 'Spa y masajes', salud: 'Farmacia y salud', tienda: 'Tiendas y ropa', tecnologia: 'Tecnología', taller: 'Talleres y autos', hogar: 'Hogar', otro: 'Otros' };
  const UNO = { comida: 'Comida', colmado: 'Colmado', ferreteria: 'Ferretería', barberia: 'Barbería', salon: 'Salón', spa: 'Spa y masajes', salud: 'Farmacia y salud', tienda: 'Tienda', tecnologia: 'Celulares y computadoras', taller: 'Taller y autos', hogar: 'Servicios para el hogar', otro: 'Negocio' };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const EST = { nuevo: 'Esperando respuesta', cotizado: 'Ya tiene precio', aceptado: 'Aceptado', preparando: 'Preparando', listo: 'Listo', entregado: 'Entregado', rechazado: 'No aceptado', cancelado: 'Cancelado' };

  /* ---------- Servidor ---------- */
  async function api(ruta, datos) {
    let r; const h = {}; if (ST.token) h.Authorization = 'Cliente ' + ST.token; if (datos) h['Content-Type'] = 'application/json';
    try { r = await fetch(SERVIDOR + ruta, { method: datos ? 'POST' : 'GET', headers: h, body: datos ? JSON.stringify(datos) : undefined, cache: 'no-store' }); }
    catch (e) { throw Object.assign(new Error('No hay conexión. Revisa tu internet e intenta otra vez.'), { red: 1 }); }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && ST.token && (j.sesion === false || ruta === '/cuenta')) { ST.token = ''; ST.cuenta = null; MIOS = null; MIE = null; guardar(); nav(); throw Object.assign(new Error('Tu sesión terminó. Entra otra vez.'), { s: 401, fuera: 1 }); }
    if (!r.ok) throw Object.assign(new Error(j.error || 'Algo falló. Intenta otra vez.'), j, { s: r.status });
    return j;
  }
  /* ---------- Textos ---------- */
  const plata = (n, m) => (/^RD\$?$/i.test(m?.moneda || 'RD$') ? 'RD$' : m.moneda) + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(+n) ? 0 : 2, maximumFractionDigits: 2 });
  const hora = h => { const [a, b] = String(h || '0:00').split(':'); return (a % 12 || 12) + ':' + b + (a < 12 ? ' a.m.' : ' p.m.'); };
  const F = f => new Date(f + 'T12:00:00Z'), may = t => t.charAt(0).toUpperCase() + t.slice(1), hoyRD = () => new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 10), sumaD = (f, n) => { const d = F(f); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const fechaL = f => f === hoyRD() ? 'Hoy' : f === sumaD(hoyRD(), 1) ? 'Mañana' : may(F(f).toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }));
  const cuando = p => p && p.fecha ? fechaL(p.fecha) + (p.hora ? ', ' + hora(p.hora) : '') : '';
  const dura = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
  const telV = t => { const d = String(t || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : d; };
  const wa = (t, x) => { const d = String(t || '').replace(/\D/g, ''); return 'https://wa.me/' + (d.length === 10 ? '1' + d : d) + '?text=' + encodeURIComponent(x); };
  const foto = (c, id, v) => `${SERVIDOR}/market/foto?c=${encodeURIComponent(c)}&id=${encodeURIComponent(id)}&v=${encodeURIComponent(v)}`;
  /* ---------- Imágenes ----------
     Cada imagen lleva una lista: si la primera no existe o no carga, entra la siguiente, y la última es siempre una ilustración de la casa. Nunca sale una letra ni un hueco.
     Clases: k-lg = logo (se ve completo), k-ft = foto (llena su espacio), k-il = ilustración. «esp» es la silueta mientras carga. */
  const VISTAS = new Set(), ENTERAS = new Set(), MALAS = new Map(), mala = u => Date.now() - (MALAS.get(u) || 0) < 60000;
  const ilus = cat => `ilus/${CAT[cat] ? cat : 'otro'}.svg`, REF = '<span class="ref-t">Imagen de referencia</span>', fondo = u => `<img class="fon" src="${esc(u)}" alt="">`;
  function pic(cls, lista, alt = '', o = {}) {
    const l = lista.filter(x => x[0] && !mala(x[0])), [u, k] = l[0] || ['', 'k-il'], ya = VISTAS.has(u), ent = o.ent && ENTERAS.has(u);
    return `<span class="${cls} ${k}${ya || !u ? '' : ' esp'}${ent ? ' ent' : ''}"${o.ref ? ' data-ref="1"' : ''}${o.ent ? ' data-ent="1"' : ''}>${ent ? fondo(u) : ''}${u ? `<img src="${esc(u)}" alt="${esc(alt)}" data-b="${esc(JSON.stringify(l.slice(1)))}"${ya || o.ya ? '' : ' loading="lazy"'} decoding="${ya ? 'sync' : 'async'}">` : ''}${o.ref && k === 'k-il' ? REF : ''}</span>`;
  }
  const im = (cat, us, cls = '', alt = '', o = {}) => pic(`im c-${CAT[cat] ? cat : 'otro'} ${cls}`, [...[].concat(us).filter(Boolean).map(u => [u, 'k-ft']), [o.fin || ilus(cat), 'k-il'], [ilus(cat), 'k-il']], alt, o);
  /* Con qué se reconoce un negocio: su logo; si no tiene, una foto de lo que vende o su portada. Va primero la de lo que vende, para que no salga la portada dos veces juntas */
  const carasDe = n => n.caras || NEG[n.c]?.n.caras || [n.logo && { id: 'logo', v: n.logo, l: 1 }, n.portada && { id: 'portada', v: n.portada }].filter(Boolean);
  const logo = n => pic(`logo c-${CAT[n.cat] ? n.cat : 'otro'}`, [...[...carasDe(n)].sort((a, b) => !!b.l - !!a.l || (a.id === 'portada') - (b.id === 'portada')).map(x => [foto(n.c, x.id, x.v), x.l ? 'k-lg' : 'k-ft']), [ilus(n.cat), 'k-il']]);
  const portada = (n, cls, ya) => im(n.cat, [n.portada && foto(n.c, 'portada', n.portada), ...carasDe(n).filter(x => !x.l && x.id !== 'portada').map(x => foto(n.c, x.id, x.v))], cls, '', { ent: 1, ya });
  /* Las fotos de un producto. En las tarjetas va primero la chica, que pesa poco; en su página, las grandes */
  const fotosP = (c, p) => [p.foto && foto(c, p.id, p.foto), ...(p.fotos || []).map(f => foto(c, f.id, f.v))].filter(Boolean);
  const referencia = (cat, p) => { const k = REFERENCIA(cat, p.n, p.cat); return k ? `dib/${k}.svg` : ilus(cat); };
  const mini = (n, p) => im(n.cat, fotosP(n.c, p), 'ft', '', { fin: referencia(n.cat, p) });
  document.addEventListener('load', ev => {
    const i = ev.target, m = i.tagName === 'IMG' && !i.matches('.fon') && i.closest('.im,.logo'); if (!m) return; const u = i.getAttribute('src'); VISTAS.add(u); m.classList.remove('esp');
    /* Una portada casi cuadrada suele ser un logo o un volante: se ve completa, sobre una copia desenfocada de ella misma */
    if (m.dataset.ent && m.matches('.k-ft') && Math.abs(Math.log(i.naturalWidth / i.naturalHeight)) < .24 && !m.matches('.ent')) { ENTERAS.add(u); m.classList.add('ent'); m.insertAdjacentHTML('afterbegin', fondo(u)); }
  }, true);
  document.addEventListener('error', ev => {
    const i = ev.target; if (i.tagName !== 'IMG') return; if (i.matches('.fon')) return i.remove(); const m = i.closest('.im,.logo'); if (!m) return;
    MALAS.set(i.getAttribute('src'), Date.now()); let l = []; try { l = JSON.parse(i.dataset.b || '[]'); } catch (e) {} const s = l.shift();
    if (!s) { i.remove(); m.classList.remove('esp'); return; } m.classList.remove('k-lg', 'k-ft', 'k-il', 'ent'); m.classList.add(s[1]); m.querySelector('.fon')?.remove(); i.dataset.b = JSON.stringify(l); i.src = s[0];
    if (s[1] === 'k-il') { const b = m.closest('.gf-b'); if (b) b.replaceWith(m); if (m.dataset.ref && !m.querySelector('.ref-t')) m.insertAdjacentHTML('beforeend', REF); }
  }, true);
  const abierto = n => { if (!(n.pedidos || n.encargos || n.citas)) return ''; const a = n.abre; return n.abierto ? '<span class="ab">Abierto</span>' : `<span class="ab no">Cerrado${a ? ` · abre ${a.en === 0 ? 'hoy' : a.en === 1 ? 'mañana' : 'el ' + DIAS[F(a.fecha).getUTCDay()]} ${hora(a.hora)}` : ''}</span>`; };
  const corta = (t, n = 70) => { t = String(t || '').replace(/\s+/g, ' ').trim(); if (t.length <= n) return t; const i = t.lastIndexOf(' ', n); return t.slice(0, i > n / 2 ? i : n).replace(/[\s,;:.(¿¡-]+$/, '') + '…'; };
  const lugar = n => [n.sector, n.provincia].filter(Boolean).join(', ');
  let tT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('on'), 3500); }
  const vacio = (i, t, p, b = '') => `<div class="vacio">${ic(i)}<h2>${t}</h2><p>${p}</p>${b}</div>`;
  const esq = (k, t = 'tp') => `<ul class="${t}s esq" role="status" aria-label="Cargando">${`<li class="${t}"><i></i><i></i><i></i></li>`.repeat(k)}</ul>`;
  const fallo = (e, txt = 'Intentar otra vez') => vacio('buscar', 'No se pudo cargar', esc(e.message), `<button class="btn line" data-a="otra">${txt}</button>`);

  /* Pregunta dentro de la página (no la ventanita del navegador) */
  function pregunta(t, p, si, mal) {
    const d = $('#dlg'); d.innerHTML = `<h2>${t}</h2><p>${p}</p><div class="dlg-f"><button class="btn line" value="">Volver</button><button class="btn${mal ? ' mal' : ''}" value="si">${si}</button></div>`; d.returnValue = ''; d.showModal();
    return new Promise(r => { d.onclick = e => { const b = e.target.closest('button'); if (b) d.close(b.value); else if (e.target === d) d.close(''); }; d.onclose = () => r(d.returnValue === 'si'); });
  }

  /* ---------- Rutas: cada pantalla es una entrada del historial ---------- */
  const Q0 = { q: '', cat: '', zona: '', sector: '', min: '', max: '', abierto: '', ver: 'negocios', ofrece: '', orden: '' };
  let NEG = {}, MIOS = null, MIE = null, L = null, Q = { ...Q0 }, R = [], turno = 0, volverA = '';
  const ir = h => { if (location.hash === h) ruta(); else location.hash = h; };
  const reemplaza = h => { history.replaceState(null, '', h); ruta(); };
  function pinta(html, foco) {
    /* Repintar no le quita el foco a quien está escribiendo ni mueve la página */
    const a = document.activeElement, id = a && V.contains(a) && (a.id || a.dataset.f), sel = id && /^(text|search|tel|password)$/.test(a.type || '') ? [a.selectionStart, a.selectionEnd] : null;
    V.innerHTML = html;
    if (foco) { V.focus({ preventScroll: true }); scrollTo(0, 0); } else if (id) { const e = document.getElementById(id) || [...V.querySelectorAll('[data-f]')].find(x => x.dataset.f === id); if (e) { e.focus({ preventScroll: true }); if (sel) try { e.setSelectionRange(...sel); } catch (x) {} } }
  }
  function barra(html, cel) { const b = $('#barra'); b.hidden = !html; b.innerHTML = html || ''; b.classList.toggle('solo-cel', !!cel); document.body.classList.toggle('con-barra', !!html); document.body.classList.toggle('barra-cel', !!html && !!cel); }
  const VIVOS = ['nuevo', 'cotizado', 'aceptado', 'preparando', 'listo'], carros = () => Object.entries(ST.carritos).filter(([, c]) => c.l.length), piezasC = c => c.l.reduce((a, x) => a + x.cant, 0);
  function nav() {
    const s = R[0] || '', n = [...MIOS || [], ...MIE || []].filter(p => VIVOS.includes(p.estado)).length, c = carros().reduce((a, [, x]) => a + piezasC(x), 0), en = (...l) => l.includes(s);
    $('#nav').innerHTML = [['#/', 'inicio', 'Inicio', !s], ['#/buscar', 'buscar', 'Buscar', en('buscar', 'n')], ['#/carrito', 'bolsa', 'Carrito', en('carrito'), c, 'en el carrito'], ['#/pedidos', 'lista', 'Pedidos', en('pedidos', 'pedido', 'encargo'), n, 'en curso'], ['#/cuenta', 'yo', ST.token ? 'Cuenta' : 'Entrar', en('cuenta', 'entrar')]].map(([h, i, t, on, k, q]) => `<a href="${h}"${on ? ' aria-current="page"' : ''}>${ic(i)}<span>${t}</span>${k ? `<span class="pto" aria-label="${k} ${q}">${k > 99 ? '99+' : k}</span>` : ''}</a>`).join('');
  }
  async function ruta() {
    const [cam, par = ''] = location.hash.replace(/^#\/?/, '').split('?');
    R = cam.split('/').map(x => { try { return decodeURIComponent(x); } catch (e) { return ''; } }); const t = ++turno; clearInterval(vela); barra(''); nav(); for (const d of ['#dlg', '#visor']) if ($(d).open) $(d).close('');
    const [a, b, c, d] = R; document.title = 'Marketplace · Grow';
    try {
      if (a === 'n' && b) { const n = await negocio(b); if (t !== turno) return; document.title = n.nombre + ' · Marketplace'; return c === 'pedir' ? vPedir(n, true) : c === 'cita' ? vCita(n, true) : c === 'encargo' ? vEncargar(n, true) : c === 'p' ? vProducto(n, d, true) : vNegocio(n, true); }
      if (a === 'buscar') { Q = { ...Q0 }; for (const [k, v] of new URLSearchParams(par)) if (Object.hasOwn(Q0, k)) Q[k] = v.slice(0, 60); return await vBuscar(t); }
      if (a === 'carrito') return vCarrito(t); if (a === 'instalar') return vInstalar(true);
      if (a === 'pedidos') return await vPedidos(t, b); if (a === 'pedido' && b) return await vPedido(b, t); if (a === 'encargo' && b) return await vEncargo(b, t);
      if (a === 'cuenta') return ST.token ? await vCuenta(t) : reemplaza('#/entrar'); if (a === 'entrar') return ST.token ? reemplaza('#/cuenta') : vEntrar(true);
      return await vInicio(t);
    } catch (e) { if (t !== turno) return; if (e.fuera) { volverA = location.hash; return reemplaza('#/entrar'); } pinta(e.s === 404 ? vacio('tiendita', a === 'n' ? 'Este negocio no está disponible' : 'No lo encontramos', a === 'n' ? 'Puede que esté apagado ahora. Busca otro.' : 'Eso no está en tu cuenta.', `<a class="btn line" href="${a === 'n' ? '#/buscar' : '#/pedidos'}">${a === 'n' ? 'Ver negocios' : 'Mis pedidos'}</a>`) : fallo(e), true); }
  }
  async function negocio(c, ya) { c = c.toUpperCase(); const v = NEG[c]; if (v && !ya && Date.now() - v.t < 60000) return v.n; if (!v) pinta(`<div class="esq-n" role="status" aria-label="Cargando"><i></i><i></i><i></i></div>${esq(8)}`); const n = await api('/market/negocio?c=' + encodeURIComponent(c)); NEG[c] = { n, t: Date.now() }; limpiaCarrito(n); return n; }

  /* ---------- Instalar como app ---------- */
  let INST = null, yaEsta = false; const KI = 'grow_market_sininstalar', UA = navigator.userAgent, movil = matchMedia('(pointer:coarse)').matches;
  const enApp = () => ['standalone', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia(`(display-mode:${m})`).matches) || navigator.standalone === true;
  const esIOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ofrece = () => !enApp() && !yaEsta, repinta = () => { if (R[0] === 'instalar') vInstalar(); else $('#ins')?.replaceWith(...insNodo()); };
  const insHtml = () => { let no = false; try { no = !!localStorage.getItem(KI); } catch (e) {} return !ofrece() || no ? '' : `<div class="ins" id="ins"><img src="iconos/marketplace-192.png" alt="" width="56" height="56"><span><b>Instala el Marketplace</b><small>Ábrelo con un toque, como cualquier app.</small></span><button type="button" class="btn sm" data-a="instalar">Instalar</button><button type="button" class="ins-x" data-a="noinst" aria-label="Quitar este aviso">${ic('x')}</button></div>`; };
  const insNodo = () => { const t = document.createElement('template'); t.innerHTML = insHtml(); return [...t.content.children]; };
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); INST = ev; yaEsta = false; if (R[0] === 'instalar') vInstalar(); });
  addEventListener('appinstalled', () => { INST = null; yaEsta = true; toast('¡Listo! Ya tienes el Marketplace instalado'); repinta(); });
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(l => { if (l.length && !INST) { yaEsta = true; repinta(); } }).catch(() => {});
  async function instalar(b) {
    if (!INST) return R[0] === 'instalar' ? vInstalar() : ir('#/instalar'); const x = INST; INST = null; b.disabled = true;
    try { await x.prompt(); const r = await x.userChoice; if (r.outcome === 'accepted') toast('Instalando…'); } catch (e) {} b.disabled = false; if (R[0] === 'instalar') vInstalar();
  }
  function vInstalar(foco) {
    const paso = (i, t) => `<li><span>${ic(i)}</span><p>${t}</p></li>`, edge = /Edg\//.test(UA), saf = /Safari\//.test(UA) && !/Chrom|Edg/.test(UA);
    const c = enApp() || yaEsta ? `<div class="ins-ok">${ic('check')}<p><b>Ya la tienes instalada.</b> Búscala ${movil ? 'en tu pantalla de inicio' : 'en el menú Inicio o en el escritorio'}.</p></div><a class="btn todo campo" href="#/">Ir al inicio</a>`
      : INST ? '<button class="btn todo campo" data-a="instalar">Instalar ahora</button>'
      : `<ol class="pasos-i">${esIOS ? paso('subir', 'Toca <b>Compartir</b> en Safari.') + paso('cuadro', 'Baja y toca <b>Agregar a pantalla de inicio</b>.') + paso('check', 'Toca <b>Agregar</b>.')
        : movil ? paso('puntos', 'Toca el menú <b>⋮</b> de Chrome, arriba a la derecha.') + paso('cuadro', 'Toca <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.') + paso('check', 'Toca <b>Instalar</b>.')
        : /Firefox\//.test(UA) ? paso('buscar', 'Firefox no instala apps. Abre esta página en <b>Chrome</b> o <b>Edge</b>.') + paso('bajar', 'Toca <b>Instalar</b> en la barra de direcciones, a la derecha.')
        : saf ? paso('lista', 'En la barra de la Mac, abre <b>Archivo</b>.') + paso('cuadro', 'Toca <b>Agregar al Dock</b>.') + paso('check', 'Toca <b>Agregar</b>.')
        : paso('bajar', `Toca <b>${edge ? 'Aplicación disponible' : 'Instalar'}</b> en la barra de direcciones, a la derecha.`) + paso('puntos', edge ? 'Si no sale: menú <b>⋯</b>, <b>Aplicaciones</b>, <b>Instalar este sitio como aplicación</b>.' : 'Si no sale: menú <b>⋮</b>, <b>Transmitir, guardar y compartir</b>, <b>Instalar página como app</b>.') + paso('check', 'Toca <b>Instalar</b>.')}</ol>${movil ? `<p class="chico gris campo">Si lo abriste desde WhatsApp o Instagram, primero ábrelo en ${esIOS ? 'Safari' : 'Chrome'}.</p>` : ''}`;
    pinta(`<div class="est ins-p"><img src="iconos/marketplace-192.png" alt="" width="96" height="96"><h1>Instala el Marketplace</h1><p class="gris">Queda en ${movil ? 'tu pantalla de inicio' : 'tu computadora'} y se abre en su propia ventana. Es gratis y se actualiza sola.</p>${c}</div>`, foco);
  }

  /* ---------- Inicio ---------- */
  const url = o => { const p = new URLSearchParams(); for (const [k, v] of Object.entries({ ...Q0, ...o })) if (v && v !== Q0[k]) p.set(k, v); return '#/buscar' + (p.size ? '?' + p : ''); };
  /* Qué ofrece y a dónde lleva su botón */
  const loQueDa = n => [vende(n) && n.domicilio && ['carro', 'Entrega' + (n.envio ? ' ' + plata(n.envio, n) : ' sin costo')], vende(n) && n.recoger && ['bolsa', 'Recogida'], (n.encargos || n.medida) && ['lapiz', 'Encargos'], n.citas && ['cal', 'Citas']].filter(Boolean);
  const botonN = n => vende(n) ? [n.cat === 'comida' ? 'Ver menú' : 'Ver productos', ''] : n.citas ? ['Agendar cita', '/cita'] : n.medida ? ['Hacer un encargo', '/encargo'] : ['Ver negocio', ''];
  function tarN(n) {
    const h = `#/n/${esc(n.c)}`, [t, a] = botonN(n);
    return `<li class="tn c-${n.cat}"><div class="tn-f">${portada(n, 'tn-p')}${logo(n)}</div><div class="tn-t"><h3><a class="todo-a" href="${h}">${esc(n.nombre)}</a></h3><p class="tn-c">${UNO[n.cat]}</p>${lugar(n) ? `<p class="tn-l">${ic('pin')}${esc(lugar(n))}</p>` : ''}<p class="est-l">${abierto(n)}</p><ul class="da" aria-label="Ofrece">${loQueDa(n).map(([i, x]) => `<li>${ic(i)}${x}</li>`).join('')}</ul>${n.halla && n.halla.length ? `<p class="halla">Tiene: ${n.halla.map(esc).join(', ')}</p>` : ''}<a class="btn sm" href="${h}${a}" aria-label="${t}: ${esc(n.nombre)}">${t}</a></div></li>`;
  }
  /* Una sola tarjeta de producto o servicio para el inicio, la búsqueda y cada negocio */
  const CARTAS = new Map(), deBusca = p => ({ c: p.neg.c, m: p.neg, id: p.id, n: p.n, cat: p.cat, desc: p.desc, precio: p.precio, fs: [p.chica, p.foto].filter(Boolean).map(f => foto(p.neg.c, f.id, f.v)), serv: p.serv, dur: p.dur, agotado: p.agotado, elige: p.elige, de: p.neg.nombre });
  const deNeg = (n, p, serv) => ({ c: n.c, m: n, id: p.id, n: p.n, cat: p.cat, desc: p.desc || p.detalle, precio: p.precio, fs: fotosP(n.c, p), serv, dur: p.dur, agotado: p.agotado, elige: !serv && !!(p.ops.length || p.ext.length) });
  const enCarro = x => (ST.carritos[x.c]?.l || []).filter(l => l.id === x.id).reduce((a, l) => a + l.cant, 0);
  function botonP(x) {
    const k = enCarro(x), y = esc(x.c + '|' + x.id), h = `#/n/${esc(x.c)}/p/${encodeURIComponent(x.id)}`;
    return x.serv ? `<button type="button" class="btn sm" data-a="agendar" data-c="${esc(x.c)}" data-id="${esc(x.id)}" aria-label="Agendar ${esc(x.n)}">Agendar</button>` : x.agotado ? '<button type="button" class="btn sm" disabled>Agotado</button>' : x.elige ? `<a class="btn sm" href="${h}" aria-label="Agregar ${esc(x.n)}: elige las opciones">Agregar${k ? ` <span class="pto">${k}</span>` : ''}</a>` : k ? cant(k, 'cantr', y, x.n) : `<button type="button" class="btn sm" data-a="cantr" data-k="${y}" data-d="1" data-f="+${y}" aria-label="Agregar ${esc(x.n)}">Agregar</button>`;
  }
  function tarjeta(x) {
    CARTAS.set(x.c + '|' + x.id, x); const cat = x.m.cat;
    return `<li class="tp c-${cat}${x.agotado ? ' no' : ''}" data-t="${esc(x.c + '|' + x.id)}"><div class="tp-f">${im(cat, x.fs, '', '', { fin: referencia(cat, x), ref: 1 })}${x.agotado ? '<span class="agot-t">Agotado</span>' : ''}</div><div class="tp-t"><h3><a class="todo-a" href="#/n/${esc(x.c)}/p/${encodeURIComponent(x.id)}">${esc(x.n)}</a></h3>${x.de ? `<p class="tp-n">${esc(x.de)}</p>` : ''}${x.desc ? `<p class="tp-d">${esc(corta(x.desc))}</p>` : ''}<p class="tp-m">${x.serv ? ic('reloj') + dura(x.dur) : x.agotado ? '<span class="ab no">Agotado</span>' : '<span class="ab">Disponible</span>'}</p><p class="tp-p num">${plata(x.precio, x.m)}</p><div class="tp-b">${botonP(x)}</div></div></li>`;
  }
  const tarP = p => tarjeta(deBusca(p));
  const sec = (t, h, mas = '') => `<section class="sec"><div class="sec-h"><h2>${t}</h2>${mas ? `<a href="${mas}">Ver todo</a>` : ''}</div>${h}</section>`;
  const ACC = [['Comprar', 'Ropa, herramientas y más', 'bolsa', { ver: 'productos', ofrece: 'pedidos' }, 'tienda'], ['Pedir comida', 'De los restaurantes cerca', 'comida', { cat: 'comida' }, 'comida'], ['Encargos', 'Pide algo hecho para ti', 'lapiz', { ofrece: 'medida' }, 'spa'], ['Agendar cita', 'Barbería, salón y más', 'cal', { ofrece: 'citas' }, 'barberia']];
  const buscador = v => `<form class="buscar" id="fq" role="search">${ic('buscar')}<input class="in" id="q" type="search" enterkeyhint="search" autocomplete="off" maxlength="60" placeholder="¿Qué buscas hoy?" aria-label="Buscar negocio, producto o servicio" value="${esc(v)}"><button class="btn">Buscar</button></form>`;
  let INI = null;
  async function vInicio(t) {
    const cab = `<section class="hero"><h1>Todo lo de tu zona,<br>en un solo lugar</h1>${buscador('')}</section>`, pie = `<footer class="pie">${enApp() ? '' : '<p><a href="#/instalar">Instalar la app</a></p>'}<p>¿Tienes un negocio? <a href="../">Ponlo en el Marketplace con Grow</a></p><p>Tus datos solo los ve el negocio donde pides. <a href="../privacidad.html">Privacidad</a> · <a href="../terminos.html">Términos</a></p></footer>`;
    const acc = `<nav class="accs" aria-label="Accesos directos">${ACC.map(([a, b, i, q, c]) => `<a class="ac-d c-${c}" href="${url(q)}"><span>${ic(i)}</span><b>${a}</b><small>${b}</small></a>`).join('')}</nav>`;
    const arma = foco => {
      const { neg, pro, ser } = INI, ca = carros()[0], dest = [...neg.negocios].sort((x, y) => y.abierto - x.abierto || !!y.portada - !!x.portada).slice(0, neg.negocios.length < 8 ? 4 : 8);
      pinta(`${cab}${neg.cats.length ? `<nav class="barras" aria-label="Categorías">${neg.cats.map(c => `<a class="c-${c}" href="${url({ cat: c })}"><span class="ba">${ic(c)}</span><b>${CAT[c]}</b></a>`).join('')}</nav>` : ''}${acc}${insHtml()}
        ${ca ? `<a class="sigue" href="#/carrito">${ca[1].caras ? logo({ c: ca[0], cat: ca[1].cat, caras: ca[1].caras }) : ic('bolsa')}<span><b>Tu carrito en ${esc(ca[1].n)}</b><small>${unid(ca[1])} por pedir</small></span>${ic('der')}</a>` : ''}
        ${neg.negocios.length ? sec('Negocios destacados', `<ul class="tns">${dest.map(tarN).join('')}</ul>`, url({})) + (pro.productos.length ? sec('Para comprar', `<ul class="tps">${pro.productos.slice(0, 12).map(tarP).join('')}</ul>`, url({ ver: 'productos', ofrece: 'pedidos' })) : '') + (ser.productos.length ? sec('Reserva tu cita', `<ul class="tps">${ser.productos.slice(0, 8).map(tarP).join('')}</ul>`, url({ ver: 'productos', ofrece: 'citas' })) : '') : vacio('tiendita', 'Pronto habrá negocios aquí', 'Todavía ninguno se ha publicado. Si tienes uno, puedes ser el primero.', '<a class="btn" href="../">Poner mi negocio</a>')}${pie}`, foco);
    };
    const ya = !!INI; if (INI) arma(true); else pinta(`${cab}${esq(4, 'tn')}`, true);
    const [neg, pro, ser] = await Promise.all([api('/market/negocios'), api('/market/productos?que=productos'), api('/market/productos?que=servicios')]), nue = { neg, pro, ser }, igual = JSON.stringify(nue) === JSON.stringify(INI); INI = nue; if (t === turno && !(ya && igual)) arma();
  }

  /* ---------- Resultados ---------- */
  let tQ = 0, pagP = 0, LP = null;
  async function vBuscar(t) {
    const v = Q.ver === 'productos'; LP = null; pagP = 0;
    pinta(`<h1 class="ve">Buscar</h1>${buscador(Q.q)}<div id="fil">${filtros()}</div><div id="res" aria-live="polite">${esq(8, v ? 'tp' : 'tn')}</div>`, true); if (L) lista(); await buscar(t);
  }
  const nFil = () => ['zona', 'sector', 'abierto', 'ofrece', ...Q.ver === 'productos' ? ['min', 'max', 'orden'] : []].filter(k => Q[k]).length;
  let filAb = false;
  function filtros() {
    const cats = L ? L.cats : Q.cat ? [Q.cat] : [], zonas = L ? L.zonas : Q.zona ? [Q.zona] : [], sects = L ? L.sectores || [] : [], pr = Q.ver === 'productos', n = nFil();
    const sel = (k, t, l) => `<label class="fi"><span>${t}</span><select class="in" id="f-${k}" data-q="${k}">${l.map(([v, x]) => `<option value="${esc(v)}"${Q[k] === v ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`, b = (k, v, x, c = '') => `<button type="button" class="${c}" data-a="fil" data-k="${k}" data-v="${v}" data-f="${k}${v}" aria-pressed="${Q[k] === v}">${x}</button>`;
    return `<div class="chips" role="group" aria-label="Categoría">${b('cat', '', 'Todo')}${cats.map(c => b('cat', c, ic(c) + CAT[c], 'c-' + c)).join('')}</div>
      <div class="ver-l"><div class="seg" role="group" aria-label="Qué ver">${b('ver', 'negocios', 'Negocios')}${b('ver', 'productos', 'Productos y servicios')}</div><button type="button" class="btn line sm fil-b" data-a="masfil" data-f="masfil" aria-expanded="${filAb}">${ic('filtro')}Filtros${n ? ` (${n})` : ''}</button></div>
      <div class="filtros"${filAb ? '' : ' data-cel="cerrado"'}>${sel('zona', 'Ubicación', [['', 'Todo el país'], ...zonas.map(z => [z, z])])}${Q.zona && sects.length ? sel('sector', 'Sector', [['', 'Todos'], ...sects.map(z => [z, z])]) : ''}${sel('ofrece', 'Qué necesitas', [['', 'Todo'], ['pedidos', 'Comprar o pedir'], ['encargos', 'Pedir para otro día'], ['medida', 'Encargo a la medida'], ['citas', 'Agendar cita']])}
        ${pr ? `<fieldset class="fi pre"><legend>Precio (RD$)</legend><input class="in num" id="f-min" data-q="min" type="number" min="0" inputmode="numeric" placeholder="Desde" aria-label="Precio desde" value="${esc(Q.min)}"><input class="in num" id="f-max" data-q="max" type="number" min="0" inputmode="numeric" placeholder="Hasta" aria-label="Precio hasta" value="${esc(Q.max)}"></fieldset>${sel('orden', 'Ordenar', [['', 'Recomendados'], ['menor', 'Menor precio'], ['mayor', 'Mayor precio']])}` : ''}
        <label class="fi ab-f"><input type="checkbox" id="f-abierto" ${Q.abierto ? 'checked' : ''}><span>Abierto ahora</span></label>${n || Q.cat ? '<button type="button" class="link" data-a="limpiar">Quitar filtros</button>' : ''}</div>`;
  }
  function pideQ() { const p = new URLSearchParams(); for (const k of ['q', 'cat', 'zona', 'sector', 'abierto']) if (Q[k].trim()) p.set(k, Q[k].trim()); return p; }
  async function buscar(t = turno, mas) {
    history.replaceState(null, '', url(Q)); const n = ++tQ, p = pideQ(), pr = Q.ver === 'productos';
    try {
      if (Q.ofrece) p.set('ofrece', Q.ofrece); const pedir = [mas ? L : api('/market/negocios?' + p)];
      if (pr) { const x = pideQ(); if (Q.ofrece) x.set('que', Q.ofrece === 'citas' ? 'servicios' : 'productos'); for (const k of ['min', 'max', 'orden']) if (Q[k]) x.set(k, Q[k]); pagP = mas ? pagP + 1 : 0; x.set('pag', pagP); pedir.push(api('/market/productos?' + x)); }
      const [j, k] = await Promise.all(pedir); if (n !== tQ || t !== turno) return; L = j; if (k) LP = mas ? { ...k, productos: [...LP.productos, ...k.productos] } : k; lista();
    } catch (e) { if (n === tQ && t === turno && $('#res')) $('#res').innerHTML = fallo(e); }
  }
  function lista() {
    const f = $('#fil'), r = $('#res'); if (!r) return; const y = f.querySelector('.chips').scrollLeft, a = document.activeElement, id = f.contains(a) && (a.id || a.dataset.f);
    if (!(id && /^f-m/.test(id))) { f.innerHTML = filtros(); f.querySelector('.chips').scrollLeft = y; if (id) [...f.querySelectorAll('[id],[data-f]')].find(x => x.id === id || x.dataset.f === id)?.focus({ preventScroll: true }); }
    const nada = vacio('buscar', 'No encontramos nada', Q.q ? `No hay resultados para «${esc(Q.q)}». Prueba con otra palabra o quita los filtros.` : 'Prueba quitando algún filtro.', nFil() || Q.cat || Q.q ? '<button class="btn line" data-a="limpiar">Quitar filtros</button>' : '');
    if (Q.ver === 'productos') { r.innerHTML = !LP ? esq(8) : LP.productos.length ? `<p class="cuenta">${LP.total} ${LP.total === 1 ? 'resultado' : 'resultados'}</p><ul class="tps">${LP.productos.map(tarP).join('')}</ul>${LP.mas ? '<p class="mas-l"><button class="btn line" data-a="masr">Ver más</button></p>' : ''}` : nada; return; }
    r.innerHTML = L.negocios.length ? `<p class="cuenta">${L.negocios.length} ${L.negocios.length === 1 ? 'negocio' : 'negocios'}</p><ul class="tns">${L.negocios.map(tarN).join('')}</ul>` : nada;
  }
  const unid = c => { const n = piezasC(c); return n + (n === 1 ? ' artículo' : ' artículos'); };

  /* ---------- Un negocio ---------- */
  const car = n => ST.carritos[n.c] || (ST.carritos[n.c] = { n: n.nombre, cat: n.cat, caras: n.caras, l: [] });
  const prod = (n, id) => n.productos.find(p => p.id === id), vende = n => n.pedidos || n.encargos, clave = l => JSON.stringify([l.id, l.ops, l.ext]);
  const vale = (p, l) => p.ops.length === l.ops.length && p.ops.every((g, i) => g.v.includes(l.ops[i])) && l.ext.every(x => p.ext.some(e => e.n === x));
  const precioL = (p, l) => Math.round((p.precio + l.ext.reduce((s, x) => s + (p.ext.find(e => e.n === x)?.p || 0), 0)) * 100) / 100, detL = l => [...l.ops, ...l.ext.map(x => '+ ' + x)].join(' · ');
  /* Lo que ya no se vende, se agotó o cambió de opciones sale del carrito */
  function limpiaCarrito(n) { const c = ST.carritos[n.c]; if (!c) return; c.l = c.l.filter(l => { const p = prod(n, l.id); return p && !p.agotado && vale(p, l); }); Object.assign(c, { n: n.nombre, cat: n.cat, caras: n.caras }); if (!c.l.length) delete ST.carritos[n.c]; guardar(); }
  const subt = n => Math.round((ST.carritos[n.c]?.l || []).reduce((s, l) => { const p = prod(n, l.id); return s + (p ? l.cant * precioL(p, l) : 0); }, 0) * 100) / 100;
  function pon(n, l, d) { const c = car(n), k = clave(l), y = c.l.find(x => clave(x) === k); if (y) y.cant = Math.max(0, Math.min(99, y.cant + d)); else if (d > 0) c.l.push({ ...l, cant: Math.min(99, d) }); c.l = c.l.filter(x => x.cant); if (!c.l.length) delete ST.carritos[n.c]; if (P) P.k = ''; guardar(); nav(); }
  let bP = '', tab = '';
  const cant = (k, f, n, e) => `<span class="cant"><button type="button" class="ib" data-a="${f}" data-k="${esc(n)}" data-d="-1" data-f="-${esc(n)}" aria-label="Quitar uno de ${esc(e)}">${ic('menos')}</button><b aria-live="polite">${k}</b><button type="button" class="ib" data-a="${f}" data-k="${esc(n)}" data-d="1" data-f="+${esc(n)}" aria-label="Agregar otro de ${esc(e)}">${ic('mas')}</button></span>`;
  const abreMapa = (n, l) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([n.nombre, l].join(', '));
  const rango = h => !h.on ? 'Cerrado' : h.d === '00:00' && h.h >= '23:59' ? 'Las 24 horas' : `${hora(h.d)} – ${hora(h.h)}`, menu = n => n.cat === 'comida' ? 'Menú' : 'Productos';
  function vNegocio(n, foco) {
    if (foco) { bP = ''; tab = ''; secF = -1; } const lug = [n.direccion, lugar(n)].filter(Boolean).join(', '), hoy = n.horario[F(n.hoy || hoyRD()).getUTCDay()], hay = vende(n) || n.citas, C0 = `#/n/${esc(n.c)}`;
    const T = [vende(n) && ['cat', menu(n)], n.citas && ['cita', 'Servicios'], (n.medida || n.encargos) && ['enc', 'Encargos'], ['info', 'Información']].filter(Boolean), t = T.some(x => x[0] === tab) ? tab : T[0][0], conCita = n.citas && n.agenda.servicios.length > 0;
    const mapa = lug ? `<a class="link" href="${esc(abreMapa(n, lug))}" target="_blank" rel="noopener">Ver en el mapa</a>` : '', recibe = [n.recoger && 'Para recoger', n.domicilio && `A domicilio${n.envio ? ' por ' + plata(n.envio, n) : ' sin costo'}`].filter(Boolean).join(' · ');
    const contacto = (cls, x) => n.wa ? `<a class="btn ${cls}" href="${esc(wa(n.wa, 'Hola, te escribo desde el Marketplace de Grow.'))}" target="_blank" rel="noopener">${ic('chat')}${x}</a>` : '';
    const info = `<div class="info">${lug ? `<div>${ic('pin')}<span><b>Ubicación</b><br>${esc(lug)}<br>${mapa}</span></div>` : ''}${hay ? `<div>${ic('reloj')}<div><b>Horario</b><dl>${[1, 2, 3, 4, 5, 6, 0].map(i => `<dt>${may(DIAS[i])}</dt><dd>${rango(n.horario[i])}</dd>`).join('')}</dl></div></div>` : ''}${vende(n) ? `<div>${ic('carro')}<span><b>Cómo lo recibes</b><br>${recibe}${n.minimo ? `<br>Pedido mínimo: ${plata(n.minimo, n)}` : ''}${n.domicilio && n.cubre ? `<br>Llega a: ${esc(n.cubre)}` : ''}</span></div>` : ''}<div>${ic('bolsa')}<span><b>Pago</b><br>Pagas ${vende(n) ? 'al recibir o en el local' : 'en el local'}.</span></div>${n.wa ? `<div>${ic('chat')}<span><b>Contacto</b><br>${telV(n.wa)}</span></div>` : ''}</div>`;
    const enc = `<div class="encs">${n.medida ? `<section>${ic('lapiz')}<h2>Encargo a la medida</h2><p>Describe lo que quieres y agrega una foto si tienes. El negocio te responde con un precio y tú decides si lo aceptas.</p><a class="btn" href="${C0}/encargo">Hacer un encargo</a></section>` : ''}${n.encargos ? `<section>${ic('cal')}<h2>Pide para otro día</h2><p>Agrega lo que quieres al carrito y elige el día y la hora antes de enviar.${n.anticipo ? ` Con ${n.anticipo} horas o más de anticipación.` : ''}</p><button type="button" class="btn${n.medida ? ' line' : ''}" data-a="tab" data-v="cat">${n.cat === 'comida' ? 'Ver menú' : 'Ver productos'}</button></section>` : ''}</div>`;
    const acc = [conCita && `<a class="btn${ST.carritos[n.c] ? '' : ' solo-pc'}" href="${C0}/cita">${ic('cal')}Agendar cita</a>`, contacto('line', 'Contactar')].filter(Boolean).join('');
    pinta(`<a class="volver" href="#/buscar">${ic('izq')}Negocios</a><header class="pn c-${n.cat}">${n.portada ? `<button type="button" class="pn-f" data-a="verport" aria-label="Ver la portada en grande">${portada(n, 'pn-p', 1)}</button>` : portada(n, 'pn-p', 1)}<div class="pn-t">${logo(n)}<div class="pn-n"><h1>${esc(n.nombre)}</h1><p class="gris">${UNO[n.cat]}</p></div>${acc ? `<div class="acc">${acc}</div>` : ''}</div>${n.desc ? `<p class="pn-d">${esc(n.desc)}</p>` : ''}
      <ul class="pn-l">${hay ? `<li>${ic('reloj')}<span class="est-l">${abierto(n)}${hoy.on && (n.abierto || n.abre?.en === 0) ? `<span>Hoy: ${rango(hoy).replace('Las', 'las')}</span>` : ''}</span></li>` : ''}${lug ? `<li>${ic('pin')}<a href="${esc(abreMapa(n, lug))}" target="_blank" rel="noopener">${esc(lug)}</a></li>` : ''}${vende(n) ? `<li>${ic('carro')}<span>${recibe}</span></li>` : ''}</ul></header>
      <div class="tabs" role="tablist">${T.map(([k, x]) => `<button type="button" role="tab" data-a="tab" data-v="${k}" data-f="t${k}" aria-selected="${t === k}">${x}</button>`).join('')}</div>
      ${t === 'info' ? info : t === 'enc' ? enc : catalogo(n, t)}`, foco);
    barraCarro(n); mide();
  }
  const plano = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /* Productos o servicios por categoría. El buscador y las categorías se quedan arriba al bajar */
  const lista0 = (n, t) => t === 'cita' ? n.agenda.servicios.map(s => deNeg(n, s, true)) : n.productos.map(p => deNeg(n, p, false)), grupos = l => { const g = new Map(); for (const x of l) { const c = x.cat || 'Más'; if (!g.has(c)) g.set(c, []); g.get(c).push(x); } return g; };
  function catalogo(n, t) {
    const l = lista0(n, t), g = grupos(l), q = t === 'cita' ? 'servicios' : 'productos';
    if (!l.length) return vacio(t === 'cita' ? 'cal' : 'bolsa', `Todavía no hay ${q}`, `Este negocio aún no ha publicado sus ${q}.${n.wa ? ' Escríbele para preguntar.' : ' Vuelve pronto.'}`);
    return `<div class="fija" id="fija">${l.length > 3 ? `<div class="buscar chica">${ic('buscar')}<input class="in" id="bp" type="search" enterkeyhint="search" autocomplete="off" maxlength="60" placeholder="Buscar ${t === 'cita' ? 'un servicio' : n.cat === 'comida' ? 'en el menú' : 'un producto'}" aria-label="Buscar ${q} en este negocio" value="${esc(bP)}"></div>` : ''}${g.size > 1 ? `<div class="chips secs" role="group" aria-label="Categorías">${[...g.keys()].map((c, i) => `<button type="button" data-a="sec" data-v="${i}" aria-pressed="${!i}">${esc(c)}</button>`).join('')}</div>` : ''}</div><div id="cat" data-v="${t}">${secciones(n, t)}</div>`;
  }
  function secciones(n, t) {
    const b = plano(bP.trim()).split(/\s+/).filter(Boolean), l = lista0(n, t).filter(x => { const y = plano(x.n + ' ' + (x.cat || '') + ' ' + (x.desc || '')); return b.every(w => y.includes(w)); }), g = grupos(l);
    if (!l.length) return vacio('buscar', 'No encontramos eso aquí', `No hay nada con «${esc(bP.trim())}» en ${esc(n.nombre)}.`, '<button type="button" class="btn line" data-a="vertodo">Ver todo</button>');
    return [...g].map(([c, xs], i) => `<section class="men n${Math.min(4, xs.length)}" id="sec${i}"><h2${g.size > 1 || c !== 'Más' ? '' : ' class="ocu"'}>${esc(c)}</h2><ul class="tps">${xs.map(tarjeta).join('')}</ul></section>`).join('');
  }
  /* La categoría que se está viendo queda marcada arriba */
  const mide = () => { const f = $('#fija'); if (f) document.documentElement.style.setProperty('--fija', f.offsetHeight + 'px'); };
  let tS = 0, secF = -1;
  function sigueS() {
    tS = 0; const f = $('#fija'); if (!f) return; const r = f.getBoundingClientRect(), cab = $('.cab').offsetHeight; f.classList.toggle('peg', r.top <= cab + 1); const cs = f.querySelector('.secs'); if (!cs || cs.hidden) return;
    let k = 0, y = -Infinity; const ss = [...V.querySelectorAll('.men')]; ss.forEach((s, i) => { const a = s.getBoundingClientRect().top; if (a <= r.bottom + 40 && a > y + 4) { k = i; y = a; } }); if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2 && scrollY > 0) k = ss.length - 1; if (secF >= 0) k = secF; marcaS(cs, k);
  }
  function marcaS(cs, k) {
    const b = cs.children[k]; if (!b || b.getAttribute('aria-pressed') === 'true') return; for (const x of cs.children) x.setAttribute('aria-pressed', x === b); cs.scrollTo({ left: b.offsetLeft - (cs.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  }
  addEventListener('scroll', () => { tS ||= requestAnimationFrame(sigueS); }, { passive: true }); addEventListener('resize', mide);
  /* La que se tocó queda marcada hasta que la persona baje o suba por su cuenta */
  for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, () => { secF = -1; }, { passive: true });
  function barraCarro(n) { const c = ST.carritos[n.c], h = `#/n/${esc(n.c)}`; if (c && c.l.length) barra(`<a class="btn" href="${h}/pedir"><span>Ver carrito · ${unid(c)}</span><span class="num">${plata(subt(n), n)}</span></a>`); else barra(n.citas && n.agenda.servicios.length ? `<a class="btn c" href="${h}/cita">${ic('cal')}Agendar cita</a>` : '', true); }

  /* ---------- Fotos en grande ---------- */
  function visor(fs, i = 0, tit = '') {
    const d = $('#visor'), f = (k, n, x) => `<button type="button" class="vi-f ${k}" data-a="pasa" data-d="${n}" aria-label="${x}">${ic(k)}</button>`; if (!fs.length) return;
    d.innerHTML = `<div class="vi-h"><span id="viN" aria-live="polite"></span><button type="button" class="ib" data-a="cierrav" aria-label="Cerrar">${ic('x')}</button></div><div class="vi-c" id="viC">${fs.map(x => `<figure><img src="${esc(x.src)}" alt="${esc(x.alt || tit)}"></figure>`).join('')}</div>${fs.length > 1 ? f('izq', -1, 'Foto anterior') + f('der', 1, 'Foto siguiente') : ''}${tit ? `<p class="vi-t">${esc(tit)}</p>` : ''}`;
    d.showModal(); history.pushState({ visor: 1 }, ''); const c = $('#viC'); c.scrollLeft = c.clientWidth * i; cuentaV();
  }
  const enV = c => Math.round(c.scrollLeft / Math.max(1, c.clientWidth));
  function cuentaV() { const c = $('#viC'); if (!c) return; const k = enV(c), n = c.children.length; $('#viN').textContent = n > 1 ? `${k + 1} de ${n}` : ''; const [a, b] = $('#visor').querySelectorAll('.vi-f'); if (a) { const e = document.activeElement; a.disabled = !k; b.disabled = k >= n - 1; if (e === a && a.disabled) b.focus(); else if (e === b && b.disabled) a.focus(); } }
  const pasa = d => { const c = $('#viC'); c.scrollTo({ left: c.clientWidth * (enV(c) + d), behavior: 'smooth' }); };
  /* Atrás en el teléfono cierra la foto, no la página */
  $('#visor').addEventListener('close', () => { $('#visor').innerHTML = ''; if (history.state?.visor) history.back(); });
  document.addEventListener('keydown', ev => { if ($('#visor').open && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) { ev.preventDefault(); pasa(ev.key === 'ArrowRight' ? 1 : -1); } });
  $('#visor').addEventListener('click', ev => { if (ev.target.closest('figure') && !ev.target.closest('img')) $('#visor').close(); });
  addEventListener('popstate', () => { if ($('#visor').open) $('#visor').close(); });
  document.addEventListener('scroll', ev => { if (ev.target.id === 'viC') cuentaV(); else if (ev.target.id === 'gal') { const k = enV(ev.target), c = $('#galN'); if (c) c.textContent = `${k + 1} / ${ev.target.children.length}`; V.querySelectorAll('.gal-m button').forEach((b, i) => b.setAttribute('aria-current', i === k)); } }, true);

  /* ---------- Un producto o servicio ---------- */
  let D = null;
  function vProducto(n, id, foco) {
    const s = n.citas && n.agenda.servicios.find(x => x.id === id), p = prod(n, id) || s; if (!p) throw Object.assign(new Error('No está'), { s: 404 });
    document.title = p.n + ' · ' + n.nombre; if (foco || !D || D.id !== id) D = { id, ops: s ? [] : p.ops.map(g => g.v.length === 1 ? g.v[0] : ''), ext: [], k: 1 };
    const g = p.fotos.some(f => /:0$/.test(f.id)) || !p.foto ? p.fotos : [{ id: p.id, v: p.foto }, ...p.fotos], us = g.map(f => foto(n.c, f.id, f.v)).filter(u => !mala(u)), o = { fin: referencia(n.cat, p), ref: 1, ya: 1 }, donde = foco ? 0 : $('#gal')?.scrollLeft || 0;
    const fs = us.length ? us.map((x, i) => `<button type="button" class="gf gf-b" data-a="grande" data-v="${i}" aria-label="Ver foto ${i + 1} en grande">${im(n.cat, x, 'gf', us.length > 1 ? `${p.n}, foto ${i + 1}` : p.n, { ...o, ya: !i })}</button>`) : [im(n.cat, '', 'gf', '', o)], u = s ? p.precio : precioL(p, D);
    const tipo = s ? `Dura ${dura(p.dur)}` : p.agotado ? '<span class="ab no">Agotado</span>' : `<span class="ab">Disponible</span>`;
    pinta(`<a class="volver" href="#/n/${esc(n.c)}">${ic('izq')}${esc(n.nombre)}</a><div class="pp"><div class="gal"><div class="gal-v"><div class="gal-c" id="gal">${fs.join('')}</div>${us.length > 1 ? `<span class="gal-n num" id="galN" aria-hidden="true">1 / ${us.length}</span>` : ''}</div>${us.length > 1 ? `<div class="gal-m" role="group" aria-label="Fotos">${us.map((x, i) => `<button type="button" data-a="gal" data-v="${i}" aria-label="Ver foto ${i + 1}" aria-current="${!i}">${im(n.cat, x)}</button>`).join('')}</div>` : ''}</div>
      <div class="pp-t"><p class="chico gris">${esc(p.cat || UNO[n.cat])}</p><h1>${esc(p.n)}</h1><p class="pp-p num">${plata(p.precio, n)}</p><p class="est-l">${tipo}${!s && !n.abierto ? abierto(n) : ''}</p>${p.desc ? `<p class="pp-d">${esc(p.desc)}</p>` : ''}${!s && p.detalle && !p.ops.length ? `<p class="chico gris">${esc(p.detalle)}</p>` : ''}
      ${s ? '' : p.ops.map((o, i) => `<fieldset class="ops" id="op${i}"><legend>${esc(o.n)}${D.ops[i] ? `: <b>${esc(D.ops[i])}</b>` : ''}</legend><div>${o.v.map((v, k) => `<label><input type="radio" name="op${i}" id="op${i}-${k}" value="${esc(v)}" ${D.ops[i] === v ? 'checked' : ''}><span>${esc(v)}</span></label>`).join('')}</div></fieldset>`).join('') + (p.ext.length ? `<fieldset class="op blo"><legend>Extras <small>(opcional)</small></legend>${p.ext.map((e, k) => `<label><input type="checkbox" name="ext" id="ex${k}" value="${esc(e.n)}" ${D.ext.includes(e.n) ? 'checked' : ''}><span>${esc(e.n)}</span><b>${e.p ? '+' + plata(e.p, n) : 'Gratis'}</b></label>`).join('')}</fieldset>` : '')}
      ${s || p.agotado ? '' : `<div class="cuan"><b>Cantidad</b>${cant(D.k, 'cantd', '', p.n)}</div>`}<div class="err" id="err" role="alert"></div>
      <a class="de" href="#/n/${esc(n.c)}">${logo(n)}<span><b>${esc(n.nombre)}</b><small>${lugar(n) ? esc(lugar(n)) : UNO[n.cat]}</small></span>${ic('der')}</a></div></div>`, foco); if (donde) $('#gal').scrollLeft = donde;
    barra(s ? `<button class="btn c" data-a="agendar" data-id="${esc(id)}">${ic('cal')}Agendar cita</button>` : p.agotado ? '<button class="btn c" disabled>Agotado</button>' : `<button class="btn" data-a="agrega"><span>Agregar al carrito</span><span class="num">${plata(u * D.k, n)}</span></button>`);
  }
  function agrega() {
    const n = deN(), p = prod(n, D.id), i = p.ops.findIndex((o, k) => !D.ops[k]);
    if (i >= 0) { $('#err').textContent = `Elige ${p.ops[i].n.toLowerCase()}.`; $('#op' + i).scrollIntoView({ block: 'center', behavior: 'smooth' }); return $(`#op${i} input`).focus({ preventScroll: true }); }
    pon(n, { id: D.id, ops: [...D.ops], ext: p.ext.map(e => e.n).filter(x => D.ext.includes(x)) }, D.k); toast('Agregado al carrito'); ir('#/n/' + n.c);
  }

  /* ---------- Carrito y pedido ---------- */
  function vCarrito(t) {
    const l = carros(); pinta(`<div class="est"><h1>Tu carrito</h1>${l.length ? `<p class="gris">${l.length > 1 ? 'Cada negocio recibe su propio pedido.' : 'Revisa y elige cómo lo recibes.'}</p><div class="blo">${l.map(([c, x]) => `<div class="ped con-l">${logo({ c, cat: x.cat, caras: x.caras })}<div><b>${esc(x.n)}</b><p class="chico gris">${unid(x)}</p></div><button type="button" class="link" data-a="vacia" data-id="${esc(c)}" aria-label="Vaciar el carrito de ${esc(x.n)}">Vaciar</button><a class="btn sm" href="#/n/${esc(c)}/pedir">Continuar</a></div>`).join('')}</div>` : vacio('bolsa', 'Tu carrito está vacío', 'Agrega algo que te guste y aparece aquí.', `<a class="btn" href="${url({ ver: 'productos', ofrece: 'pedidos' })}">Ver productos</a>`)}</div>`, true);
    /* Lo que se agregó desde la búsqueda todavía no sabe el logo de su negocio */
    const faltan = l.filter(([, x]) => !x.caras); if (faltan.length) Promise.all(faltan.map(([c]) => api('/market/negocio?c=' + encodeURIComponent(c)).then(n => { NEG[c] = { n, t: Date.now() }; limpiaCarrito(n); }).catch(() => { if (ST.carritos[c]) ST.carritos[c].caras = []; }))).then(() => { if (R[0] === 'carrito' && turno === t) { nav(); vCarrito(t); } });
  }
  const cabN = (n, t) => `<a class="volver" href="#/n/${esc(n.c)}">${ic('izq')}Volver</a><div class="cab-n">${logo(n)}<div><h1>${t}</h1><p class="gris">${esc(n.nombre)}</p></div></div>`;
  let P = null;
  const cierraH = (n, f) => { const x = n.horario[F(f).getUTCDay()]; if (!x.on) return null; const m = h => { const [a, b] = h.split(':'); return a * 60 + +b; }, a = m(x.d), b = m(x.h); return [a, b > a ? b : 1439]; };
  function horasEnc(n, f) { const t = cierraH(n, f); if (!t) return []; const min = Date.now() + Math.max(n.anticipo, 1) * 36e5, r = []; for (let m = Math.ceil(t[0] / 30) * 30; m <= t[1]; m += 30) if (Date.parse(f + 'T00:00:00-04:00') + m * 6e4 >= min) r.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); return r; }
  const diasEnc = n => { const r = []; for (let i = 0; i < 45 && r.length < 30; i++) { const f = sumaD(hoyRD(), i); if (horasEnc(n, f).length) r.push(f); } return r; };
  function vPedir(n, foco) {
    const c = ST.carritos[n.c]; if (!c || !c.l.length) { barra(''); return pinta(`<a class="volver" href="#/n/${esc(n.c)}">${ic('izq')}${esc(n.nombre)}</a>${vacio('bolsa', 'Tu carrito está vacío', 'Agrega lo que quieres pedir.', `<a class="btn" href="#/n/${esc(n.c)}">Ver catálogo</a>`)}`, foco); }
    if (!P || P.c !== n.c) P = { c: n.c, tipo: '', entrega: n.recoger ? 'recoger' : 'domicilio', dir: ST.cuenta?.direccion || '', ref: ST.cuenta?.referencia || '', ubi: ST.cuenta?.ubicacion || null, nota: '', fecha: '', hora: '', k: '' };
    if (!P.dir && ST.cuenta) { P.dir = ST.cuenta.direccion || ''; P.ref = P.ref || ST.cuenta.referencia || ''; P.ubi = P.ubi || ST.cuenta.ubicacion || null; }
    const ya = n.pedidos && n.abierto; if (!P.tipo || (P.tipo === 'pedido' && !ya) || (P.tipo === 'encargo' && !n.encargos)) P.tipo = ya ? 'pedido' : n.encargos ? 'encargo' : 'pedido'; if (!n[P.entrega]) P.entrega = n.recoger ? 'recoger' : 'domicilio';
    const enc = P.tipo === 'encargo', dias = enc ? diasEnc(n) : []; if (enc && !dias.includes(P.fecha)) { P.fecha = dias[0] || ''; P.hora = ''; } const hs = enc && P.fecha ? horasEnc(n, P.fecha) : []; if (enc && !hs.includes(P.hora)) P.hora = hs[0] || '';
    const dom = P.entrega === 'domicilio', sub = subt(n), env = dom ? n.envio : 0, tot = sub + env, falta = n.minimo - sub, no = !ya && !n.encargos;
    const op = (g, v, t, s, dis) => `<label><input type="radio" name="${g}" value="${v}" id="${g}-${v}" ${P[g] === v ? 'checked' : ''} ${dis ? 'disabled' : ''}><span>${t}${s ? `<small>${s}</small>` : ''}</span></label>`;
    pinta(`<div class="est">${cabN(n, 'Tu pedido')}
      <div class="lins">${c.l.map(l => { const p = prod(n, l.id), k = clave(l); return `<div class="prod">${mini(n, p)}<span><b>${esc(p.n)}</b>${detL(l) ? `<small>${esc(detL(l))}</small>` : ''}<span class="pr num">${plata(precioL(p, l) * l.cant, n)}</span></span>${cant(l.cant, 'cantl', k, p.n)}</div>`; }).join('')}</div>
      ${n.pedidos && n.encargos ? `<fieldset class="op blo"><legend>¿Para cuándo?</legend>${op('tipo', 'pedido', 'Ahora', ya ? '' : 'El negocio está cerrado', !ya)}${op('tipo', 'encargo', 'Para otro día', n.anticipo ? `Con ${n.anticipo} horas o más de anticipación` : '')}</fieldset>` : ''}
      ${enc ? dias.length ? `<div class="dos campo"><div><label class="eti" for="p-fecha">Día</label><select class="in" id="p-fecha">${dias.map(f => `<option value="${f}"${f === P.fecha ? ' selected' : ''}>${fechaL(f)}</option>`).join('')}</select></div><div><label class="eti" for="p-hora">Hora</label><select class="in" id="p-hora">${hs.map(h => `<option value="${h}"${h === P.hora ? ' selected' : ''}>${hora(h)}</option>`).join('')}</select></div></div>` : '<p class="nada campo">Este negocio no tiene días abiertos próximamente.</p>' : ''}
      <fieldset class="op blo"><legend>¿Cómo lo recibes?</legend>${n.recoger ? op('entrega', 'recoger', 'Lo recojo', esc(n.direccion || lugar(n))) : ''}${n.domicilio ? op('entrega', 'domicilio', 'A domicilio', `${n.envio ? 'Envío ' + plata(n.envio, n) : 'Envío sin costo'}${n.cubre ? ' · ' + esc(n.cubre) : ''}`) : ''}</fieldset>
      ${dom ? `<div class="campo"><label for="p-dir">Dirección</label><input class="in" id="p-dir" maxlength="200" autocomplete="street-address" placeholder="Calle, número y sector" value="${esc(P.dir)}"></div><div class="campo"><label for="p-ref">Referencia <span>(opcional)</span></label><input class="in" id="p-ref" maxlength="150" placeholder="Ej.: portón negro, al lado del colmado" value="${esc(P.ref)}"></div><div class="acc">${P.ubi ? `<span class="sello ok">Ubicación agregada</span><button type="button" class="link" data-a="sinubi">Quitar</button>` : `<button type="button" class="btn line sm" data-a="ubi">${ic('pin')}Agregar mi ubicación</button>`}</div>` : ''}
      <div class="campo"><label for="p-nota">${n.cat === 'comida' ? 'Nota para la cocina' : 'Nota para el negocio'} <span>(opcional)</span></label><textarea class="in" id="p-nota" rows="2" maxlength="300" placeholder="${n.cat === 'comida' ? 'Ej.: sin cebolla, salsa aparte' : ''}">${esc(P.nota)}</textarea></div>
      <dl class="tot"><div><dt>Productos</dt><dd>${plata(sub, n)}</dd></div>${dom ? `<div><dt>Envío</dt><dd>${env ? plata(env, n) : 'Sin costo'}</dd></div>` : ''}<div class="t"><dt>Total</dt><dd>${plata(tot, n)}</dd></div></dl>
      <p class="chico gris campo">Pagas ${dom ? 'al recibir' : 'en el negocio'}. ${esc(n.nombre)} recibe tu nombre, tu teléfono${dom ? ', tu dirección' : ''} y tu pedido, nada más.</p>
      <div class="err" id="err" role="alert">${no ? 'El negocio está cerrado ahora. Vuelve cuando abra.' : falta > 0 ? `El pedido mínimo es de ${plata(n.minimo, n)}. Te faltan ${plata(falta, n)}.` : ''}</div></div>`, foco);
    barra(`<button class="btn" data-a="pedir" ${no || falta > 0 || (enc && !P.hora) ? 'disabled' : ''}><span>${no ? 'Cerrado ahora' : falta > 0 ? 'Pedido mínimo: ' + plata(n.minimo, n) : ST.token ? 'Enviar pedido' : 'Entrar y enviar'}</span><span class="num">${plata(tot, n)}</span></button>`);
  }
  async function pedir(b) {
    const n = NEG[P.c].n, dom = P.entrega === 'domicilio', err = (m, id) => { $('#err').textContent = m; const e = id && $(id); if (e) { e.setAttribute('aria-invalid', 'true'); e.focus(); } else $('#err').scrollIntoView({ block: 'center' }); };
    if (dom && P.dir.trim().length < 5) return err('Escribe la dirección de entrega.', '#p-dir');
    if (!ST.token) { volverA = location.hash; return ir('#/entrar'); }
    b.disabled = true; P.k = P.k || rnd(12); const items = ST.carritos[n.c].l;
    try {
      const j = await api('/market/pedir', { c: n.c, k: P.k, tipo: P.tipo, para: P.tipo === 'encargo' ? { fecha: P.fecha, hora: P.hora } : undefined, entrega: P.entrega, ...dom ? { direccion: P.dir.trim(), referencia: P.ref.trim(), ubicacion: P.ubi } : {}, nota: P.nota.trim(), items, total: Math.round((subt(n) + (dom ? n.envio : 0)) * 100) / 100 });
      delete ST.carritos[n.c]; if (dom && ST.cuenta && !ST.cuenta.direccion) { ST.cuenta.direccion = P.dir.trim(); ST.cuenta.referencia = P.ref.trim(); api('/cuenta/datos', { nombre: ST.cuenta.nombre, direccion: P.dir.trim(), referencia: P.ref.trim() }).catch(() => {}); } guardar(); P = null; MIOS = null; toast('Enviado. Te avisamos cuando respondan.'); history.replaceState(null, '', '#/n/' + n.c); ir('#/pedido/' + j.pedido.id);
    } catch (e) {
      if (e.fuera) { volverA = location.hash; return ir('#/entrar'); } b.disabled = false; if (!e.red) P.k = '';
      if (e.quitar && ST.carritos[n.c]) { ST.carritos[n.c].l = ST.carritos[n.c].l.filter(x => x.id !== e.quitar); guardar(); } if (e.quitar || e.precios || e.cerrado || e.s === 409) { try { vPedir(await negocio(n.c, true)); } catch (x) { return ruta(); } } err(e.message);
    }
  }

  /* ---------- Citas ---------- */
  let C = null;
  const selC = n => n.agenda.servicios.filter(s => C.s.includes(s.id)), cerr = (n, f) => f < hoyRD() || f > n.agenda.hasta || (n.agenda.cerrados[C.e] || []).includes(f);
  function vCita(n, foco) {
    if (!n.citas) return reemplaza('#/n/' + n.c); if (!C || C.c !== n.c) C = { c: n.c, s: [], e: 'any', f: '', h: '', nota: '', mes: hoyRD().slice(0, 7), H: null, k: '' };
    const s = selC(n), tot = s.reduce((a, x) => a + x.precio, 0), d1 = F(C.mes + '-01'), ult = new Date(Date.UTC(d1.getUTCFullYear(), d1.getUTCMonth() + 1, 0)).getUTCDate();
    pinta(`<div class="est">${cabN(n, 'Agendar cita')}
      <fieldset class="op blo"><legend>¿Qué te vas a hacer?</legend>${n.agenda.servicios.map((x, i) => `<label><input type="checkbox" name="serv" id="s${i}" value="${esc(x.id)}" ${C.s.includes(x.id) ? 'checked' : ''}>${mini(n, x)}<span class="op-t">${esc(x.n)}<small>${dura(x.dur)}</small></span><b>${plata(x.precio, n)}</b></label>`).join('')}</fieldset>
      ${n.agenda.empleados.length > 1 ? `<div class="blo"><h2>¿Con quién?</h2><div class="chips v" role="group" aria-label="Con quién">${[{ id: 'any', nombre: 'Cualquiera' }, ...n.agenda.empleados].map(e => `<button type="button" data-a="emp" data-v="${esc(e.id)}" data-f="e${esc(e.id)}" aria-pressed="${C.e === e.id}">${esc(e.nombre)}</button>`).join('')}</div></div>` : ''}
      <div class="blo"><h2>¿Qué día?</h2><div class="mes"><button type="button" class="ib" data-a="mes" data-d="-1" data-f="m-" aria-label="Mes anterior" ${C.mes <= hoyRD().slice(0, 7) ? 'disabled' : ''}>${ic('izq')}</button><b>${may(d1.toLocaleDateString('es-DO', { month: 'long', year: 'numeric', timeZone: 'UTC' }))}</b><button type="button" class="ib" data-a="mes" data-d="1" data-f="m+" aria-label="Mes siguiente" ${C.mes >= n.agenda.hasta.slice(0, 7) ? 'disabled' : ''}>${ic('der')}</button></div>
        <div class="cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span aria-hidden="true">${x}</span>`).join('')}${'<i></i>'.repeat((d1.getUTCDay() + 6) % 7)}${Array.from({ length: ult }, (_, i) => { const f = C.mes + '-' + String(i + 1).padStart(2, '0'); return `<button type="button" data-a="dia" data-v="${f}" data-f="d${f}" aria-label="${fechaL(f)}" aria-pressed="${C.f === f}" ${cerr(n, f) ? 'disabled' : ''}>${i + 1}</button>`; }).join('')}</div></div>
      <div class="blo" id="horas"><h2>¿A qué hora?</h2>${!s.length ? '<p class="nada">Primero elige un servicio.</p>' : !C.f ? '<p class="nada">Elige un día.</p>' : !C.H ? '<p class="nada" role="status">Buscando horas libres…</p>' : C.H.e ? `<p class="nada">${esc(C.H.e)}</p>` : C.H.l.length ? `<div class="hg">${[...C.H.l, ...C.H.o].sort().map(h => C.H.o.includes(h) ? `<button type="button" disabled aria-label="${hora(h)}, ocupada"><s>${hora(h)}</s><small>Ocupada</small></button>` : `<button type="button" data-a="hora" data-v="${h}" data-f="h${h}" aria-pressed="${C.h === h}">${hora(h)}</button>`).join('')}</div>` : '<p class="nada">No quedan horas libres ese día. Prueba con otro.</p>'}</div>
      <div class="campo"><label for="c-nota">Nota <span>(opcional)</span></label><textarea class="in" id="c-nota" rows="2" maxlength="300">${esc(C.nota)}</textarea></div>
      ${s.length ? `<dl class="tot">${s.map(x => `<div><dt>${esc(x.n)}</dt><dd>${plata(x.precio, n)}</dd></div>`).join('')}${C.f && C.h ? `<div class="c"><dt>Cuándo</dt><dd>${cuando({ fecha: C.f, hora: C.h })}</dd></div>` : ''}<div class="t"><dt>Total</dt><dd>${plata(tot, n)}</dd></div></dl>` : ''}
      <p class="chico gris campo">Pagas en el negocio. Puedes cancelar hasta ${n.agenda.cancelarH} horas antes. ${esc(n.nombre)} recibe tu nombre, tu teléfono y tu cita, nada más.</p><div class="err" id="err" role="alert"></div></div>`, foco);
    barra(`<button class="btn" data-a="citar" ${s.length && C.f && C.h ? '' : 'disabled'}><span>${ST.token ? 'Agendar cita' : 'Entrar y agendar'}</span><span class="num">${plata(tot, n)}</span></button>`);
    if (s.length && C.f && !C.H) horas(n);
  }
  let tH = 0;
  async function horas(n) { const t = ++tH; let H; try { const j = await api(`/market/horas?c=${n.c}&fecha=${C.f}&servicios=${C.s.map(encodeURIComponent).join(',')}&empleado=${encodeURIComponent(C.e)}`); H = { l: j.horas, o: j.ocupadas || [] }; } catch (e) { H = { e: e.message, l: [], o: [] }; } if (t !== tH || !C) return; C.H = H; if (!H.l.includes(C.h)) C.h = ''; if (R[2] === 'cita') vCita(n); }
  async function citar(b) {
    const n = NEG[C.c].n; if (!ST.token) { volverA = location.hash; return ir('#/entrar'); } b.disabled = true; C.k = C.k || rnd(12);
    try { const j = await api('/market/cita', { c: n.c, k: C.k, servicios: C.s, empleado: C.e, fecha: C.f, hora: C.h, nota: C.nota.trim() }); C = null; MIOS = null; toast('Enviada. Tu hora quedó apartada.'); history.replaceState(null, '', '#/n/' + n.c); ir('#/pedido/' + j.pedido.id); }
    catch (e) { if (e.fuera) { volverA = location.hash; return ir('#/entrar'); } if (!e.red) C.k = ''; b.disabled = false; if (e.ocupada) { C.h = ''; C.H = null; vCita(n); } $('#err').textContent = e.message; $('#err').scrollIntoView({ block: 'center' }); }
  }

  /* ---------- Encargo a la medida ---------- */
  let G = null;
  function vEncargar(n, foco) {
    if (!n.medida) return reemplaza('#/n/' + n.c); if (!G || G.c !== n.c) G = { c: n.c, desc: '', foto: '', fecha: '', pre: '', k: '' };
    pinta(`<div class="est">${cabN(n, 'Hacer un encargo')}<p class="gris campo">Cuéntale a ${esc(n.nombre)} lo que quieres. Te responde con un precio y tú decides si lo aceptas.</p>
      <div class="campo"><label for="g-desc">¿Qué necesitas?</label><textarea class="in" id="g-desc" rows="5" maxlength="1000" placeholder="Medidas, colores, cantidad, para qué ocasión…">${esc(G.desc)}</textarea></div>
      <div class="campo"><span class="eti" id="g-fl">Foto de referencia <span class="op-l">(opcional)</span></span>${G.foto ? `<div class="ref"><img src="${G.foto}" alt="Tu foto de referencia"><button type="button" class="btn line sm" data-a="sinfoto">Quitar foto</button></div>` : `<label class="sube">${ic('foto')}<span>Agregar una foto</span><input type="file" id="g-foto" accept="image/*" aria-labelledby="g-fl"></label>`}</div>
      <div class="dos"><div class="campo"><label for="g-fecha">¿Para cuándo?</label><input class="in" id="g-fecha" type="date" min="${hoyRD()}" max="${sumaD(hoyRD(), 365)}" value="${G.fecha}"></div><div class="campo"><label for="g-pre">Presupuesto <span>(opcional)</span></label><input class="in num" id="g-pre" type="number" min="0" inputmode="numeric" placeholder="RD$" value="${esc(G.pre)}"></div></div>
      <p class="chico gris campo">Pedir el precio es gratis y no te compromete. ${esc(n.nombre)} recibe tu nombre, tu teléfono y este encargo, nada más.</p><div class="err" id="err" role="alert"></div></div>`, foco);
    barra(`<button class="btn c" data-a="encargar">${ST.token ? 'Enviar y pedir precio' : 'Entrar y enviar'}</button>`);
  }
  /* La foto se achica en el teléfono antes de mandarla; así también pierde la ubicación que traiga dentro */
  async function reduce(f, lado = 1000, tope = 42e4) {
    if (!/^image\//.test(f.type) || f.size > 3e7) throw new Error('Esa foto no se puede usar. Prueba con otra.');
    const i = new Image(); i.src = await new Promise((s, n) => { const r = new FileReader(); r.onload = () => s(r.result); r.onerror = n; r.readAsDataURL(f); }); try { await i.decode(); } catch (e) { throw new Error('Esa foto no se pudo abrir. Prueba con otra.'); }
    for (let l = lado, q = .82; ; l *= .8, q -= .05) { const z = Math.min(1, l / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * z)); c.height = Math.max(1, Math.round(i.naturalHeight * z)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); if (d.length < tope || l < 300) return d; }
  }
  async function encargar(b) {
    if (G.desc.trim().length < 10) return errE('Cuéntale al negocio qué necesitas, con un poco más de detalle.', '#g-desc'); if (!G.fecha || G.fecha < hoyRD()) return errE('Elige para cuándo lo quieres.', '#g-fecha');
    if (!ST.token) { volverA = location.hash; return ir('#/entrar'); } b.disabled = true; G.k = G.k || rnd(12);
    try { const j = await api('/market/encargo', { c: G.c, k: G.k, desc: G.desc.trim(), fecha: G.fecha, presupuesto: +G.pre || 0, foto: G.foto }), c = G.c; G = null; MIE = null; toast('Enviado. Te avisamos cuando tenga precio.'); history.replaceState(null, '', '#/n/' + c); ir('#/encargo/' + j.encargo.id); }
    catch (e) { if (e.fuera) { volverA = location.hash; return ir('#/entrar'); } if (!e.red) G.k = ''; b.disabled = false; errE(e.message, e.campo ? '#g-' + e.campo : ''); }
  }
  async function vEncargo(id, t) {
    if (!ST.token) { volverA = location.hash; return pideCuenta('Entra para ver tu encargo'); } pinta('<p class="carga" role="status">Cargando…</p>', true);
    const trae = async () => { const e = (await api('/market/encargos?id=' + encodeURIComponent(id))).encargo; if (MIE) MIE = MIE.map(x => x.id === id ? e : x); return e; };
    let e = await trae(); if (t !== turno) return; pintaEnc(e, true); if (e.foto) api('/market/encargo/foto?id=' + encodeURIComponent(id)).then(j => { FE[id] = j.foto; if (t === turno) pintaEnc(e); }).catch(() => {});
    if (VIVOS.includes(e.estado)) { vela = setInterval(async () => { if (document.hidden || t !== turno || $('#dlg').open) return; try { const n = await trae(); if (t === turno && JSON.stringify(n) !== JSON.stringify(e)) { e = n; pintaEnc(e); nav(); } } catch (x) {} }, 8000); ofreceAvisos(t); }
  }
  const FE = {};
  function pintaEnc(e, foco) {
    const n = e.negocio, no = ['rechazado', 'cancelado'].includes(e.estado), pasos = ['nuevo', 'cotizado', 'aceptado', 'preparando', 'listo', 'entregado'], i = pasos.indexOf(e.estado), T = { nuevo: 'Enviado', cotizado: 'Con precio', aceptado: 'Aceptaste', preparando: 'En proceso', listo: 'Listo', entregado: 'Entregado' };
    const t = { nuevo: `${esc(n.nombre)} está viendo tu encargo`, cotizado: 'Tu encargo ya tiene precio', aceptado: 'Aceptaste el precio', preparando: 'Están haciendo tu encargo', listo: 'Tu encargo está listo', entregado: 'Encargo entregado', rechazado: 'No pudieron hacer tu encargo', cancelado: 'Encargo cancelado' }[e.estado];
    pinta(`<div class="est"><a class="volver" href="#/pedidos/encargos">${ic('izq')}Mis encargos</a><section class="estado"><div class="cab-n">${logo(n)}<div><b>${esc(n.nombre)}</b><p class="chico gris">Encargo ${esc(e.codigo)}</p></div></div><h1>${t}</h1>${no && e.motivo ? `<p class="err">${esc(e.motivo)}</p>` : ''}
      ${e.precio && !no ? `<div class="cotiza"><p class="num">${plata(e.precio, n)}</p><p>${e.lista ? 'Lo tendría listo: <b>' + fechaL(e.lista) + '</b>' : ''}</p>${e.mensaje ? `<p>${esc(e.mensaje)}</p>` : ''}${e.estado === 'cotizado' ? `<div class="dos"><button class="btn line" data-a="noacepta" data-id="${esc(e.id)}">No, gracias</button><button class="btn" data-a="acepta" data-id="${esc(e.id)}" data-v="${e.precio}">Aceptar</button></div>` : ''}</div>` : ''}
      ${no ? '' : `<ol class="pasos">${pasos.map((x, k) => `<li class="${k <= i ? 'ya' : ''}"${k === i ? ' aria-current="step"' : ''}>${T[x]}</li>`).join('')}</ol>`}</section><div id="avi"></div>
      <div class="blo"><h2>Lo que pediste</h2><p class="pre-l">${esc(e.desc)}</p>${FE[e.id] ? `<div class="ref"><button type="button" data-a="verref" aria-label="Ver tu foto en grande"><img src="${esc(FE[e.id])}" alt="Tu foto de referencia"></button></div>` : ''}<div class="info"><div>${ic('cal')}<span>Para: ${fechaL(e.fecha)}</span></div>${e.presupuesto ? `<div>${ic('bolsa')}<span>Tu presupuesto: ${plata(e.presupuesto, n)}</span></div>` : ''}</div></div>
      ${['aceptado', 'preparando', 'listo'].includes(e.estado) ? '<p class="chico gris campo">Pagas al recibir o en el local.</p>' : ''}<div class="err" id="err" role="alert"></div>
      <div class="pila">${n.wa ? `<a class="btn line" href="${esc(wa(n.wa, `Hola, es sobre mi encargo ${e.codigo}.`))}" target="_blank" rel="noopener">${ic('chat')}Escribir al negocio</a>` : ''}${e.estado === 'nuevo' ? `<button class="btn mal" data-a="noacepta" data-id="${esc(e.id)}">Cancelar encargo</button>` : ''}${!VIVOS.includes(e.estado) && n.c ? `<a class="btn" href="#/n/${esc(n.c)}">Volver a ${esc(n.nombre)}</a>` : ''}</div></div>`, foco);
  }
  async function responde(b, acepta) {
    const e = MIE && MIE.find(x => x.id === b.dataset.id), nuevo = !!b.closest('.pila');
    if (!await pregunta(acepta ? '¿Aceptas el precio?' : nuevo ? '¿Cancelar el encargo?' : '¿No aceptas el precio?', acepta ? 'El negocio empieza tu encargo. Pagas al recibir o en el local.' : 'El encargo se cierra. Puedes hacer otro cuando quieras.', acepta ? 'Sí, aceptar' : nuevo ? 'Cancelar encargo' : 'No aceptar', !acepta)) return;
    b.disabled = true; try { const j = await api('/market/encargo/responder', { id: b.dataset.id, acepta, precio: +b.dataset.v || 0 }); MIE = null; clearInterval(vela); traeMios().catch(() => {}); toast(acepta ? 'Aceptado. El negocio ya lo sabe.' : 'Encargo cerrado'); ruta(); } catch (x) { b.disabled = false; toast(x.message); if (x.s === 409) ruta(); }
  }

  /* ---------- Mis pedidos ---------- */
  let vela = 0;
  const estT = p => p.tipo === 'medida' ? { nuevo: 'Esperando precio', aceptado: 'Aceptado', preparando: 'En proceso' }[p.estado] || EST[p.estado] : p.tipo === 'cita' ? { aceptado: 'Confirmada', entregado: 'Completada', rechazado: 'No aceptada', cancelado: 'Cancelada' }[p.estado] || EST[p.estado] : p.estado === 'listo' && p.entrega === 'domicilio' ? 'En camino' : EST[p.estado];
  const sello = p => `<span class="sello${['rechazado', 'cancelado'].includes(p.estado) ? ' mal' : p.estado === 'cotizado' ? ' ojo' : p.estado === 'nuevo' ? '' : ' ok'}">${estT(p)}</span>`;
  const queE = p => p.tipo === 'medida' ? p.desc : p.tipo === 'cita' ? p.items.map(i => i.n).join(', ') : p.items.map(i => i.cant + ' ' + i.n).join(', ');
  let masP = false;
  let masE = false;
  async function traeMios() { const [j, k] = await Promise.all([api('/market/mios'), api('/market/encargos')]); MIOS = j.pedidos; masP = j.mas; MIE = k.encargos; masE = k.mas; nav(); return MIOS; }
  const pideCuenta = t => pinta(vacio('lista', t, 'Entra o crea tu cuenta para verlos.', '<a class="btn" href="#/entrar">Entrar o crear cuenta</a>'), true);
  async function vPedidos(t, q) {
    if (!ST.token) { volverA = location.hash; return pideCuenta('Tus pedidos, encargos y citas salen aquí'); }
    if (!MIOS || !MIE) pinta('<p class="carga" role="status">Cargando…</p>', true); else pintaMios(q, true); await traeMios(); if (t !== turno) return; pintaMios(q, !V.querySelector('h1'));
    vela = setInterval(() => { if (!document.hidden && t === turno) traeMios().then(() => t === turno && pintaMios(q)).catch(() => {}); }, 20000);
  }
  function pintaMios(q, foco) {
    q = ['encargos', 'citas'].includes(q) ? q : 'pedidos'; const T = { pedidos: MIOS.filter(p => p.tipo !== 'cita'), encargos: MIE, citas: MIOS.filter(p => p.tipo === 'cita') }, l = T[q], viv = x => x.filter(p => VIVOS.includes(p.estado)), a = viv(l), b = l.filter(p => !VIVOS.includes(p.estado)), mas = q === 'encargos' ? masE : masP;
    const f = p => `<a class="ped con-l" href="#/${p.tipo === 'medida' ? 'encargo' : 'pedido'}/${esc(p.id)}">${logo(p.negocio)}<div><b>${esc(p.negocio.nombre)}</b><p class="chico gris corta">${esc(queE(p))}</p><p class="chico gris">${p.tipo === 'medida' ? 'Para: ' + fechaL(p.fecha) : p.para ? cuando(p.para) : fechaL(new Date(p.creado - 4 * 36e5).toISOString().slice(0, 10))}</p></div><div class="der">${sello(p)}<p class="num"><b>${p.tipo === 'medida' ? p.precio ? plata(p.precio, p.negocio) : '' : plata(p.total, p.negocio)}</b></p></div></a>`;
    const nada = { pedidos: ['bolsa', 'Todavía no has pedido nada', 'Lo que compres o pidas sale aquí, con su estado.', 'Ver negocios', url({})], encargos: ['lapiz', 'Todavía no tienes encargos', 'Describe lo que quieres y un negocio te da el precio.', 'Buscar quién lo haga', url({ ofrece: 'medida' })], citas: ['cal', 'Todavía no tienes citas', 'Elige un servicio, el día y la hora.', 'Agendar una cita', url({ ofrece: 'citas' })] }[q];
    pinta(`<div class="est"><h1>Mis pedidos</h1><div class="tabs t3" role="tablist">${[['pedidos', 'Pedidos'], ['encargos', 'Encargos'], ['citas', 'Citas']].map(([k, x]) => `<a role="tab" href="#/pedidos/${k}" aria-selected="${k === q}">${x}${viv(T[k]).length ? `<span class="pto">${viv(T[k]).length}</span>` : ''}</a>`).join('')}</div>${!l.length ? vacio(nada[0], nada[1], nada[2], `<a class="btn" href="${nada[4]}">${nada[3]}</a>`) : `${a.length ? `<div class="blo"><h2>En curso</h2>${a.map(f).join('')}</div>` : ''}${b.length ? `<div class="blo"><h2>Historial</h2>${b.map(f).join('')}</div>` : ''}`}${mas ? '<div class="pila"><button class="btn line" data-a="masp">Ver más</button></div>' : ''}</div>`, foco);
  }
  async function vPedido(id, t) {
    if (!ST.token) { volverA = location.hash; return pideCuenta('Entra para ver tu pedido'); }
    const p0 = MIOS && MIOS.find(p => p.id === id); if (p0) pintaPed(p0, true); else pinta('<p class="carga" role="status">Cargando…</p>', true);
    const trae = async () => { const p = (await api('/market/mios?id=' + encodeURIComponent(id))).pedido; if (MIOS) MIOS = MIOS.map(x => x.id === id ? p : x); return p; };
    let p = await trae(); if (t !== turno) return; pintaPed(p, !p0); if (!MIOS) traeMios().catch(() => {});
    if (VIVOS.includes(p.estado)) vela = setInterval(async () => { if (document.hidden || t !== turno) return; try { const n = await trae(); if (t === turno && JSON.stringify(n) !== JSON.stringify(p)) { p = n; pintaPed(p); nav(); } } catch (e) {} }, 8000);
    if (VIVOS.includes(p.estado)) ofreceAvisos(t);
  }
  function pintaPed(p, foco) {
    const n = p.negocio, cita = p.tipo === 'cita', dom = p.entrega === 'domicilio', no = ['rechazado', 'cancelado'].includes(p.estado), que = cita ? 'cita' : 'pedido';
    const pasos = cita ? ['nuevo', 'aceptado', 'entregado'] : ['nuevo', 'aceptado', 'preparando', 'listo', 'entregado'], i = pasos.indexOf(p.estado), T = cita ? { nuevo: 'Enviada', aceptado: 'Confirmada', entregado: 'Completada' } : { nuevo: 'Enviado', aceptado: 'Aceptado', preparando: 'Preparando', listo: dom ? 'En camino' : 'Listo para recoger', entregado: 'Entregado' };
    const t = { nuevo: cita ? 'Falta que confirmen tu cita' : `Esperando que ${esc(n.nombre)} responda`, aceptado: cita ? 'Tu cita está confirmada' : `Aceptaron tu ${que}`, preparando: `Están preparando tu ${que}`, listo: dom ? `Tu ${que} va en camino` : `Tu ${que} está listo para recoger`, entregado: cita ? 'Cita completada' : `${may(que)} entregado`, rechazado: `No pudieron aceptar tu ${que}`, cancelado: cita ? 'Cita cancelada' : `${may(que)} cancelado` }[p.estado];
    pinta(`<div class="est"><a class="volver" href="#/pedidos${cita ? '/citas' : ''}">${ic('izq')}${cita ? 'Mis citas' : 'Mis pedidos'}</a><section class="estado"><div class="cab-n">${logo(n)}<div><b>${esc(n.nombre)}</b><p class="chico gris">${may(que)} ${esc(p.codigo)}</p></div></div><h1>${t}</h1>${p.estado === 'nuevo' && cita ? '<p class="gris">La hora ya está apartada para ti.</p>' : ''}${no && p.motivo ? `<p class="err">${esc(p.motivo)}</p>` : ''}
      ${no ? '' : `<ol class="pasos">${pasos.map((x, k) => `<li class="${k <= i ? 'ya' : ''}"${k === i ? ' aria-current="step"' : ''}>${T[x]}</li>`).join('')}</ol>`}</section>
      ${p.para && p.para.fecha ? `<div class="grande">${ic('cal')}<span>${cuando(p.para)}${p.para.con ? ' con ' + esc(p.para.con) : ''}</span></div>` : ''}<div id="avi"></div>
      <dl class="tot">${p.items.map(x => `<div><dt>${cita ? '' : x.cant + ' × '}${esc(x.n)}</dt><dd>${plata(x.cant * x.precio, n)}</dd></div>`).join('')}${p.envio ? `<div><dt>Envío</dt><dd>${plata(p.envio, n)}</dd></div>` : ''}<div class="t"><dt>Total</dt><dd>${plata(p.total, n)}</dd></div></dl>
      <div class="info">${cita ? '' : `<div>${ic(dom ? 'carro' : 'tiendita')}<span>${dom ? 'A domicilio: ' + esc(p.direccion) : 'Lo recoges' + (n.direccion ? ' en ' + esc(n.direccion) : '')}</span></div>`}${cita && n.direccion ? `<div>${ic('pin')}<span>${esc(n.direccion)}</span></div>` : ''}${p.nota ? `<div>${ic('chat')}<span>${esc(p.nota)}</span></div>` : ''}</div>
      ${no || p.estado === 'entregado' ? '' : `<p class="chico gris campo">Pagas ${dom ? 'al recibir' : 'en el negocio'}.</p>`}<div class="err" id="err" role="alert"></div>
      <div class="pila">${n.wa ? `<a class="btn line" href="${esc(wa(n.wa, `Hola, es sobre mi ${que} ${p.codigo}.`))}" target="_blank" rel="noopener">${ic('chat')}Escribir al negocio</a>` : ''}${p.cancela ? `<button class="btn mal" data-a="cancelar" data-id="${esc(p.id)}">Cancelar ${que}</button>` : ''}${!VIVOS.includes(p.estado) && n.c ? `<a class="btn" href="#/n/${esc(n.c)}">Volver a ${esc(n.nombre)}</a>` : ''}</div></div>`, foco);
  }
  /* Avisos: se ofrecen cuando ya hay algo que esperar */
  async function ofreceAvisos(t) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window) || Notification.permission === 'denied') return; const e = $('#avi'); if (!e) return;
    if (Notification.permission === 'granted') { try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s && ST.avisos === ST.cuenta?.tel) return; } catch (x) {} }
    if (t === turno && $('#avi')) $('#avi').innerHTML = `<div class="grande">${ic('campana')}<span>Te avisamos cuando cambie</span><button class="btn sm" data-a="avisos">Activar</button></div>`;
  }
  async function avisos(b) {
    b.disabled = true;
    try {
      if (await Notification.requestPermission() !== 'granted') { $('#avi').innerHTML = ''; return toast('No diste permiso para los avisos.'); } const { publica } = await api('/market/avisame'), reg = await navigator.serviceWorker.ready;
      const k = Uint8Array.from(atob(publica.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((publica.length + 3) % 4)), c => c.charCodeAt(0)), s = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
      await api('/market/avisame', s.toJSON()); ST.avisos = ST.cuenta?.tel || ''; guardar(); $('#avi').innerHTML = ''; toast('Listo, te avisamos.');
    } catch (e) { b.disabled = false; toast('No se pudieron activar los avisos en este aparato.'); }
  }
  async function sinAvisos() { delete ST.avisos; try { const r = await navigator.serviceWorker.getRegistration(), s = r && await r.pushManager.getSubscription(); if (s) { await api('/market/avisame/quitar', { endpoint: s.endpoint }).catch(() => {}); await s.unsubscribe(); } } catch (e) {} }

  /* ---------- Cuenta ---------- */
  let E = { modo: '', nom: '', ape: '', tel: '', clave: '', ac: false }, X = null, tX = 0;
  function vEntrar(foco) {
    if (X) return vCodigo(foco); const reg = (E.modo || (E.modo = ST.tuvo ? 'entrar' : 'nuevo')) === 'nuevo', rec = E.modo === 'recuperar';
    pinta(`<div class="est"><h1>${reg ? 'Crea tu cuenta' : rec ? 'Cambia tu contraseña' : 'Entra a tu cuenta'}</h1><p class="gris campo">${reg ? 'Para pedir, agendar y ver cómo va. Es solo la primera vez.' : rec ? 'Escribe tu número y la contraseña nueva. Te mandamos un código por WhatsApp para confirmar que eres tú.' : 'Con tu número y tu contraseña.'}</p>
      <div class="seg campo" role="group" aria-label="Cuenta"><button type="button" data-a="modo" data-v="nuevo" data-f="mn" aria-pressed="${reg}">Soy nuevo</button><button type="button" data-a="modo" data-v="entrar" data-f="me" aria-pressed="${!reg}">Ya tengo cuenta</button></div>
      <form id="fe" novalidate>${reg ? `<div class="dos"><div class="campo"><label for="e-nom">Nombre</label><input class="in" id="e-nom" type="text" autocomplete="given-name" autocapitalize="words" maxlength="30" value="${esc(E.nom)}"></div><div class="campo"><label for="e-ape">Apellido</label><input class="in" id="e-ape" type="text" autocomplete="family-name" autocapitalize="words" maxlength="30" value="${esc(E.ape)}"></div></div>` : ''}
        <div class="campo"><label for="e-tel">Teléfono (WhatsApp)</label><input class="in num" id="e-tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="809-000-0000" value="${esc(E.tel)}"></div>
        <div class="campo"><label for="e-clave">${rec ? 'Contraseña nueva' : 'Contraseña'}</label><div class="cla"><input class="in" id="e-clave" type="password" autocomplete="${reg || rec ? 'new-password' : 'current-password'}" maxlength="100" value="${esc(E.clave)}"${reg || rec ? ' placeholder="6 caracteres o más"' : ''}><button type="button" class="link" data-a="ver" aria-pressed="false">Mostrar</button></div></div>
        ${reg ? `<label class="ac"><input type="checkbox" id="e-ac" ${E.ac ? 'checked' : ''}><span>Tengo 18 años o más y acepto los <a href="../terminos.html" target="_blank" rel="noopener">términos</a> y la <a href="../privacidad.html" target="_blank" rel="noopener">política de privacidad</a>.</span></label>` : ''}
        <div class="err" id="err" role="alert"></div><button class="btn todo campo" id="e-b">${reg ? 'Crear cuenta' : rec ? 'Mandar código' : 'Entrar'}</button></form>${reg || rec ? '' : '<p class="campo"><button type="button" class="link" data-a="modo" data-v="recuperar" data-f="mr">Olvidé mi contraseña</button></p>'}<p class="chico gris campo">${reg ? 'Te mandamos un código por WhatsApp para confirmar tu número. ' : ''}Esta cuenta es de cliente; la de tu negocio se abre en <a href="../">Grow</a>.</p></div>`, foco);
  }
  const datosE = () => ({ nombre: (E.nom + ' ' + E.ape).trim().replace(/\s+/g, ' '), tel: E.tel.replace(/\D/g, ''), clave: E.clave, disp: ST.disp });
  const errE = (m, id) => { $('#err').textContent = m; V.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); const e = id && $(id); if (e) { e.setAttribute('aria-invalid', 'true'); e.focus(); } };
  const rutaE = () => ({ nuevo: '/cuenta/registro', recuperar: '/cuenta/recuperar' })[E.modo] || '/cuenta/entrar';
  async function entrar() {
    const reg = E.modo === 'nuevo', larga = E.modo !== 'entrar', d = datosE();
    if (reg && E.nom.trim().length < 2) return errE('Escribe tu nombre.', '#e-nom'); if (reg && E.ape.trim().length < 2) return errE('Escribe tu apellido.', '#e-ape'); if (d.tel.length < 10) return errE('Escribe tu número completo.', '#e-tel'); if (larga ? d.clave.length < 6 : !d.clave) return errE(larga ? 'La contraseña debe tener 6 caracteres o más.' : 'Escribe tu contraseña.', '#e-clave'); if (reg && !E.ac) return errE('Marca que aceptas los términos y la privacidad.');
    const b = $('#e-b'); b.disabled = true; errE('');
    try { const j = await api(rutaE(), d); if (j.verificar) { X = { hasta: Date.now() + (j.espera || 60) * 1000 }; return vCodigo(true); } entro(j); } catch (e) { b.disabled = false; errE(e.message); }
  }
  function vCodigo(foco) {
    pinta(`<div class="est"><h1>Confirma tu número</h1><p class="gris campo">Te mandamos un código de 6 números por WhatsApp al <b class="num">${telV(E.tel)}</b>.</p><form id="fc" novalidate><div class="campo"><label for="x-cod">Código</label><input class="in cod num" id="x-cod" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div><div class="err" id="err" role="alert"></div><button class="btn todo campo" id="x-b">Confirmar</button></form><p class="campo" id="x-re"></p><button type="button" class="link" data-a="cambiarn">Cambiar número</button></div>`, foco); $('#x-cod').focus(); reenv();
  }
  function reenv() { clearTimeout(tX); const e = $('#x-re'); if (!e || !X) return; const s = Math.ceil((X.hasta - Date.now()) / 1000); if (s > 0) { e.textContent = `¿No te llegó? Pide otro en ${s} segundos.`; tX = setTimeout(reenv, 1000); } else e.innerHTML = '¿No te llegó? <button type="button" class="link" data-a="reenviar">Mandar otro</button>'; }
  async function confirma() {
    const c = $('#x-cod').value.replace(/\D/g, ''), b = $('#x-b'); if (b.disabled) return; if (c.length < 6) return errE('Escribe los 6 números.', '#x-cod'); b.disabled = true; errE('');
    try { entro(await api(rutaE(), { ...datosE(), codigo: c })); } catch (e) { b.disabled = false; errE(e.message, '#x-cod'); $('#x-cod').select(); }
  }
  function entro(j) { ST.token = j.token; ST.cuenta = j.cuenta; ST.tuvo = 1; X = null; E = { modo: '', nom: '', ape: '', tel: '', clave: '', ac: false }; MIOS = null; MIE = null; P = P && { ...P, dir: P.dir || j.cuenta.direccion || '', ref: P.ref || j.cuenta.referencia || '' }; guardar(); toast('Hola, ' + j.cuenta.nombre.split(' ')[0]); traeMios().catch(() => {}); const v = volverA; volverA = ''; reemplaza(v || '#/'); }
  async function vCuenta(t) {
    const p = c => pinta(`<div class="est"><h1>Mi cuenta</h1><p class="gris num">${telV(c.tel)}</p><nav class="accs tres" aria-label="Lo mío">${[['pedidos', 'bolsa', 'Pedidos', 'tienda'], ['encargos', 'lapiz', 'Encargos', 'spa'], ['citas', 'cal', 'Citas', 'barberia']].map(([k, i, x, co]) => `<a class="ac-d c-${co}" href="#/pedidos/${k}"><span>${ic(i)}</span><b>${x}</b></a>`).join('')}</nav><form id="fd" novalidate><div class="campo"><label for="d-nom">Nombre</label><input class="in" id="d-nom" type="text" maxlength="60" autocomplete="name" value="${esc(c.nombre)}"></div><div class="campo"><label for="d-dir">Dirección <span>(para domicilio)</span></label><input class="in" id="d-dir" type="text" maxlength="200" autocomplete="street-address" value="${esc(c.direccion)}"></div><div class="campo"><label for="d-ref">Referencia <span>(opcional)</span></label><input class="in" id="d-ref" type="text" maxlength="150" value="${esc(c.referencia)}"></div><div class="err" id="err" role="alert"></div><button class="btn todo campo">Guardar</button></form>
      <p class="chico gris campo">Un negocio solo ve tu nombre y tu teléfono cuando le pides algo, y tu dirección si es a domicilio.</p><div class="pila">${enApp() ? '' : `<a class="btn line" href="#/instalar">${ic('bajar')}Instalar la app</a>`}<button class="btn line" data-a="salir">Salir</button><button class="link" data-a="borrar">Borrar mi cuenta</button></div><p class="pie"><a href="../privacidad.html">Privacidad</a> · <a href="../terminos.html">Términos</a></p></div>`, true);
    if (ST.cuenta) p(ST.cuenta); const j = await api('/cuenta'); if (t !== turno) return; const igual = JSON.stringify(ST.cuenta) === JSON.stringify(j.cuenta); ST.cuenta = j.cuenta; guardar(); if (!igual) p(j.cuenta);
  }
  async function guardaDatos() { const c = { nombre: $('#d-nom').value.trim(), direccion: $('#d-dir').value.trim(), referencia: $('#d-ref').value.trim() }; if (c.nombre.length < 2) return errE('Escribe tu nombre.', '#d-nom'); try { await api('/cuenta/datos', c); ST.cuenta = { ...ST.cuenta, ...c }; guardar(); errE(''); toast('Guardado'); } catch (e) { errE(e.message); } }
  function vBorrar() { pinta(`<div class="est"><a class="volver" href="#/cuenta" data-a="vuelvec">${ic('izq')}Mi cuenta</a><h1>Borrar mi cuenta</h1><p class="campo">Se borran tu nombre, tu teléfono, tu dirección y tu contraseña. Lo que ya compraste queda en el registro del negocio. No se puede deshacer.</p><form id="fb" novalidate><div class="campo"><label for="b-cl">Escribe tu contraseña para confirmar</label><input class="in" id="b-cl" type="password" autocomplete="current-password" maxlength="100"></div><div class="err" id="err" role="alert"></div><button class="btn mal todo campo">Borrar mi cuenta para siempre</button></form></div>`, true); }
  async function borrar() { const clave = $('#b-cl').value; if (!clave) return errE('Escribe tu contraseña.', '#b-cl'); try { await api('/cuenta/borrar', { clave }); await sinAvisos(); fuera(); toast('Tu cuenta quedó borrada'); } catch (e) { errE(e.message); } }
  function fuera() { ST = { token: '', cuenta: null, disp: ST.disp, carritos: {}, tuvo: ST.tuvo }; MIOS = null; MIE = null; P = null; C = null; G = null; for (const k in FE) delete FE[k]; guardar(); ir('#/'); }

  /* ---------- Toques y escritura ---------- */
  const deN = () => NEG[(R[1] || '').toUpperCase()]?.n;
  const A = {
    instalar, noinst: () => { try { localStorage.setItem(KI, '1'); } catch (e) {} $('#ins')?.remove(); },
    otra: () => ruta(), fil: b => { Q[b.dataset.k] = b.dataset.v; if (b.dataset.k === 'ver') LP = null; lista(); buscar(); }, limpiar: () => { Q = { ...Q0, ver: Q.ver }; $('#q').value = ''; buscar(); }, masfil: () => { filAb = !filAb; $('#fil').innerHTML = filtros(); $('.fil-b').focus(); }, masr: b => { b.disabled = true; buscar(turno, true); },
    sec: b => { secF = +b.dataset.v; marcaS(b.parentElement, secF); $('#sec' + secF)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, vertodo: () => { bP = ''; vNegocio(deN()); $('#bp')?.focus({ preventScroll: true }); },
    grande: b => visor([...V.querySelectorAll('#gal .gf-b img')].map(i => ({ src: i.src, alt: i.alt })), [...V.querySelectorAll('#gal .gf-b')].indexOf(b), V.querySelector('h1').textContent), verport: b => { const i = b.querySelector('.k-ft img:not(.fon)'); if (i) visor([{ src: i.src }], 0, deN().nombre); }, verref: b => visor([{ src: b.querySelector('img').src, alt: 'Foto de referencia' }]), pasa: b => pasa(+b.dataset.d), cierrav: () => $('#visor').close(), gal: b => { const g = $('#gal'); g.scrollTo({ left: g.clientWidth * +b.dataset.v, behavior: 'smooth' }); }, agrega, encargar, sinfoto: () => { G.foto = ''; G.k = ''; vEncargar(deN()); }, acepta: b => responde(b, true), noacepta: b => responde(b, false), vacia: async b => { if (await pregunta('¿Vaciar este carrito?', 'Se quita todo lo que agregaste de este negocio.', 'Vaciar', true)) { delete ST.carritos[b.dataset.id]; guardar(); nav(); vCarrito(); } },
    cantd: b => { D.k = Math.max(1, Math.min(99, D.k + +b.dataset.d)); vProducto(deN(), D.id); }, cantl: b => { const n = deN(), l = car(n).l.find(x => clave(x) === b.dataset.k); if (l) pon(n, l, +b.dataset.d); vPedir(n); },
    tab: b => { tab = b.dataset.v; bP = ''; vNegocio(deN()); const t = $('.tabs'); if (t.getBoundingClientRect().top < $('.cab').offsetHeight) t.scrollIntoView({ block: 'start' }); }, agendar: b => { const n = { c: b.dataset.c || deN().c }; C = { c: n.c, s: [b.dataset.id], e: 'any', f: '', h: '', nota: '', mes: hoyRD().slice(0, 7), H: null, k: '' }; ir('#/n/' + n.c + '/cita'); },
    cantr: b => { const x = CARTAS.get(b.dataset.k), f = b.dataset.f, n = NEG[x.c]?.n || { c: x.c, nombre: x.m.nombre, cat: x.m.cat }, antes = enCarro(x); pon(n, { id: x.id, ops: [], ext: [] }, +b.dataset.d); if (!antes) toast('Agregado al carrito');
      for (const e of V.querySelectorAll('[data-t]')) if (e.dataset.t === b.dataset.k) e.querySelector('.tp-b').innerHTML = botonP(x); const l = [...V.querySelectorAll('.tp-b [data-f]')]; (l.find(e => e.dataset.f === f) || l.find(e => e.dataset.f === '+' + b.dataset.k))?.focus({ preventScroll: true }); if (R[0] === 'n') barraCarro(n); },
    pedir, citar, ubi: b => { if (!navigator.geolocation) return toast('Este aparato no da la ubicación.'); b.disabled = true; navigator.geolocation.getCurrentPosition(p => { P.ubi = { lat: p.coords.latitude, lng: p.coords.longitude, prec: p.coords.accuracy }; if (R[2] === 'pedir') vPedir(deN()); }, () => { b.disabled = false; toast('No se pudo tomar tu ubicación. Con la dirección basta.'); }, { enableHighAccuracy: true, timeout: 12000 }); }, sinubi: () => { P.ubi = null; vPedir(deN()); },
    emp: b => { C.e = b.dataset.v; C.H = null; C.k = ''; const n = deN(); if (C.f && cerr(n, C.f)) { C.f = ''; C.h = ''; } vCita(n); }, mes: b => { const d = F(C.mes + '-01'); d.setUTCMonth(d.getUTCMonth() + +b.dataset.d); C.mes = d.toISOString().slice(0, 7); vCita(deN()); }, dia: b => { C.f = b.dataset.v; C.h = ''; C.H = null; C.k = ''; vCita(deN()); $('#horas').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, hora: b => { C.h = b.dataset.v; C.k = ''; vCita(deN()); },
    masp: async b => { b.disabled = true; try { if (R[1] === 'encargos') { const j = await api('/market/encargos?antes=' + MIE[MIE.length - 1].creado); MIE.push(...j.encargos); masE = j.mas; } else { const j = await api('/market/mios?antes=' + MIOS[MIOS.length - 1].creado); MIOS.push(...j.pedidos); masP = j.mas; } clearInterval(vela); pintaMios(R[1]); } catch (e) { b.disabled = false; toast(e.message); } },
    cancelar: async b => { if (!await pregunta('¿Seguro que quieres cancelar?', 'Le avisamos al negocio. No se puede deshacer.', 'Sí, cancelar', true)) return; b.disabled = true; try { const j = await api('/market/cancelar', { id: b.dataset.id }); MIOS = null; clearInterval(vela); pintaPed(j.pedido); traeMios().catch(() => {}); toast('Cancelado'); } catch (e) { b.disabled = false; $('#err').textContent = e.message; if (e.s === 409) ruta(); toast(e.message); } },
    avisos, modo: b => { E.modo = b.dataset.v; if (E.modo === 'recuperar') E.clave = ''; vEntrar(); }, ver: b => { const i = $('#e-clave'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.textContent = v ? 'Ocultar' : 'Mostrar'; b.setAttribute('aria-pressed', v); },
    reenviar: async b => { b.disabled = true; try { const j = await api(rutaE(), datosE()); X.hasta = Date.now() + (j.espera || 60) * 1000; toast('Te mandamos otro código'); } catch (e) { errE(e.message); } reenv(); }, cambiarn: () => { X = null; vEntrar(true); $('#e-tel').focus(); },
    salir: async () => { await sinAvisos(); await api('/cuenta/salir', {}).catch(() => {}); fuera(); toast('Saliste de tu cuenta'); }, borrar: () => vBorrar(), vuelvec: (b, ev) => { ev.preventDefault(); ruta(); },
  };
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b && !b.disabled && Object.hasOwn(A, b.dataset.a)) A[b.dataset.a](b, ev); });
  V.addEventListener('submit', ev => { ev.preventDefault(); ({ fq: () => { const v = $('#q').value.trim(); $('#q').blur(); if (R[0] === 'buscar') { Q.q = v; buscar(); } else ir(url({ q: v, ver: v ? 'productos' : 'negocios' })); }, fe: entrar, fc: confirma, fd: guardaDatos, fb: borrar })[ev.target.id]?.(); });
  let tB;
  V.addEventListener('input', ev => {
    const e = ev.target, v = e.value; if (e.getAttribute('aria-invalid')) { e.removeAttribute('aria-invalid'); if ($('#err')) $('#err').textContent = ''; }
    if (e.id === 'q') { if (R[0] === 'buscar') { Q.q = v; clearTimeout(tB); tB = setTimeout(() => R[0] === 'buscar' && buscar(), 250); } } else if (e.id === 'f-min' || e.id === 'f-max') { Q[e.dataset.q] = v.replace(/[^\d.]/g, ''); clearTimeout(tB); tB = setTimeout(() => R[0] === 'buscar' && buscar(), 400); }
    else if (/^g-(desc|fecha|pre)$/.test(e.id)) { G[e.id.slice(2)] = v; G.k = ''; } else if (e.id === 'bp') { bP = v; const c = $('#cat'), s = $('#fija .secs'); if (s) s.hidden = !!v.trim(); c.innerHTML = secciones(deN(), c.dataset.v); mide(); const y = c.getBoundingClientRect().top - $('.cab').offsetHeight - $('#fija').offsetHeight; if (y < 0) scrollBy(0, y); }
    else if (e.id === 'p-dir') { P.dir = v; P.k = ''; } else if (e.id === 'p-ref') { P.ref = v; P.k = ''; } else if (e.id === 'p-nota') { P.nota = v; P.k = ''; } else if (e.id === 'c-nota') { C.nota = v; C.k = ''; }
    else if (/^e-(nom|ape|tel|clave)$/.test(e.id)) E[e.id.slice(2)] = v; else if (e.id === 'e-ac') E.ac = e.checked;
    else if (e.id === 'x-cod') { e.value = v.replace(/\D/g, ''); if (e.value.length === 6) confirma(); }
  });
  V.addEventListener('change', ev => {
    const e = ev.target;
    if (e.tagName === 'SELECT' && e.dataset.q) { Q[e.dataset.q] = e.value; if (e.dataset.q === 'zona') Q.sector = ''; buscar(); } else if (e.id === 'f-abierto') { Q.abierto = e.checked ? '1' : ''; buscar(); }
    else if (/^op\d$/.test(e.name)) { D.ops[+e.name.slice(2)] = e.value; vProducto(deN(), D.id); } else if (e.name === 'ext') { D.ext = [...V.querySelectorAll('[name=ext]:checked')].map(x => x.value); vProducto(deN(), D.id); }
    else if (e.id === 'g-foto') { const f = e.files[0]; if (f) reduce(f).then(x => { G.foto = x; G.k = ''; if (R[2] === 'encargo') vEncargar(deN()); }).catch(x => errE(x.message)); }
    else if (e.name === 'tipo' || e.name === 'entrega') { P[e.name] = e.value; P.k = ''; vPedir(deN()); } else if (e.id === 'p-fecha' || e.id === 'p-hora') { P[e.id.slice(2)] = e.value; P.k = ''; vPedir(deN()); }
    else if (e.name === 'serv') { C.s = [...V.querySelectorAll('[name=serv]:checked')].map(x => x.value); C.H = null; C.k = ''; vCita(deN()); }
  });
  addEventListener('hashchange', ruta);
  addEventListener('storage', ev => { if (ev.key === K && ev.newValue) { try { const n = JSON.parse(ev.newValue), otra = n.token !== ST.token; ST = { ...ST, ...n }; if (otra) { MIOS = null; MIE = null; P = null; C = null; ruta(); } } catch (e) {} } });
  if ('serviceWorker' in navigator) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {}));
    navigator.serviceWorker.addEventListener('message', ev => { const m = ev.data || {}; if (m.tipo === 'abrir' && /^#\//.test(m.hash || '')) ir(m.hash); else if (m.tipo === 'cambio' && /^(pedidos?|encargo)$/.test(R[0]) && !$('#dlg').open) ruta(); });
  }
  guardar(); if (ST.token) traeMios().catch(() => {});
  ruta();
})();
