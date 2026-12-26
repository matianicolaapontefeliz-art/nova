'use strict';
/* Marketplace de Grow, para clientes. Solo muestra lo que el servidor entrega: negocios publicados y los pedidos de esta cuenta. */
(function () {
  const LOCAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  const SERVIDOR = (LOCAL && new URLSearchParams(location.search).get('servidor')) || 'https://empanadas-whatsapp.whatsapp-servidor.workers.dev';
  const K = 'grow_market', $ = q => document.querySelector(q), V = $('#v');
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  let ST = { token: '', cuenta: null, disp: '', carritos: {}, zona: '' };
  try { ST = { ...ST, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch (e) {}
  const guardar = () => { try { localStorage.setItem(K, JSON.stringify(ST)); } catch (e) {} };
  const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
  if (!ST.disp) { ST.disp = rnd(16); guardar(); }

  const IC = {
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', bolsa: '<path d="M5 8h14l1 13H4zM8.5 8V6.500a3.500 3.500 0 0 1 7 0V8"/>', yo: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.200 2 8 6"/>', izq: '<path d="m15 5-7 7 7 7"/>', der: '<path d="m9 5 7 7-7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
    pin: '<path d="M12 21.500s-7-6.300-7-12a7 7 0 0 1 14 0c0 5.700-7 12-7 12z"/><circle cx="12" cy="9.500" r="2.500"/>', reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', chat: '<path d="M4 20l1.300-4A8 8 0 1 1 8.300 19z"/>', carro: '<path d="M2.500 6h11v11h-11zM13.500 10h4l4 3.500V17h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>', tienda: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>', campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>',
  };
  for (const k in IC) IC[k] = IC[k].replace(/\.(\d)00/g, '.$1');
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const CAT = { comida: 'Comida', colmado: 'Colmados', ferreteria: 'Ferreterías', barberia: 'Barberías', salon: 'Salones y uñas', spa: 'Spa y masajes', salud: 'Farmacia y salud', tienda: 'Tiendas y ropa', tecnologia: 'Celulares y PC', taller: 'Talleres y autos', hogar: 'Hogar', otro: 'Otros' };
  const UNO = { comida: 'Comida', colmado: 'Colmado', ferreteria: 'Ferretería', barberia: 'Barbería', salon: 'Salón', spa: 'Spa y masajes', salud: 'Farmacia y salud', tienda: 'Tienda', tecnologia: 'Celulares y computadoras', taller: 'Taller y autos', hogar: 'Servicios para el hogar', otro: 'Negocio' };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const EST = { nuevo: 'Esperando respuesta', aceptado: 'Aceptado', preparando: 'Preparando', listo: 'Listo', entregado: 'Entregado', rechazado: 'No aceptado', cancelado: 'Cancelado' };

  /* ---------- Servidor ---------- */
  async function api(ruta, datos) {
    let r; const h = {}; if (ST.token) h.Authorization = 'Cliente ' + ST.token; if (datos) h['Content-Type'] = 'application/json';
    try { r = await fetch(SERVIDOR + ruta, { method: datos ? 'POST' : 'GET', headers: h, body: datos ? JSON.stringify(datos) : undefined, cache: 'no-store' }); }
    catch (e) { throw Object.assign(new Error('No hay conexión. Revisa tu internet e intenta otra vez.'), { red: 1 }); }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && ST.token && (j.sesion === false || ruta === '/cuenta')) { ST.token = ''; ST.cuenta = null; MIOS = null; guardar(); nav(); throw Object.assign(new Error('Tu sesión terminó. Entra otra vez.'), { s: 401, fuera: 1 }); }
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
  const logo = n => `<div class="logo" aria-hidden="true">${n.logo ? `<img src="${foto(n.c, 'logo', n.logo)}" alt="" loading="lazy">` : esc((n.nombre || '?').trim().charAt(0).toUpperCase())}</div>`;
  const foto = (c, id, v) => esc(`${SERVIDOR}/market/foto?c=${encodeURIComponent(c)}&id=${encodeURIComponent(id)}&v=${encodeURIComponent(v)}`);
  const abierto = n => { const vende = n.pedidos || n.encargos; if (!vende) return ''; const a = n.abre; return n.abierto ? '<span class="ab">Abierto</span>' : `<span class="ab no">Cerrado</span>${a ? `<span>Abre ${a.en === 0 ? 'hoy' : a.en === 1 ? 'mañana' : 'el ' + DIAS[F(a.fecha).getUTCDay()]} a las ${hora(a.hora)}</span>` : ''}`; };
  const lugar = n => [n.sector, n.provincia].filter(Boolean).join(', ');
  let tT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('on'), 3500); }
  const vacio = (i, t, p, b = '') => `<div class="vacio">${ic(i)}<h2>${t}</h2><p>${p}</p>${b}</div>`;
  const fallo = (e, txt = 'Intentar otra vez') => vacio('buscar', 'No se pudo cargar', esc(e.message), `<button class="btn line" data-a="otra">${txt}</button>`);

  /* ---------- Rutas: cada pantalla es una entrada del historial ---------- */
  let NEG = {}, MIOS = null, L = null, Q = { q: '', cat: '', ofrece: '' }, R = [], turno = 0, volverA = '';
  const ir = h => { if (location.hash === h) ruta(); else location.hash = h; };
  const reemplaza = h => { history.replaceState(null, '', h); ruta(); };
  function pinta(html, foco) {
    /* Repintar no le quita el foco a quien está escribiendo ni mueve la página */
    const a = document.activeElement, id = a && V.contains(a) && (a.id || a.dataset.f), sel = id && /^(text|search|tel|password)$/.test(a.type || '') ? [a.selectionStart, a.selectionEnd] : null;
    V.innerHTML = html;
    if (foco) { V.focus({ preventScroll: true }); scrollTo(0, 0); } else if (id) { const e = document.getElementById(id) || [...V.querySelectorAll('[data-f]')].find(x => x.dataset.f === id); if (e) { e.focus({ preventScroll: true }); if (sel) try { e.setSelectionRange(...sel); } catch (x) {} } }
  }
  function barra(html) { const b = $('#barra'); b.hidden = !html; b.innerHTML = html || ''; document.body.classList.toggle('con-barra', !!html); }
  const VIVOS = ['nuevo', 'aceptado', 'preparando', 'listo'];
  function nav() {
    const s = R[0] || '', n = MIOS ? MIOS.filter(p => VIVOS.includes(p.estado)).length : 0;
    $('#nav').innerHTML = [['#/', 'buscar', 'Explorar', !s || s === 'n'], ['#/pedidos', 'bolsa', 'Mis pedidos', s === 'pedidos' || s === 'pedido'], ['#/cuenta', 'yo', ST.token ? 'Cuenta' : 'Entrar', s === 'cuenta' || s === 'entrar']].map(([h, i, t, on], k) => `<a href="${h}"${on ? ' aria-current="page"' : ''}>${ic(i)}<span>${t}</span>${k === 1 && n ? `<span class="pto" aria-label="${n} en curso">${n}</span>` : ''}</a>`).join('');
  }
  async function ruta() {
    R = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch (e) { return ''; } }); const t = ++turno; clearInterval(vela); barra(''); nav();
    const [a, b, c] = R; document.title = 'Marketplace · Grow';
    try {
      if (a === 'n' && b) { const n = await negocio(b); if (t !== turno) return; document.title = n.nombre + ' · Grow'; return c === 'pedir' ? vPedir(n, true) : c === 'cita' ? vCita(n, true) : vNegocio(n, true); }
      if (a === 'pedidos') return await vPedidos(t); if (a === 'pedido' && b) return await vPedido(b, t);
      if (a === 'cuenta') return ST.token ? await vCuenta(t) : reemplaza('#/entrar'); if (a === 'entrar') return ST.token ? reemplaza('#/cuenta') : vEntrar(true);
      return await vInicio(t);
    } catch (e) { if (t !== turno) return; if (e.fuera) { volverA = location.hash; return reemplaza('#/entrar'); } pinta(e.s === 404 ? vacio('tienda', a === 'n' ? 'Este negocio no está disponible' : 'No lo encontramos', a === 'n' ? 'Puede que esté apagado ahora. Busca otro.' : 'Ese pedido no está en tu cuenta.', `<a class="btn line" href="${a === 'n' ? '#/' : '#/pedidos'}">${a === 'n' ? 'Ver negocios' : 'Mis pedidos'}</a>`) : fallo(e), true); }
  }
  async function negocio(c, ya) { c = c.toUpperCase(); const v = NEG[c]; if (v && !ya && Date.now() - v.t < 60000) return v.n; if (!v) pinta('<p class="carga" role="status">Cargando…</p>'); const n = await api('/market/negocio?c=' + encodeURIComponent(c)); NEG[c] = { n, t: Date.now() }; limpiaCarrito(n); return n; }

  /* ---------- Explorar ---------- */
  let tQ = 0;
  async function vInicio(t) {
    pinta(`<h1>¿Qué necesitas hoy?</h1><div class="buscar campo"><label class="eti" for="q" hidden>Buscar</label>${ic('buscar')}<input class="in" id="q" type="search" enterkeyhint="search" autocomplete="off" maxlength="60" placeholder="Negocio, producto o servicio" aria-label="Buscar negocio, producto o servicio" value="${esc(Q.q)}"></div><div id="fil"></div><div id="res" aria-live="polite"><p class="carga">Cargando…</p></div><p class="pie">Tus datos solo los ve el negocio donde pides. <a href="../privacidad.html">Privacidad</a> · <a href="../terminos.html">Términos</a><br>¿Tienes un negocio? <a href="../">Ponlo con Grow</a></p>`, true);
    if (L) lista(); await buscar(t);
  }
  async function buscar(t = turno) {
    const n = ++tQ, p = new URLSearchParams(); if (Q.q.trim()) p.set('q', Q.q.trim()); if (Q.cat) p.set('cat', Q.cat); if (ST.zona) p.set('zona', ST.zona); if (Q.ofrece) p.set('ofrece', Q.ofrece);
    try { const j = await api('/market/negocios?' + p); if (n !== tQ || t !== turno) return; L = j; if (ST.zona && !j.zonas.includes(ST.zona)) { ST.zona = ''; guardar(); return buscar(t); } lista(); } catch (e) { if (n === tQ && t === turno && $('#res')) $('#res').innerHTML = fallo(e); }
  }
  function lista() {
    const f = $('#fil'), r = $('#res'); if (!r) return; const b = (k, v, x) => `<button type="button" data-a="fil" data-k="${k}" data-v="${v}" aria-pressed="${Q[k] === v}">${x}</button>`;
    const y = f.querySelector('.chips')?.scrollLeft || 0, act = document.activeElement?.dataset?.v;
    f.innerHTML = L.cats.length || L.zonas.length ? `<div class="chips campo" role="group" aria-label="Categoría">${b('cat', '', 'Todo')}${L.cats.map(c => b('cat', c, CAT[c])).join('')}</div><div class="filtros"><select class="in" id="zona" aria-label="Zona"><option value="">Todo el país</option>${L.zonas.map(z => `<option${ST.zona === z ? ' selected' : ''}>${esc(z)}</option>`).join('')}</select><select class="in" id="ofrece" aria-label="Qué buscas"><option value="">Pedidos y citas</option>${[['pedidos', 'Pedir ahora'], ['encargos', 'Encargar'], ['citas', 'Agendar cita']].map(([k, t]) => `<option value="${k}"${Q.ofrece === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div>` : '';
    if (f.querySelector('.chips')) { f.querySelector('.chips').scrollLeft = y; if (act !== undefined) [...f.querySelectorAll('button')].find(x => x.dataset.v === act)?.focus({ preventScroll: true }); }
    const car = Object.entries(ST.carritos).find(([, c]) => Object.keys(c.i).length), filtra = Q.q.trim() || Q.cat || ST.zona || Q.ofrece;
    r.innerHTML = (car && !Q.q.trim() ? `<a class="sigue campo" href="#/n/${esc(car[0])}/pedir">${ic('bolsa')}<div><b>Tu carrito en ${esc(car[1].n)}</b><span class="chico gris">${unid(car[1])} por pedir</span></div>${ic('der')}</a>` : '') + (L.negocios.length ? `<ul class="neg-l">${L.negocios.map(n => `<li><a class="neg" href="#/n/${esc(n.c)}">${logo(n)}<div><h2>${esc(n.nombre)}</h2><p>${UNO[n.cat]}${lugar(n) ? ' · ' + esc(lugar(n)) : ''}</p><div class="est-l">${abierto(n)}${[n.pedidos && 'Pedidos', n.encargos && 'Encargos', n.citas && 'Citas'].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</div>${n.halla && n.halla.length ? `<p class="halla">Tiene: ${n.halla.map(esc).join(', ')}</p>` : ''}</div></a></li>`).join('')}</ul>`
      : filtra ? vacio('buscar', 'No encontramos nada', 'Prueba con otra palabra o quita los filtros.', '<button class="btn line" data-a="limpiar">Quitar filtros</button>') : vacio('tienda', 'Pronto habrá negocios aquí', 'Todavía ninguno se ha publicado en el marketplace.'));
  }
  const unid = c => { const n = Object.values(c.i).reduce((a, x) => a + x, 0); return n + (n === 1 ? ' artículo' : ' artículos'); };

  /* ---------- Un negocio ---------- */
  const car = n => ST.carritos[n.c] || (ST.carritos[n.c] = { n: n.nombre, i: {} });
  const prod = (n, id) => n.productos.find(p => p.id === id), vende = n => n.pedidos || n.encargos;
  function limpiaCarrito(n) { const c = ST.carritos[n.c]; if (!c) return; for (const id of Object.keys(c.i)) { const p = prod(n, id); if (!p || p.agotado) delete c.i[id]; } c.n = n.nombre; if (!Object.keys(c.i).length) delete ST.carritos[n.c]; guardar(); }
  const subt = n => Object.entries(ST.carritos[n.c]?.i || {}).reduce((s, [id, k]) => s + k * (prod(n, id)?.precio || 0), 0);
  let bP = '', tab = '';
  const cantC = (n, p) => { const k = ST.carritos[n.c]?.i[p.id] || 0, e = esc(p.n); return p.agotado ? '<span class="agot">Agotado</span>' : k ? `<div class="cant"><button type="button" class="ib" data-a="cant" data-id="${esc(p.id)}" data-d="-1" data-f="-${esc(p.id)}" aria-label="Quitar uno de ${e}">${ic('menos')}</button><b aria-live="polite">${k}</b><button type="button" class="ib" data-a="cant" data-id="${esc(p.id)}" data-d="1" data-f="+${esc(p.id)}" aria-label="Agregar otro de ${e}">${ic('mas')}</button></div>` : `<button type="button" class="mas" data-a="cant" data-id="${esc(p.id)}" data-d="1" data-f="+${esc(p.id)}" aria-label="Agregar ${e}">${ic('mas')}</button>`; };
  const fila = (n, p) => `<div class="prod${p.agotado ? ' no' : ''}">${p.foto ? `<img class="ft" src="${foto(n.c, p.id, p.foto)}" alt="" loading="lazy">` : ''}<div><b>${esc(p.n)}</b>${p.detalle ? `<small>${esc(p.detalle)}</small>` : ''}<div class="pr num">${plata(p.precio, n)}</div></div>${cantC(n, p)}</div>`;
  function vNegocio(n, foco) {
    if (foco) { bP = ''; tab = ''; } const dos = vende(n) && n.citas, t = tab || (vende(n) ? 'cat' : 'cita'), lug = [n.direccion, lugar(n)].filter(Boolean).join(', ');
    const hs = [1, 2, 3, 4, 5, 6, 0].map(i => `<dt>${may(DIAS[i])}</dt><dd>${n.horario[i].on ? `${hora(n.horario[i].d)} – ${hora(n.horario[i].h)}` : 'Cerrado'}</dd>`).join('');
    pinta(`<a class="volver" href="#/">${ic('izq')}Negocios</a><div class="cabn">${logo(n)}<div><h1>${esc(n.nombre)}</h1><p class="gris">${UNO[n.cat]}</p><div class="est-l">${abierto(n)}</div></div></div>${n.desc ? `<p class="campo">${esc(n.desc)}</p>` : ''}
      <div class="info">${lug ? `<div>${ic('pin')}<span>${esc(lug)}</span></div>` : ''}${vende(n) ? `<div>${ic('carro')}<span>${[n.recoger && 'Para recoger', n.domicilio && `A domicilio${n.envio ? ' por ' + plata(n.envio, n) : ' sin costo'}`].filter(Boolean).join(' · ')}${n.domicilio && n.cubre ? `<br>${esc(n.cubre)}` : ''}</span></div><div>${ic('reloj')}<details><summary>Horario</summary><dl>${hs}</dl></details></div>` : ''}</div>
      ${n.wa ? `<div class="acc"><a class="btn line sm" href="${esc(wa(n.wa, 'Hola, te escribo desde el marketplace de Grow.'))}" target="_blank" rel="noopener">${ic('chat')}WhatsApp</a></div>` : ''}
      ${dos ? `<div class="tabs" role="tablist"><button role="tab" data-a="tab" data-v="cat" data-f="tcat" aria-selected="${t === 'cat'}">Productos</button><button role="tab" data-a="tab" data-v="cita" data-f="tcita" aria-selected="${t === 'cita'}">Citas</button></div>` : ''}
      ${t === 'cat' ? `${n.productos.length > 8 ? `<div class="buscar campo">${ic('buscar')}<input class="in" id="bp" type="search" autocomplete="off" placeholder="Buscar en ${esc(n.nombre)}" aria-label="Buscar en este negocio" value="${esc(bP)}"></div>` : ''}<div id="cat">${catalogo(n)}</div>` : servicios(n)}`, foco);
    barraCarro(n);
  }
  const plano = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function catalogo(n) {
    const l = n.productos.filter(p => plano(p.n + ' ' + p.cat).includes(plano(bP.trim()))), g = new Map(); for (const p of l) { const c = p.cat || 'Productos'; if (!g.has(c)) g.set(c, []); g.get(c).push(p); }
    return l.length ? [...g].map(([c, ps]) => `<h2 class="cat-t">${esc(c)}</h2><div class="prods">${ps.map(p => fila(n, p)).join('')}</div>`).join('') : `<p class="nada campo">${bP ? 'No hay nada con ese nombre.' : 'Este negocio todavía no tiene productos.'}</p>`;
  }
  const servicios = n => n.agenda.servicios.length ? `<div class="prods campo">${n.agenda.servicios.map(s => `<div class="prod"><div><b>${esc(s.n)}</b><small>${dura(s.dur)}</small><div class="pr num">${plata(s.precio, n)}</div></div><button type="button" class="btn sm" data-a="agendar" data-id="${esc(s.id)}" aria-label="Agendar ${esc(s.n)}">Agendar</button></div>`).join('')}</div>` : '<p class="nada campo">Este negocio todavía no tiene servicios.</p>';
  function barraCarro(n) { const c = ST.carritos[n.c]; barra(c && Object.keys(c.i).length ? `<a class="btn" href="#/n/${esc(n.c)}/pedir"><span>Ver carrito · ${unid(c)}</span><span class="num">${plata(subt(n), n)}</span></a>` : ''); }

  /* ---------- Carrito y pedido ---------- */
  let P = null;
  const cierraH = (n, f) => { const x = n.horario[F(f).getUTCDay()]; if (!x.on) return null; const m = h => { const [a, b] = h.split(':'); return a * 60 + +b; }, a = m(x.d), b = m(x.h); return [a, b > a ? b : 1439]; };
  function horasEnc(n, f) { const t = cierraH(n, f); if (!t) return []; const min = Date.now() + Math.max(n.anticipo, 1) * 36e5, r = []; for (let m = Math.ceil(t[0] / 30) * 30; m <= t[1]; m += 30) if (Date.parse(f + 'T00:00:00-04:00') + m * 6e4 >= min) r.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); return r; }
  const diasEnc = n => { const r = []; for (let i = 0; i < 45 && r.length < 30; i++) { const f = sumaD(hoyRD(), i); if (horasEnc(n, f).length) r.push(f); } return r; };
  function vPedir(n, foco) {
    const c = ST.carritos[n.c]; if (!c || !Object.keys(c.i).length) { barra(''); return pinta(`<a class="volver" href="#/n/${esc(n.c)}">${ic('izq')}${esc(n.nombre)}</a>${vacio('bolsa', 'Tu carrito está vacío', 'Agrega lo que quieres pedir.', `<a class="btn" href="#/n/${esc(n.c)}">Ver catálogo</a>`)}`, foco); }
    if (!P || P.c !== n.c) P = { c: n.c, tipo: '', entrega: n.recoger ? 'recoger' : 'domicilio', dir: ST.cuenta?.direccion || '', ref: ST.cuenta?.referencia || '', ubi: ST.cuenta?.ubicacion || null, nota: '', fecha: '', hora: '', k: '' };
    if (!P.dir && ST.cuenta) { P.dir = ST.cuenta.direccion || ''; P.ref = P.ref || ST.cuenta.referencia || ''; P.ubi = P.ubi || ST.cuenta.ubicacion || null; }
    const ya = n.pedidos && n.abierto; if (!P.tipo || (P.tipo === 'pedido' && !ya) || (P.tipo === 'encargo' && !n.encargos)) P.tipo = ya ? 'pedido' : n.encargos ? 'encargo' : 'pedido'; if (!n[P.entrega]) P.entrega = n.recoger ? 'recoger' : 'domicilio';
    const enc = P.tipo === 'encargo', dias = enc ? diasEnc(n) : []; if (enc && !dias.includes(P.fecha)) { P.fecha = dias[0] || ''; P.hora = ''; } const hs = enc && P.fecha ? horasEnc(n, P.fecha) : []; if (enc && !hs.includes(P.hora)) P.hora = hs[0] || '';
    const dom = P.entrega === 'domicilio', sub = subt(n), env = dom ? n.envio : 0, tot = sub + env, falta = n.minimo - sub, no = !ya && !n.encargos;
    const op = (g, v, t, s, dis) => `<label><input type="radio" name="${g}" value="${v}" id="${g}-${v}" ${P[g] === v ? 'checked' : ''} ${dis ? 'disabled' : ''}><span>${t}${s ? `<small>${s}</small>` : ''}</span></label>`;
    pinta(`<div class="est"><a class="volver" href="#/n/${esc(n.c)}">${ic('izq')}${esc(n.nombre)}</a><h1>Tu pedido</h1>
      <div class="prods campo">${Object.keys(c.i).map(id => prod(n, id)).filter(Boolean).map(p => fila(n, p)).join('')}</div>
      ${n.pedidos && n.encargos ? `<fieldset class="op blo"><legend>¿Para cuándo?</legend>${op('tipo', 'pedido', 'Ahora', ya ? '' : 'El negocio está cerrado', !ya)}${op('tipo', 'encargo', 'Para otro día', n.anticipo ? `Con ${n.anticipo} horas o más de anticipación` : '')}</fieldset>` : ''}
      ${enc ? dias.length ? `<div class="dos campo"><div><label class="eti" for="p-fecha">Día</label><select class="in" id="p-fecha">${dias.map(f => `<option value="${f}"${f === P.fecha ? ' selected' : ''}>${fechaL(f)}</option>`).join('')}</select></div><div><label class="eti" for="p-hora">Hora</label><select class="in" id="p-hora">${hs.map(h => `<option value="${h}"${h === P.hora ? ' selected' : ''}>${hora(h)}</option>`).join('')}</select></div></div>` : '<p class="nada campo">Este negocio no tiene días abiertos próximamente.</p>' : ''}
      <fieldset class="op blo"><legend>¿Cómo lo recibes?</legend>${n.recoger ? op('entrega', 'recoger', 'Lo recojo', esc(n.direccion || lugar(n))) : ''}${n.domicilio ? op('entrega', 'domicilio', 'A domicilio', `${n.envio ? 'Envío ' + plata(n.envio, n) : 'Envío sin costo'}${n.cubre ? ' · ' + esc(n.cubre) : ''}`) : ''}</fieldset>
      ${dom ? `<div class="campo"><label for="p-dir">Dirección</label><input class="in" id="p-dir" maxlength="200" autocomplete="street-address" placeholder="Calle, número y sector" value="${esc(P.dir)}"></div><div class="campo"><label for="p-ref">Referencia <span>(opcional)</span></label><input class="in" id="p-ref" maxlength="150" placeholder="Ej.: portón negro, al lado del colmado" value="${esc(P.ref)}"></div><div class="acc">${P.ubi ? `<span class="sello ok">Ubicación agregada</span><button type="button" class="link" data-a="sinubi">Quitar</button>` : `<button type="button" class="btn line sm" data-a="ubi">${ic('pin')}Agregar mi ubicación</button>`}</div>` : ''}
      <div class="campo"><label for="p-nota">Nota para el negocio <span>(opcional)</span></label><textarea class="in" id="p-nota" rows="2" maxlength="300">${esc(P.nota)}</textarea></div>
      <dl class="tot"><div><dt>Productos</dt><dd>${plata(sub, n)}</dd></div>${dom ? `<div><dt>Envío</dt><dd>${env ? plata(env, n) : 'Sin costo'}</dd></div>` : ''}<div class="t"><dt>Total</dt><dd>${plata(tot, n)}</dd></div></dl>
      <p class="chico gris campo">Pagas ${dom ? 'al recibir' : 'en el negocio'}. ${esc(n.nombre)} recibe tu nombre, tu teléfono${dom ? ', tu dirección' : ''} y tu pedido, nada más.</p>
      <div class="err" id="err" role="alert">${no ? 'El negocio está cerrado ahora. Vuelve cuando abra.' : falta > 0 ? `El pedido mínimo es de ${plata(n.minimo, n)}. Te faltan ${plata(falta, n)}.` : ''}</div></div>`, foco);
    barra(`<button class="btn" data-a="pedir" ${no || falta > 0 || (enc && !P.hora) ? 'disabled' : ''}><span>${ST.token ? enc ? 'Enviar encargo' : 'Enviar pedido' : 'Entrar y enviar'}</span><span class="num">${plata(tot, n)}</span></button>`);
  }
  async function pedir(b) {
    const n = NEG[P.c].n, dom = P.entrega === 'domicilio', err = (m, id) => { $('#err').textContent = m; const e = id && $(id); if (e) { e.setAttribute('aria-invalid', 'true'); e.focus(); } else $('#err').scrollIntoView({ block: 'center' }); };
    if (dom && P.dir.trim().length < 5) return err('Escribe la dirección de entrega.', '#p-dir');
    if (!ST.token) { volverA = location.hash; return ir('#/entrar'); }
    b.disabled = true; P.k = P.k || rnd(12); const items = Object.entries(ST.carritos[n.c].i).map(([id, cant]) => ({ id, cant }));
    try {
      const j = await api('/market/pedir', { c: n.c, k: P.k, tipo: P.tipo, para: P.tipo === 'encargo' ? { fecha: P.fecha, hora: P.hora } : undefined, entrega: P.entrega, ...dom ? { direccion: P.dir.trim(), referencia: P.ref.trim(), ubicacion: P.ubi } : {}, nota: P.nota.trim(), items, total: Math.round((subt(n) + (dom ? n.envio : 0)) * 100) / 100 });
      delete ST.carritos[n.c]; if (dom && ST.cuenta && !ST.cuenta.direccion) { ST.cuenta.direccion = P.dir.trim(); ST.cuenta.referencia = P.ref.trim(); api('/cuenta/datos', { nombre: ST.cuenta.nombre, direccion: P.dir.trim(), referencia: P.ref.trim() }).catch(() => {}); } guardar(); P = null; MIOS = null; toast('Enviado. Te avisamos cuando respondan.'); history.replaceState(null, '', '#/n/' + n.c); ir('#/pedido/' + j.pedido.id);
    } catch (e) {
      if (e.fuera) { volverA = location.hash; return ir('#/entrar'); } b.disabled = false; if (!e.red) P.k = '';
      if (e.quitar) { delete ST.carritos[n.c]?.i[e.quitar]; guardar(); } if (e.quitar || e.precios || e.cerrado || e.s === 409) { try { vPedir(await negocio(n.c, true)); } catch (x) { return ruta(); } } err(e.message);
    }
  }

  /* ---------- Citas ---------- */
  let C = null;
  const selC = n => n.agenda.servicios.filter(s => C.s.includes(s.id)), cerr = (n, f) => f < hoyRD() || f > n.agenda.hasta || (n.agenda.cerrados[C.e] || []).includes(f);
  function vCita(n, foco) {
    if (!n.citas) return reemplaza('#/n/' + n.c); if (!C || C.c !== n.c) C = { c: n.c, s: [], e: 'any', f: '', h: '', nota: '', mes: hoyRD().slice(0, 7), H: null, k: '' };
    const s = selC(n), tot = s.reduce((a, x) => a + x.precio, 0), d1 = F(C.mes + '-01'), ult = new Date(Date.UTC(d1.getUTCFullYear(), d1.getUTCMonth() + 1, 0)).getUTCDate();
    pinta(`<div class="est"><a class="volver" href="#/n/${esc(n.c)}">${ic('izq')}${esc(n.nombre)}</a><h1>Agendar cita</h1>
      <fieldset class="op blo"><legend>¿Qué te vas a hacer?</legend>${n.agenda.servicios.map((x, i) => `<label><input type="checkbox" name="serv" id="s${i}" value="${esc(x.id)}" ${C.s.includes(x.id) ? 'checked' : ''}><span>${esc(x.n)}<small>${dura(x.dur)}</small></span><b>${plata(x.precio, n)}</b></label>`).join('')}</fieldset>
      ${n.agenda.empleados.length > 1 ? `<div class="blo"><h2>¿Con quién?</h2><div class="chips v" role="group" aria-label="Con quién">${[{ id: 'any', nombre: 'Cualquiera' }, ...n.agenda.empleados].map(e => `<button type="button" data-a="emp" data-v="${esc(e.id)}" data-f="e${esc(e.id)}" aria-pressed="${C.e === e.id}">${esc(e.nombre)}</button>`).join('')}</div></div>` : ''}
      <div class="blo"><h2>¿Qué día?</h2><div class="mes"><button type="button" class="ib" data-a="mes" data-d="-1" data-f="m-" aria-label="Mes anterior" ${C.mes <= hoyRD().slice(0, 7) ? 'disabled' : ''}>${ic('izq')}</button><b>${may(d1.toLocaleDateString('es-DO', { month: 'long', year: 'numeric', timeZone: 'UTC' }))}</b><button type="button" class="ib" data-a="mes" data-d="1" data-f="m+" aria-label="Mes siguiente" ${C.mes >= n.agenda.hasta.slice(0, 7) ? 'disabled' : ''}>${ic('der')}</button></div>
        <div class="cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span aria-hidden="true">${x}</span>`).join('')}${'<i></i>'.repeat((d1.getUTCDay() + 6) % 7)}${Array.from({ length: ult }, (_, i) => { const f = C.mes + '-' + String(i + 1).padStart(2, '0'); return `<button type="button" data-a="dia" data-v="${f}" data-f="d${f}" aria-label="${fechaL(f)}" aria-pressed="${C.f === f}" ${cerr(n, f) ? 'disabled' : ''}>${i + 1}</button>`; }).join('')}</div></div>
      <div class="blo" id="horas"><h2>¿A qué hora?</h2>${!s.length ? '<p class="nada">Primero elige un servicio.</p>' : !C.f ? '<p class="nada">Elige un día.</p>' : !C.H ? '<p class="nada" role="status">Buscando horas libres…</p>' : C.H.e ? `<p class="nada">${esc(C.H.e)}</p>` : C.H.l.length ? `<div class="hg">${C.H.l.map(h => `<button type="button" data-a="hora" data-v="${h}" data-f="h${h}" aria-pressed="${C.h === h}">${hora(h)}</button>`).join('')}</div>` : '<p class="nada">No quedan horas libres ese día. Prueba con otro.</p>'}</div>
      <div class="campo"><label for="c-nota">Nota <span>(opcional)</span></label><textarea class="in" id="c-nota" rows="2" maxlength="300">${esc(C.nota)}</textarea></div>
      ${s.length ? `<dl class="tot">${s.map(x => `<div><dt>${esc(x.n)}</dt><dd>${plata(x.precio, n)}</dd></div>`).join('')}${C.f && C.h ? `<div class="c"><dt>Cuándo</dt><dd>${cuando({ fecha: C.f, hora: C.h })}</dd></div>` : ''}<div class="t"><dt>Total</dt><dd>${plata(tot, n)}</dd></div></dl>` : ''}
      <p class="chico gris campo">Pagas en el negocio. Puedes cancelar hasta ${n.agenda.cancelarH} horas antes. ${esc(n.nombre)} recibe tu nombre, tu teléfono y tu cita, nada más.</p><div class="err" id="err" role="alert"></div></div>`, foco);
    barra(`<button class="btn" data-a="citar" ${s.length && C.f && C.h ? '' : 'disabled'}><span>${ST.token ? 'Agendar cita' : 'Entrar y agendar'}</span><span class="num">${plata(tot, n)}</span></button>`);
    if (s.length && C.f && !C.H) horas(n);
  }
  let tH = 0;
  async function horas(n) { const t = ++tH; let H; try { H = { l: (await api(`/market/horas?c=${n.c}&fecha=${C.f}&servicios=${C.s.map(encodeURIComponent).join(',')}&empleado=${encodeURIComponent(C.e)}`)).horas }; } catch (e) { H = { e: e.message, l: [] }; } if (t !== tH || !C) return; C.H = H; if (!H.l.includes(C.h)) C.h = ''; if (R[2] === 'cita') vCita(n); }
  async function citar(b) {
    const n = NEG[C.c].n; if (!ST.token) { volverA = location.hash; return ir('#/entrar'); } b.disabled = true; C.k = C.k || rnd(12);
    try { const j = await api('/market/cita', { c: n.c, k: C.k, servicios: C.s, empleado: C.e, fecha: C.f, hora: C.h, nota: C.nota.trim() }); C = null; MIOS = null; toast('Enviada. Tu hora quedó apartada.'); history.replaceState(null, '', '#/n/' + n.c); ir('#/pedido/' + j.pedido.id); }
    catch (e) { if (e.fuera) { volverA = location.hash; return ir('#/entrar'); } if (!e.red) C.k = ''; b.disabled = false; if (e.ocupada) { C.h = ''; C.H = null; vCita(n); } $('#err').textContent = e.message; $('#err').scrollIntoView({ block: 'center' }); }
  }

  /* ---------- Mis pedidos ---------- */
  let vela = 0;
  const estT = p => p.tipo === 'cita' ? { aceptado: 'Confirmada', entregado: 'Completada', rechazado: 'No aceptada', cancelado: 'Cancelada' }[p.estado] || EST[p.estado] : p.estado === 'listo' && p.entrega === 'domicilio' ? 'En camino' : EST[p.estado];
  const sello = p => `<span class="sello${['rechazado', 'cancelado'].includes(p.estado) ? ' mal' : p.estado === 'nuevo' ? '' : ' ok'}">${estT(p)}</span>`;
  const queE = p => p.tipo === 'cita' ? p.items.map(i => i.n).join(', ') : p.items.map(i => i.cant + ' ' + i.n).join(', ');
  let masP = false;
  async function traeMios() { const j = await api('/market/mios'); MIOS = j.pedidos; masP = j.mas; nav(); return MIOS; }
  const pideCuenta = t => pinta(vacio('bolsa', t, 'Entra o crea tu cuenta para verlos.', '<a class="btn" href="#/entrar">Entrar o crear cuenta</a>'), true);
  async function vPedidos(t) {
    if (!ST.token) { volverA = '#/pedidos'; return pideCuenta('Tus pedidos y citas salen aquí'); }
    if (!MIOS) pinta('<p class="carga" role="status">Cargando…</p>', true); else pintaMios(true); await traeMios(); if (t !== turno) return; pintaMios(!V.querySelector('h1'));
    vela = setInterval(() => { if (!document.hidden && t === turno) traeMios().then(() => t === turno && pintaMios()).catch(() => {}); }, 20000);
  }
  function pintaMios(foco) {
    const f = p => `<a class="ped" href="#/pedido/${esc(p.id)}"><div><b>${esc(p.negocio.nombre)}</b><p class="chico gris">${esc(queE(p))}</p><p class="chico gris">${p.para ? cuando(p.para) : fechaL(new Date(p.creado - 4 * 36e5).toISOString().slice(0, 10))}</p></div><div class="der">${sello(p)}<p class="num"><b>${plata(p.total, p.negocio)}</b></p></div></a>`, a = MIOS.filter(p => VIVOS.includes(p.estado)), b = MIOS.filter(p => !VIVOS.includes(p.estado));
    pinta(`<div class="est"><h1>Mis pedidos</h1>${!MIOS.length ? vacio('bolsa', 'Todavía no has pedido nada', 'Lo que pidas o agendes sale aquí, con su estado.', '<a class="btn" href="#/">Ver negocios</a>') : `${a.length ? `<div class="blo"><h2>En curso</h2>${a.map(f).join('')}</div>` : ''}${b.length ? `<div class="blo"><h2>Historial</h2>${b.map(f).join('')}</div>` : ''}${masP ? '<div class="pila"><button class="btn line" data-a="masp">Ver más</button></div>' : ''}`}</div>`, foco);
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
    const n = p.negocio, cita = p.tipo === 'cita', dom = p.entrega === 'domicilio', no = ['rechazado', 'cancelado'].includes(p.estado), que = cita ? 'cita' : p.tipo;
    const pasos = cita ? ['nuevo', 'aceptado', 'entregado'] : ['nuevo', 'aceptado', 'preparando', 'listo', 'entregado'], i = pasos.indexOf(p.estado), T = cita ? { nuevo: 'Enviada', aceptado: 'Confirmada', entregado: 'Completada' } : { nuevo: 'Enviado', aceptado: 'Aceptado', preparando: 'Preparando', listo: dom ? 'En camino' : 'Listo para recoger', entregado: 'Entregado' };
    const t = { nuevo: cita ? 'Falta que confirmen tu cita' : `Esperando que ${esc(n.nombre)} responda`, aceptado: cita ? 'Tu cita está confirmada' : `Aceptaron tu ${que}`, preparando: `Están preparando tu ${que}`, listo: dom ? `Tu ${que} va en camino` : `Tu ${que} está listo para recoger`, entregado: cita ? 'Cita completada' : `${may(que)} entregado`, rechazado: `No pudieron aceptar tu ${que}`, cancelado: cita ? 'Cita cancelada' : `${may(que)} cancelado` }[p.estado];
    pinta(`<div class="est"><a class="volver" href="#/pedidos">${ic('izq')}Mis pedidos</a><section class="estado"><p class="chico gris">${may(que)} ${esc(p.codigo)} · ${esc(n.nombre)}</p><h1>${t}</h1>${p.estado === 'nuevo' && cita ? '<p class="gris">La hora ya está apartada para ti.</p>' : ''}${no && p.motivo ? `<p class="err">${esc(p.motivo)}</p>` : ''}
      ${no ? '' : `<ol class="pasos">${pasos.map((x, k) => `<li class="${k <= i ? 'ya' : ''}"${k === i ? ' aria-current="step"' : ''}>${T[x]}</li>`).join('')}</ol>`}</section>
      ${p.para && p.para.fecha ? `<div class="grande">${ic('cal')}<span>${cuando(p.para)}${p.para.con ? ' con ' + esc(p.para.con) : ''}</span></div>` : ''}<div id="avi"></div>
      <dl class="tot">${p.items.map(x => `<div><dt>${cita ? '' : x.cant + ' × '}${esc(x.n)}</dt><dd>${plata(x.cant * x.precio, n)}</dd></div>`).join('')}${p.envio ? `<div><dt>Envío</dt><dd>${plata(p.envio, n)}</dd></div>` : ''}<div class="t"><dt>Total</dt><dd>${plata(p.total, n)}</dd></div></dl>
      <div class="info">${cita ? '' : `<div>${ic(dom ? 'carro' : 'tienda')}<span>${dom ? 'A domicilio: ' + esc(p.direccion) : 'Lo recoges' + (n.direccion ? ' en ' + esc(n.direccion) : '')}</span></div>`}${cita && n.direccion ? `<div>${ic('pin')}<span>${esc(n.direccion)}</span></div>` : ''}${p.nota ? `<div>${ic('chat')}<span>${esc(p.nota)}</span></div>` : ''}</div>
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
  function entro(j) { ST.token = j.token; ST.cuenta = j.cuenta; ST.tuvo = 1; X = null; E = { modo: '', nom: '', ape: '', tel: '', clave: '', ac: false }; MIOS = null; P = P && { ...P, dir: P.dir || j.cuenta.direccion || '', ref: P.ref || j.cuenta.referencia || '' }; guardar(); toast('Hola, ' + j.cuenta.nombre.split(' ')[0]); traeMios().catch(() => {}); const v = volverA; volverA = ''; reemplaza(v || '#/'); }
  async function vCuenta(t) {
    const p = c => pinta(`<div class="est"><h1>Mi cuenta</h1><p class="gris num">${telV(c.tel)}</p><form id="fd" novalidate><div class="campo"><label for="d-nom">Nombre</label><input class="in" id="d-nom" type="text" maxlength="60" autocomplete="name" value="${esc(c.nombre)}"></div><div class="campo"><label for="d-dir">Dirección <span>(para domicilio)</span></label><input class="in" id="d-dir" type="text" maxlength="200" autocomplete="street-address" value="${esc(c.direccion)}"></div><div class="campo"><label for="d-ref">Referencia <span>(opcional)</span></label><input class="in" id="d-ref" type="text" maxlength="150" value="${esc(c.referencia)}"></div><div class="err" id="err" role="alert"></div><button class="btn todo campo">Guardar</button></form>
      <p class="chico gris campo">Un negocio solo ve tu nombre y tu teléfono cuando le pides algo, y tu dirección si es a domicilio.</p><div class="pila"><button class="btn line" data-a="salir">Salir</button><button class="link" data-a="borrar">Borrar mi cuenta</button></div><p class="pie"><a href="../privacidad.html">Privacidad</a> · <a href="../terminos.html">Términos</a></p></div>`, true);
    if (ST.cuenta) p(ST.cuenta); const j = await api('/cuenta'); if (t !== turno) return; const igual = JSON.stringify(ST.cuenta) === JSON.stringify(j.cuenta); ST.cuenta = j.cuenta; guardar(); if (!igual) p(j.cuenta);
  }
  async function guardaDatos() { const c = { nombre: $('#d-nom').value.trim(), direccion: $('#d-dir').value.trim(), referencia: $('#d-ref').value.trim() }; if (c.nombre.length < 2) return errE('Escribe tu nombre.', '#d-nom'); try { await api('/cuenta/datos', c); ST.cuenta = { ...ST.cuenta, ...c }; guardar(); errE(''); toast('Guardado'); } catch (e) { errE(e.message); } }
  function vBorrar() { pinta(`<div class="est"><a class="volver" href="#/cuenta" data-a="vuelvec">${ic('izq')}Mi cuenta</a><h1>Borrar mi cuenta</h1><p class="campo">Se borran tu nombre, tu teléfono, tu dirección y tu contraseña. Lo que ya compraste queda en el registro del negocio. No se puede deshacer.</p><form id="fb" novalidate><div class="campo"><label for="b-cl">Escribe tu contraseña para confirmar</label><input class="in" id="b-cl" type="password" autocomplete="current-password" maxlength="100"></div><div class="err" id="err" role="alert"></div><button class="btn mal todo campo">Borrar mi cuenta para siempre</button></form></div>`, true); }
  async function borrar() { const clave = $('#b-cl').value; if (!clave) return errE('Escribe tu contraseña.', '#b-cl'); try { await api('/cuenta/borrar', { clave }); await sinAvisos(); fuera(); toast('Tu cuenta quedó borrada'); } catch (e) { errE(e.message); } }
  function fuera() { ST = { token: '', cuenta: null, disp: ST.disp, carritos: {}, zona: ST.zona, tuvo: ST.tuvo }; MIOS = null; P = null; C = null; guardar(); ir('#/'); }

  /* ---------- Toques y escritura ---------- */
  const deN = () => NEG[(R[1] || '').toUpperCase()]?.n;
  const A = {
    otra: () => ruta(), fil: b => { Q[b.dataset.k] = b.dataset.v; lista(); buscar(); }, limpiar: () => { Q = { q: '', cat: '', ofrece: '' }; ST.zona = ''; guardar(); $('#q').value = ''; buscar(); },
    tab: b => { tab = b.dataset.v; vNegocio(deN()); }, agendar: b => { const n = deN(); C = { c: n.c, s: [b.dataset.id], e: 'any', f: '', h: '', nota: '', mes: hoyRD().slice(0, 7), H: null, k: '' }; ir('#/n/' + n.c + '/cita'); },
    cant: b => { const n = deN(), c = car(n), id = b.dataset.id, k = Math.max(0, Math.min(99, (c.i[id] || 0) + +b.dataset.d)); if (k) c.i[id] = k; else delete c.i[id]; if (!Object.keys(c.i).length) delete ST.carritos[n.c]; if (P) P.k = ''; guardar(); if (R[2] === 'pedir') vPedir(n); else { const f = b.dataset.f; $('#cat').innerHTML = catalogo(n); ([...V.querySelectorAll('[data-f]')].find(x => x.dataset.f === f) || [...V.querySelectorAll('[data-f]')].find(x => x.dataset.f === '+' + id))?.focus({ preventScroll: true }); barraCarro(n); } },
    pedir, citar, ubi: b => { if (!navigator.geolocation) return toast('Este aparato no da la ubicación.'); b.disabled = true; navigator.geolocation.getCurrentPosition(p => { P.ubi = { lat: p.coords.latitude, lng: p.coords.longitude, prec: p.coords.accuracy }; if (R[2] === 'pedir') vPedir(deN()); }, () => { b.disabled = false; toast('No se pudo tomar tu ubicación. Con la dirección basta.'); }, { enableHighAccuracy: true, timeout: 12000 }); }, sinubi: () => { P.ubi = null; vPedir(deN()); },
    emp: b => { C.e = b.dataset.v; C.H = null; C.k = ''; const n = deN(); if (C.f && cerr(n, C.f)) { C.f = ''; C.h = ''; } vCita(n); }, mes: b => { const d = F(C.mes + '-01'); d.setUTCMonth(d.getUTCMonth() + +b.dataset.d); C.mes = d.toISOString().slice(0, 7); vCita(deN()); }, dia: b => { C.f = b.dataset.v; C.h = ''; C.H = null; C.k = ''; vCita(deN()); $('#horas').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, hora: b => { C.h = b.dataset.v; C.k = ''; vCita(deN()); },
    masp: async b => { b.disabled = true; try { const j = await api('/market/mios?antes=' + MIOS[MIOS.length - 1].creado); MIOS.push(...j.pedidos); masP = j.mas; clearInterval(vela); pintaMios(); } catch (e) { b.disabled = false; toast(e.message); } },
    cancelar: async b => { if (!confirm('¿Seguro que quieres cancelar?')) return; b.disabled = true; try { const j = await api('/market/cancelar', { id: b.dataset.id }); MIOS = null; clearInterval(vela); pintaPed(j.pedido); traeMios().catch(() => {}); toast('Cancelado'); } catch (e) { b.disabled = false; $('#err').textContent = e.message; if (e.s === 409) ruta(); toast(e.message); } },
    avisos, modo: b => { E.modo = b.dataset.v; if (E.modo === 'recuperar') E.clave = ''; vEntrar(); }, ver: b => { const i = $('#e-clave'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.textContent = v ? 'Ocultar' : 'Mostrar'; b.setAttribute('aria-pressed', v); },
    reenviar: async b => { b.disabled = true; try { const j = await api(rutaE(), datosE()); X.hasta = Date.now() + (j.espera || 60) * 1000; toast('Te mandamos otro código'); } catch (e) { errE(e.message); } reenv(); }, cambiarn: () => { X = null; vEntrar(true); $('#e-tel').focus(); },
    salir: async () => { await sinAvisos(); await api('/cuenta/salir', {}).catch(() => {}); fuera(); toast('Saliste de tu cuenta'); }, borrar: () => vBorrar(), vuelvec: (b, ev) => { ev.preventDefault(); ruta(); },
  };
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b && !b.disabled && Object.hasOwn(A, b.dataset.a)) A[b.dataset.a](b, ev); });
  V.addEventListener('submit', ev => { ev.preventDefault(); ({ fe: entrar, fc: confirma, fd: guardaDatos, fb: borrar })[ev.target.id]?.(); });
  let tB;
  V.addEventListener('input', ev => {
    const e = ev.target, v = e.value; if (e.getAttribute('aria-invalid')) { e.removeAttribute('aria-invalid'); if ($('#err')) $('#err').textContent = ''; }
    if (e.id === 'q') { Q.q = v; clearTimeout(tB); tB = setTimeout(buscar, 250); } else if (e.id === 'bp') { bP = v; $('#cat').innerHTML = catalogo(deN()); }
    else if (e.id === 'p-dir') { P.dir = v; P.k = ''; } else if (e.id === 'p-ref') { P.ref = v; P.k = ''; } else if (e.id === 'p-nota') { P.nota = v; P.k = ''; } else if (e.id === 'c-nota') { C.nota = v; C.k = ''; }
    else if (/^e-(nom|ape|tel|clave)$/.test(e.id)) E[e.id.slice(2)] = v; else if (e.id === 'e-ac') E.ac = e.checked;
    else if (e.id === 'x-cod') { e.value = v.replace(/\D/g, ''); if (e.value.length === 6) confirma(); }
  });
  V.addEventListener('change', ev => {
    const e = ev.target;
    if (e.id === 'zona') { ST.zona = e.value; guardar(); buscar(); } else if (e.id === 'ofrece') { Q.ofrece = e.value; buscar(); }
    else if (e.name === 'tipo' || e.name === 'entrega') { P[e.name] = e.value; P.k = ''; vPedir(deN()); } else if (e.id === 'p-fecha' || e.id === 'p-hora') { P[e.id.slice(2)] = e.value; P.k = ''; vPedir(deN()); }
    else if (e.name === 'serv') { C.s = [...V.querySelectorAll('[name=serv]:checked')].map(x => x.value); C.H = null; C.k = ''; vCita(deN()); }
  });
  V.addEventListener('error', ev => { const i = ev.target; if (i.tagName === 'IMG') i.closest('.logo') ? i.replaceWith((i.closest('.neg,.cabn')?.querySelector('h1,h2')?.textContent || '').trim().charAt(0).toUpperCase()) : i.remove(); }, true);
  addEventListener('hashchange', ruta);
  addEventListener('storage', ev => { if (ev.key === K && ev.newValue) { try { const n = JSON.parse(ev.newValue), otra = n.token !== ST.token; ST = { ...ST, ...n }; if (otra) { MIOS = null; P = null; C = null; ruta(); } } catch (e) {} } });
  if ('serviceWorker' in navigator) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {}));
    navigator.serviceWorker.addEventListener('message', ev => { const m = ev.data || {}; if (m.tipo === 'abrir' && /^#\//.test(m.hash || '')) ir(m.hash); else if (m.tipo === 'cambio' && /^pedidos?$/.test(R[0])) ruta(); });
  }
  if (ST.token) traeMios().catch(() => {});
  ruta();
})();
