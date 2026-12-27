'use strict';
/* Modo de temporada: cambia las imágenes y los adornos sin tocar el diseño.
   Para encenderlo, pon en ACTIVA una de estas palabras y publica:
     'no'          sin temporada (lo normal)
     'auto'        se enciende y se apaga sola según las fechas de abajo
     'navidad'     siempre encendida, igual con cualquier otra de la lista
   Para agregar una temporada: una línea aquí y una carpeta img/<nombre>/ con su adorno.svg y las imágenes que cambian.
   Lo que no esté en «cambia» sigue con su imagen de siempre. */
const TEMPORADA = (() => {
  const ACTIVA = 'no';
  const LISTA = {
    /* desde y hasta: mes-día. cambia: qué imágenes tienen versión de temporada en su carpeta */
    navidad: { desde: '12-01', hasta: '01-06', saludo: 'Feliz Navidad', cambia: ['tiendas', 'postres'] },
    sanvalentin: { desde: '02-07', hasta: '02-14', saludo: 'Feliz San Valentín', cambia: ['tiendas', 'postres'] },
  };
  const hoy = new Date(Date.now() - 4 * 36e5).toISOString().slice(5, 10), enFecha = t => t.desde <= t.hasta ? hoy >= t.desde && hoy <= t.hasta : hoy >= t.desde || hoy <= t.hasta;
  /* En esta computadora se puede mirar cualquiera con ?temporada=navidad */
  const prueba = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && new URLSearchParams(location.search).get('temporada');
  const k = prueba || (ACTIVA === 'auto' ? Object.keys(LISTA).find(x => enFecha(LISTA[x])) : ACTIVA), t = Object.hasOwn(LISTA, k || '') ? LISTA[k] : null;
  return { nombre: t ? k : '', saludo: t ? t.saludo : '', adorno: t ? `img/${k}/adorno.svg` : '', imagen: n => `img/${t && t.cambia.includes(n) ? k + '/' : ''}${n}.webp` };
})();
