// SET 1: fırtınalı dağ yamacı (dış). SET 2: karın altı kesiti (iç). Kesitte y=0 toprak, y=YUZEY kar yüzeyi; kesim düzlemi z=.32.
import * as THREE from 'three';
import { toon } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, sub, mesh } from '../../src/sdf.js';
import { M, rb, group, rnd, lathe, canvasTex, speck, signTex, TRS, lerp, cl, Tube, Inst } from '../../src/kit.js';
import { tabela } from '../../src/dekor.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;
export const YUZEY = 4.6;
// karakterlerin karın içindeki duruşları: P ayak noktası, a gövde eğimi (z ekseni, PI = tam baş aşağı)
export const GENC = [{ P: [.68, 3.28, 0], a: PI + .05 }, { P: [.68, 2.68, 0], a: PI - .04 }, { P: [.68, 2.05, 0], a: PI + .03 }], REH = { P: [-.22, 3.20, 0], a: 2.44 }, REH2 = { P: [-1.25, 2.45, 0], a: 0 };
export const yer = (d, p) => [d.P[0] + C(d.a) * p[0] - S(d.a) * p[1], d.P[1] + S(d.a) * p[0] + C(d.a) * p[1], d.P[2] + p[2]]; // gövde uzayı -> dünya
export const KAR = { color: '#93b3e2', paint: .26, ps: 3.2, tex: [.40, .20, .9, .5], texC: '#6f92cc', rim: .5 };

const yuk = (x, z) => Math.max(0, -z - 1.5) * .30 + .22 * S(x * .5 + 1) * S(z * .4) + .07 * S(x * 1.7 + z * 1.3) + .03 * S(x * 4.1 - z * 3.3);
export { yuk };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const h = (a, b) => rnd(a * 17.3 + b * 91.7); return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); };
const fb = (x, y) => vn(x, y) * .55 + vn(x * 2.1, y * 2.1) * .28 + vn(x * 4.3, y * 4.3) * .17;

export class Dag {
  constructor(sc) {
    const g = this.g = group(sc), kar = toon({ ...KAR, color: '#a3bde6', ps: 1.4, crease: false });
    const zg = new THREE.PlaneGeometry(70, 60, 150, 130).rotateX(-PI / 2), p = zg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 22; p.setXYZ(i, x, yuk(x, z), z); } zg.computeVertexNormals(); M(zg, kar, null, g);
    // zirveler: sırtları gürültüyle kırılmış koniler; dik yer kaya, düz yer kar
    const kaya = toon({ color: '#ffffff', vc: true, paint: .35, ps: .35, tex: [.5, .55, 0, .5], texC: '#27304f', crease: false, flat: 0 });
    const dag = (x, z, R, H, s) => { const q = new THREE.ConeGeometry(R, H, 72, 44), a = q.attributes.position, c = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), u = Math.atan2(Z, X), v = Y / H + .5, n = fb(C(u) * 3 + s, S(u) * 3 + v * 3), k = 1 + (n - .5) * 1.1 * (1 - v * .5) + .10 * S(u * 7 + s + v * 5); a.setXYZ(i, X * k, Y + (n - .5) * H * .16, Z * k); } q.computeVertexNormals(); const N = q.attributes.normal; for (let i = 0; i < a.count; i++) { const v = a.getY(i) / H + .5, k = cl((N.getY(i) - .42 + (v - .45) * .5 + (fb(a.getX(i) * .5 + s, a.getY(i) * .5) - .5) * .7) * 5); c[i * 3] = lerp(.30, .80, k); c[i * 3 + 1] = lerp(.34, .88, k); c[i * 3 + 2] = lerp(.50, 1, k); } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); M(q, kaya, [x, H / 2 - 3, z], g); };
    dag(-3, -52, 20, 34, 1); dag(-24, -46, 15, 22, 5); dag(22, -50, 17, 26, 9); dag(38, -58, 18, 24, 13); dag(-42, -58, 18, 26, 17);
    const gok = (ust, orta, alt, gunes) => canvasTex(512, 1024, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, ust); q.addColorStop(.55, orta); q.addColorStop(1, alt); x.fillStyle = q; x.fillRect(0, 0, w, h); if (gunes) { const r = x.createRadialGradient(w * .62, h * .66, 5, w * .62, h * .66, 210); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(.13, 'rgba(255,236,170,.95)'); r.addColorStop(.2, 'rgba(255,205,130,.5)'); r.addColorStop(1, 'rgba(255,170,120,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h); } for (let i = 0; i < 26; i++) { x.globalAlpha = gunes ? .16 : .10; x.fillStyle = gunes ? '#fff1dc' : '#aebcdc'; x.beginPath(); x.ellipse(rnd(i) * w, h * (.25 + .5 * rnd(i * 3)), 60 + 110 * rnd(i * 5), 8 + 16 * rnd(i * 7), 0, 0, 7); x.fill(); } x.globalAlpha = 1; });
    this.gokF = gok('#1f2a52', '#4a5f92', '#8fa6cf', 0); this.gokS = gok('#3d6fc0', '#8fb8ea', '#ffd9b0', 1);
    this.gok = M(new THREE.PlaneGeometry(260, 230), this.gm = toon({ color: '#ffffff', map: this.gokF, uvt: [1, 1, 0, 0], flat: 1, rim: 0, paint: 0, crease: false }), [0, 44, -92], g); this.gm.uniforms.uFogD = { value: 0 }; this.gok.layers.set(1);
    // çamlar
    const kat = [[0, 1.0, .9], [.62, .78, .8], [1.18, .56, .72], [1.68, .34, .62]], yes = mesh(U(.03, ...kat.map(([y, r, h]) => (a, b, c) => { const v = (b - y) / h, q = Math.atan2(c, a), R = r * (1 - v) * (1 + .13 * S(q * 7 + y * 9)); return Math.max((Math.hypot(a, c) - R) * .62, y - b + .10 * Math.hypot(a, c) / r, b - y - h); }), cap([0, -.5, 0], [0, .2, 0], .11, .09)), [-1.25, -.6, -1.25, 1.25, 2.45, 1.25], 62);
    const krl = mesh(U(.05, ...kat.map(([y, r, h]) => (a, b, c) => { const v = (b - y) / h, q = Math.atan2(c, a), R = r * (1 - v) * (1.02 + .13 * S(q * 7 + y * 9)); return Math.max((Math.hypot(a, c) - R - .035) * .62, y + h * (.36 + .10 * S(q * 5 + y * 4)) - b, b - y - h - .05); })), [-1.1, 0, -1.1, 1.1, 2.5, 1.1], 62);
    const ym = toon({ color: '#2f6a66', paint: .35, ps: 5, tex: [.5, .3, 0, 1], texC: '#173a3f' }), km = toon({ ...KAR, color: '#b9cdee' }); const YR = [[-4.6, -4, 1.7], [5.2, -5.5, 2.0], [-7.5, -9, 2.4], [8.2, -11, 2.3], [-11, -13, 2.6], [12, -8, 2.2], [3.7, -13, 1.8], [-3.8, -15, 1.9], [15, -17, 2.8], [-16, -8, 2.5]];
    this.cam = [yes, krl].map((q, k) => { const o = new THREE.InstancedMesh(q, k ? km : ym, YR.length), m = new THREE.Matrix4(); YR.forEach(([x, z, s], i) => o.setMatrixAt(i, TRS(m, [x, yuk(x, z) + .4 * s, z], [0, i * 1.7, 0], s))); o.frustumCulled = false; g.add(o); return o; });
    // öndeki çam dalı (final şakası): kar yüklü tek dal
    const D = this.dal = group(sc); M(mesh(U(.03, cap([2.2, -.10, 0], [0, .06, 0], .07, .025), ...Array.from({ length: 22 }, (_, i) => { const u = i / 22, x = 2.05 - u * 2.05, s = [-1, 1, 0][i % 3]; return cap([x, .0, 0], [x - .30, -.05 - .13 * rnd(i) - (s ? 0 : .06), s * (.40 - .20 * u)], .075, .012); })), [-.45, -.4, -.5, 2.3, .25, .5], 110), ym, null, D); this.dalKar = M(mesh(U(.10, ell(.35, .08, .02, .40, .17, .30), ell(.80, .06, .02, .36, .15, .28), ell(.02, .04, .02, .22, .12, .20), ell(.55, .16, .02, .24, .13, .20)), [-.3, -.15, -.35, 1.2, .35, .35], 60), km, null, D); D.visible = false; const AG = this.agac = group(sc, [2.86, 0, .55]); M(mesh((a, b, c) => Math.hypot(a, c) - .20 + .02 * b + .018 * S(Math.atan2(c, a) * 9 + b * 6), [-.3, -.3, -.3, .3, 4.6, .3], 90), toon({ color: '#6b4636', paint: .4, ps: 6, tex: [.7, .6, 0, .6], texC: '#2e1b1c' }), null, AG); for (const [q, m] of [[yes, ym], [krl, km]]) M(q, m, [0, 3.6, 0], AG).scale.setScalar(2.1); AG.visible = false;
    // yığın ve çukur kenarı
    this.kenar = M(mesh(U(.10, ...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, r = .78 + .14 * rnd(i); return ell(C(a) * r * 1.35, .02, S(a) * r * .8, .26 + .1 * rnd(i * 3), .15 + .10 * rnd(i * 5), .24); })), [-1.6, -.2, -1.2, 1.6, .42, 1.2], 84), kar, null, g);
    this.koyu = M(new THREE.CircleGeometry(.95, 40).rotateX(-PI / 2), toon({ color: '#24386e', paint: .3 }), null, g);
    // baston: yüzeyde kalan tek iz
    const B = this.baston = group(sc), al = toon({ color: '#e2404a', gloss: .3 }), kr = toon({ color: '#2b2f48' }); M(new THREE.CylinderGeometry(.018, .014, 1.2, 12), al, [0, .35, 0], B); M(mesh(U(.01, cyl(0, .98, 0, .030, .11, .012)), [-.05, .84, -.05, .05, 1.12, .05], 30), kr, null, B); M(new THREE.TorusGeometry(.055, .010, 8, 24), kr, [0, 1.10, .05], B); B.visible = false;
    // çığ bulutu: kaba ama çok sayıda yumru
    const pf = mesh(U(.06, sph(0, 0, 0, .27), sph(.26, .02, .06, .19), sph(-.25, -.02, -.05, .20), sph(.10, .22, .02, .20), sph(-.12, .18, .08, .18), sph(.06, .04, .26, .19), sph(-.05, .02, -.26, .19)), [-.5, -.36, -.5, .5, .46, .5], 22); this.bulut = new Inst(sc, pf, toon({ color: '#a9c0ea', paint: .3, ps: 5, lift: [1.1, 1.1, 1.25], tex: [.25, .1, .3, .25], texC: '#7f9fd6', crease: false, idm: 1 }), 170);
  }
  goster(v, sabah = false) { this.g.visible = v; this.gm.uniforms.uMap.value = sabah ? this.gokS : this.gokF; this.kenar.visible = this.koyu.visible = false; }
  // zf: çığ cephesinin z'si; boy: bulut yüksekliği
  cig(t, zf, boy = 5, en = 22) { const b = this.bulut; for (let i = 0; i < 170; i++) { const r = Math.pow(rnd(i), 1.5), x = (rnd(i * 3 + 1) - .5) * en, z = zf - r * 9 - .10 * x * x * .25 + .5 * S(t * 5 + i), y = rnd(i * 7) * boy * (.25 + .75 * Math.min(1, r * 2.2)), k = 1 + .10 * S(t * 9 + i * 2); b.add([x, yuk(x, z) + y + .25 * Math.abs(S(t * 6 + i)), z], [t * (2 + rnd(i)) + i, i, t * 1.4 + i * 2], (2.2 + 3.6 * rnd(i * 5) * (.5 + r)) * k); } }
}

export class Kesit {
  constructor(sc) {
    const g = this.g = group(sc), W = 4.3;
    const km = canvasTex(2048, 1100, (x, w, h) => { // kar katmanları: her fırtınanın izi
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); let y = 0, i = 0; while (y < h) { const k = 40 + 90 * rnd(i * 3 + 2); x.fillStyle = ['#e4eefc', '#c9dcf6', '#f4f9ff', '#b9d0f0', '#d7e6fa'][i % 5]; x.beginPath(); x.moveTo(0, y); for (let q = 0; q <= w; q += 32) x.lineTo(q, y + 9 * S(q * .006 + i) + 5 * S(q * .021 + i * 2)); x.lineTo(w, h); x.lineTo(0, h); x.fill(); x.strokeStyle = i % 3 ? 'rgba(90,125,190,.35)' : 'rgba(70,110,185,.7)'; x.lineWidth = i % 3 ? 3 : 7; x.beginPath(); for (let q = 0; q <= w; q += 32) x.lineTo(q, y + 9 * S(q * .006 + i) + 5 * S(q * .021 + i * 2)); x.stroke(); y += k; i++; }
      speck(x, w, h, 320, '#7fa3dc', .30, 2, 9); speck(x, w, h, 420, '#ffffff', .8, 2, 7); x.strokeStyle = 'rgba(90,130,200,.5)'; x.lineWidth = 2.5; for (let k = 0; k < 90; k++) { const a = rnd(k * 3) * w, b = rnd(k * 5) * h, r = 7 + 9 * rnd(k * 7); for (let q = 0; q < 3; q++) { const o = q * PI / 3 + k; x.beginPath(); x.moveTo(a - C(o) * r, b - S(o) * r); x.lineTo(a + C(o) * r, b + S(o) * r); x.stroke(); } } });
    const mat = toon({ ...KAR, map: km, uvt: [1 / (2 * W), 1 / YUZEY, .5, 0] });
    const pur = (a, b, c) => .035 * S(a * 9 + c * 3) * S(b * 8 + 1) + .018 * S(a * 21 + b * 5) * S(b * 19 + c * 11), kovuk = d => { const o = yer(d, [0, .93, .05]), c = C(-d.a), s = S(-d.a); const f = U(.12, ell(0, .50, 0, .56, .62, .85), ell(0, -.08, 0, .60, .62, .72)); return (x, y, z) => { const X = x - o[0], Y = y - o[1]; return f(c * X - s * Y, s * X + c * Y, z - o[2]); }; };
    const govde = (...b) => { const kv = U(.12, ...b); return mesh((x, y, z) => { const q = -(kv(x, y, z) + pur(x, y, z)), kt = Math.max(Math.abs(x) - W, y - YUZEY - .05 * S(x * 2.3) - .03 * S(x * 5.1 + z * 3), -.12 - y, z - .32, -1.15 - z); return Math.max(kt, q); }, [-W - .1, -.2, -1.2, W + .1, YUZEY + .15, .36], 190); };
    const tun = (y0, y1) => cap([.68, y0, .12], [.68, y1, .12], .52, .50), r0 = kovuk(REH);
    this.kar = [govde(r0, kovuk(GENC[0])), govde(r0, kovuk(GENC[1]), tun(1.3, .75)), govde(r0, kovuk(GENC[2]), tun(.9, .42)), govde(kovuk({ P: [-1.22, 2.22, 0], a: 0 }), cap([-1.22, 3.4, .14], [-1.22, 4.18, .14], .50, .40), kovuk({ P: [-.22, 1.75, 0], a: 0 }), cap([-.22, 1.6, .1], [.5, 1.2, .1], .42), kovuk(GENC[2])), govde(ell(0, -5, 0, .1, .1, .1))].map(q => M(q, mat, null, g));
    // karanlık sahnelerde kesitin altı ve üstü de kar görünsün (toprak sonra ortaya çıkar)
    this.ort = group(g); for (const [y0, y1] of [[-3, .16], [4.42, 8]]) M(new THREE.PlaneGeometry(2 * W, y1 - y0), mat, [0, (y0 + y1) / 2, .345], this.ort);
    // toprak: taş, kök, fosil, solucan yolu
    const tm = canvasTex(2048, 900, (x, w, h) => {
      const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#a8714a'); q.addColorStop(.35, '#8a5638'); q.addColorStop(1, '#5a3630'); x.fillStyle = q; x.fillRect(0, 0, w, h); speck(x, w, h, 260, '#3f2622', .35, 6, 40); speck(x, w, h, 200, '#d09a68', .35, 4, 22); speck(x, w, h, 700, '#2e1b1c', .5, 1, 5);
      x.strokeStyle = 'rgba(60,32,26,.7)'; x.lineWidth = 6; for (const y of [.30, .52, .78]) { x.beginPath(); for (let i = 0; i <= w; i += 24) x.lineTo(i, h * y + 16 * S(i * .008 + y * 9) + 6 * S(i * .03)); x.stroke(); }
      for (let i = 0; i < 46; i++) { const a = rnd(i * 3) * w, b = h * (.1 + .88 * rnd(i * 5)), r = 14 + 40 * rnd(i * 7); x.fillStyle = ['#8f8a94', '#a79f9a', '#6f6a7c', '#b99a7c'][i % 4]; x.strokeStyle = '#2b1a20'; x.lineWidth = 6; x.beginPath(); x.ellipse(a, b, r, r * .66, rnd(i) * 3, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.ellipse(a - r * .2, b - r * .22, r * .45, r * .2, rnd(i) * 3, 0, 7); x.fill(); }
      x.strokeStyle = '#d8b48a'; for (let i = 0; i < 14; i++) { x.lineWidth = 9; let a = rnd(i * 9) * w, b = 0; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 9; k++) { a += (rnd(i * 5 + k) - .5) * 60; b += 14 + 16 * rnd(i + k); x.lineTo(a, b); } x.stroke(); }
      x.save(); x.translate(w * .40, h * .30); x.fillStyle = '#efe4cc'; x.strokeStyle = '#2b1a20'; x.lineWidth = 7; x.rotate(.3); x.beginPath(); x.moveTo(-70, -12); x.arc(-84, -18, 18, .5, 5.2); x.arc(-84, 16, 18, 1, 5.8); x.lineTo(70, 12); x.arc(84, 18, 18, 3.6, 2.2); x.arc(84, -16, 18, 4, 2.6); x.closePath(); x.fill(); x.stroke(); x.restore();
      x.save(); x.translate(w * .70, h * .42); x.strokeStyle = '#e6cfa6'; x.lineWidth = 15; x.beginPath(); for (let k = 0; k < 60; k++) { const a = k * .26, r = 4 + k * 1.05; x.lineTo(C(a) * r, S(a) * r); } x.stroke(); x.restore(); });
    const tp = toon({ color: '#ffffff', map: tm, uvt: [1 / (2 * W), 1 / 3.4, .5, 1], paint: .2, ps: 3, tex: [.5, .35, 0, 1.4], texC: '#2e1b1c' });
    const tg = this.top = group(g); M(mesh((x, y, z) => Math.max(Math.abs(x) - W, y + .03 * S(x * 3) + .05 * S(x * 7.3 + z * 4) * S(z * 5 + x) , -3.4 - y, z - .36, -1.15 - z), [-W - .1, -3.45, -1.2, W + .1, .12, .42], 150), tp, null, tg);
    const ts = toon({ color: '#8d8896', paint: .35, ps: 5, tex: [.6, .5, 0, 1.4], texC: '#3a3448' }); for (const [x, y, z, s] of [[.98, .02, .28, .17], [.42, -.02, .30, .13], [.66, -.05, .05, .20], [1.45, -.45, .36, .22], [-.3, -.30, .36, .16], [-1.3, -.7, .36, .24], [.2, -.85, .36, .20]]) M(mesh((a, b, c) => ell(0, 0, 0, s, s * .72, s * .7)(a, b, c) + .012 * S(a * 31) * S(b * 27 + c * 20), [-s - .03, -s, -s, s + .03, s, s], 34), ts, [x, y, z], tg).rotation.z = x * 3;
    // derinlik levhaları
    const sm = toon({ color: '#7d5a3f', paint: .3, tex: [.4, .3, 0, 0], texC: '#3a241c' }); this.lev = [1, 2, 3, 4].map(k => { const q = group(g, [1.62, YUZEY - k, .37]); q.rotation.z = (rnd(k) - .5) * .14; tabela(q, [0, 0, 0], .52, .24, signTex(`-${k} METRE`, null, { h: 470, bg: '#f7c62b', bd: '#1b1428', c1: '#1b1428', sk: '#f7c62b' })); M(rb(.05, .34, .015, .005), sm, [0, -.02, -.02], q); return q; });
    // yön levhası: gencin inandığı yön
    this.yon = group(g, [1.0, 0, .46]); tabela(this.yon, [0, 0, 0], .86, .34, signTex('YUKARI ↑', null, { h: 400, bg: '#3f9f7a', bd: '#fff4df' })); this.yon2 = group(g, [1.0, 0, .46]); tabela(this.yon2, [0, 0, 0], .86, .34, signTex('AŞAĞI ↓', null, { h: 400 })); 
    // solucan
    const sg = this.sol = group(g, [1.02, .02, .30]), pb = toon({ color: '#f08fa4', paint: .15, gloss: .25, ps: 14, tex: [.3, 0, 0, 0] }); this.solT = new Tube(pb, sg, 20, 14); this.solB = M(mesh(sph(0, 0, 0, .062), [-.08, -.08, -.08, .08, .08, .08], 24), pb, null, sg); this.solG = [-1, 1].map(s => { const e = group(sg); M(mesh(sph(0, 0, 0, .040), [-.05, -.05, -.05, .05, .05, .05], 22), toon({ color: '#fdfbf4', flat: .5 }), null, e); e.userData.b = M(mesh(sph(0, 0, 0, .017), [-.025, -.025, -.025, .025, .025, .025], 14), toon({ color: '#1b1428', flat: 1 }), [0, 0, .031], e); return e; });
    // dağılan kar yumruları (kazı cephesini örter)
    this.yum = new Inst(sc, mesh((a, b, c) => ell(0, 0, 0, .20, .15, .17)(a, b, c) + .02 * S(a * 24) * S(b * 21 + c * 9) + .012 * S(c * 40), [-.26, -.2, -.23, .26, .2, .23], 26), this.yumM = toon({ ...KAR, color: '#a9c3ea', tex: [.4, .2, .9, .3] }), 90);
    this.arka = M(new THREE.PlaneGeometry(40, 26), toon({ color: '#4f74b8', flat: .7, paint: .16, ps: .3, rim: 0, crease: false }), [0, 8, -9], g); this.arka.layers.set(1);
  }
  goster(v, k = 0, lev = false) { this.g.visible = v; this.kar.forEach((q, i) => q.visible = i === k); this.ort.visible = k === 0 && !lev; this.top.visible = !this.ort.visible; this.sol.visible = this.yon.visible = this.yon2.visible = false; this.lev.forEach(l => l.visible = lev); }
  // solucan: u 0..1 dışarı çıkış, bak [x,y] göz yönü
  solucan(t, u, bak = [0, 0], kirp = 0) { const s = this.sol, h = .40 * u; s.visible = true; const w = .05 * S(t * 3), b = [.04 + w + .05 * u, h, .03], V = (x, y, z) => new THREE.Vector3(x, y, z); this.solT.set([V(0, -.25, 0), V(-.03 + .03 * S(t * 3 + 1), h * .35, .02), V(...b)], q => .055 + .004 * S(q * 60)); this.solB.position.set(...b); this.solG.forEach((e, i) => { const k = i ? 1 : -1; e.position.set(b[0] + k * .037, b[1] + .045, b[2] + .045); e.scale.set(1, Math.max(.08, 1 - kirp), 1); e.userData.b.position.set(bak[0] * .017, bak[1] * .017, .029); }); }
}
