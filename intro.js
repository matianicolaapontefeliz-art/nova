/* Intro de Grow: tres columnas de cristal y metal salen del suelo, un haz de luz revela «grow» y la escena se funde hacia la app.
   WebGL2 directo, sin librerías ni archivos: figuras, luces, texturas y sonido se calculan aquí mismo.
   Uso: GrowIntro.abrir({ alTerminar, sonido, calidad: 'auto'|'alta'|'ligera'|'svg', quieto }) → { saltar, fin } */
window.GrowIntro = (() => {
'use strict';
/* Las mismas letras de logo-grow.svg pasadas a puntos y triángulos (herramientas/intro/hornear.cjs). Décimas de unidad del logo, centro en 0 */
const LETRAS = [{c:[[-1596,-1060,-1615,-1033,-1636,-1008,-1658,-985,-1683,-965,-1710,-947,-1738,-932,-1768,-919,-1800,-909,-1834,-902,-1870,-897,-1908,-896,-1958,-899,-2007,-906,-2053,-919,-2097,-936,-2138,-958,-2177,-985,-2213,-1016,-2246,-1050,-2275,-1089,-2302,-1131,-2324,-1177,-2343,-1226,-2358,-1278,-2369,-1333,-2376,-1391,-2378,-1452,-2376,-1512,-2369,-1569,-2359,-1623,-2344,-1675,-2326,-1723,-2304,-1768,-2279,-1810,-2251,-1849,-2219,-1883,-2184,-1913,-2147,-1940,-2106,-1962,-2064,-1979,-2019,-1992,-1971,-1999,-1922,-2002,-1885,-2001,-1850,-1996,-1815,-1989,-1783,-1980,-1751,-1968,-1721,-1953,-1693,-1936,-1665,-1916,-1640,-1894,-1615,-1870,-1592,-1844,-1592,-1976,-1594,-2021,-1602,-2062,-1613,-2098,-1630,-2130,-1651,-2157,-1677,-2179,-1707,-2196,-1742,-2209,-1781,-2216,-1824,-2219,-1864,-2217,-1901,-2211,-1936,-2201,-1968,-2187,-1996,-2170,-2021,-2149,-2043,-2124,-2060,-2095,-2300,-2095,-2314,-2098,-2321,-2107,-2322,-2122,-2312,-2159,-2298,-2193,-2281,-2226,-2260,-2257,-2235,-2285,-2208,-2311,-2177,-2336,-2144,-2357,-2107,-2377,-2068,-2394,-2026,-2409,-1982,-2421,-1935,-2431,-1886,-2437,-1835,-2442,-1782,-2443,-1728,-2441,-1676,-2436,-1627,-2427,-1581,-2415,-1538,-2399,-1498,-2380,-1461,-2357,-1427,-2331,-1397,-2302,-1371,-2270,-1348,-2234,-1329,-2196,-1315,-2154,-1304,-2109,-1297,-2061,-1295,-2010,-1295,-939,-1297,-928,-1304,-921,-1315,-919,-1571,-919,-1582,-921,-1588,-927,-1590,-938],[-1793,-1139,-1759,-1146,-1728,-1159,-1699,-1176,-1673,-1198,-1650,-1224,-1630,-1253,-1613,-1286,-1600,-1322,-1590,-1361,-1584,-1403,-1582,-1447,-1584,-1491,-1590,-1533,-1600,-1572,-1613,-1608,-1630,-1641,-1650,-1670,-1673,-1696,-1699,-1718,-1728,-1735,-1759,-1748,-1793,-1755,-1829,-1758,-1865,-1755,-1899,-1748,-1930,-1735,-1959,-1718,-1985,-1696,-2008,-1670,-2028,-1641,-2044,-1608,-2058,-1572,-2067,-1533,-2073,-1491,-2075,-1447,-2073,-1403,-2067,-1361,-2058,-1322,-2044,-1286,-2028,-1253,-2008,-1224,-1985,-1198,-1959,-1176,-1930,-1159,-1899,-1146,-1865,-1139,-1829,-1136]],t:[27,153,154,152,153,27,27,28,29,29,30,31,31,32,33,33,34,35,35,36,37,37,38,39,39,40,41,41,42,43,43,44,45,45,46,47,47,48,49,49,50,51,51,52,53,72,73,74,74,75,76,76,77,78,78,79,80,80,81,82,82,83,84,84,85,86,86,87,88,88,89,90,90,91,92,92,93,94,94,95,96,96,97,98,98,99,100,100,101,102,102,103,104,104,105,106,106,107,108,108,109,110,110,111,112,112,113,114,114,115,116,116,117,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,17,18,18,19,20,20,21,22,22,23,24,24,25,26,26,27,154,151,152,27,27,29,31,31,33,35,35,37,39,39,41,43,43,45,47,47,49,51,51,53,54,71,72,74,74,76,78,78,80,82,82,84,86,86,88,90,90,92,94,94,96,98,98,100,102,102,104,106,106,108,110,110,112,114,114,116,0,0,2,4,4,6,8,8,10,12,12,14,16,16,18,20,20,22,24,24,26,154,150,151,27,27,31,35,35,39,43,43,47,51,70,71,74,74,78,82,82,86,90,90,94,98,98,102,106,106,110,114,0,4,8,8,12,16,16,20,24,24,154,155,149,150,27,27,35,43,43,51,54,69,70,74,74,82,90,90,98,106,106,114,0,0,8,16,16,24,155,148,149,27,68,69,74,16,155,156,147,148,27,68,74,90,16,156,157,146,147,27,67,68,90,16,157,158,145,146,27,66,67,90,16,158,159,145,27,43,65,66,90,16,159,160,144,145,43,64,65,90,16,160,161,143,144,43,63,64,90,16,161,162,142,143,43,62,63,90,16,162,163,141,142,43,61,62,90,0,16,163,140,141,43,60,61,90,0,163,164,139,140,43,60,90,106,0,164,165,138,139,43,59,60,106,0,165,118,137,138,43,58,59,106,0,118,119,136,137,43,57,58,106,0,119,120,135,136,43,56,57,106,0,120,121,135,43,54,55,56,106,0,121,122,134,135,54,54,55,106,0,122,123,133,134,54,0,123,124,132,133,54,0,124,125,131,132,54,0,125,126,130,131,54,106,0,126,129,130,54,106,126,127,129,54,106,106,127,128,128,129,106]},{c:[[-1121,-1980,-1119,-1992,-1112,-1999,-1100,-2001,-842,-2001,-830,-1999,-823,-1992,-820,-1980,-820,-1398,-817,-1357,-810,-1319,-797,-1285,-780,-1254,-758,-1228,-732,-1205,-702,-1188,-667,-1175,-629,-1167,-588,-1164,-494,-1164,-485,-1162,-479,-1158,-477,-1150,-477,-941,-479,-930,-485,-922,-494,-916,-507,-913,-524,-910,-543,-908,-564,-907,-600,-908,-634,-913,-665,-920,-695,-931,-723,-946,-749,-964,-772,-985,-793,-1009,-812,-1037,-828,-1068,-832,-937,-835,-926,-841,-920,-852,-918,-1102,-918,-1113,-920,-1119,-926,-1121,-936]],t:[47,48,0,0,1,2,2,3,4,4,5,6,6,7,8,18,19,20,20,21,22,22,23,24,24,25,26,26,27,28,28,29,30,30,31,32,32,33,34,34,35,36,36,37,38,38,39,40,40,41,42,42,43,44,44,45,46,46,47,0,0,2,4,4,6,8,18,20,22,22,24,26,26,28,30,30,32,34,34,36,38,40,42,44,44,46,0,0,4,8,17,18,22,22,26,30,30,34,38,40,44,0,0,8,9,17,22,30,30,38,40,40,0,9,16,17,30,40,9,10,15,16,30,40,10,11,14,15,30,40,11,12,13,14,30,30,40,12,12,13,30]},{c:[[118,-895,59,-898,3,-906,-51,-919,-102,-936,-150,-959,-196,-986,-238,-1017,-276,-1052,-311,-1091,-342,-1134,-368,-1181,-391,-1231,-408,-1284,-421,-1340,-429,-1399,-432,-1460,-429,-1521,-421,-1580,-408,-1636,-391,-1689,-368,-1739,-342,-1786,-311,-1829,-276,-1868,-238,-1903,-196,-1934,-150,-1961,-102,-1984,-51,-2001,3,-2014,59,-2022,118,-2025,176,-2022,232,-2014,286,-2001,337,-1984,386,-1961,431,-1934,473,-1903,511,-1868,546,-1829,577,-1786,604,-1739,626,-1689,644,-1636,657,-1580,665,-1521,668,-1460,665,-1399,657,-1340,644,-1284,626,-1231,604,-1181,577,-1134,546,-1091,511,-1052,473,-1017,431,-986,386,-959,337,-936,286,-919,232,-906,176,-898],[118,-1139,152,-1141,184,-1148,214,-1159,241,-1174,266,-1193,289,-1216,309,-1242,326,-1271,340,-1303,351,-1339,359,-1377,364,-1417,366,-1460,364,-1503,359,-1543,351,-1581,340,-1617,326,-1649,309,-1678,289,-1704,266,-1727,241,-1746,214,-1761,184,-1772,152,-1779,118,-1781,84,-1779,52,-1772,22,-1761,-5,-1746,-30,-1727,-53,-1704,-73,-1678,-90,-1649,-104,-1617,-115,-1581,-123,-1543,-128,-1503,-130,-1460,-128,-1417,-123,-1377,-115,-1339,-104,-1303,-90,-1271,-73,-1242,-53,-1216,-30,-1193,-5,-1174,22,-1159,52,-1148,84,-1141]],t:[16,103,104,102,103,16,16,17,18,18,19,20,20,21,22,22,23,24,24,25,26,26,27,28,28,29,30,30,31,32,32,33,34,34,35,36,36,37,38,38,39,40,40,41,42,42,43,44,44,45,46,46,47,48,48,49,50,50,51,52,52,53,54,54,55,56,56,57,58,58,59,60,60,61,62,62,63,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,104,105,101,102,16,16,18,20,20,22,24,24,26,28,28,30,32,32,34,36,36,38,40,40,42,44,44,46,48,48,50,52,52,54,56,56,58,60,60,62,0,0,2,4,4,6,8,8,10,12,12,14,16,16,105,106,100,101,16,16,20,24,24,28,32,32,36,40,40,44,48,48,52,56,56,60,0,0,4,8,8,12,16,16,106,107,99,100,16,16,24,32,32,40,48,48,56,0,0,8,16,16,107,108,98,99,16,0,16,108,97,98,16,0,108,109,96,97,16,0,109,110,95,96,16,0,110,111,94,95,16,0,111,112,94,16,32,0,112,113,93,94,32,0,113,114,92,93,32,0,114,115,91,92,32,0,115,64,90,91,32,0,64,65,89,90,32,0,65,66,88,89,32,0,66,67,87,88,32,0,67,68,86,87,32,48,0,68,85,86,32,48,68,69,84,85,32,48,69,70,83,84,32,48,70,71,82,83,32,48,71,72,82,32,48,48,72,73,81,82,48,48,73,74,80,81,48,48,74,75,79,80,48,48,75,76,78,79,48,48,76,77,77,78,48]},{c:[[1034,-1998,1338,-1998,1542,-1310,1750,-1998,2054,-1998,2378,-950,2378,-922,2070,-922,1881,-1658,1678,-922,1410,-922,1205,-1658,1014,-922,706,-922]],t:[12,13,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,11,12,0,4,6,8,11,0,2,2,4,8,10,11,2,2,8,10]}];
const BARRAS = [[-1.0625, .02, .876], [-.0195, .02, 1.655], [1.0225, .02, 2.435]]; /* centro x, base y, tope y */
const R = .3125, MARCO = .07, PISO = -2.5, INCL = .22;
/* Tiempos en segundos */
const T = { sale: [.2, .5, .8], dura: 1.05, golpe: 1.42, haz: [1.38, 2.3], fundido: 3.2, fin: 3.85 };

/* ---------- Matemática mínima ---------- */
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t;
const paso = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const sale = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4.2);
const golpe = (t, t0, sube, baja) => t < t0 ? 0 : t < t0 + sube ? (t - t0) / sube : Math.exp(-(t - t0 - sube) / baja);
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* ---------- Figuras: contorno → pieza con volumen y canto redondeado ---------- */
function pieza(contornos, tris, { h, bisel, z = 0, anillos = 5 }, sal) {
  const base0 = sal.v.length / 7, { v, i } = sal, tapa = [];
  for (const c of contornos) {
    const n = c.length, seg = c.map((p, k) => { const q = c[(k + 1) % n]; return uni([q[1] - p[1], p[0] - q[0]]); });
    const esq = c.map((p, k) => { const a = seg[(k + n - 1) % n], b = seg[k], s = a[0] * b[0] + a[1] * b[1], m = uni([a[0] + b[0], a[1] + b[1]]); return { m, l: Math.min(2, 1 / Math.sqrt((1 + s) / 2)), liso: s > .82 }; });
    const en = (k, d) => [c[k][0] - esq[k].m[0] * esq[k].l * d, c[k][1] - esq[k].m[1] * esq[k].l * d];
    c.forEach((p, k) => tapa.push(en(k, bisel)));
    const per = [0]; c.forEach((p, k) => { const q = c[(k + 1) % n]; per.push(per[k] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n, b = v.length / 7;
      for (const [e, s] of [[k, per[k]], [k2, per[k + 1]]]) {
        const nn = esq[e].liso ? esq[e].m : seg[k];
        for (let a = 0; a <= anillos + 1; a++) {
          const an = Math.min(a, anillos) / anillos * Math.PI / 2, q = en(e, bisel * (1 - Math.sin(an))), zz = a > anillos ? -h : h - bisel * (1 - Math.cos(an));
          v.push(q[0], q[1], zz + z, nn[0] * Math.sin(an), nn[1] * Math.sin(an), Math.cos(an), s / per[n]);
        }
      }
      const m = anillos + 2; for (let a = 0; a < m - 1; a++) i.push(b + a, b + a + 1, b + m + a, b + m + a, b + a + 1, b + m + a + 1);
    }
  }
  const b = v.length / 7; tapa.forEach(p => v.push(p[0], p[1], h + z, 0, 0, 1, -1)); tris.forEach(t => i.push(b + t));
}
/* Contorno de una barra del logo, empezando por abajo al centro */
function capsula(x, y0, y1, r, n = 26) {
  const c = [], a = (cy, d, h) => { for (let k = 0; k <= n; k++) { const t = mez(d, h, k / n); c.push([x + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
  a(y0 + R, -Math.PI / 2, 0); a(y1 - R, 0, Math.PI); a(y0 + R, Math.PI, Math.PI * 1.5 - Math.PI / 2 / n); return c;
}
function figuras() {
  const sal = { v: [], i: [] }, tramos = [], abre = f => { const a = sal.i.length; f(); tramos.push([a, sal.i.length - a]); };
  for (const [x, y0, y1] of BARRAS) {
    const g = capsula(x, y0, y1, R - MARCO - .002), f = capsula(x, y0, y1, R), d = capsula(x, y0, y1, R - MARCO), n = f.length;
    abre(() => pieza([g], g.slice(2).flatMap((_, k) => [0, k + 1, k + 2]), { h: .2, bisel: .13, anillos: 8 }, sal));
    abre(() => { const t = []; for (let k = 0; k < n; k++) { const q = (k + 1) % n; t.push(k, q, n + (n - 1 - k), n + (n - 1 - k), q, n + (n - 1 - q)); } pieza([f, d.slice().reverse()], t, { h: .235, bisel: .022, anillos: 5 }, sal); });
  }
  abre(() => { for (const l of LETRAS) pieza(l.c.map(c => { const o = []; for (let k = 0; k < c.length; k += 2) o.push([c[k] / 1000, c[k + 1] / 1000]); return o; }), l.t, { h: .17, bisel: .05, anillos: 6 }, sal); });
  return { v: new Float32Array(sal.v), i: new Uint16Array(sal.i), tramos };
}

/* ---------- Programas de la tarjeta gráfica ---------- */
const CAB = `#version 300 es
precision highp float;precision highp int;
#define PISO ${PISO.toFixed(2)}
#define INCL ${INCL.toFixed(2)}
`;
const V_PIEZA = CAB + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aS;
uniform mat4 uVP;uniform float uSube,uEspejo,uHaz;uniform int uMat;out vec3 vP,vN,vL;out float vS;
void main(){vec3 p=aP;vL=aP;vN=aN;vS=aS;
 if(uMat==2)p.z-=.42*(1.-smoothstep(-.1,1.1,uHaz-(p.x-INCL*p.y)));
 p.y+=uSube;vP=p;if(uEspejo>.5)p.y=2.*PISO-p.y;gl_Position=uVP*vec4(p,1.);}`;
/* El estudio: cajas de luz alrededor del logo. Se pintan una sola vez en una imagen y luego solo se consultan (más borrosa = metal más áspero) */
const F_ESTUDIO = CAB + `in vec2 vU;out vec4 sal;
float caja(vec3 d,vec3 n,vec2 s,float b){n=normalize(n);float k=dot(d,n);if(k<=.02)return 0.;vec3 u=normalize(vec3(0.,1.,0.)-n*n.y),v=cross(n,u);
 vec2 e=smoothstep(vec2(b),vec2(-b),abs(vec2(dot(d,v),dot(d,u))/k)-s);return e.x*e.y;}
void main(){float a=(vU.x-.5)*6.2831853,e=(vU.y-.5)*3.1415927;vec3 d=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e));float b=.03;
 vec3 c=vec3(.004,.011,.007)+vec3(.012,.04,.022)*smoothstep(-.3,1.,d.y);
 c+=vec3(1.,1.02,1.)*7.*caja(d,vec3(-.82,.22,.55),vec2(.11,1.1),b);
 c+=vec3(1.,1.02,1.)*1.6*caja(d,vec3(-.55,.1,.85),vec2(.03,1.2),b);
 c+=vec3(.18,1.,.42)*5.*caja(d,vec3(.93,.12,.42),vec2(.17,1.3),b);
 c+=vec3(.92,1.,.95)*4.*caja(d,vec3(.12,.93,.36),vec2(.85,.13),b);
 c+=vec3(.9,1.,.94)*1.1*caja(d,vec3(.1,.42,.9),vec2(1.1,.05),b);
 c+=vec3(.7,1.,.8)*4.*caja(d,vec3(.5,.45,-.8),vec2(.09,1.2),b);
 c+=vec3(.25,1.,.5)*3.4*caja(d,vec3(-.6,.2,-.8),vec2(.13,1.2),b);
 c+=vec3(.03,.17,.08)*smoothstep(.1,-.8,d.y);sal=vec4(c,1.);}`;
const ESTUDIO = `
uniform float uHaz,uHazI,uEst,uT;uniform sampler2D uEnv;uniform vec3 uFranja;
vec3 estudio(vec3 d,float r){
 vec3 c=textureLod(uEnv,vec2(atan(d.x,d.z)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5),r*7.).rgb*uEst;
 float k=dot(d,uFranja),b=.05+r*.8,x=k<.02?9.:abs(dot(d,vec3(uFranja.z,0.,-uFranja.x))/k);
 return c+vec3(.9,1.,.93)*uHazI*6.*smoothstep(.07+b,.07-b,x)*.07/(.07+b*.45);}
`;
const F_PIEZA = fino => CAB + (fino ? '#define FINO\n' : '') + ESTUDIO + `
uniform sampler2D uRuido;uniform vec3 uOjo;uniform vec4 uBarra;uniform int uMat;uniform float uSube,uEspejo,uLuz,uFilo,uFiloI,uPulso;
in vec3 vP,vN,vL;in float vS;out vec4 sal;
/* El cristal por dentro: distancia al borde de la columna */
float col(vec3 p){p.y-=clamp(p.y,uBarra.y,uBarra.z);p.x-=uBarra.x;vec2 w=vec2(length(p.xy)-${(R - MARCO - .002).toFixed(4)},abs(p.z)-.2)+.13;return min(max(w.x,w.y),0.)+length(max(w,0.))-.13;}
void main(){if(vP.y<PISO)discard;
 vec3 N=normalize(vN),V=normalize(uOjo-vP),c;float dx=vP.x-INCL*vP.y-uHaz,haz=exp(-dx*dx*7.)*uHazI;
 float nv=max(dot(N,V),0.),F=pow(1.-nv,5.);
 if(uMat==0){
  /* Cristal: el rayo entra, se dobla, recorre el interior y vuelve a salir */
  vec3 I=refract(-V,N,1./1.46),p=vL+I*.012;float l=.012;
  for(int i=0;i<9;i++){float d=max(-col(p),.003);p+=I*d;l+=d;}
  vec3 q=p;q.y-=clamp(q.y,uBarra.y,uBarra.z);q.x-=uBarra.x;float ql=max(length(q.xy),1e-4);vec2 w=vec2(ql-${(R - MARCO - .002).toFixed(4)},abs(q.z)-.2)+.13;w=max(w,vec2(1e-3)+(w.x>w.y?vec2(.01,0.):vec2(0.,.01)));vec3 M=normalize(vec3(q.xy/ql*w.x,sign(q.z)*w.y));
  vec3 rb=reflect(I,-M),tr;
#ifdef FINO
  vec3 a=refract(I,-M,1.43),b=refract(I,-M,1.46),g=refract(I,-M,1.49);
  tr=vec3(estudio(dot(a,a)<.1?rb:a,.05).r,estudio(dot(b,b)<.1?rb:b,.05).g,estudio(dot(g,g)<.1?rb:g,.05).b);
#else
  vec3 b=refract(I,-M,1.46);tr=estudio(dot(b,b)<.1?rb:b,.05);
#endif
  float alt=clamp((vL.y-uBarra.y+.31)/(uBarra.z-uBarra.y+.62),0.,1.);
  vec3 tinte=exp(-l*vec3(5.,.9,4.2));
  c=tr*tinte*1.25;
  /* Vetas talladas dentro del cristal */
  vec3 m=vL+I*l*.5;float ve=texture(uRuido,vec2(m.x*.9+uBarra.x,m.y*.16+m.z*.3)).r;ve=smoothstep(.46,.74,ve);
  /* Luz que vive en el centro de la columna */
  vec2 o=vec2(vL.x-uBarra.x,vL.z),dd=I.xz;float s=clamp(-dot(o,dd)/max(dot(dd,dd),1e-4),0.,l),r=length(o+dd*s);
  float nuc=exp(-r*r*240.)*.62+exp(-r*r*26.)*.17;
  c+=vec3(.012,.5,.085)*nuc*(.3+ve*.85)*uLuz*(.1+alt*alt*.95)*(1.+uPulso*1.8);
  c+=vec3(.001,.045,.011)*uLuz*(.25+.75*alt);
  c+=vec3(.3,1.,.5)*haz*(.18+ve*.6);
  vec3 Rr=reflect(-V,N);c+=estudio(normalize(Rr+vec3(vP.xy-vec2(0.,.4),0.)*.07),.02)*(.045+.95*F);
  c*=.25+.75*uEst;
 }else{
  float cara=smoothstep(.96,1.,N.z),fino=min(length(fwidth(N))*.55,.45)+uEspejo*.3;
  /* Metal cepillado: rayitas finas que desvían el reflejo */
  vec2 uv=uMat==1?vec2(vS*9.,vL.z*3.):vec2(vL.x*.35,vL.y*7.);
  float ra=texture(uRuido,uv).g-.5,ma=texture(uRuido,vL.xy*.6).r-.5;
  N=normalize(N+vec3(uMat==2?ra*.035:ra*.02,uMat==2?ra*.2:ra*.09,0.)+vec3(ma*.05));
  vec3 Rr=normalize(reflect(-V,N)+(uMat==1?vec3(vP.x*.1,(vP.y-1.)*.12,0.):vec3(vP.x*.2,(vP.y+1.75)*.95+vP.x*.07,0.)));
  float as=(uMat==1?.13:mix(.12,.24,cara))+fino;
  vec3 base=uMat==1?vec3(.86,.93,.89):vec3(.93,.97,.95);
  c=estudio(Rr,as)*mix(base,vec3(1.),F)*(uMat==1?.62:mix(.8,1.25,cara));
  if(uMat==1){
   float u=1.-abs(2.*vS-1.),f=vS<0.?0.:exp(-pow((u-uFilo)*9.,2.));
   c+=vec3(.55,1.,.7)*f*uFiloI*5.*(.4+.6*N.z);
   c+=vec3(.02,.42,.12)*uLuz*.09*(1.+uPulso);
   c+=haz*vec3(.8,1.,.88)*.8*max(N.z,.15);
  }else{
   float rev=smoothstep(-.05,.55,-dx);
   /* Cara frontal satinada, más clara arriba, para que la palabra se lea siempre */
   float gr=smoothstep(-2.45,-.95,vP.y),bri=.5+.5*sin(vP.y*7.2+vP.x*.9+1.1);
   c+=base*cara*(mix(.05,.17,gr)+.12*bri*bri*bri*gr)*(1.+ra*.7+ma*.6)*uEst;
   c+=vec3(.06,.55,.24)*(1.-cara)*.28*(1.+uPulso*1.5)*smoothstep(.2,-.9,N.y);
   if(rev<.004)discard;c*=rev;c+=haz*vec3(.85,1.,.9)*(cara*.42+(1.-cara)*1.7);
  }
 }
 float alfa=1.;if(uEspejo>.5){float h=vP.y-PISO;c*=vec3(.62,1.,.76);alfa=.25*exp(-h*1.3);if(uMat==2)alfa*=smoothstep(-.05,.55,-dx);}
 else{c*=smoothstep(PISO,PISO+.9,vP.y)*.75+.25;}
 c*=min(1.,3.6/max(max(c.r,c.g),max(c.b,.001)));sal=vec4(uEspejo>.5?min(c,vec3(1.1)):c,alfa);}`;
const V_PLANO = CAB + `out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,.9999,1.);}`;
const RAYO = `uniform vec3 uOjo,uX,uY,uZ;vec3 rayo(vec2 u){u=u*2.-1.;return normalize(uZ+uX*u.x+uY*u.y);}`;
/* Neblina, suelo pulido y charcos de luz */
const F_FONDO = CAB + RAYO + `
uniform sampler2D uRuido;uniform float uT,uNie,uHaz,uHazI,uPulso;uniform vec3 uCont,uLuces;in vec2 vU;out vec4 sal;
void main(){vec3 d=rayo(vU);float tz=-uOjo.z/d.z;vec2 q=uOjo.xy+d.xy*tz;
 float a=texture(uRuido,q*.045+vec2(uT*.012,uT*-.004)).r,b=texture(uRuido,q*.1+vec2(uT*-.016,uT*.006)).r,n=smoothstep(.28,.95,a*.62+b*.5);
 vec3 c=vec3(.0004,.0009,.0006);
 float cen=exp(-dot(q*vec2(.2,.23),q*vec2(.2,.23)));
 c+=vec3(.0012,.0125,.0052)*n*n*(cen*1.5+.05)*uNie*(1.+uPulso*1.3);
 c+=vec3(.0004,.0038,.0016)*cen*uNie;
 float dx=q.x-INCL*q.y-uHaz;c+=vec3(.05,.2,.11)*exp(-dx*dx*.9)*uHazI*(.15+n)*.3;
 if(d.y<-.0005){float t=(PISO-uOjo.y)/d.y;vec3 P=uOjo+d*t;float lej=exp(-max(t-8.,0.)*.045);
  float g=texture(uRuido,P.xz*.21).r;vec3 pis=vec3(.0005,.0014,.0009);
  vec3 xs=P.x-vec3(-1.0625,-.0195,1.0225),r2=xs*xs+P.z*P.z;
  pis+=vec3(.05,.75,.3)*(dot(exp(-r2*7.),uCont)*.5+dot(exp(-r2*.55),uLuces)*.02*(1.+uPulso))*(.55+g*.8);
  float hx=P.x-INCL*PISO-uHaz;pis+=vec3(.5,1.,.7)*exp(-hx*hx*5.-P.z*P.z*.8)*uHazI*.16;
  c=mix(c,pis+c*.35,smoothstep(0.,.05,-d.y)*lej);}
 sal=vec4(c,1.);}`;
const F_COPIA = CAB + `uniform sampler2D uA;uniform float uLinea;in vec2 vU;out vec4 sal;
void main(){float h=max(uLinea-vU.y,0.),l=h>0.?clamp(1.1+h*9.,0.,3.6):0.;vec2 p=vec2(exp2(l))/vec2(textureSize(uA,0))*.6;
 vec3 c=textureLod(uA,vU,l).rgb*.28;c+=(textureLod(uA,vU+p*vec2(1.,.4),l).rgb+textureLod(uA,vU+p*vec2(-1.,-.4),l).rgb+textureLod(uA,vU+p*vec2(-.4,1.),l).rgb+textureLod(uA,vU+p*vec2(.4,-1.),l).rgb)*.18;sal=vec4(c,1.);}`;
/* Motas de luz: algunas desenfocadas, como polvo delante de la cámara */
const V_MOTA = CAB + `uniform mat4 uVP;uniform float uT,uAlto,uNie,uHaz,uHazI;uniform vec3 uOjo;out vec4 vC;out float vB;
float h(float n){return fract(sin(n*91.345+17.13)*43758.5453);}
void main(){float i=float(gl_VertexID);vec3 p=vec3(h(i)*9.-4.5,h(i+300.)*6.2-2.45,h(i+700.)*8.-3.6);
 p.y=-2.45+mod(p.y+2.45+uT*(.05+.13*h(i+90.)),6.2);p.x+=sin(uT*.5+i)*.12;p.z+=cos(uT*.4+i*2.)*.1;
 gl_Position=uVP*vec4(p,1.);float w=gl_Position.w,foc=abs(p.z)*.018+.012*h(i+40.)+.006;
 gl_PointSize=clamp(foc*2.4*uAlto/w*1.7,1.5,uAlto*.05);vB=smoothstep(.02,.07,foc);
 float dx=p.x-INCL*p.y-uHaz,br=(.35+.65*h(i+11.))*(.55+.45*sin(uT*(1.+2.*h(i+5.))+i*3.))*smoothstep(-2.5,-1.8,p.y)*smoothstep(3.7,2.4,p.y);
 vC=vec4(mix(vec3(.12,.85,.36),vec3(.6,1.,.75),h(i+21.)*.5)*br*uNie*(1.+3.*exp(-dx*dx*3.)*uHazI)*mix(1.1,.13,vB),1.);}`;
const F_MOTA = CAB + `in vec4 vC;in float vB;out vec4 sal;void main(){float r=length(gl_PointCoord*2.-1.);float a=mix(exp(-r*r*5.),smoothstep(1.,.72,r)*(.6+.4*r),vB);if(r>1.)discard;sal=vec4(vC.rgb*a,1.);}`;
/* Destello de cada borde */
const V_CHISPA = CAB + `uniform mat4 uVP;uniform vec4 uCh;uniform float uAlto;out float vI;void main(){vI=uCh.w;gl_Position=uVP*vec4(uCh.xyz,1.);gl_PointSize=min(uAlto*.34,1000.);}`;
const F_CHISPA = CAB + `in float vI;out vec4 sal;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),b=smoothstep(1.,.3,r);
 float n=exp(-r*r*900.)*7.+exp(-r*r*60.)*.35+exp(-abs(p.y)*170.-abs(p.x)*5.)*1.8+exp(-abs(p.x)*220.-abs(p.y)*11.)*.9;sal=vec4(vec3(.62,1.,.78)*n*b*vI,1.);}`;
const F_BAJA = CAB + `uniform sampler2D uA;uniform float uCorte;in vec2 vU;out vec4 sal;void main(){vec2 p=1./vec2(textureSize(uA,0));
 vec3 c=texture(uA,vU).rgb*4.+texture(uA,vU+p).rgb+texture(uA,vU-p).rgb+texture(uA,vU+vec2(p.x,-p.y)).rgb+texture(uA,vU+vec2(-p.x,p.y)).rgb;c/=8.;
 if(uCorte>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(uCorte,uCorte*3.2,m);c=min(c,vec3(9.));}sal=vec4(c,1.);}`;
const F_ALTA = CAB + `uniform sampler2D uA;in vec2 vU;out vec4 sal;void main(){vec2 p=.5/vec2(textureSize(uA,0));
 vec3 c=(texture(uA,vU+p).rgb+texture(uA,vU-p).rgb+texture(uA,vU+vec2(p.x,-p.y)).rgb+texture(uA,vU+vec2(-p.x,p.y)).rgb)*2.;p*=2.;
 c+=texture(uA,vU+vec2(p.x,0.)).rgb+texture(uA,vU-vec2(p.x,0.)).rgb+texture(uA,vU+vec2(0.,p.y)).rgb+texture(uA,vU-vec2(0.,p.y)).rgb;sal=vec4(c/12.*.92,1.);}`;
/* Revelado final: resplandor, haz en el aire, contraste de cine, viñeta y grano fino (evita las bandas en lo oscuro) */
const F_FINAL = CAB + RAYO + `
uniform sampler2D uA,uB,uRuido;uniform float uT,uHaz,uHazI,uExp,uNegro;in vec2 vU;out vec4 sal;
void main(){vec3 c=texture(uA,vU).rgb+texture(uB,vU).rgb*.23;
 vec3 d=rayo(vU);vec2 q=uOjo.xy+d.xy*(-uOjo.z/d.z);float dx=q.x-INCL*q.y-uHaz,n=texture(uRuido,q*.13+vec2(uT*.05,0.)).r;
 c+=vec3(.62,1.,.76)*(exp(-dx*dx*60.)*.16+exp(-abs(dx)*2.6)*.05)*uHazI*(.35+n)*smoothstep(-3.4,-1.6,q.y);
 c*=uExp;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
 vec2 v=vU-.5;c*=1.-dot(v,v)*.75;c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(uT*24.)*5.588,vec2(.06711056,.00583715))));
 sal=vec4(c*uNegro+(g-.5)/255.*1.6,1.);}`;

/* ---------- Escena ---------- */
class Escena {
  constructor(lienzo, fino) {
    const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false });
    if (!gl) throw new Error('sin WebGL2');
    this.gl = gl; this.c = lienzo; this.fino = fino;
    if (gl.getExtension('EXT_color_buffer_float')) this.fmt = [gl.R11F_G11F_B10F, gl.RGB, gl.UNSIGNED_INT_10F_11F_11F_REV];
    else if (gl.getExtension('EXT_color_buffer_half_float')) this.fmt = [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];
    else throw new Error('sin color HDR');
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    this.pr = {}; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = (n, v, f) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); this.pr[n] = { p, a, b, u: null }; };
    pr('estudio', V_PLANO, F_ESTUDIO); pr('pieza', V_PIEZA, F_PIEZA(fino)); pr('fondo', V_PLANO, F_FONDO); pr('copia', V_PLANO, F_COPIA); pr('mota', V_MOTA, F_MOTA); pr('chispa', V_CHISPA, F_CHISPA); pr('baja', V_PLANO, F_BAJA); pr('alta', V_PLANO, F_ALTA); pr('final', V_PLANO, F_FINAL);
    const f = figuras(); this.tramos = f.tramos; this.vao = gl.createVertexArray(); this.vacio = gl.createVertexArray();
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f.v, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f.i, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o); });
    gl.bindVertexArray(null); this.ruido(); this.b = null;
  }
  /* ¿La tarjeta ya terminó de preparar los programas? Así no se congela la página mientras tanto */
  listo() { const { gl, par } = this; return !par || Object.values(this.pr).every(x => gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR)); }
  enlaza() {
    const gl = this.gl;
    for (const x of Object.values(this.pr)) {
      if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(x.p), gl.getShaderInfoLog(x.a), gl.getShaderInfoLog(x.b)].join('\n'));
      x.u = {}; const n = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(x.p, i); x.u[a.name] = [gl.getUniformLocation(x.p, a.name), a.type]; }
    }
    this.horneaEstudio();
  }
  horneaEstudio() {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, this.fmt[0], 512, 256, 0, this.fmt[1], this.fmt[2], null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindVertexArray(this.vacio); this.plano({ f, w: 512, h: 256 }, 'estudio', {});
    gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.deleteFramebuffer(f); this.env = t;
  }
  ruido() {
    const gl = this.gl, N = 128, d = new Uint8Array(N * N * 4), f = new Float32Array(N * N); let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (const [g, p] of [[4, .5], [8, .27], [16, .15], [32, .08]]) {
      const r = Array.from({ length: g * g }, az), su = t => t * t * (3 - 2 * t);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * g, v = y / N * g, i = u | 0, j = v | 0, a = su(u - i), b = su(v - j), i2 = (i + 1) % g, j2 = (j + 1) % g; f[y * N + x] += p * mez(mez(r[j * g + i], r[j * g + i2], a), mez(r[j2 * g + i], r[j2 * g + i2], a), b); }
    }
    for (let k = 0; k < N * N; k++) { d[k * 4] = lim((f[k] - .2) / .6) * 255; d[k * 4 + 1] = az() * 255; d[k * 4 + 3] = 255; }
    this.tr = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tr); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  tamano(w, h) {
    const gl = this.gl; w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (this.w === w && this.h === h) return;
    this.w = w; this.h = h; this.c.width = w; this.c.height = h;
    if (this.b) { for (const t of this.b.todo) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); if (t.z) gl.deleteRenderbuffer(t.z); } gl.deleteFramebuffer(this.b.ms); this.b.rb.forEach(r => gl.deleteRenderbuffer(r)); }
    const todo = [], tex = (w, h, mips, prof) => {
      w = Math.max(1, w | 0); h = Math.max(1, h | 0); const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, this.fmt[0], w, h, 0, this.fmt[1], this.fmt[2], null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let z = null;
      if (prof) { z = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); }
      const o = { t, f, w, h, z }; todo.push(o); return o;
    };
    const max = Math.max(1, ...gl.getInternalformatParameter(gl.RENDERBUFFER, this.fmt[0], gl.SAMPLES)), n = Math.min(max, w * h > 3.2e6 ? 2 : 4);
    const rb = [[this.fmt[0], gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]], ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    const rbs = rb.map(([f, a]) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); return r; });
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('lienzo incompleto');
    const k = Math.min(1, 1100 / Math.max(w, h)), res = [];
    for (let i = 0, a = w * Math.min(.5, k), b = h * Math.min(.5, k); i < 6 && Math.min(a, b) > 6; i++, a /= 2, b /= 2) res.push(tex(a, b));
    this.b = { todo, ms, rb: rbs, fondo: tex(w * Math.min(.5, k), h * Math.min(.5, k), true, true), plano: tex(w, h), res };
  }
  usa(n, vals) {
    const gl = this.gl, x = this.pr[n]; if (this.act !== x) { gl.useProgram(x.p); this.act = x; }
    let ud = 0;
    for (const k in vals) { const u = x.u[k]; if (!u) continue; const v = vals[k];
      if (u[1] === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + ud); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(u[0], ud++); }
      else if (u[1] === gl.FLOAT) gl.uniform1f(u[0], v); else if (u[1] === gl.INT) gl.uniform1i(u[0], v);
      else if (u[1] === gl.FLOAT_VEC3) gl.uniform3fv(u[0], v); else if (u[1] === gl.FLOAT_VEC4) gl.uniform4fv(u[0], v); else gl.uniformMatrix4fv(u[0], false, v); }
  }
  plano(dest, n, vals) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, dest ? dest.f : null); gl.viewport(0, 0, dest ? dest.w : this.w, dest ? dest.h : this.h); this.usa(n, vals); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /* Todo sale del tiempo: el mismo segundo siempre da el mismo cuadro */
  pose(t) {
    const asp = this.w / this.h, tan = Math.tan(13 * Math.PI / 180), alto = Math.max(4.88 / .69, 4.76 / (asp < 1 ? .84 : .7) / asp), d0 = alto / 2 / tan;
    const k = 1 - Math.pow(1 - lim(t / 3.1), 2.4), fuera = lim((t - 2.7) / 1.15), dist = d0 * (mez(1.2, 1, k) - .3 * fuera * fuera * fuera - .03 * fuera), giro = mez(-.46, -.07, paso(0, 3.05, t)), alt = mez(-1.5, .25, paso(0, 2.7, t));
    const mira = [0, mez(-.55, -.18, k), 0], ojo = [Math.sin(giro) * dist, alt, Math.cos(giro) * dist];
    const z = uni(ojo.map((v, i) => v - mira[i])), x = uni(cruz([0, 1, 0], z)), y = cruz(z, x), n = 1, l = 200, a = (l + n) / (n - l), b = 2 * l * n / (n - l), f = 1 / tan;
    const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punto(x, ojo), -punto(y, ojo), -punto(z, ojo), 1], P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, a, -1, 0, 0, b, 0], VP = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) VP[c * 4 + r] += P[i * 4 + r] * V[c * 4 + i];
    const hz = lim((t - T.haz[0]) / (T.haz[1] - T.haz[0])), pulso = golpe(t, T.golpe, .05, .32) * .8 + golpe(t, 2.3, .22, .75);
    const bar = BARRAS.map((b, i) => { const u = lim((t - T.sale[i]) / T.dura), e = sale(u), rec = b[2] - PISO + .12; return { sube: -(1 - e) * rec, luz: paso(.1, .75, u) * (1 + .8 * golpe(t, T.sale[i] + .5, .1, .35)), filo: mez(-.15, 1.08, paso(.22, .72, u)), filoI: golpe(t, T.sale[i] + .2, .15, .42), ch: golpe(t, T.sale[i] + .6, .07, .17), cont: b[1] - (1 - e) * rec < PISO && u > 0 ? paso(0, .12, u) : 0 }; });
    const pie = (() => { const v = [0, PISO, .2, 1], y = VP[1] * v[0] + VP[5] * v[1] + VP[9] * v[2] + VP[13], w = VP[3] * v[0] + VP[7] * v[1] + VP[11] * v[2] + VP[15]; return y / w * .5 + .5; })();
    return { uT: t, uVP: VP, uOjo: ojo, uX: x.map(v => v * tan * asp), uY: y.map(v => v * tan), uZ: z.map(v => -v), uHaz: mez(-4.2, 4.6, hz * hz * (1.6 - .6 * hz)), uHazI: hz > 0 && hz < 1 ? Math.sin(Math.PI * Math.pow(hz, .8)) : 0,
      uEst: paso(.15, 1.5, t) * (.8 + .2 * paso(1.6, 2.6, t)) + pulso * .22, uNie: paso(0, .9, t), uPulso: pulso, uExp: 1.05 + pulso * .1 + .5 * fuera * fuera, uNegro: paso(0, .3, t), uLinea: pie, uAlto: this.h, bar };
  }
  pinta(t) {
    const { gl, b } = this, g = this.pose(t), base = { ...g, uRuido: this.tr, uEnv: this.env, uFranja: uni([g.uHaz * .42, 0, 1]) };
    const piezas = esp => {
      gl.bindVertexArray(this.vao); const ojo = esp ? [g.uOjo[0], 2 * PISO - g.uOjo[1], g.uOjo[2]] : g.uOjo; this.usa('pieza', { ...base, uOjo: ojo, uEspejo: esp ? 1 : 0 });
      const di = (k, v) => { this.usa('pieza', v); gl.drawElements(gl.TRIANGLES, this.tramos[k][1], gl.UNSIGNED_SHORT, this.tramos[k][0] * 2); };
      g.bar.forEach((x, i) => { if (t < T.sale[i]) return; const q = { uSube: x.sube, uLuz: x.luz, uFilo: x.filo, uFiloI: x.filoI, uBarra: [BARRAS[i][0], BARRAS[i][1] + R, BARRAS[i][2] - R, 0] }; di(i * 2, { ...q, uMat: 0 }); di(i * 2 + 1, { ...q, uMat: 1 }); });
      if (t > T.haz[0]) di(6, { uSube: 0, uMat: 2, uLuz: 1 }); gl.bindVertexArray(this.vacio);
    };
    gl.bindVertexArray(this.vacio); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    this.plano(b.fondo, 'fondo', { ...base, uCont: g.bar.map(x => x.cont), uLuces: g.bar.map(x => x.luz) });
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); piezas(true);
    gl.bindTexture(gl.TEXTURE_2D, b.fondo.t); gl.generateMipmap(gl.TEXTURE_2D);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); this.plano({ f: b.ms, w: this.w, h: this.h }, 'copia', { uA: b.fondo.t, uLinea: g.uLinea });
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); piezas(false);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); this.usa('mota', base); gl.drawArrays(gl.POINTS, 0, this.fino ? 150 : 80);
    gl.disable(gl.DEPTH_TEST);
    g.bar.forEach((x, i) => { if (x.ch > .01) { this.usa('chispa', { uVP: g.uVP, uAlto: this.h, uCh: [BARRAS[i][0] - .1, BARRAS[i][2] + x.sube - .02, .24, x.ch] }); gl.drawArrays(gl.POINTS, 0, 1); } });
    gl.disable(gl.BLEND); gl.depthMask(true);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, b.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b.plano.f); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    let ant = b.plano; b.res.forEach((r, i) => { this.plano(r, 'baja', { uA: ant.t, uCorte: i ? 0 : .5 }); ant = r; });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = b.res.length - 1; i > 0; i--) this.plano(b.res[i - 1], 'alta', { uA: b.res[i].t }); gl.disable(gl.BLEND);
    this.plano(null, 'final', { ...base, uA: b.plano.t, uB: b.res[0].t });
  }
  espera() { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
  /* Mide cuánto tarda un cuadro y devuelve cuántos puntos puede pintar este equipo a 60 por segundo */
  mide() {
    /* El mejor de tres: una demora suelta mientras la app carga no cuenta como equipo lento */
    const una = (w, h) => { let m = 1e9; this.tamano(w, h); this.pinta(1.9); this.espera(); for (let i = 0; i < 3; i++) { const a = performance.now(); this.pinta(1.9 + i * .02); this.espera(); m = Math.min(m, performance.now() - a); } return m; };
    const a = una(480, 270); if (a > 32) { this.ms = a; return 0; } if (a > 11) { this.ms = a; return 2.6e5; }
    const b = this.ms = una(960, 540), porPunto = Math.max(.2, b - a) / (960 * 540 - 480 * 270); return Math.max(2.6e5, 960 * 540 + (11.5 - b) / porPunto);
  }
  suelta() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}

/* ---------- Sonido: un golpe grave con cola de cristal, hecho con osciladores ---------- */
function componer(ac, t0, vol = 1) {
  const sal = ac.createGain(), comp = ac.createDynamicsCompressor(), g0 = t0 + T.golpe; sal.gain.value = vol * .68; comp.threshold.value = -9; comp.ratio.value = 6; sal.connect(comp); comp.connect(ac.destination);
  const env = (pts, d = sal) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t0); pts.forEach(([t, v]) => g.gain.exponentialRampToValueAtTime(Math.max(v, .0001), t)); g.connect(d); return g; };
  const osc = (tipo, f, g, t, dur) => { const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f[0], t); if (f[1]) o.frequency.exponentialRampToValueAtTime(f[1], t + f[2]); o.connect(g); o.start(t); o.stop(t + dur); };
  const n = ac.createBuffer(1, ac.sampleRate * 2.6, ac.sampleRate), d = n.getChannelData(0); let s = 11; for (let i = 0; i < d.length; i++) d[i] = (s = s * 16807 % 2147483647) / 1073741823.5 - 1;
  const soplo = (t, dur, f, q, g) => { const b = ac.createBufferSource(), l = ac.createBiquadFilter(); b.buffer = n; l.type = 'lowpass'; l.Q.value = q; f.forEach(([tt, v], i) => i ? l.frequency.exponentialRampToValueAtTime(v, tt) : l.frequency.setValueAtTime(v, tt)); b.connect(l); l.connect(g); b.start(t); b.stop(t + dur); };
  /* Sala: eco corto y oscuro */
  const sala = ac.createConvolver(), ir = ac.createBuffer(2, ac.sampleRate * 2, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); let p = 0; for (let i = 0; i < x.length; i++) { s = s * 16807 % 2147483647; p += ((s / 1073741823.5 - 1) - p) * .22; x[i] = p * Math.pow(1 - i / x.length, 3); } } sala.buffer = ir; const gs = ac.createGain(); gs.gain.value = .5; sala.connect(gs); gs.connect(sal);
  /* Aire que crece mientras suben las barras */
  soplo(t0 + .15, 1.4, [[t0 + .15, 90], [g0, 520]], .8, env([[t0 + .2, .004], [g0 - .03, .13], [g0 + .12, .0001]]));
  /* El golpe */
  const cu = env([[g0 - .004, .0001], [g0 + .012, .95], [g0 + .45, .4], [g0 + 2.1, .0001]]); osc('sine', [84, 41, .28], cu, g0 - .01, 2.3);
  const me = env([[g0 - .004, .0001], [g0 + .01, .34], [g0 + .3, .09], [g0 + 1.3, .0001]]); me.connect(sala); osc('triangle', [164, 82, .16], me, g0 - .01, 1.5);
  const ma = env([[g0 - .003, .0001], [g0 + .004, .5], [g0 + .14, .0001]]); ma.connect(sala); soplo(g0 - .01, .3, [[g0 - .01, 900], [g0 + .12, 120]], .5, ma);
  /* Cristal: quinta y octavas muy suaves que se abren con el haz */
  [[329.6, .03, .05], [493.9, .026, .14], [987.8, .013, .3], [1480, .007, .46]].forEach(([f, v, r]) => { const g = env([[g0 + r, .0002], [g0 + r + .32, v], [g0 + 2.2, .0001]]); g.connect(sala); osc('sine', [f], g, g0 + r, 2.3); osc('sine', [f * 1.003], g, g0 + r, 2.3); });
  return sal;
}
function sonar() {
  const AC = window.AudioContext || window.webkitAudioContext; let ac; try { ac = AC && new AC(); } catch (e) {} if (!ac) return null;
  let sal = null, cerrado = false; const o = {
    /* Solo suena si el navegador ya lo permite; si no, la intro corre en silencio */
    empieza(t) { if (!cerrado && !sal && ac.state === 'running' && t < T.golpe - .25) sal = componer(ac, ac.currentTime - t + .02); },
    apaga(s) { if (cerrado) return; cerrado = true; if (sal) { sal.gain.setTargetAtTime(0, ac.currentTime, s / 3); setTimeout(() => ac.close(), s * 1000 + 100); } else ac.close(); },
  };
  ac.resume?.().catch?.(() => {}); return o;
}

/* ---------- Versión de dibujo (SVG): sin tarjeta gráfica o muy lenta ---------- */
const camino = l => l.c.map(c => { let d = ''; for (let k = 0; k < c.length; k += 2) d += (k ? 'L' : 'M') + c[k] / 10 + ' ' + -c[k + 1] / 10; return d + 'Z'; }).join('');
function dibujo(quieto) {
  const b = BARRAS.map(([x, a, c], i) => { const X = (x - R) * 100, Y = -c * 100, H = (c - a) * 100; return `<g class="gi-b" style="--i:${i}"><rect x="${X}" y="${Y}" width="62.5" height="${H}" rx="31.25" fill="url(#giM)"/><rect x="${X + 5}" y="${Y + 5}" width="52.5" height="${H - 10}" rx="26.25" fill="url(#giC)"/><rect x="${X + 5}" y="${Y + 5}" width="52.5" height="${H - 10}" rx="26.25" fill="url(#giN)"/><rect x="${X + 12}" y="${Y + 18}" width="6" height="${H - 36}" rx="3" fill="url(#giL)"/><circle class="gi-ch" cx="${X + 20}" cy="${Y + 6}" r="34" fill="url(#giD)"/></g>`; }).join('');
  const w = LETRAS.map(camino).join('');
  return `<svg class="gi-svg${quieto ? ' gi-q' : ''}" viewBox="-300 -290 600 660" aria-hidden="true"><defs>
  <linearGradient id="giM" x2="1" y2=".25"><stop stop-color="#f4fffa"/><stop offset=".18" stop-color="#5d7469"/><stop offset=".5" stop-color="#1d2b24"/><stop offset=".8" stop-color="#8fb8a3"/><stop offset="1" stop-color="#e9fff3"/></linearGradient>
  <linearGradient id="giC" x2="1"><stop stop-color="#0c5a2c"/><stop offset=".22" stop-color="#052313"/><stop offset=".5" stop-color="#1fa253"/><stop offset=".78" stop-color="#04200f"/><stop offset="1" stop-color="#35d072"/></linearGradient>
  <linearGradient id="giN" x2="0" y2="1"><stop stop-color="#a6ffc9" stop-opacity=".5"/><stop offset=".25" stop-color="#22c55e" stop-opacity=".12"/><stop offset="1" stop-color="#001a0b" stop-opacity=".75"/></linearGradient>
  <linearGradient id="giL" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
  <linearGradient id="giW" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#cfddd6"/><stop offset=".55" stop-color="#8ea399"/><stop offset="1" stop-color="#dcebe3"/></linearGradient>
  <radialGradient id="giD"><stop stop-color="#fff"/><stop offset=".12" stop-color="#c9ffdf" stop-opacity=".8"/><stop offset="1" stop-color="#4ade80" stop-opacity="0"/></radialGradient>
  <radialGradient id="giH"><stop stop-color="#16a34a" stop-opacity=".38"/><stop offset="1" stop-color="#16a34a" stop-opacity="0"/></radialGradient>
  <linearGradient id="giR" x2="0" y2="1"><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient><mask id="giK"><rect x="-300" y="-250" width="600" height="500" fill="url(#giR)"/></mask>
  <linearGradient id="giZ" x2="1"><stop stop-color="#d7ffe6" stop-opacity="0"/><stop offset=".5" stop-color="#d7ffe6" stop-opacity=".75"/><stop offset="1" stop-color="#d7ffe6" stop-opacity="0"/></linearGradient>
  <clipPath id="giP"><rect class="gi-ve" x="-340" y="60" width="680" height="230" transform="skewX(-12)"/></clipPath><clipPath id="giS"><rect x="-300" y="-290" width="600" height="540"/></clipPath>
  <linearGradient id="giG" x2="0" y2="1"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="giF"><rect x="-900" y="-1500" width="1800" height="1760" fill="url(#giG)"/></mask>
  <g id="giT" fill-rule="evenodd"><path d="${w}" fill="#0a3a20" transform="translate(3 4)"/><path d="${w}" fill="url(#giW)" stroke="#f6fffa" stroke-width=".8"/></g></defs>
  <ellipse class="gi-h" cy="-20" rx="300" ry="290" fill="url(#giH)"/><g clip-path="url(#giS)">${b}</g><g clip-path="url(#giP)"><use href="#giT"/></g>
  <g class="gi-re" transform="matrix(1 0 0 -1 0 500)"><g mask="url(#giK)"><use href="#giT"/></g></g><rect class="gi-z" x="-60" y="-1500" width="120" height="1760" fill="url(#giZ)" mask="url(#giF)" transform="skewX(-12)"/></svg>`;
}
const CSS = `#growIntro{display:block;visibility:visible;animation:none;border-radius:0;box-shadow:none;transform:none;position:fixed;inset:0;z-index:2147483000;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:#010302;overflow:hidden;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;outline:0;user-select:none;-webkit-user-select:none}
#growIntro::backdrop{background:none;animation:none}
#growIntro canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#growIntro.gi-f{opacity:0;transition:opacity var(--gi,.65s) cubic-bezier(.4,0,.6,1);pointer-events:none}
#growIntro.gi-a canvas,#growIntro.gi-a svg{animation:giA .8s ease both}@keyframes giA{from{opacity:0}}
.gi-svg{position:absolute;inset:0;margin:auto;width:min(86vw,72vh);height:auto;max-height:92vh;overflow:visible}
.gi-svg:not(.gi-q){animation:giCam 3.8s cubic-bezier(.3,.5,.3,1) both}@keyframes giCam{from{transform:scale(.88)}85%{transform:scale(1)}to{transform:scale(1.12)}}
.gi-svg:not(.gi-q) .gi-b{animation:giB 1.05s cubic-bezier(.12,.85,.2,1) calc(.2s + var(--i)*.3s) both}@keyframes giB{from{transform:translateY(500px);opacity:.2}}
.gi-ch{opacity:0}.gi-svg:not(.gi-q) .gi-ch{animation:giD .6s ease calc(.75s + var(--i)*.3s) both}@keyframes giD{30%{opacity:1}100%{opacity:0}}
.gi-svg:not(.gi-q) .gi-ve{animation:giV .92s cubic-bezier(.45,0,.55,1) 1.38s both}@keyframes giV{from{transform:skewX(-12deg) translateX(-700px)}to{transform:skewX(-12deg) translateX(20px)}}
.gi-z{opacity:0}.gi-svg:not(.gi-q) .gi-z{animation:giZ .92s cubic-bezier(.45,0,.55,1) 1.38s both}@keyframes giZ{from{transform:skewX(-12deg) translateX(-420px);opacity:0}30%,70%{opacity:1}to{transform:skewX(-12deg) translateX(420px);opacity:0}}
.gi-svg:not(.gi-q) .gi-re,.gi-svg:not(.gi-q) .gi-h{animation:giA 1s ease 1.6s both}.gi-svg:not(.gi-q) .gi-h{animation-delay:.3s;animation-duration:2s}`;

/* ---------- Abrir, saltar y terminar ---------- */
let activa = null;
function abrir({ alTerminar, sonido = true, calidad = 'auto', quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, ritmo = 1 } = {}) {
  if (activa) return activa;
  if (!document.getElementById('growIntroCss')) document.head.append(Object.assign(document.createElement('style'), { id: 'growIntroCss', textContent: CSS }));
  const d = document.createElement('dialog'); d.id = 'growIntro'; d.tabIndex = -1; d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'grow'); document.body.append(d);
  /* Es una ventana del navegador: así tapa también las de entrar y el PIN. Si se abre otra mientras tanto, la intro vuelve arriba */
  const arriba = () => { if (d.showModal) { if (d.open) d.close(); d.showModal(); } }, vigia = new MutationObserver(l => { if (d.isConnected && l.some(m => m.target !== d && m.target.open)) arriba(); });
  d.addEventListener('cancel', e => e.preventDefault()); arriba(); vigia.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
  let esc = null, raf = 0, viva = true, saliendo = false, listo; const relojes = [], info = { modo: '', ms: 0, ancho: 0, alto: 0, cuadros: [] }, fin = new Promise(r => { listo = r; });
  const luego = (f, s) => relojes.push(setTimeout(f, s * 1000)), son = sonido && !quieto ? sonar() : null;
  const acaba = () => { if (!viva) return; viva = false; cancelAnimationFrame(raf); relojes.forEach(clearTimeout); removeEventListener('keydown', tecla, true); removeEventListener('resize', cambia); esc?.suelta(); vigia.disconnect(); if (d.open && d.close) d.close(); d.remove(); activa = null; alTerminar?.(info); listo(info); };
  const sal = s => { if (saliendo) return; saliendo = true; d.style.setProperty('--gi', s + 's'); d.classList.add('gi-f'); luego(acaba, s + .05); };
  const saltar = () => { if (!saliendo) { info.saltada = true; son?.apaga(.18); sal(.22); } };
  const tecla = e => { if (saliendo || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); saltar(); };
  /* Se salta con «click» y no al apoyar el dedo: así el toque no le llega a la app que está detrás */
  d.addEventListener('click', e => { e.stopPropagation(); saltar(); }); addEventListener('keydown', tecla, true);
  const escala = () => { const w = innerWidth, h = innerHeight, r = devicePixelRatio || 1, lleno = w * h * r * r; const f = Math.sqrt(Math.min(1, 8.3e6 / lleno, info.puede / lleno)); return [w * r * f, h * r * f]; };
  const cambia = () => { if (esc?.b && viva) { try { esc.tamano(...escala()); if (quieto) esc.pinta(2.95); } catch (e) { acaba(); } } }; addEventListener('resize', cambia);
  const conDibujo = () => { esc?.suelta(); esc = null; info.modo = quieto ? 'dibujo quieto' : 'dibujo'; d.innerHTML = dibujo(quieto); if (quieto) { d.classList.add('gi-a'); luego(() => sal(.6), 1.7); return; } const t0 = performance.now(), v = () => { if (!viva) return; son?.empieza((performance.now() - t0) / 1000); if (!saliendo) raf = requestAnimationFrame(v); }; v(); luego(() => { sal(T.fin - T.fundido); son?.apaga(2); }, T.fundido); };
  const corre = () => {
    const [w, h] = escala(); esc.tamano(w, h); info.ancho = esc.w; info.alto = esc.h; info.modo = (esc.fino ? 'completa' : 'ligera') + (quieto ? ' quieta' : '');
    if (quieto) { d.classList.add('gi-a'); esc.pinta(2.95); luego(() => sal(.6), 1.7); return; }
    let t = 0, ant = 0, lentos = 0, n = 0;
    const cuadro = a => {
      if (!viva) return; const dt = ant ? (a - ant) / 1000 : 0; ant = a; t += Math.min(dt, .06) * ritmo; if (dt) info.cuadros.push(+(dt * 1000).toFixed(1));
      /* Si el equipo se queda atrás, baja un poco la nitidez en vez de dar tirones */
      if (dt && calidad !== 'alta') { n++; if (dt > .0225) lentos++; if (n >= 14) { if (lentos > 5 && info.puede > 3.2e5) { info.puede = esc.w * esc.h * .62; info.bajo = (info.bajo || 0) + 1; esc.tamano(...escala()); info.ancho = esc.w; info.alto = esc.h; } n = lentos = 0; } }
      if (ritmo === 1) son?.empieza(t); if (esc.gl.isContextLost()) return acaba();
      esc.pinta(t); if (t >= T.fundido && !saliendo) { sal((T.fin - T.fundido) / ritmo); son?.apaga(2); } raf = requestAnimationFrame(cuadro);
    }; raf = requestAnimationFrame(cuadro);
  };
  const poco = calidad === 'ligera' || calidad === 'auto' && ((navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2);
  if (calidad === 'svg') conDibujo();
  else try {
    const c = document.createElement('canvas'); c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (viva && !saliendo && esc) acaba(); });
    const t0 = performance.now(); esc = new Escena(c, !poco);
    const espera = () => {
      if (!viva || saliendo) return;
      if (!esc.listo()) { if (performance.now() - t0 > 2400) return conDibujo(); luego(espera, .016); return; }
      try {
        esc.enlaza(); info.puede = esc.mide(); info.ms = esc.ms; if (calidad === 'alta') info.puede = 1e9; else if (poco) info.puede = Math.min(info.puede, 9e5);
        if (calidad !== 'alta' && info.puede < 1.6e5) return conDibujo();
        d.append(c); info.preparar = Math.round(performance.now() - t0); corre();
      } catch (e) { info.error = e.message; conDibujo(); }
    }; espera();
  } catch (e) { info.error = e.message; conDibujo(); }
  d.focus({ preventScroll: true }); luego(acaba, 9 / Math.min(1, ritmo)); /* pase lo que pase, nunca deja la app tapada */
  return activa = { saltar, fin, info };
}
return { abrir, Escena, componer, tiempos: T };
})();
