// KALABALIKLAR: uzaylılar (var 0 çıplak istilacı, 1 gri depo klonu, 2 zırhlı dev) ve minik şehir halkı
import * as THREE from 'three';
import { toon } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, isect, mirX, mesh } from '../../src/sdf.js';
import { canvasTex, INK, speck } from '../../src/kit.js';
import { Kalabalik } from '../../src/kalabalik.js';
import { tarayici } from './esya.js';

export function uzaylilar(sahne, n) {
  const ten = '#a9b3c4', gri = '#7f8a99';
  const govdeT = canvasTex(256, 384, (x, w, h) => { x.strokeStyle = 'rgba(25,20,45,.7)'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, 60); x.lineTo(w / 2, h); x.stroke(); x.fillStyle = '#f2f4f7'; x.strokeStyle = INK; x.fillRect(142, 130, 62, 44); x.strokeRect(142, 130, 62, 44); x.fillStyle = '#e2343c'; x.fillRect(142, 130, 62, 13); x.fillStyle = INK; x.font = '26px Anton'; x.textAlign = 'center'; x.fillText('#42', 173, 168); });
  const yuzT = canvasTex(256, 256, x => { x.strokeStyle = 'rgba(40,35,70,.85)'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(108, 206); x.lineTo(148, 206); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.arc(128 + s * 9, 178, 2.5, 0, 7); x.stroke(); } });
  const goz = mesh((a, b, c) => { const C = Math.cos(.38), S = Math.sin(.38); return ell(0, 0, 0, .098, .066, .045)(C * a + S * b, -S * a + C * b, c); }, [-.12, -.10, -.07, .12, .10, .07], 34), gozR = mesh((a, b, c) => { const C = Math.cos(-.38), S = Math.sin(-.38); return ell(0, 0, 0, .098, .066, .045)(C * a + S * b, -S * a + C * b, c); }, [-.12, -.10, -.07, .12, .10, .07], 34);
  const gm = toon({ color: '#1c1830', emi: '#ff2418', emiK: 0, paint: .02, gloss: .35, crease: false }), pr = toon({ color: '#ffffff', flat: 1, rim: 0, crease: false }), sk = toon({ color: ten, paint: .14, ps: 4 }), is = toon({ color: gri, paint: .18, map: govdeT, mode: 2, decal: [0, .42, .56, .84] }), ik = toon({ color: gri, paint: .18 }), bt = toon({ color: '#454d60', paint: .15 });
  const kol = mesh(U(.03, cap([0, 0, 0], [0, -.26, .02], .058, .046), sph(0, -.32, .03, .052)), [-.09, -.40, -.09, .09, .08, .12], 26), bacak = mesh(U(.03, cap([0, .02, 0], [0, -.19, 0], .075, .062), ell(0, -.235, .03, .072, .038, .105)), [-.1, -.29, -.1, .1, .11, .16], 28);
  const zr = toon({ color: '#b3273a', paint: .16, gloss: .3 }), zy = toon({ color: '#1f7a5c', paint: .16, gloss: .3 }), T = tarayici(), tp = {}; T.forEach(([g, m, p], i) => { const q = g.clone().translate(p[0], p[1] - .36, p[2] - .06).rotateX(-1.2); tp['tara' + i] = { geo: q, mat: m, rol: 'kolR', p: [.24, .64, 0], var: 1 }; });
  const K = new Kalabalik(sahne, n, {
    kafaY: .74, salin: 1.2, bacakAc: .5, bakis: .02, agizAci: 0,
    parcalar: {
      govde: { geo: mesh(U(.09, ell(0, .50, 0, .205, .20, .165), ell(0, .32, 0, .20, .13, .165)), [-.26, .14, -.22, .26, .76, .22], 34), mat: is, rol: 'govde' },
      kafa: { geo: mesh(U(.10, ell(0, .33, -.02, .315, .245, .265), ell(0, .13, .03, .165, .165, .165), cap([-.10, .52, 0], [-.17, .72, .0], .018, .012), cap([.10, .52, 0], [.17, .72, .0], .018, .012), sph(-.17, .745, 0, .040), sph(.17, .745, 0, .040)), [-.37, -.08, -.33, .37, .83, .3], 50), mat: toon({ color: ten, paint: .14, ps: 4, map: yuzT, mode: 2, decal: [0, .235, .62, .62] }), rol: 'kafa' },
      gozL: { geo: goz, mat: gm, rol: 'goz', p: [-.125, .265, .222], e: [-.08, -.38, 0] }, gozR: { geo: gozR, mat: gm, rol: 'goz', p: [.125, .265, .222], e: [-.08, .38, 0] },
      pL: { geo: mesh(sph(0, 0, 0, .019), [-.03, -.03, -.03, .03, .03, .03], 10), mat: pr, rol: 'bebek', p: [-.105, .290, .268] }, pR: { geo: mesh(sph(0, 0, 0, .019), [-.03, -.03, -.03, .03, .03, .03], 10), mat: pr, rol: 'bebek', p: [.145, .290, .262] },
      kolL: { geo: kol, mat: ik, rol: 'kolL', p: [-.21, .60, 0], e: [0, 0, -.16] }, kolR: { geo: kol, mat: ik, rol: 'kolR', p: [.21, .60, 0], e: [0, 0, .16] },
      bacakL: { geo: bacak, mat: bt, rol: 'bacakL', p: [-.095, .27, 0] }, bacakR: { geo: bacak, mat: bt, rol: 'bacakR', p: [.095, .27, 0] }, ...tp,
      gogus: { geo: mesh(isect(U(.05, ell(0, .52, .01, .255, .20, .215), ell(-.25, .62, 0, .12, .10, .13), ell(.25, .62, 0, .12, .10, .13)), box(0, .56, 0, .5, .17, .4, .02), .02), [-.4, .34, -.28, .4, .78, .28], 44), mat: zr, rol: 'govde', var: 2 },
      migfer: { geo: mesh(U(.03, isect(ell(0, .35, -.03, .345, .275, .295), box(0, .56, -.03, .5, .16, .5, .02), .02), mirX(cap([.22, .52, 0], [.40, .74, -.02], .055, .012)), cap([0, .55, .15], [0, .66, -.20], .03, .03)), [-.46, .36, -.38, .46, .80, .3], 50), mat: zy, rol: 'kafa', var: 2 },
    },
  }); K.gozMat = gm; return K;
}
// minik halk: var 0/1 siviller, 2 asker
export function halk(sahne, n) {
  const ten = toon({ color: '#efb68c', paint: .1 }), yz = canvasTex(128, 128, x => { x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.arc(64 + s * 20, 56, 8, 0, 7); x.fill(); } x.fillStyle = '#7a1a2c'; x.beginPath(); x.ellipse(64, 88, 16, 12, 0, 0, 7); x.fill(); }), kaf = toon({ color: '#efb68c', paint: .1, map: yz, mode: 2, decal: [0, .17, .34, .34] }), gv = mesh(U(.06, cap([0, .28, 0], [0, .46, 0], .15, .12)), [-.2, .08, -.2, .2, .62, .2], 20), kl = mesh(cap([0, 0, 0], [0, -.26, 0], .048, .042), [-.07, -.33, -.07, .07, .07, .07], 14), bc = mesh(U(.02, cap([0, 0, 0], [0, -.16, 0], .06, .055), ell(0, -.20, .03, .06, .03, .09)), [-.09, -.25, -.09, .09, .08, .14], 16), R = [['#4aa3d8', 0], ['#e8a93a', 1], ['#5f7a4a', 2]], P = {};
  R.forEach(([c, v], i) => { const m = toon({ color: c, paint: .15 }); P['g' + i] = { geo: gv, mat: m, rol: 'govde', var: v }; P['kl' + i] = { geo: kl, mat: m, rol: 'kolL', p: [-.15, .50, 0], e: [0, 0, -.2], var: v }; P['kr' + i] = { geo: kl, mat: m, rol: 'kolR', p: [.15, .50, 0], e: [0, 0, .2], var: v }; });
  const pn = toon({ color: '#3a3f58', paint: .1 });
  return new Kalabalik(sahne, n, { kafaY: .58, parcalar: { ...P, kafa: { geo: mesh(sph(0, .16, 0, .165), [-.2, -.03, -.2, .2, .35, .2], 22), mat: kaf, rol: 'kafa' }, sac0: { geo: mesh(isect(sph(0, .175, -.015, .180), box(0, .32, -.02, .3, .12, .3, .01)), [-.22, .15, -.22, .22, .40, .22], 20), mat: toon({ color: '#5a3426', paint: .2 }), rol: 'kafa', var: 0 }, sac1: { geo: mesh(U(.03, isect(sph(0, .175, -.02, .182), box(0, .30, -.02, .3, .10, .3, .01)), ell(0, .08, -.14, .16, .16, .07)), [-.22, -.12, -.24, .22, .40, .22], 22), mat: toon({ color: '#d8a24a', paint: .2 }), rol: 'kafa', var: 1 }, mig: { geo: mesh(isect(ell(0, .18, -.01, .20, .19, .20), box(0, .32, 0, .3, .13, .3, .01)), [-.24, .15, -.24, .24, .42, .24], 22), mat: toon({ color: '#47603a', paint: .15 }), rol: 'kafa', var: 2 }, bL: { geo: bc, mat: pn, rol: 'bacakL', p: [-.07, .23, 0] }, bR: { geo: bc, mat: pn, rol: 'bacakR', p: [.07, .23, 0] } } });
}
