// SET: gece marketi. z=+6 giriş, z=-13 arka duvar. Banko z≈2.75, buzluk kapısı z≈-10.4.
import * as THREE from 'three';
import { toon } from '../../src/gfx.js';
import { box, cap, U, mesh } from '../../src/sdf.js';
import { M, rb, group, rnd, signTex, canvasTex, TRS } from '../../src/kit.js';
import { oda, masa, masaLambasi, telsiz, tabela } from '../../src/dekor.js';

export const BUZ = [0, 0, -10.4]; // buzluk kapısının eşiği
export class Market {
  constructor(sc) {
    this.oda = oda(sc, { en: 9, boy: 19, yuk: 4.2, zOn: 6, zemin: ['#d8cfe0', '#8f8bb8'], duvar: '#7fb3b8', serit: '#e2404a', tavan: '#4a4376' });
    // ---- raflar: yüzlerce ürün tek InstancedMesh; renkler rnd(i) ile sabit, her karede aynı
    const R = 14, demir = toon({ color: '#5b6390', paint: .15 }), RENK = ['#e2404a', '#f6b32e', '#3f9f7a', '#3d7fd0', '#f07f3c', '#f3e6cf', '#a55bb8', '#5cc0c4'];
    const tabla = new THREE.InstancedMesh(rb(.55, .05, 1.75, .01), demir, R * 4), arka = new THREE.InstancedMesh(rb(.05, 2.1, 1.75, .01), demir, R), urun = new THREE.InstancedMesh(rb(1, 1, 1, .06), toon({ color: '#ffffff', paint: .16, ps: 6 }), R * 3 * 7), m = new THREE.Matrix4(), c = new THREE.Color(); let u = 0;
    for (let i = 0; i < R; i++) {
      const s = i % 2 ? 1 : -1, z = 1.6 - (i >> 1) * 1.8, x = s * 4.05; arka.setMatrixAt(i, m.makeTranslation(x + s * .28, 1.05, z));
      for (let k = 0; k < 4; k++) tabla.setMatrixAt(i * 4 + k, m.makeTranslation(x, .10 + k * .66, z));
      for (let k = 0; k < 3; k++) for (let j = 0; j < 7; j++) { const g = u * 3 + k, h = .28 + .24 * rnd(g); urun.setMatrixAt(u, TRS(m, [x - s * .05, .125 + k * .66 + h / 2, z - .72 + j * .24], [0, (rnd(g + 1) - .5) * .2, 0], [.26 + .1 * rnd(g + 2), h, .17 + .05 * rnd(g + 5)])); urun.setColorAt(u++, c.set(RENK[Math.floor(rnd(i * 31 + k * 7 + (j >> 1)) * 8)])); }
    }
    for (const o of [tabla, arka, urun]) { o.frustumCulled = false; sc.add(o); }
    // ---- buzluk: çerçeve + içeride soğuk ışık + menteşeli kapı
    const B = this.buz = group(sc, BUZ), metal = toon({ color: '#7d93bd', paint: .14, gloss: .2 }), koyu = toon({ color: '#3a4470', paint: .2 });
    for (const s of [-1, 1]) M(rb(.95, 3.1, 1.9, .05), metal, [s * 1.35, 1.55, -.95], B); M(rb(1.80, .72, 1.9, .04), metal, [0, 2.74, -.95], B);
    M(rb(1.78, 2.36, .06, .01), this.icIsik = toon({ color: '#bfe9ff', emi: '#8fd8ff', emiK: .35, flat: .8, paint: .05 }), [0, 1.19, -1.75], B); M(rb(1.78, .05, 1.8, .01), toon({ color: '#dff3ff', paint: .1 }), [0, .03, -.9], B);
    const K = this.kapi = group(B, [-.87, 0, .03]); M(rb(1.74, 2.36, .13, .05), toon({ color: '#5f8fc4', paint: .16, gloss: .15 }), [.87, 1.20, 0], K);
    M(new THREE.TorusGeometry(.27, .045, 12, 40), koyu, [.87, 1.86, .07], K); M(new THREE.CircleGeometry(.26, 40), toon({ color: '#27406f', emi: '#3f7fc0', emiK: .25, flat: .6 }), [.87, 1.86, .072], K);
    M(mesh(U(.02, cap([0, -.20, .11], [0, .20, .11], .030), cap([0, -.20, .11], [0, -.20, 0], .026), cap([0, .20, .11], [0, .20, 0], .026)), [-.06, -.28, -.03, .06, .28, .17], 44), toon({ color: '#e2404a', gloss: .3 }), [1.58, 1.12, .06], K);
    this.levha = tabela(K, [.80, 1.10, .085], 1.06, .56, signTex('AÇMA!', 'CİDDİYİM NURİ.', { s1: 250, s2: 104 }));
    this.goz = [-.085, .085].map(x => { const g = group(K, [.87 + x, 1.84, .080]); M(new THREE.CircleGeometry(.070, 28), toon({ color: '#ffffff', flat: .9 }), null, g); g.userData.b = M(new THREE.CircleGeometry(.032, 20), toon({ color: '#1b1428', flat: 1 }), [0, 0, .004], g); return g; }); // camdan bakan gözler
    // ---- banko, kasa, telsiz, lamba
    const S = this.banko = group(sc); masa(S, [-.10, 0, 2.75], { en: 2.7, ust: '#d99a55', govde: '#3f7f86', on: '#4f98a0' }); masaLambasi(S, [-1.18, .775, 2.6]); this.telsiz = telsiz(S, [-.42, .775, 2.98]);
    const ks = group(S, [.86, .775, 2.62]); ks.rotation.y = Math.PI - .3; M(rb(.44, .13, .40, .03), koyu, [0, .065, 0], ks); M(mesh(box(0, .20, -.02, .19, .09, .13, .04), [-.24, .08, -.2, .24, .34, .16], 40), toon({ color: '#e8dcc6', paint: .12 }), null, ks);
    // ---- ayaklı "SIRA" tabelası (gösterilene kadar gizli)
    const T = this.sira = group(sc); M(rb(.44, .04, .34, .02), koyu, [0, .02, 0], T); M(new THREE.CylinderGeometry(.022, .022, 1.02, 12), metal, [0, .52, 0], T); tabela(T, [0, 1.14, .02], .92, .46, signTex('SIRA', '< < < < <', { bg: '#f7c62b', bd: '#1b1428', c1: '#1b1428', c2: '#e2404a', sk: '#f7c62b', s1: 240, s2: 120 })); T.visible = false;
  }
  // ac: 0 kapalı, ~2.1 sonuna kadar açık; bakan: camdaki gözlerin yönü [x,y] ya da null (gizli)
  buzluk(ac, bakan = null) { this.kapi.rotation.y = -ac; this.icIsik.uniforms.uEmiK.value = ac > .02 ? .35 : .15; for (const g of this.goz) { g.visible = !!bakan; if (bakan) g.userData.b.position.set(bakan[0] * .03, bakan[1] * .03, .004); } }
}
