// OYUNCU KADROSU: Arthur (aksesuarlı), diğer karakterler, kalabalık ve hazır oyunculuk (dur, yürü, otur)
import * as THREE from 'three';
import { toon, V3 } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, sub, isect, rotd, mirX, mesh, detay } from '../../src/sdf.js';
import { M, cl, lerp, INK, canvasTex, rb, lathe, group, rnd, speck } from '../../src/kit.js';
import { Kahraman, FACE, mixFace } from '../../src/kahraman.js';
import { Kalabalik, gozler } from '../../src/kalabalik.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;

// ---- giysi çizimleri (gövdenin önüne işlenen doku, 512x640)
const cizgi = (x, w, c = INK) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; };
const yol = (x, p, kapa) => { x.beginPath(); p.forEach((q, i) => i ? (q.length === 4 ? x.quadraticCurveTo(...q) : x.lineTo(...q)) : x.moveTo(...q)); if (kapa) x.closePath(); };
export const giysi = {
  // Kruvaze palto + iri yaka + kareli yelek + atkı
  palto: (ic = '#e8dcc0', yaka = '#8f5420', dug = '#4a2a18', atki = null) => (x, w, h) => {
    yol(x, [[196, 70], [256, 330], [316, 70]], 1); x.fillStyle = ic; x.fill(); cizgi(x, 7); x.stroke();
    for (const s of [-1, 1]) { yol(x, [[256 + s * 60, 60], [256 + s * 128, 150], [256 + s * 92, 190], [256 + s * 116, 214], [256 + s * 4, 345]], 1); x.fillStyle = yaka; x.fill(); cizgi(x, 7); x.stroke(); }
    cizgi(x, 7); yol(x, [[262, 345], [268, 480, 258, 640]]); x.stroke(); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { x.beginPath(); x.arc(258 + s * 44, 384 + i * 78, 15, 0, 7); x.fillStyle = dug; x.fill(); cizgi(x, 5); x.stroke(); x.beginPath(); x.arc(254 + s * 44, 380 + i * 78, 4, 0, 7); x.fillStyle = 'rgba(255,240,210,.8)'; x.fill(); }
    for (const s of [-1, 1]) { yol(x, [[256 + s * 122, 452], [256 + s * 196, 440], [256 + s * 200, 468], [256 + s * 124, 480]], 1); x.fillStyle = yaka; x.fill(); cizgi(x, 6); x.stroke(); } cizgi(x, 4, 'rgba(60,25,10,.35)'); for (const l of [[80, 540, 150, 575], [430, 545, 372, 580], [110, 330, 150, 352]]) { yol(x, [[l[0], l[1]], [(l[0] + l[2]) / 2, l[3], l[2], l[3]]]); x.stroke(); }
    if (atki) { yol(x, [[176, 60], [256, 150, 336, 60], [336, 118], [256, 215, 176, 118]], 1); x.fillStyle = atki; x.fill(); cizgi(x, 7); x.stroke(); }
  },
  // Ceket + yelek + beyaz gömlek + köstek
  ceket: (yelek = '#6b2434', yaka = '#20202e', gomlek = '#f4efe2', papyon = '#20202e') => (x, w, h) => {
    yol(x, [[176, 60], [220, 640], [292, 640], [336, 60]], 1); x.fillStyle = yelek; x.fill(); yol(x, [[186, 60], [256, 300], [326, 60]], 1); x.fillStyle = gomlek; x.fill(); cizgi(x, 6); x.stroke();
    for (const s of [-1, 1]) { yol(x, [[256 + s * 66, 50], [256 + s * 138, 170], [256 + s * 98, 206], [256 + s * 38, 470], [256 + s * 40, 640]], 0); x.lineTo(256 + s * 60, 640); x.lineTo(256 + s * 150, 400); x.lineTo(256 + s * 150, 60); x.fillStyle = yaka; x.fill(); cizgi(x, 7); yol(x, [[256 + s * 66, 50], [256 + s * 138, 170], [256 + s * 98, 206], [256 + s * 38, 470], [256 + s * 40, 640]]); x.stroke(); }
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(256, 330 + i * 62, 9, 0, 7); x.fillStyle = '#f2c14a'; x.fill(); cizgi(x, 4); x.stroke(); } cizgi(x, 7, '#f2c14a'); yol(x, [[256, 400], [300, 470, 330, 420]]); x.stroke();
    if (papyon) for (const s of [-1, 1]) { yol(x, [[256, 112], [256 + s * 62, 82], [256 + s * 62, 146]], 1); x.fillStyle = papyon; x.fill(); cizgi(x, 6); x.stroke(); }
  },
  // Denizci üniforması: çift sıra altın düğme
  subay: (kol = '#22304f') => (x, w, h) => { yol(x, [[206, 60], [256, 215], [306, 60]], 1); x.fillStyle = '#f4efe2'; x.fill(); cizgi(x, 6); x.stroke(); yol(x, [[242, 95], [270, 95], [276, 190], [256, 210], [236, 190]], 1); x.fillStyle = '#14141f'; x.fill(); for (const s of [-1, 1]) { yol(x, [[256 + s * 52, 60], [256 + s * 118, 130], [256 + s * 82, 168], [256 + s * 6, 260]], 1); x.fillStyle = kol; x.fill(); cizgi(x, 6); x.stroke(); } cizgi(x, 6); yol(x, [[262, 260], [262, 640]]); x.stroke(); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { x.beginPath(); x.arc(256 + s * 58, 290 + i * 74, 15, 0, 7); x.fillStyle = '#f6c544'; x.fill(); cizgi(x, 5); x.stroke(); x.beginPath(); x.arc(252 + s * 58, 285 + i * 74, 5, 0, 7); x.fillStyle = '#fff3c4'; x.fill(); } },
  // Doktor/hemşire/garson
  onluk: (renk = '#f4f7fa', ic = '#8fb7c9', kirmizi = false) => (x, w, h) => { yol(x, [[178, 120], [334, 120], [352, 320, 440, 370], [440, 640], [72, 640], [72, 370], [160, 320, 178, 120]], 1); x.fillStyle = renk; x.fill(); cizgi(x, 7); x.stroke(); cizgi(x, 6); for (const s of [-1, 1]) { yol(x, [[256 + s * 76, 120], [256 + s * 90, 50]]); x.stroke(); } x.strokeRect(166, 430, 180, 110); if (kirmizi) { x.fillStyle = '#e23b34'; x.fillRect(238, 200, 36, 100); x.fillRect(206, 232, 100, 36); cizgi(x, 5); } },
  elbise: (yaka = '#fff4e4', kurdele = '#e2547c') => (x, w, h) => { yol(x, [[170, 50], [256, 210, 342, 50], [372, 96], [256, 290, 140, 96]], 1); x.fillStyle = yaka; x.fill(); cizgi(x, 6); x.stroke(); for (const s of [-1, 1]) { yol(x, [[256, 238], [256 + s * 66, 205], [256 + s * 62, 278]], 1); x.fillStyle = kurdele; x.fill(); cizgi(x, 6); x.stroke(); } for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(256, 330 + i * 60, 9, 0, 7); x.fillStyle = yaka; x.fill(); cizgi(x, 4); x.stroke(); } },
};

// ---- mantar can yeleği. kalin: 1 ince standart, 2 kalın
export function yelek(parent, { kalin = 1, bez = '#efe3c8', mantar = '#c98f56', y = 0 } = {}) {
  const g = group(parent, [0, y, 0]), b = toon({ color: bez, paint: .22, ps: 9 }), k = toon({ color: mantar, paint: .5, ps: 26 }), d = .035 * kalin, r = .245 + .035 * (kalin - 1);
  M(mesh(sub(U(.03, ell(0, .30, .02, r + .03, .25, r - .01)), U(.02, cyl(0, .5, 0, .12, .2), box(-.32, .47, 0, .09, .13, .13, .05), box(.32, .47, 0, .09, .13, .13, .05)), .02), [-.36, .0, -.34, .36, .58, .36], 80), b, null, g);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const o = M(rb(.15 + .01 * kalin, .115, .05 + d, .025), kalin > 1 ? k : b, [s * .092, .16 + i * .128, r - .035 + d * .5 - Math.abs(i - 1) * .018], g); o.rotation.y = s * .30; o.rotation.x = (1 - i) * .16; }
  for (const [yy, kr] of [[.115, .86], [.235, 1], [.355, 1]]) M(new THREE.TorusGeometry((r + .018 + d * .12) * kr, .012, 8, 48).rotateX(PI / 2).scale(1, 1, .96), toon({ color: '#8f5a34', paint: .2 }), [0, yy, .015], g); return g;
}
export class Arthur extends Kahraman {
  constructor(sc) {
    super(sc, { isim: null, ten: '#f1b98c', kapak: '#e0a07c', gomlek: '#c9862f', yaka: '#c93b34', pantolon: '#4a5a7a', kemer: '#3a2418', sac: '#7d4524', sapka: 'kasket', sapkaRenk: '#d99a34', kravat: null, ayak: 'bot', ayakRenk: '#7a4a2c', kirli: false, ciz: giysi.palto('#efe2c6', '#99591f', '#5a3018') });
    const T = this.torso, A = this.aks = {};
    // atkı kuyruğu
    M(mesh(U(.02, cap([-.03, .52, .175], [-.075, .33, .262], .036, .042)), [-.16, .24, .1, .06, .6, .34], 50), toon({ color: '#c93b34', paint: .3, ps: 12 }), null, T);
    const tembel = (ad, f) => Object.defineProperty(A, ad, { configurable: true, enumerable: false, get: () => { const g = f(); Object.defineProperty(A, ad, { value: g, enumerable: true }); return g; } });
    tembel('yelek1', () => yelek(T, { kalin: 1.7, bez: '#f0e2c0', mantar: '#cf9358' })); tembel('yelek2', () => { const g = yelek(T, { kalin: 2.6, bez: '#e6b25a', mantar: '#b97a42', y: -.02 }); g.scale.set(1.13, 1.04, 1.2); return g; });
    tembel('onluk', () => { const g = group(T), m = toon({ color: '#6f7a34', paint: .4, ps: 7, gloss: .55, side: THREE.DoubleSide }), n = 22, P = [], N = [], X = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const v = i / n, u = j / n * 2 - 1, w = v < .38 ? lerp(.15, .20, v / .38) : lerp(.27, .34, (v - .38) / .62), a = u * w * 3.0, r = lerp(.345, .40, v); P.push(S(a) * r * 1.03, lerp(.46, -.36, v), C(a) * r * 1.04); N.push(S(a), .1, C(a)); if (i < n && j < n) { const k = i * (n + 1) + j; X.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); q.setIndex(X); M(q, m, null, g); M(new THREE.TorusGeometry(.355, .014, 8, 48).rotateX(PI / 2), toon({ color: '#4c5424', paint: .2 }), [0, .13, 0], g); for (const s of [-1, 1]) M(mesh(cap([s * .13, .44, .30], [s * .09, .585, .10], .014), [-.2, .4, .05, .2, .62, .34], 40), toon({ color: '#4c5424' }), null, g); const y = toon({ color: '#b8ac4c', paint: .3, gloss: .6 }); for (const [a, b, c] of [[-.10, .02, .05], [.13, -.12, .038], [.02, -.22, .045]]) { const o = M(new THREE.SphereGeometry(c, 16, 10).scale(1, 1.25, .18), y, [S(a * 2.6) * .385, b, C(a * 2.6) * .392], g); o.rotation.y = a * 2.6; } return g; });
    tembel('battaniye', () => { const g = group(T), m = toon({ color: '#b8433c', paint: .3, ps: 9 }); M(mesh(sub(U(.12, ell(0, .20, -.01, .36, .36, .33), ell(0, .47, 0, .26, .14, .23), ell(0, -.08, 0, .38, .30, .35)), U(.04, cyl(0, .62, 0, .115, .12), box(0, .08, .4, .035, .42, .25, .02)), .03), [-.46, -.46, -.42, .46, .68, .42], 92), m, null, g); for (const y of [-.22, .02]) M(new THREE.TorusGeometry(y < -.1 ? .366 : .368, .018, 8, 56).rotateX(PI / 2).scale(1, 1, .915), toon({ color: '#f0d9a0', paint: .2 }), [0, y, -.01], g); return g; });
    tembel('leke', () => { const g = group(T), m = toon({ color: '#4b3b46', paint: .3, idm: 2, crease: false, rim: 0 }); M(mesh(isect(U(.05, ell(.075, -.03, .16, .085, .055, .10), ell(.115, -.12, .12, .050, .11, .10), ell(.01, -.05, .17, .045, .040, .08)), U(.10, ell(0, -.02, .02, .252, .137, .222), cap([-.1, -.05, 0], [-.11, -.16, 0], .127), cap([.1, -.05, 0], [.11, -.16, 0], .127)), .008), [-.3, -.32, -.05, .3, .1, .3], 72), m, null, g); return g; });
    tembel('cep', () => { const g = group(T, [.20, .02, .205]), m = toon({ color: '#f4ead2', paint: .2, side: THREE.DoubleSide }); g.rotation.set(.15, .55, -.25); M(mesh(U(.03, ell(0, -.05, .05, .058, .075, .022), cap([-.04, .0, .0], [.04, .0, .0], .02)), [-.1, -.16, -.04, .1, .05, .1], 40), m, null, g); return g; });
    tembel('kopuk', () => { const g = group(this.head); M(mesh(U(.03, sph(-.10, .16, .25, .05), sph(.02, .13, .27, .055), sph(.11, .17, .24, .045)), [-.2, .05, .15, .2, .25, .35], 40), toon({ color: '#ffffff', paint: .05 }), null, g); return g; });
  }
  giy(...ad) { for (const [k, g] of Object.entries(this.aks)) g.visible = false; for (const k of ad) this.aks[k].visible = true; return this; }
}
export const KADRO = {
  arthur: sc => new Arthur(sc),
  cocuk: sc => { const k = new Kahraman(sc, { isim: null, ten: '#f1b98c', kapak: '#e0a07c', gomlek: '#4d8fb0', yaka: '#f3ead2', pantolon: '#5a4a3a', sac: '#7d4524', sapka: 'kasket', sapkaRenk: '#d99a34', kravat: '#c93b34', ayak: 'bot', ayakRenk: '#7a4a2c', kirli: false }); k.root.scale.setScalar(.66); k.head.scale.setScalar(1.22); return k; },
  doktor: sc => new Kahraman(sc, { isim: null, ten: '#f0bd9a', kapak: '#dc9f80', gomlek: '#e9eef4', yaka: '#cfdbe6', pantolon: '#5b6b86', sac: '#8a8f9c', sapka: 'yok', kravat: '#3f7fa8', ayak: 'bot', ayakRenk: '#2b2b3a', biyik: '#8a8f9c', gozluk: '#2b2b3a', kirli: false, ciz: giysi.onluk('#ffffff', '#8fb7c9', true) }),
  ebe: sc => new Kahraman(sc, { isim: null, ten: '#e8a883', kapak: '#cf8a66', gomlek: '#7fb6c4', yaka: '#ffffff', pantolon: '#5b6b86', etek: '#7fb6c4', sac: '#3b2430', sacTip: 'topuz', sapka: 'yok', kravat: null, ayak: 'bot', ayakRenk: '#e8e4f0', kirpik: true, kirli: false, ciz: giysi.onluk('#ffffff', '#fff', false) }),
  patron: sc => new Kahraman(sc, { isim: null, ten: '#eba77c', kapak: '#cf8860', gomlek: '#3a4258', yaka: '#f4efe2', pantolon: '#2c3244', sac: '#54443c', sacTip: 'kel', sapka: 'yok', kravat: null, biyik: '#54443c', ayak: 'bot', ayakRenk: '#20202e', kirli: false, ciz: giysi.ceket('#7a2f3a', '#3a4258') }),
  kiz: sc => new Kahraman(sc, { isim: null, ten: '#f6c4a2', kapak: '#e6a78c', gomlek: '#d9587e', yaka: '#fff4e4', pantolon: '#d9587e', etek: '#d9587e', sac: '#c8642c', sacTip: 'topuz', sapka: 'yok', kravat: null, ayak: 'bot', ayakRenk: '#a33a5a', kirpik: true, kirli: false, ciz: giysi.elbise('#fff4e4', '#ffd24a') }),
  garson: sc => new Kahraman(sc, { isim: null, ten: '#e9ab80', kapak: '#cb8860', gomlek: '#23232f', yaka: '#f4efe2', pantolon: '#23232f', sac: '#1f1a26', sapka: 'yok', kravat: null, biyik: '#1f1a26', ayak: 'bot', ayakRenk: '#15151f', kirli: false, ciz: giysi.ceket('#f4efe2', '#23232f', '#f4efe2', '#23232f') }),
  zengin: sc => { const k = new Kahraman(sc, { isim: null, ten: '#ef9d80', kapak: '#d47a60', gomlek: '#4b2f5e', yaka: '#f4efe2', pantolon: '#3b3b50', sac: '#d8d4de', sacTip: 'kel', kas: '#e9e6ee', sapka: 'silindir', sapkaRenk: '#2a2238', kravat: null, biyik: '#f1eef4', ayak: 'bot', ayakRenk: '#15151f', kirli: false, ciz: giysi.ceket('#c79a3a', '#4b2f5e', '#f4efe2', '#8a2438') }); return k; },
  gorevli: sc => new Kahraman(sc, { isim: null, ten: '#e8a883', kapak: '#cb8460', gomlek: '#2b4470', yaka: '#1f3050', pantolon: '#1f2b46', sac: '#4a3024', sapka: 'bekci', sapkaRenk: '#2b4470', kravat: null, biyik: '#4a3024', ayak: 'bot', ayakRenk: '#15151f', kirli: false, ciz: giysi.subay('#2b4470') }),
  subay: sc => new Kahraman(sc, { isim: null, ten: '#f0bd9a', kapak: '#dc9f80', gomlek: '#22304f', yaka: '#1a2440', pantolon: '#1a2238', sac: '#c08a4a', sapka: 'bekci', sapkaRenk: '#22304f', kravat: null, ayak: 'bot', ayakRenk: '#15151f', kirli: true, ciz: giysi.subay('#22304f') }),
  kaptan: sc => new Kahraman(sc, { isim: null, ten: '#eab08a', kapak: '#cf8d68', gomlek: '#26365c', yaka: '#1c2844', pantolon: '#1c2844', sac: '#e9e6ea', kas: '#f4f1f4', sapka: 'bekci', sapkaRenk: '#f6f2e8', kravat: null, biyik: '#f4f1f4', ayak: 'bot', ayakRenk: '#15151f', kirli: false, ciz: giysi.subay('#26365c') }),
  amca: sc => new Kahraman(sc, { isim: null, ten: '#f1b98c', kapak: '#e0a07c', gomlek: '#7a8f6a', yaka: '#f4efe2', pantolon: '#5a4a3a', sac: '#e4e0e6', sacTip: 'kel', kas: '#f4f1f4', sapka: 'yok', kravat: null, biyik: '#f4f1f4', gozluk: '#c79a3a', ayak: 'bot', ayakRenk: '#4a3024', kirli: false, ciz: giysi.onluk('#a8763c', '#fff', false) }),
  kamarot: sc => new Kahraman(sc, { isim: null, ten: '#e9ab80', kapak: '#cb8860', gomlek: '#f4efe6', yaka: '#e2d8c4', pantolon: '#23232f', sac: '#6b4028', sapka: 'yok', kravat: '#23232f', ayak: 'bot', ayakRenk: '#15151f', kirli: false }),
};

// ---- YOLCULAR: tek parça ağları örneklenmiş, 1,35 boyunda insanlar. s: {p,yaw,ph,walk,tip:0 kasket|1 melon|2 kadın|3 tayfa|4 çocuk, yelek:0|1, panik:0..1}
const PALT = ['#7a4a5a', '#4d6a7a', '#8a6a3a', '#5a5a86', '#6a3f34', '#3f6a5c', '#97704a', '#70507f', '#4a5670', '#8f4a3a', '#5f7a4a', '#a8794a'], SAC = ['#3b2430', '#7d4524', '#c08a4a', '#54443c', '#d8d4de', '#1f1a26', '#a34f24'], TEN = ['#f1b98c', '#e8a883', '#f6c4a2', '#d99a74', '#eab08a'];
export function yolcular(sc, n = 60, tohum = 0, ayrinti = .42) {
  const P = i => PALT[Math.floor(rnd(i * 3 + 1 + tohum) * PALT.length)], H = i => SAC[Math.floor(rnd(i * 7 + 2 + tohum) * SAC.length)], T = i => TEN[Math.floor(rnd(i * 5 + 3 + tohum) * TEN.length)], koy = f => i => '#' + new THREE.Color(f(i)).multiplyScalar(.72).getHexString();
  return detay(ayrinti, () => {
    const erk = s => (s.tip ?? 0) !== 2, kad = s => s.tip === 2, yl = s => !!s.yelek, W = (o = {}) => toon({ color: '#ffffff', paint: .24, ps: 7, ...o }), sk = { mat: toon({ color: '#ffffff', paint: .1, lift: [1.42, 1.18, 1.02] }), renk: T };
    const kol = mesh(U(.03, cap([0, 0, 0], [0, -.20, .02], .068, .056), cap([0, -.20, .02], [0, -.33, .05], .056, .050)), [-.1, -.42, -.09, .1, .09, .14], 44), el = mesh(U(.02, ell(0, -.39, .06, .048, .058, .042), cap([.0, -.37, .08], [.0, -.35, .115], .018)), [-.08, -.47, -.02, .08, -.31, .15], 26);
    const bacak = mesh(U(.03, cap([0, 0, 0], [0, -.26, 0], .088, .066)), [-.12, -.36, -.12, .12, .1, .12], 34), ayak = mesh(U(.03, ell(0, -.375, .03, .066, .048, .11)), [-.09, -.43, -.1, .09, -.31, .16], 30), sapT = toon({ color: '#ffffff', paint: .26, ps: 16 });
    return new Kalabalik(sc, n, { kafaY: .90, bacakAc: .55, bakis: .024, parcalar: {
      palto: { geo: mesh(U(.10, ell(0, .62, .01, .205, .24, .175), ell(0, .44, .01, .215, .17, .19), cap([-.12, .80, 0], [.12, .80, 0], .07)), [-.3, .24, -.26, .3, .92, .26], 56), mat: W(), renk: P, goster: erk },
      elbise: { geo: mesh(U(.10, ell(0, .66, .01, .175, .20, .155), cyl(0, .30, 0, .245, .28, .05, -.32), cap([-.10, .80, 0], [.10, .80, 0], .062)), [-.4, .0, -.4, .4, .92, .4], 64), mat: W(), renk: P, goster: kad },
      dugme: { geo: mesh(U(0, ...[0, 1, 2].map(i => sph(0, .52 + i * .10, .188 + (i === 1 ? .008 : -.006) - i * .008, .018))), [-.03, .48, .12, .03, .76, .24], 64), mat: toon({ color: '#f2dca8', paint: .1 }), goster: s => !s.yelek },
      atki: { geo: mesh(tor(0, .855, .0, .098, .040), [-.17, .78, -.17, .17, .93, .17], 44), mat: W(), renk: i => ['#c93b34', '#f0d9a0', '#3f7fa8', '#e9e6ee', '#7a9a4a'][Math.floor(rnd(i * 11 + 4) * 5)] },
      yelek: { geo: mesh(U(.02, ...[-1, 1].flatMap(s => [0, 1, 2].map(i => box(s * .085, .48 + i * .115, .185, .072, .050, .038, .022))), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => box(s * .085, .48 + i * .115, -.165, .072, .050, .038, .022))), cap([-.13, .72, .15], [-.13, .84, 0], .03), cap([-.13, .84, 0], [-.13, .72, -.14], .03), cap([.13, .72, .15], [.13, .84, 0], .03), cap([.13, .84, 0], [.13, .72, -.14], .03), tor(0, .54, 0, .218, .018)), [-.28, .38, -.26, .28, .92, .27], 130), mat: toon({ color: '#f3e6c8', paint: .22, ps: 12 }), goster: yl },
      kafa: { geo: mesh(U(.08, ell(0, .235, 0, .212, .215, .190), ell(0, .15, .01, .195, .15, .175)), [-.26, -.03, -.24, .26, .49, .24], 48), ...sk, rol: 'kafa' },
      kulak: { geo: mesh(mirX(ell(.212, .17, -.015, .032, .046, .028)), [-.27, .1, -.06, .27, .24, .04], 44), ...sk, rol: 'kafa' }, burun: { geo: mesh(ell(0, .165, .19, .034, .028, .032), [-.05, .12, .14, .05, .21, .24], 20), ...sk, rol: 'kafa' },
      sac: { geo: mesh((a, b, c) => { const d = ell(0, .275, -.02, .222, .205, .200)(a, b, c), k = .30 - b + (c > 0 ? c * .8 : -.12); return Math.max(d, k); }, [-.26, .05, -.26, .26, .50, .22], 44), mat: W({ paint: .34 }), renk: H, rol: 'kafa', goster: s => s.tip !== 2 },
      sacK: { geo: mesh(U(.03, (a, b, c) => { const d = ell(0, .275, -.03, .235, .215, .215)(a, b, c), k = .27 - b + (c > 0 ? c * .75 : -.22); return Math.max(d, k); }, sph(0, .46, -.10, .092)), [-.28, -.03, -.3, .28, .58, .24], 50), mat: W({ paint: .34 }), renk: H, rol: 'kafa', goster: kad },
      kasket: { geo: mesh(U(.05, ell(0, .435, -.02, .245, .075, .235), ell(0, .40, .16, .16, .022, .12)), [-.29, .33, -.29, .29, .54, .32], 48), mat: sapT, renk: koy(P), rol: 'kafa', goster: s => (s.tip ?? 0) === 0 || s.tip === 4 },
      melon: { geo: mesh(U(.03, ell(0, .43, -.01, .205, .155, .195), cyl(0, .40, 0, .285, .012, .01)), [-.32, .36, -.32, .32, .61, .32], 100), mat: toon({ color: '#3a3244', paint: .2, gloss: .15 }), rol: 'kafa', goster: s => s.tip === 1 },
      tayfa: { geo: mesh(U(.02, ell(0, .47, -.01, .25, .055, .24), cyl(0, .415, 0, .205, .035, .02), ell(0, .39, .16, .15, .016, .10)), [-.29, .34, -.29, .29, .55, .3], 50), mat: toon({ color: '#26365c', paint: .2 }), rol: 'kafa', goster: s => s.tip === 3 },
      kurdele: { geo: mesh(U(.015, cyl(0, .43, -.01, .27, .012, .01), ell(0, .455, -.02, .19, .05, .18), sph(.15, .48, .08, .05), sph(.10, .50, .12, .04)), [-.31, .38, -.31, .31, .57, .31], 100), mat: W(), renk: i => ['#e2a0b8', '#f0d9a0', '#a8c8d8', '#d8c0e8'][Math.floor(rnd(i * 13) * 4)], rol: 'kafa', goster: s => s.tip === 2 && (s.i ?? 0) % 3 !== 0 },
      ...gozler(.082, .262, .168, .064, { ak: '#fdfbf4', isi: '#fdfbf4', isiK: .06, bebek: .30 }),
      kasL: { geo: mesh(cap([-.125, .345, .165], [-.05, .352, .185], .012), [-.15, .32, .13, -.03, .38, .21], 18), mat: W(), renk: koy(H), rol: 'kafa' }, kasR: { geo: mesh(cap([.125, .345, .165], [.05, .352, .185], .012), [.03, .32, .13, .15, .38, .21], 18), mat: W(), renk: koy(H), rol: 'kafa' },
      agiz: { geo: mesh(ell(0, 0, 0, .042, .017, .014), [-.06, -.03, -.03, .06, .03, .03], 20), mat: toon({ color: '#5d1526', paint: .05 }), rol: 'agiz', p: [0, .085, .176] },
      biyik: { geo: mesh(mirX(cap([.008, .118, .195], [.075, .108, .178], .020, .009)), [-.11, .08, .15, .11, .15, .23], 26), mat: W({ paint: .3 }), renk: H, rol: 'kafa', goster: s => s.tip !== 2 && s.tip !== 4 && (s.i ?? 0) % 3 === 1 },
      kolL: { geo: kol, mat: W(), renk: P, rol: 'kolL', p: [-.205, .79, 0], e: [0, 0, -.16] }, kolR: { geo: kol, mat: W(), renk: P, rol: 'kolR', p: [.205, .79, 0], e: [0, 0, .16] }, elL: { geo: el, ...sk, rol: 'kolL', p: [-.205, .79, 0], e: [0, 0, -.16] }, elR: { geo: el, ...sk, rol: 'kolR', p: [.205, .79, 0], e: [0, 0, .16] },
      bacakL: { geo: bacak, mat: toon({ color: '#3a3a50', paint: .2 }), rol: 'bacakL', p: [-.095, .42, 0], goster: erk }, bacakR: { geo: bacak, mat: toon({ color: '#3a3a50', paint: .2 }), rol: 'bacakR', p: [.095, .42, 0], goster: erk }, ayakL: { geo: ayak, mat: toon({ color: '#2b2030', paint: .15 }), rol: 'bacakL', p: [-.095, .42, 0], goster: erk }, ayakR: { geo: ayak, mat: toon({ color: '#2b2030', paint: .15 }), rol: 'bacakR', p: [.095, .42, 0], goster: erk },
    } });
  });
}
// Kişiyi kur: tip ve ortak oyunculuk (panik: açık ağız, küçük bebek, kollar yukarı)
export const kisi = (K, i, t, o = {}) => { const r = rnd(i * 17 + 5), pn = o.panik ?? 0, tip = o.tip ?? [0, 2, 1, 2, 0, 2, 1][i % 7]; K.set(i, { i, tip, sc: (tip === 4 ? .80 : 1.12 + .12 * r), ph: (o.hiz ?? 9) * t + r * 6.28, head: [pn * .06 * S(t * 11 + i), (o.bas ?? 0) + .16 * S(t * 1.2 + i * 2), .06 * S(t * 1.7 + i)], look: [.4 * S(t * .9 + i), 0], pup: 1 - .35 * pn, eye: 1 + .22 * pn, open: pn * (1.4 + .8 * S(t * 7 + i)), blink: cl(S(t * .9 + i * 3) * 30 - 29), arms: pn ? [-2.4 * pn + .5 * S(t * 13 + i), -2.4 * pn + .5 * S(t * 12 + i * 2)] : [0, 0], spread: .1 * pn, ...o }); };

// ---- OYUNCULUK: Kahraman için hazır duruşlar. o: pos,yaw + üstüne yazılacak pose alanları
const birles = (a, b) => { const o = { ...a, ...b }; if (b?.hand) o.hand = [b.hand[0] ?? a.hand[0], b.hand[1] ?? a.hand[1]]; if (b?.feet) o.feet = [b.feet[0] ?? a.feet[0], b.feet[1] ?? a.feet[1]]; return o; };
export const dur = (k, t, o = {}) => { k.root.visible = true; const n = .008 * S(t * 2.2); k.pose(birles({ hipY: .46, sq: n, neck: n * .6, head: [0, .04 * S(t * .7), .02], hand: [{ p: [-.33, .40 + n, .06] }, { p: [.33, .40 + n, .06] }], feet: [{ p: [-.115, 0, .02] }, { p: [.115, 0, .02] }] }, o)); };
export const yuru = (k, t, o = {}) => { k.root.visible = true; const ph = o.ph ?? t * (o.hiz ?? 7), a = o.adim ?? .15, s = S(ph), c = C(ph); k.pose(birles({ hipY: .455 + .022 * Math.abs(c), hipX: .012 * s, lean: .06, twist: -.12 * s, roll: .03 * s, head: [-.03, .10 * s, .03 * s], hand: [{ p: [-.33, .42, .06 - .16 * s] }, { p: [.33, .42, .06 + .16 * s] }], feet: [{ p: [-.105, Math.max(0, c) * .09, .02 + s * a], pitch: -.35 * Math.max(0, c) + .15 * Math.max(0, -s) }, { p: [.105, Math.max(0, -c) * .09, .02 - s * a], pitch: -.35 * Math.max(0, -c) + .15 * Math.max(0, s) }] }, o)); };
// yuk: oturma yüksekliği (taburede ~.36, yerde .12)
export const otur = (k, t, o = {}) => { k.root.visible = true; const y = o.yuk ?? .36, n = .008 * S(t * 2.2); k.pose(birles({ hipY: y + .14, hipZ: -.02, sq: n, head: [.04, .04 * S(t * .7), .02], hand: [{ p: [-.17, y + .20, .26] }, { p: [.17, y + .20, .26] }], feet: [{ p: [-.13, 0, .34], pole: [-.3, 1, .6] }, { p: [.13, 0, .34], pole: [.3, 1, .6] }] }, o)); };
export { FACE, mixFace };
// ek yüz ifadeleri
Object.assign(FACE, {
  notr: { lid: .40, look: [0, 0], pup: 31, browL: [.1, 0], browR: [.1, 0], mouth: { w: 66, c: .10, s: 0, o: 0 } },
  mutlu: { lid: .26, low: .16, look: [0, 0], pup: 33, browL: [.55, -.1], browR: [.55, -.1], mouth: { w: 92, c: 1.25, s: 0, o: 0 } },
  kizgin: { lid: .30, look: [0, 0], pup: 25, browL: [-.75, 1.5], browR: [-.75, 1.5], mouth: { w: 74, c: -1.0, s: 0, o: 0 } },
  bagir: { lid: .16, look: [0, 0], pup: 22, browL: [-.7, 1.5], browR: [-.7, 1.5], mouth: { w: 84, c: 0, s: 0, o: .95 } },
  panik: { lid: 0, look: [0, 0], pup: 17, browL: [1.25, -.7], browR: [1.25, -.7], mouth: { w: 74, c: 0, s: 0, o: .62 } },
  saskin: { lid: .08, look: [0, 0], pup: 25, browL: [.9, -.2], browR: [.9, -.2], mouth: { w: 30, c: 0, s: 0, o: .26 } },
  suphe: { lid: .50, look: [.1, 0], pup: 29, browL: [-.35, .55], browR: [.95, -.2], mouth: { w: 60, c: -.35, s: .25, o: 0 } },
  yorgun: { lid: .46, look: [0, .25], pup: 30, browL: [.45, -.75], browR: [.45, -.75], mouth: { w: 52, c: 0, s: 0, o: .34 }, sweat: .5 },
  cigner: { lid: .52, look: [0, 0], pup: 30, browL: [.1, .1], browR: [.3, -.1], mouth: { w: 46, c: .3, s: 0, o: .10, x: 14 } },
});
export const konus = (t, f, k = 1) => ({ ...f, mouth: { ...f.mouth, w: 56, s: 0, o: .08 + .38 * k * Math.abs(S(t * 13.1) * .6 + S(t * 8.3) * .4) } });
