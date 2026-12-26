'use strict';
/* Animación de bienvenida, una vez por sesión: suben las barras de Grow, aparece el nombre y las barras de colores
   de las categorías se acomodan en su lugar de la pantalla de inicio. Todo es SVG y CSS: nítido en cualquier pantalla. */
(function () {
  const B = document.getElementById('bienv'), F = document.getElementById('bvF'), K = 'grow_market_bienvenida';
  let vista = false; try { vista = !!sessionStorage.getItem(K); sessionStorage.setItem(K, '1'); } catch (e) {}
  if (vista || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return B.remove();
  const COL = ['comida', 'tienda', 'ferreteria', 'salon', 'barberia', 'spa', 'colmado', 'salud'], ALTO = [.46, .7, .55, .86, .62, .94, .74, 1];
  F.innerHTML = COL.map(c => `<i class="c-${c}"></i>`).join('');
  B.hidden = false; document.documentElement.classList.add('con-bienv');
  let fin = false; const T = [], luego = (f, ms) => T.push(setTimeout(f, ms));
  function cierra(ya) {
    if (fin) return; fin = true; T.forEach(clearTimeout); document.documentElement.classList.remove('con-bienv'); removeEventListener('keydown', tecla);
    if (ya) { B.classList.add('fuera'); setTimeout(() => B.remove(), 200); } else B.remove();
  }
  const tecla = e => { if (e.key === 'Escape') cierra(true); };
  document.getElementById('bvS').addEventListener('click', () => cierra(true)); addEventListener('keydown', tecla);
  const rec = (x, y, w, h, r) => `inset(${y}px ${innerWidth - x - w}px ${innerHeight - y - h}px ${x}px round ${r}px)`;
  /* 1.55 s: suben los colores por toda la pantalla */
  luego(() => {
    const l = [...F.children], n = l.length, an = innerWidth / n, m = Math.min(an * .14, 18), al = i => innerHeight * ALTO[i] * .4;
    l.forEach((e, i) => { e._r = [i * an + m / 2, innerHeight - al(i), an - m, al(i) + 60, (an - m) / 2]; e.style.visibility = 'visible';
      e.animate([{ clipPath: rec(e._r[0], innerHeight, e._r[2], 60, e._r[4]) }, { clipPath: rec(...e._r) }], { duration: 480, delay: i * 30, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' }); });
  }, 1550);
  /* 2.2 s: cada color viaja a su barra de la pantalla de inicio. Si esa pantalla no está, se van hacia abajo */
  luego(() => {
    B.classList.add('abre'); const d = [...document.querySelectorAll('#v .barras .ba')]; scrollTo(0, 0);
    [...F.children].forEach((e, i) => {
      const cl = e.className, t = d.find(x => x.closest('.' + cl)), q = t && t.getBoundingClientRect(), vale = q && q.width && q.left < innerWidth;
      e.animate([{ clipPath: rec(...e._r) }, { clipPath: vale ? rec(q.left, q.top, q.width, q.height, Math.min(q.width / 2, parseFloat(getComputedStyle(t).borderTopLeftRadius) || 0)) : rec(e._r[0], innerHeight + 4, e._r[2], 60, e._r[4]) }], { duration: 620, delay: i * 14, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'both' });
    });
  }, 2200);
  luego(() => cierra(false), 2960);
})();
