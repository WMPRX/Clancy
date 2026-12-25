// ARTHUR: 5 DAKİKA GEÇ. Çekimler perde1..7 dosyalarında; burada HUD, etiketler, film adı ve parlamalar var.
import { sahne } from './sahne.js';
import { COL } from '../../src/overlay.js';
import perde1 from './perde1.js';
import perde2 from './perde2.js';
import perde3 from './perde3.js';
import perde4 from './perde4.js';
import perde5 from './perde5.js';
import perde6 from './perde6.js';
import perde7 from './perde7.js';
export default async function () {
  const X = await sahne(), { Q, wd, cl, imp, ss } = X; for (const p of [perde1, perde2, perde3, perde4, perde5, perde6, perde7]) p(X);
  // ---- HUD: hikâye saati + biriken "DAKİKA GEÇ" sayacı. [an, saat yazısı] ve [an, sayaç]
  const SAAT = [[0, '15 NİSAN 1912 · 02:25'], [Q.k2.a, '1884 · DOĞUM'], [Q.k4.a, '1891 · OKUL'], [Q.k5.a, '1908 · İŞ'], [Q.k6.a, '1910 · AŞK'], [Q.e1.a, 'HER SABAH · 08:00'], [Q.n1.a, '14 NİSAN 1912'], [Q.l1.a, '10 NİSAN 1912'], [Q.l5.a, '10 NİSAN · 11:30'], [wd('l6', '11:35'), '10 NİSAN · 11:35'], [Q.l9.a, '10 NİSAN · 11:36'], [Q.l11.a, '10 NİSAN · 11:37'], [Q.s4.a, '10 NİSAN · 11:39'], [Q.s5.a, '10 NİSAN · 11:40'], [Q.d2.a, '10 NİSAN · 12:00'], [Q.d4.a, '11 NİSAN 1912'], [wd('d4', 'rüya'), '12 NİSAN 1912'], [Q.d5.a, '13 NİSAN 1912'], [Q.d6.a, '14 NİSAN · 17:00'],
    [Q.c1.a, '14 NİSAN · 23:30'], [wd('c7', '23:35'), '14 NİSAN · 23:35'], [wd('c8', '23:40'), '14 NİSAN · 23:40'], [Q.b1.a, '14 NİSAN · 23:45'], [Q.b4.a, '14 NİSAN · 23:50'], [Q.f1.a, '15 NİSAN · 00:10'], [Q.f4.a, '15 NİSAN · 00:40'], [Q.g1.a, '15 NİSAN · 00:45'], [Q.m1.a, '15 NİSAN · 01:30'], [Q.m6.a, '15 NİSAN · 01:39'], [Q.m7.a, '15 NİSAN · 01:40'], [Q.t1.a, '15 NİSAN · 01:45'], [Q.t7.a, '15 NİSAN · 01:55'],
    [Q.q1.a, '15 NİSAN · 02:15'], [wd('q9', 'ter'), '15 NİSAN · 02:18'], [wd('q9', 'güreşti'), '15 NİSAN · 02:20'], [Q.r1.a, '15 NİSAN · 02:25'], [Q.r9.a, '15 NİSAN · 02:40'], [Q.r11.a, '15 NİSAN · 03:10'], [wd('r11', 'büzüşmüş') - .06, '15 NİSAN · 04:25'], [wd('r11', 'durmadan') - .06, '15 NİSAN · 05:15'], [wd('r11', 'bakıyordu') - .06, '15 NİSAN · 06:05'],
    [Q.z1.a, '15 NİSAN · 06:30'], [Q.z2.a, '15 NİSAN · 08:00'], [Q.z4.a, '15 NİSAN · 08:25'], [Q.z6.a, '15 NİSAN · 08:30'], [Q.v1.a, '15 NİSAN · 08:55'], [Q.v5.a, '15 NİSAN · 09:00'], [Q.y1.a, '18 NİSAN 1912'], [Q.y2.a, '18 NİSAN · 21:30'], [Q.y5.a, '18 NİSAN · 21:35']];
  const SAY = [[0, 0], [wd('k2', '5'), 5], [wd('k4', '5'), 10], [wd('k5', '5'), 15], [wd('k6', 'bile'), 20], [wd('e2', 'kopar') + .1, 25], [wd('e2', 'dolanır') + .1, 30], [wd('e2', 'fır'), 35], [wd('e3', '5'), 40], [wd('n3', '5'), 45], [wd('l6', '11:35'), 50], [wd('d6', '5'), 55], [wd('c7', 'girecekti'), 60], [wd('b3', '5'), 65], [wd('g1', 'beş'), 70], [wd('t9', '5'), 75], [wd('q9', 'güreşti'), 80], [wd('r2', '5'), 85], [wd('z6', 'bekletmedim'), 90], [Q.y3.a, 95], [wd('y6', 'unutmuştu'), 100]], ERK = [wd('v6', '5') - .04, Q.y1.a];
  const son = (L, t) => { let r = L[0]; for (const q of L) if (t >= q[0]) r = q; return r; };
  const GIZLI = [[Q.n3.b + .08, Q.l1.a - .05], [Q.q10.a - .05, Q.r1.a]];
  const hud = t => { if (GIZLI.some(([a, b]) => t >= a && t < b) || t < Q.k2.a - .05) return null; const s = son(SAAT, t), e = t >= ERK[0] && t < ERK[1], n = e ? [ERK[0], 5] : son(SAY, t), g = GIZLI.map(q => q[1]).filter(b => b <= t).at(-1) ?? Q.k2.a - .05; return { clock: s[1], n: n[1], label: e ? 'DAKİKA ERKEN' : 'DAKİKA GEÇ', col: e ? 'g' : 'o', pop: imp(t, n[0], 5), shake: imp(t, n[0], 7) * .6, in: cl((t - g) / .3) }; };
  const ETIKET = [[Q.n1.a + .3, Q.n1.b + .1, 'KUZEY ATLANTİK'], [wd('l1', 'southampton') - .3, Q.l1.b + .1, 'SOUTHAMPTON, İNGİLTERE'], [Q.l3.a + .3, Q.l3.b, 'AMCA · SAATÇİ, NEW YORK'], [Q.d4.a + .1, Q.d4.b + .1, 'DÖRT GÜN BOYUNCA'], [wd('z1', 'rms') - .1, Q.z1.b + .1, 'RMS CARPATHIA'], [wd('y1', 'new') - .3, Q.y1.b + .1, 'NEW YORK · 3 GÜN SONRA']];
  const etiket = t => { const e = ETIKET.find(([a, b]) => t >= a && t < b); return e ? { s: e[2], in: cl((t - e[0]) / .25) * cl((e[1] - t) / .15) } : null; };
  const BA = Q.n3.b + .14, BZ = Q.l1.a - .10, baslik = t => t >= BA && t < BZ ? { ust: 'ARTHUR', alt: t > BA + .32 ? '5 DAKİKA GEÇ' : null, in: cl((t - BA) / .22), y: .44 } : null;
  X.basla({ hud, etiket, baslik, flas: [], iris: { x: .5, y: .5, sure: .7 } });
}
