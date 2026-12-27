'use strict';
/* Animación de bienvenida, una vez por sesión: suben las barras de Grow, aparece el nombre y el verde llena la pantalla
   y se recoge en el encabezado del inicio. Todo es SVG y CSS: nítido en cualquier pantalla. */
(function () {
  const B = document.getElementById('bienv'), F = document.getElementById('bvF'), K = 'grow_market_bienvenida';
  let vista = false; try { vista = !!sessionStorage.getItem(K); sessionStorage.setItem(K, '1'); } catch (e) {}
  if (vista || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return B.remove();
  F.innerHTML = '<i></i>';
  B.hidden = false; document.documentElement.classList.add('con-bienv');
  let fin = false; const T = [], luego = (f, ms) => T.push(setTimeout(f, ms));
  function cierra(ya) {
    if (fin) return; fin = true; T.forEach(clearTimeout); document.documentElement.classList.remove('con-bienv'); removeEventListener('keydown', tecla);
    if (ya) { B.classList.add('fuera'); setTimeout(() => B.remove(), 200); } else B.remove();
  }
  const tecla = e => { if (e.key === 'Escape') cierra(true); };
  document.getElementById('bvS').addEventListener('click', () => cierra(true)); addEventListener('keydown', tecla);
  const V = F.firstChild, sube = `inset(${innerHeight}px 0 0 0 round 40px 40px 0 0)`, todo = 'inset(0 0 0 0 round 0)';
  /* 1.5 s: el verde sube por toda la pantalla */
  luego(() => { V.style.visibility = 'visible'; V.animate([{ clipPath: sube }, { clipPath: todo }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' }); }, 1500);
  /* 2 s: se recoge en el encabezado, que ya está debajo */
  luego(() => {
    B.classList.add('abre'); scrollTo(0, 0); const e = document.querySelector('.cab-v'), q = e && e.getBoundingClientRect(), r = e ? parseFloat(getComputedStyle(e).borderBottomLeftRadius) || 0 : 0;
    V.animate([{ clipPath: todo }, { clipPath: q && q.height ? `inset(${q.top}px 0 ${innerHeight - q.bottom}px 0 round 0 0 ${r}px ${r}px)` : `inset(0 0 ${innerHeight}px 0 round 0)` }], { duration: 560, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'both' });
  }, 2020);
  luego(() => cierra(false), 2600);
})();
