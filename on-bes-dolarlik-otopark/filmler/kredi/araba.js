// ARABA: üstü açık lüks spor araba. +z yönüne bakar. Gövde tek uzaklık fonksiyonundan yontulur; geometri kopyalar arasında paylaşılır.
import * as THREE from 'three';
import { toon, fx } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, sub, isect, rotd, mirX, mesh } from '../../src/sdf.js';
import { M, rb, group, lathe, canvasTex, INK, speck } from '../../src/kit.js';
let G = null;
const kemer = z => (a, b, c) => Math.max(Math.hypot(b - .25, c - z) - .325, .38 - Math.abs(a));
function geo() {
  if (G) return G; const g = G = {};
  let f = U(.14, box(0, .36, 0, .60, .18, 1.42, .16), ell(0, .42, .86, .54, .17, .66)); f = U(.11, f, mirX(ell(.49, .44, .95, .19, .23, .50)), mirX(ell(.51, .48, -.90, .22, .27, .62)), box(0, .52, -1.08, .48, .11, .36, .10));
  f = isect(f, (a, b, c) => (b - (.71 - .17 * Math.max(0, c - .10) + .17 * Math.max(0, Math.min(1, (Math.abs(a) - .22) / .16)) * Math.max(0, Math.min(1, c * 2)))) * .9, .05); f = sub(f, box(0, .86, -.22, .43, .46, .46, .14), .045); f = sub(f, kemer(.95), .02); f = sub(f, kemer(-.92), .02);
  f = sub(f, box(0, .30, 1.47, .30, .075, .12, .05), .03); f = sub(f, mirX(box(.46, .27, 1.44, .09, .055, .12, .04)), .02); f = sub(f, mirX(rotd(box(.70, .44, -.36, .10, .07, .20, .05), 'x', .25, [.7, .44, -.36])), .03); f = sub(f, mirX(cap([.655, .40, .50], [.665, .42, -.12], .014)), .012);
  f = isect(f, (a, b) => .13 - b, .02); g.govde = mesh(f, [-.80, .08, -1.62, .80, .90, 1.62], 168);
  g.on = mesh(mirX(rotd(ell(.475, .575, 1.235, .080, .055, .125), 'x', .52, [.475, .575, 1.235])), [-.6, .42, .98, .6, .74, 1.45], 90);
  g.cerceve = mesh(U(.01, mirX(cap([.475, .60, .27], [.40, .93, .02], .022, .018)), cap([-.40, .93, .02], [.40, .93, .02], .018), cap([-.47, .61, .28], [.47, .61, .28], .016)), [-.55, .54, -.05, .55, .98, .34], 96);
  g.ic = mesh(U(.03, box(0, .33, -.22, .42, .06, .44, .04), box(0, .60, .20, .42, .07, .07, .05)), [-.5, .24, -.72, .5, .72, .32], 56);
  g.koltuk = mesh(U(.05, ...[-1, 1].flatMap(s => [box(s * .205, .42, -.24, .165, .06, .19, .05), rotd(box(s * .205, .64, -.50, .165, .24, .05, .05), 'x', -.20, [s * .2, .5, -.5])])), [-.44, .30, -.70, .44, .95, 0], 70);
  g.dikis = mesh(U(0, ...[-1, 1].flatMap(s => [-1, 0, 1].map(k => cap([s * .205 + k * .075, .50, -.425], [s * .205 + k * .075, .80, -.505], .009)))), [-.42, .46, -.56, .42, .86, -.38], 70);
  g.dir = mesh(U(.008, tor(0, 0, 0, .125, .017, 'z'), cap([-.11, 0, 0], [.11, 0, 0], .014), cap([0, 0, 0], [0, -.11, 0], .014), sph(0, 0, .005, .035)), [-.16, -.16, -.05, .16, .16, .05], 50);
  g.kanat = mesh(U(.02, box(0, .86, -1.36, .58, .017, .11, .015), mirX(box(.575, .84, -1.36, .012, .065, .13, .01)), mirX(rotd(cap([.34, .66, -1.28], [.34, .85, -1.36], .028, .022), 'x', 0))), [-.64, .60, -1.52, .64, .96, -1.2], 96);
  g.siyah = mesh(U(.02, box(0, .150, 1.38, .50, .022, .10, .015), box(0, .16, -1.42, .46, .05, .10, .03), mirX(box(.60, .150, .0, .035, .035, .58, .02)), ...[-3, -1, 1, 3].map(k => box(k * .1, .16, -1.52, .012, .05, .05, .01))), [-.7, .08, -1.62, .7, .26, 1.58], 130);
  g.krom = mesh(U(.004, box(0, .30, 1.405, .29, .010, .012, .006), box(0, .335, 1.402, .29, .008, .012, .006), box(0, .265, 1.402, .29, .008, .012, .006), mirX(cap([.26, .19, -1.50], [.26, .19, -1.60], .045)), mirX(cap([.655, .40, .50], [.665, .42, -.12], .008))), [-.72, .12, -1.68, .72, .50, 1.46], 168);
  g.egz = mesh(mirX(cap([.26, .19, -1.60], [.26, .19, -1.655], .030)), [-.32, .14, -1.7, .32, .24, -1.55], 50); g.stop = mesh(U(.01, box(0, .555, -1.445, .46, .018, .03, .012), mirX(ell(.44, .54, -1.42, .10, .045, .06))), [-.58, .47, -1.52, .58, .62, -1.32], 90);
  g.ayna = mesh(mirX(U(.02, ell(.64, .70, .16, .075, .048, .040), cap([.50, .62, .20], [.62, .68, .17], .016))), [-.75, .58, .08, .75, .78, .26], 96); g.arma = mesh(U(.01, ell(0, .555, 1.30, .045, .02, .055), mirX(cap([.02, .56, 1.30], [.115, .575, 1.26], .012, .004))), [-.14, .52, 1.2, .14, .60, 1.38], 50);
  g.lastik = lathe([[.165, -.095], [.225, -.105], [.262, -.085], [.272, -.05], [.272, .05], [.262, .085], [.225, .105], [.165, .095]], 48).rotateZ(Math.PI / 2); g.jant = mesh(U(.02, tor(0, 0, 0, .165, .020, 'x'), ...[0, 1, 2, 3, 4].flatMap(k => { const a = k / 5 * 6.283; return [-.12, .12].map(q => cap([.045, 0, 0], [.040, Math.cos(a + q) * .165, Math.sin(a + q) * .165], .020, .014)); }), sph(.045, 0, 0, .040)), [-.04, -.20, -.20, .10, .20, .20], 72);
  g.disk = new THREE.CylinderGeometry(.15, .15, .03, 28).rotateZ(Math.PI / 2); g.kaliper = rb(.05, .13, .07, .02);
  return g;
}
let plaka; const plakaYap = () => canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#f5edd8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f5fa8'; x.fillRect(0, 0, w, 58); x.fillStyle = '#fff'; x.font = '44px Anton'; x.textAlign = 'center'; x.fillText('NEW YORK', w / 2, 46); x.fillStyle = INK; x.font = '150px Anton'; x.fillText('PARK 15', w / 2, 212); x.strokeStyle = INK; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); });
const siy = toon({ color: '#23243a', paint: .15, tex: [.3, 0, 0, 0] }), deri = toon({ color: '#d9a566', paint: .14, ps: 5, tex: [.16, .05, 0, .12], texC: '#8a5a30' }), krom = toon({ color: '#b9c3dc', paint: .12, gloss: .7 }), las = toon({ color: '#2a2838', paint: .2, ps: 12, tex: [.5, 0, 0, .4] }), altin = toon({ color: '#f0b93a', paint: .1, gloss: .6 }), jnt = toon({ color: '#c9cfe2', paint: .1, gloss: .6 }), sari = toon({ color: '#ffc62e', paint: .1 });
export function araba(sc, renk = '#e01f2d', ince = false) {
  plaka ??= plakaYap(); const g = geo(), A = group(sc), K = group(A), boya = toon({ color: renk, paint: .10, ps: 2, gloss: .55, rim: 1.5, lift: [1.45, 1.1, 1.15], tex: [.06, 0, .5, 0] }); A.boya = boya;
  M(g.govde, boya, null, K); const far = A.far = toon({ color: '#fff6d8', emi: '#fff0c0', emiK: .45, gloss: .5, crease: true }), stop = A.stop = toon({ color: '#ff3b3b', emi: '#ff2020', emiK: .5 });
  M(g.on, far, null, K); M(g.cerceve, krom, null, K); M(g.ic, siy, null, K); M(g.koltuk, deri, null, K); M(g.dikis, toon({ color: '#a8743c', paint: .1, crease: false }), null, K); M(g.kanat, siy, null, K); M(g.siyah, siy, null, K); M(g.krom, krom, null, K); M(g.egz, toon({ color: '#14131f', flat: .5 }), null, K); M(g.stop, stop, null, K); M(g.ayna, boya, null, K); M(g.arma, altin, null, K);
  const d = A.dir = M(g.dir, siy, [.205, .70, .04], K); d.rotation.x = -.45; M(rb(.36, .16, .012, .01), toon({ color: '#ffffff', map: plaka, paint: .05, uvt: [1, 1, 0, 0] }), [0, .215, 1.475], K); const ap = M(rb(.36, .16, .012, .01), toon({ color: '#ffffff', map: plaka, paint: .05, uvt: [1, 1, 0, 0] }), [0, .40, -1.462], K); ap.rotation.y = Math.PI;
  A.teker = [[-1, .95], [1, .95], [-1, -.92], [1, -.92]].map(([s, z]) => { const t = group(A, [s * .545, .272, z]); t.rotation.order = 'YXZ'; const y = group(t); if (s < 0) y.rotation.y = Math.PI; const r = group(y); M(g.lastik, las, null, r); M(g.jant, jnt, [.045, 0, 0], r); M(g.disk, siy, [.01, 0, 0], r); M(g.kaliper, sari, [.035, .10, -.07], y); r.s = s; t.r = r; return t; });
  A.K = K; A.koy = (p, yaw, yol = 0, o = {}) => { A.visible = true; A.position.set(...p); A.rotation.set(0, yaw, 0); A.scale.setScalar(o.s ?? 1); K.position.y = o.zip ?? 0; K.rotation.set(o.burun ?? 0, 0, o.yat ?? 0); A.teker.forEach((t, i) => { t.r.rotation.x = t.r.s * yol / .272; t.rotation.y = i < 2 ? (o.don ?? 0) : 0; }); A.dir.rotation.z = -(o.don ?? 0) * 2; A.updateMatrixWorld(true); };
  A.visible = false; return A;
}
