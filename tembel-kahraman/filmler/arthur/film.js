// ARTHUR: 5 DAKİKA GEÇ. Çekimler perde1..7 dosyalarında; burada HUD, etiketler, film adı ve parlamalar var.
import { sahne } from './sahne.js';
import { COL } from '../../src/overlay.js';
import perde1 from './perde1.js';
import perde2 from './perde2.js';
import perde3 from './perde3.js';
import perde4 from './perde4.js';
export default async function () {
  const X = await sahne(), { Q, wd, cl, imp, ss } = X; for (const p of [perde1, perde2, perde3, perde4]) p(X);
  // ---- HUD: hikâye saati + biriken "DAKİKA GEÇ" sayacı. [an, saat yazısı] ve [an, sayaç]
  const SAAT = [[0, '15 NİSAN 1912 · 02:25'], [Q.k2.a, '1884 · DOĞUM'], [Q.k4.a, '1891 · OKUL'], [Q.k5.a, '1908 · İŞ'], [Q.k6.a, '1910 · AŞK'], [Q.e1.a, 'HER SABAH · 08:00'], [Q.n1.a, '14 NİSAN 1912'], [Q.l1.a, '10 NİSAN 1912'], [Q.l5.a, '10 NİSAN · 11:30'], [wd('l6', '11:35'), '10 NİSAN · 11:35'], [Q.l9.a, '10 NİSAN · 11:36'], [Q.l11.a, '10 NİSAN · 11:37']];
  const SAY = [[0, 0], [wd('k2', '5'), 5], [wd('k4', '5'), 10], [wd('k5', '5'), 15], [wd('k6', 'bile'), 20], [wd('e2', 'kopar') + .1, 25], [wd('e2', 'dolanır') + .1, 30], [wd('e2', 'fır'), 35], [wd('e3', '5'), 40], [wd('n3', '5'), 45], [wd('l6', '11:35'), 50]];
  const son = (L, t) => { let r = L[0]; for (const q of L) if (t >= q[0]) r = q; return r; };
  const GIZLI = [[Q.n3.b + .08, Q.l1.a - .05]];
  const hud = t => { if (GIZLI.some(([a, b]) => t >= a && t < b) || t < Q.k2.a - .05) return null; const s = son(SAAT, t), n = son(SAY, t), g = GIZLI.map(q => q[1]).filter(b => b <= t).at(-1) ?? Q.k2.a - .05; return { clock: s[1], n: n[1], label: 'DAKİKA GEÇ', col: 'o', pop: imp(t, n[0], 5), shake: imp(t, n[0], 7) * .6, in: cl((t - g) / .3) }; };
  const ETIKET = [[Q.n1.a + .3, Q.n1.b + .1, 'KUZEY ATLANTİK'], [wd('l1', 'southampton') - .3, Q.l1.b + .1, 'SOUTHAMPTON, İNGİLTERE'], [Q.l3.a + .3, Q.l3.b, 'AMCA · SAATÇİ, NEW YORK']];
  const etiket = t => { const e = ETIKET.find(([a, b]) => t >= a && t < b); return e ? { s: e[2], in: cl((t - e[0]) / .25) * cl((e[1] - t) / .15) } : null; };
  const BA = Q.n3.b + .14, BZ = Q.l1.a - .10, baslik = t => t >= BA && t < BZ ? { ust: 'ARTHUR', alt: t > BA + .32 ? '5 DAKİKA GEÇ' : null, in: cl((t - BA) / .22), y: .44 } : null;
  X.basla({ hud, etiket, baslik, flas: [], iris: { x: .5, y: .5, sure: .7 } });
}
