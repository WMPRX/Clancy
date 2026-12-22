// DEPO ROBOTU: ekran yüzlü, göğsünde pil göstergesi olan, akordeon kollu. yakin(): ayrıntılı, uzak(): hafif kopya.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../src/gfx.js';
import { canvasTex, rnd, INK } from '../../src/kit.js';
import { Kalabalik } from '../../src/kalabalik.js';
const PI = Math.PI;
export const BOYA = ['#f09a3a', '#45a9b8', '#e9e1cf', '#d95f52', '#7f93d8', '#8fbf6a'];
export const kutu = (w, h, d, r = .02, s = 2) => new RoundedBoxGeometry(w, h, d, s, r);
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
export const birles = (...a) => mergeVertices(mergeGeometries(a.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; })), 1e-4);
const sil = (r, h, n = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n), hal = (R, r, a = 6, b = 16, arc = PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc), kur = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);

// ---- ekran yüzleri (durum başına tek doku; malzeme dokusu çekimde değiştirilir)
const YW = 512, YH = 288, ekranZemin = (x, a, b, w = YW, h = YH) => { const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * .62); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const tarama = (x, w = YW, h = YH) => { x.fillStyle = 'rgba(0,0,0,.20)'; for (let y = 0; y < h; y += 8) x.fillRect(0, y, w, 3); x.fillStyle = 'rgba(255,255,255,.10)'; x.beginPath(); x.moveTo(w * .06, 0); x.lineTo(w * .30, 0); x.lineTo(w * .16, h); x.lineTo(-w * .08, h); x.fill(); };
const cizgi = (x, c, w) => { x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; };
const YUZLER = {
  uyku: x => { ekranZemin(x, '#12305a', '#0a1836'); cizgi(x, '#7fd4ff', 20); for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 100, 118, 46, .35, PI - .35); x.stroke(); } x.lineWidth = 12; x.beginPath(); x.moveTo(236, 218); x.lineTo(276, 218); x.stroke(); x.font = '64px Anton'; x.fillText('z', 440, 80); x.font = '42px Anton'; x.fillText('z', 408, 44); },
  uyanik: x => { ekranZemin(x, '#5a0d18', '#22050c'); for (const s of [-1, 1]) { x.save(); x.beginPath(); x.moveTo(256 + s * 190, 40); x.lineTo(256 + s * 28, 122); x.lineTo(256 + s * 28, 260); x.lineTo(256 + s * 200, 260); x.clip(); x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(256 + s * 108, 134, 66, 0, 7); x.fill(); x.fillStyle = '#ffe9b0'; x.beginPath(); x.arc(256 + s * 98, 142, 30, 0, 7); x.fill(); x.restore(); } cizgi(x, '#ff8a5a', 12); x.beginPath(); for (let i = 0; i <= 8; i++) x.lineTo(176 + i * 20, 240 + (i % 2 ? -14 : 8)); x.stroke(); },
  tara: x => { ekranZemin(x, '#4a1420', '#1e0610'); cizgi(x, '#ff7a4a', 12); for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 104, 130, 60, 0, 7); x.stroke(); x.beginPath(); x.arc(256 + s * 104, 130, 26, 0, 7); x.fill(); } x.beginPath(); x.moveTo(210, 236); x.lineTo(302, 236); x.stroke(); },
  tamam: x => { ekranZemin(x, '#15402f', '#071d18'); cizgi(x, '#7dffb0', 20); for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 104, 150, 50, PI + .3, -.3); x.stroke(); } x.lineWidth = 14; x.beginPath(); x.arc(256, 190, 44, .3, PI - .3); x.stroke(); },
  sok: x => { ekranZemin(x, '#5a2a10', '#240d08'); x.fillStyle = '#ffd36a'; for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 104, 120, 64, 0, 7); x.fill(); } x.fillStyle = '#3a1408'; for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 104, 120, 20, 0, 7); x.fill(); } cizgi(x, '#ffd36a', 12); x.beginPath(); x.ellipse(256, 236, 26, 24, 0, 0, 7); x.stroke(); },
  bitti: x => { ekranZemin(x, '#1b1f33', '#0c0e1a'); cizgi(x, '#5d6688', 18); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(256 + s * 104 - 36, 84); x.lineTo(256 + s * 104 + 36, 156); x.moveTo(256 + s * 104 + 36, 84); x.lineTo(256 + s * 104 - 36, 156); x.stroke(); } x.lineWidth = 12; x.beginPath(); x.moveTo(206, 226); x.lineTo(306, 226); x.stroke(); },
  uzgun: x => { ekranZemin(x, '#17355a', '#0a1730'); x.fillStyle = '#9fe0ff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 100, 134, 60, 0, 7); x.fill(); } x.fillStyle = '#0d2444'; for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 100, 148, 36, 0, 7); x.fill(); } x.fillStyle = '#ffffff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 100 + 14, 132, 13, 0, 7); x.fill(); } cizgi(x, '#9fe0ff', 13); x.beginPath(); x.arc(256, 268, 34, PI + .5, -.5); x.stroke(); x.lineWidth = 14; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(256 + s * 150, 62); x.lineTo(256 + s * 66, 36); x.stroke(); } },
  mavi: x => { ekranZemin(x, '#0d2a7a', '#050f38'); for (const s of [-1, 1]) { x.save(); x.beginPath(); x.moveTo(256 + s * 190, 40); x.lineTo(256 + s * 28, 122); x.lineTo(256 + s * 28, 260); x.lineTo(256 + s * 200, 260); x.clip(); x.fillStyle = '#4fb4ff'; x.beginPath(); x.arc(256 + s * 108, 134, 66, 0, 7); x.fill(); x.fillStyle = '#f0fbff'; x.beginPath(); x.arc(256 + s * 98, 142, 30, 0, 7); x.fill(); x.restore(); } cizgi(x, '#7fd0ff', 12); x.beginPath(); for (let i = 0; i <= 8; i++) x.lineTo(176 + i * 20, 240 + (i % 2 ? -14 : 8)); x.stroke(); },
  bos: x => { ekranZemin(x, '#141829', '#0a0c16'); },
};
const yz = {}; export const yuzTex = ad => yz[ad] ??= canvasTex(YW, YH, x => { YUZLER[ad](x); tarama(x); });
const pz = {}; export const pilTex = (p, mavi = false) => pz[p + (mavi ? 'm' : '')] ??= canvasTex(320, 192, (x, w, h) => { // göğüs ekranı: pil + yüzde
  ekranZemin(x, '#1a2140', '#0b0f20', w, h); const c = mavi ? '#63b8ff' : p > 45 ? '#7dff8a' : p > 15 ? '#ffc94a' : p > 0 ? '#ff5a3c' : '#6b7090'; cizgi(x, c, 9); x.beginPath(); x.roundRect(20, 26, 236, 74, 12); x.stroke(); x.fillRect(262, 46, 16, 34); const n = Math.ceil(p / 20); for (let i = 0; i < n; i++) x.fillRect(34 + i * 43, 40, 35, 46);
  x.font = '78px Anton'; x.textAlign = 'center'; x.fillText(p + '%', w / 2 - 6, 180); tarama(x, w, h); });
const govdeDoku = canvasTexGovde => canvasTex(512, 480, (x, w, h) => { // panel çizgileri, vida, seri no, uyarı şeridi, çizik
  x.strokeStyle = 'rgba(30,20,45,.75)'; x.lineWidth = 6; x.strokeRect(34, 34, w - 68, h - 68); x.beginPath(); x.moveTo(34, 330); x.lineTo(w - 34, 330); x.stroke(); x.fillStyle = 'rgba(30,20,45,.8)'; for (const [a, b] of [[58, 58], [w - 58, 58], [58, h - 58], [w - 58, h - 58]]) { x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill(); }
  x.save(); x.beginPath(); x.rect(300, 352, 150, 40); x.clip(); x.fillStyle = '#f7c62b'; x.fillRect(300, 352, 150, 40); x.fillStyle = INK; for (let i = -1; i < 8; i++) { x.beginPath(); x.moveTo(300 + i * 30, 392); x.lineTo(315 + i * 30, 392); x.lineTo(345 + i * 30, 352); x.lineTo(330 + i * 30, 352); x.fill(); } x.restore(); x.fillStyle = 'rgba(30,20,45,.85)'; x.font = '44px Anton'; x.fillText('RB-1M', 72, 394);
  x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = 60 + rnd(i) * 390, b = 60 + rnd(i * 3) * 360; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 26 * rnd(i * 7), b + 14); x.stroke(); } });

function malzemeler() {
  const ekran = t => toon({ color: '#ffffff', map: t, flat: 1, rim: 0, paint: 0, crease: false }), amp = c => toon({ color: c, emi: c, emiK: .55, flat: .7, rim: 0, crease: false });
  return { boya: toon({ color: '#ffffff', paint: .14, ps: 6, gloss: .10, map: govdeDoku(), mode: 2, decal: [0, .455, .46, .43] }), boyaKafa: toon({ color: '#ffffff', paint: .14, ps: 6, gloss: .14 }), metal: toon({ color: '#8b94b8', paint: .16, gloss: .22 }), koyu: toon({ color: '#343a5c', paint: .14, gloss: .12 }), yA: ekran(yuzTex('uyku')), yB: ekran(yuzTex('uyanik')), pA: ekran(pilTex(62)), pB: ekran(pilTex(62)), aA: amp('#5fb8ff'), aB: amp('#ff4a34') };
}
class Robotlar extends Kalabalik {
  boya(renkler = BOYA) { const c = new THREE.Color(); for (const q of this.k) if (q.boyali) { for (let i = 0; i < this.n; i++) q.o.setColorAt(i, c.set(renkler[Math.floor(rnd(i * 7 + 3) * renkler.length)]).multiplyScalar(.92 + .16 * rnd(i))); q.o.instanceColor.needsUpdate = true; } return this; }
  // iki görünüm: A (var 0) ve B (var 1). ör. ekran('uyku', 62, 'uyanik', 40)
  ekran(a, pa, b = a, pb = pa) { const m = this.mt; m.yA.uniforms.uMap.value = yuzTex(a); m.yB.uniforms.uMap.value = yuzTex(b); m.pA.uniforms.uMap.value = pilTex(pa, a === 'mavi'); m.pB.uniforms.uMap.value = pilTex(pb, b === 'mavi'); const r = { uyku: '#5fb8ff', uyanik: '#ff4a34', tara: '#ff7a3c', tamam: '#6fff9f', sok: '#ffd04a', bitti: '#2c3048', bos: '#2c3048', uzgun: '#7fd0ff', mavi: '#4fa8ff' }; for (const [q, k] of [[m.aA, a], [m.aB, b]]) { q.uniforms.uColor.value.set(r[k]); q.uniforms.uEmi.value.set(r[k]); q.uniforms.uEmiK.value = k === 'bitti' || k === 'bos' ? 0 : .55; } }
}
export function yakin(sc, n) {
  const m = malzemeler(), kol = s => { const g = [at(kur(.062), 0, 0, 0), at(sil(.026, .24, 10), 0, -.14, 0)]; for (let i = 0; i < 5; i++) g.push(at(hal(.036, .017), 0, -.075 - i * .036, 0, PI / 2)); g.push(at(sil(.052, .10, 14, .042), 0, -.30, 0), at(kur(.045), 0, -.36, 0)); for (const k of [-1, 1]) g.push(at(hal(.052, .019, 7, 12, 2.3), k * .012, -.415, 0, 0, 0, k > 0 ? -PI / 2 + .1 : PI / 2 - 2.4 + .0)); return birles(...g); };
  const bacak = birles(at(sil(.034, .16, 10), 0, -.06, 0), at(hal(.040, .014), 0, -.02, 0, PI / 2), at(hal(.040, .014), 0, -.06, 0, PI / 2), at(kutu(.155, .10, .235, .035), 0, -.165, .035)), taban = birles(at(kutu(.165, .03, .25, .012), 0, -.205, .035));
  const P = {
    govde: { geo: birles(at(kutu(.50, .42, .36, .085, 4), 0, .455, 0)), mat: m.boya, boyali: 1 },
    metal: { geo: birles(at(sil(.10, .05, 18), 0, .235, 0), at(sil(.055, .07, 12), 0, .685, 0), at(hal(.062, .016), 0, .675, 0, PI / 2), at(hal(.062, .016), 0, .705, 0, PI / 2), at(kutu(.272, .172, .03, .02), 0, .515, .178), at(sil(.07, .04, 14), .26, .58, 0, 0, 0, PI / 2), at(sil(.07, .04, 14), -.26, .58, 0, 0, 0, PI / 2)), mat: m.metal },
    sirt: { geo: birles(at(kutu(.34, .28, .12, .03), 0, .47, -.215), ...[-1, 1].flatMap(s => [at(kutu(.02, .15, .20, .01), s * .246, .40, 0), at(kur(.014, 8, 6), s * .252, .61, .11), at(kur(.014, 8, 6), s * .252, .61, -.11)]), at(sil(.022, .10, 8), .10, .64, -.22), at(sil(.022, .10, 8), -.10, .64, -.22), at(hal(.10, .016, 6, 18, 3.6), 0, .24, -.24, 0, PI / 2), at(kutu(.05, .09, .05, .012), 0, .155, -.315), at(sil(.008, .05, 6), .013, .092, -.315), at(sil(.008, .05, 6), -.013, .092, -.315)), mat: m.koyu },
    pilA: { geo: at(kutu(.235, .138, .02, .012), 0, .515, .19), mat: m.pA, var: 0 }, pilB: { geo: at(kutu(.235, .138, .02, .012), 0, .515, .19), mat: m.pB, var: 1 },
    kafa: { geo: birles(at(kutu(.56, .37, .38, .10, 4), 0, .165, 0)), mat: m.boyaKafa, boyali: 1, rol: 'kafa' },
    kafaKoyu: { geo: birles(at(kutu(.475, .285, .05, .055, 3), 0, .165, .178), at(kutu(.20, .03, .10, .012), 0, .355, .02), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => at(kutu(.02, .018, .09, .006), s * .278, .275 - i * .034 + (i > 0 ? -.16 : 0), -.09)))), mat: m.koyu, rol: 'kafa' },
    kafaMetal: { geo: birles(at(sil(.075, .05, 18), .30, .165, 0, 0, 0, PI / 2), at(sil(.075, .05, 18), -.30, .165, 0, 0, 0, PI / 2), at(sil(.045, .07, 14), .325, .165, 0, 0, 0, PI / 2), at(sil(.045, .07, 14), -.325, .165, 0, 0, 0, PI / 2), at(sil(.035, .03, 12), .09, .36, -.03), at(sil(.009, .17, 7), .09, .44, -.03)), mat: m.metal, rol: 'kafa' },
    yuzA: { geo: ekranGeo(.425, .240, .045), mat: m.yA, rol: 'kafa', p: [0, .165, .206], var: 0 }, yuzB: { geo: ekranGeo(.425, .240, .045), mat: m.yB, rol: 'kafa', p: [0, .165, .206], var: 1 },
    ampA: { geo: kur(.032), mat: m.aA, rol: 'kafa', p: [.09, .545, -.03], var: 0 }, ampB: { geo: kur(.032), mat: m.aB, rol: 'kafa', p: [.09, .545, -.03], var: 1 },
    kolL: { geo: kol(-1), mat: m.metal, rol: 'kolL', p: [-.31, .58, 0], e: [0, 0, -.12] }, kolR: { geo: kol(1), mat: m.metal, rol: 'kolR', p: [.31, .58, 0], e: [0, 0, .12] },
    bacL: { geo: bacak, mat: m.metal, rol: 'bacakL', p: [-.13, .22, 0] }, bacR: { geo: bacak, mat: m.metal, rol: 'bacakR', p: [.13, .22, 0] }, tabL: { geo: taban, mat: m.koyu, rol: 'bacakL', p: [-.13, .22, 0] }, tabR: { geo: taban, mat: m.koyu, rol: 'bacakR', p: [.13, .22, 0] },
  };
  const K = new Robotlar(sc, n, { kafaY: .72, salin: 1.1, bacakAc: .6, parcalar: P }); K.mt = m; return K.boya();
}
// yuvarlak köşeli düz ekran, uv 0..1
export function ekranGeo(w, h, r) { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
export function uzakGeo() { return { boya: birles(at(kutu(.50, .42, .36, .08, 1), 0, .455, 0), at(kutu(.56, .37, .38, .09, 1), 0, .885, 0)), koyu: birles(at(kutu(.475, .285, .05, .03, 1), 0, .885, .178), at(kutu(.27, .17, .03, .01, 1), 0, .515, .178), at(new THREE.BoxGeometry(.32, .27, .12), 0, .47, -.215), at(sil(.055, .08, 7), 0, .685, 0), at(sil(.06, .72, 7), 0, .885, 0, 0, 0, PI / 2), at(sil(.009, .17, 5), .09, 1.16, -.03)), ayak: birles(at(new THREE.BoxGeometry(.07, .16, .07), -.13, .15, 0), at(new THREE.BoxGeometry(.07, .16, .07), .13, .15, 0), at(new THREE.BoxGeometry(.155, .11, .235), -.13, .055, .035), at(new THREE.BoxGeometry(.155, .11, .235), .13, .055, .035)), kol: birles(...[-1, 1].flatMap(s => [at(sil(.040, .28, 6), s * .31, -.14, 0), at(new THREE.BoxGeometry(.10, .12, .06), s * .31, -.35, 0)])) }; }
export function uzak(sc, n) {
  const m = malzemeler(), g = uzakGeo(), K = new Robotlar(sc, n, { kafaY: .72, salin: 1.1, parcalar: {
    govde: { geo: g.boya, mat: m.boyaKafa, boyali: 1 }, koyu: { geo: g.koyu, mat: m.koyu }, ayak: { geo: g.ayak, mat: m.metal }, kol: { geo: g.kol, mat: m.metal, rol: 'kolL', p: [0, .58, 0] },
    yuzA: { geo: at(new THREE.PlaneGeometry(.425, .24), 0, .885, .206), mat: m.yA, var: 0 }, yuzB: { geo: at(new THREE.PlaneGeometry(.425, .24), 0, .885, .206), mat: m.yB, var: 1 },
    pilA: { geo: at(new THREE.PlaneGeometry(.235, .138), 0, .515, .197), mat: m.pA, var: 0 }, pilB: { geo: at(new THREE.PlaneGeometry(.235, .138), 0, .515, .197), mat: m.pB, var: 1 },
    ampA: { geo: at(new THREE.OctahedronGeometry(.038, 1), .09, 1.265, -.03), mat: m.aA, var: 0 }, ampB: { geo: at(new THREE.OctahedronGeometry(.038, 1), .09, 1.265, -.03), mat: m.aB, var: 1 } } }); K.mt = m; return K.boya();
}
