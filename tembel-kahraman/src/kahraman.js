// KAHRAMAN: yaklaşık 3 baş boyunda, yarı kapalı gözlü, tamamı koddan yontulmuş ayarlanabilir karakter
import * as THREE from 'three';
import { toon, V3 } from './gfx.js';
import { sph, ell, box, cap, cyl, U, sub, isect, rotd, mirX, mesh as mesh0, smin } from './sdf.js';
const mesh = (f, b, r) => mesh0(f, b, r);
import { cl, lerp, INK, M, canvasTex, Tube, ik, lathe } from './kit.js';
const FS = 1024; // yüz dokusu çözünürlüğü (tuval 1000 birimdir)
const GEO = new Map(); // aynı ayarlı karakterler geometriyi paylaşır
const koyu = (h, k) => '#' + new THREE.Color(h).multiplyScalar(k).getHexString();
function drawFace(x, f, K) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, FS, FS); x.scale(FS / 1000, FS / 1000); x.lineCap = 'round'; x.lineJoin = 'round'; const lw = 9;
  x.fillStyle = 'rgba(232,96,84,.42)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(500 + s * 262, 628, 58, 34, s * -.1, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(150,60,50,.75)'; x.lineWidth = 10; x.beginPath(); x.arc(500 + f.look[0] * 8, 585, 26, .35, Math.PI - .35); x.stroke();
  if (K.kirli) { x.fillStyle = 'rgba(120,80,90,.12)'; x.beginPath(); x.ellipse(500, 760, 205, 112, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(90,50,50,.38)'; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34); x.beginPath(); x.arc(500 + Math.cos(a) * r * 178, 775 + Math.sin(a) * r * 86, 2.6, 0, 7); x.fill(); } }
  for (const s of [-1, 1]) {
    const cx = 500 + s * 158, cy = 440, R = 122, lid = cl(f.lid + (s < 0 ? f.lidL ?? 0 : f.lidR ?? 0), 0, 1), low = f.low ?? 0;
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = '#fdfbf4'; x.fill(); x.clip();
    const ly = cy - R + 2 * R * lid, pr = f.pup ?? 30, px = cx + f.look[0] * (R - pr - 12) - s * 10, py = Math.max(lerp(cy, Math.max(cy, ly + pr * .55), .8) + f.look[1] * (R - pr - 10), cy - R + 2 * R * Math.min(lid, .6) + pr * .12);  // yukarı bakarken gözbebeği yarı kapalı kapağın altında kaybolmasın
    x.fillStyle = 'rgba(120,110,160,.28)'; x.fillRect(cx - R, ly, 2 * R, 16 + 10 * lid);
    if (lid < .96) { x.fillStyle = INK; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px + pr * .35, py - pr * .35, pr * .32, 0, 7); x.fill(); }
    if (lid > .01) { x.fillStyle = K.kapak; x.fillRect(cx - R - 4, cy - R - 4, 2 * R + 8, ly - (cy - R) + 4); x.fillStyle = 'rgba(205,110,96,.35)'; x.fillRect(cx - R - 4, ly - 22, 2 * R + 8, 22); x.strokeStyle = INK; x.lineWidth = lw + 3; x.beginPath(); const t = (f.tilt ?? 0) * s * 18; x.moveTo(cx - R, ly - t); x.quadraticCurveTo(cx, ly + (lid > .9 ? 16 : 5), cx + R, ly + t); x.stroke(); }
    if (low > .01) { const yy = cy + R - 2 * R * low; x.fillStyle = K.kapak; x.fillRect(cx - R, yy, 2 * R, 2 * R * low + 4); x.strokeStyle = INK; x.lineWidth = lw; x.beginPath(); x.moveTo(cx - R, yy); x.quadraticCurveTo(cx, yy - 14, cx + R, yy); x.stroke(); }
    x.restore(); x.strokeStyle = INK; x.lineWidth = lw; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
    if (K.kirpik) { x.strokeStyle = INK; x.lineWidth = 11; for (const q of [0, 1, 2]) { const a = -.55 - q * .32, X = cx + s * Math.cos(a) * R, Y = cy + Math.sin(a) * R; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + s * Math.cos(a) * 34, Y + Math.sin(a) * 34 - 6); x.stroke(); } }
    x.strokeStyle = 'rgba(150,70,80,.5)'; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy + 14, R + 16, .7, Math.PI - .7); x.stroke();
    const br = s < 0 ? f.browL : f.browR; x.strokeStyle = K.kas; x.lineWidth = 27; x.beginPath(); x.moveTo(cx - 68, cy - R - 26 - br[0] * 40 + s * br[1] * 22); x.quadraticCurveTo(cx, cy - R - 44 - br[0] * 46, cx + 68, cy - R - 26 - br[0] * 40 - s * br[1] * 22); x.stroke();
  }
  const m = f.mouth, mx = 500 + (m.x ?? 0), my = 742 + (m.y ?? 0), w = m.w ?? 90, c = (m.c ?? 0) * 44, o = m.o ?? 0, sk = m.s ?? 0;
  if (o > .03) { x.fillStyle = '#5d1526'; x.strokeStyle = INK; x.lineWidth = lw + 1; x.beginPath(); x.ellipse(mx, my, w * .75, o * 90, 0, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#e8717c'; x.beginPath(); x.ellipse(mx, my + o * 80, w * .6, o * 50, 0, 0, 7); x.fill(); x.restore(); x.beginPath(); x.ellipse(mx, my, w * .75, o * 90, 0, 0, 7); x.stroke(); }
  else { x.strokeStyle = INK; x.lineWidth = lw + 3; x.beginPath(); x.moveTo(mx - w, my - c * .4 + sk * 12); x.quadraticCurveTo(mx, my + c, mx + w, my - c * .4 - sk * 26); x.stroke(); if (sk > .4) { x.beginPath(); x.moveTo(mx + w - 6, my - c * .4 - sk * 26 - 16); x.lineTo(mx + w + 10, my - c * .4 - sk * 26 + 8); x.stroke(); } }
  if (f.nl > .01) for (const [col, ww] of [[INK, 22], [K.agizda, 12]]) { x.strokeStyle = col; x.lineWidth = ww; for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(mx + k * 20, my + 6); x.quadraticCurveTo(mx + k * 28 + Math.sin((f.nw ?? 0) + k) * 10, my + 90 * f.nl, mx + k * 22, my + 250 * f.nl); x.stroke(); } }
  if (f.sweat > 0) { const sy = 300 + f.sweat * 160; x.fillStyle = '#a9e4ff'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.moveTo(812, sy - 52); x.quadraticCurveTo(858, sy + 20, 812, sy + 34); x.quadraticCurveTo(766, sy + 20, 812, sy - 52); x.fill(); x.stroke(); }
}
export const FACE = {
  bored: { lid: .50, look: [0, 0], pup: 30, browL: [0, .1], browR: [.35, -.1], mouth: { w: 82, c: -.55, s: 0, o: 0 } },
  smug: { lid: .52, look: [.1, 0], pup: 30, browL: [0, .1], browR: [.7, -.1], mouth: { w: 84, c: .75, s: .7, o: 0 } },
  wide: { lid: 0, look: [0, 0], pup: 21, browL: [1.0, -.3], browR: [1.0, -.3], mouth: { w: 40, c: 0, s: 0, o: .30 } },
  sad: { lid: .36, look: [0, .5], pup: 32, browL: [.5, -1.1], browR: [.5, -1.1], mouth: { w: 86, c: -1.3, s: 0, o: 0 } },
  sly: { lid: .44, look: [.85, .05], pup: 30, browL: [-.1, .4], browR: [.75, -.2], mouth: { w: 78, c: .35, s: .5, o: 0 } },
  closed: { lid: 1, look: [0, 0], pup: 30, browL: [.1, -.1], browR: [.1, -.1], mouth: { w: 60, c: -.2, s: 0, o: 0 } },
};
export function mixFace(a, b, t) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[k], q = b[k]; if (Array.isArray(p ?? q)) { const n = (p ?? q).length; o[k] = Array.from({ length: n }, (_, i) => lerp(p?.[i] ?? 0, q?.[i] ?? 0, t)); } else if (typeof (p ?? q) === 'object') o[k] = mixFace(p ?? {}, q ?? {}, t); else o[k] = lerp(p ?? 0, q ?? 0, t); } return o; }

// Dikey bir silindiri kavrayan el (R yarıçap), el +z yönünden gelir
function gripGeo(R) {
  const n = 6, F = []; for (let i = 0; i < 4; i++) { const y = (i - 1.5) * .040, r = R + .020, seg = []; for (let k = 0; k <= n; k++) { const a = .62 + i * .03 - k / n * 2.1; seg.push([Math.sin(a) * r, y, Math.cos(a) * r]); } const q = []; for (let k = 0; k < n; k++) q.push(cap(seg[k], seg[k + 1], .0225, .021)); F.push(q); }
  const th = [], r = R + .022; for (let k = 0; k <= 3; k++) { const a = .30 + k * .36; th.push([Math.sin(a) * r, .062 + k * .006, Math.cos(a) * r]); } const TH = [0, 1, 2].map(k => cap(th[k], th[k + 1], .025, .022)); const palm = ell(0, 0, R + .045, .062, .082, .040);
  const f = (a, b, c) => { let d = 9; for (const q of F) { let e = 9; for (const s of q) e = Math.min(e, s(a, b, c)); d = smin(d, e, .008); } let e = 9; for (const s of TH) e = smin(e, s(a, b, c), .01); return smin(smin(d, palm(a, b, c), .03), e, .018); };
  const B = R + .1; return mesh(f, [-B, -.12, -B, B, .13, B + .02], 84);
}
const openGeo = () => { const f = []; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .26, x = Math.sin(a); f.push(cap([x * .05, .05, 0], [x * .14, .05 + Math.cos(a) * .10 - (i === 3 ? .02 : 0), .012], .021, .018)); } return mesh(U(.025, ell(0, .02, 0, .058, .062, .034), ...f, cap([.03, 0, .01], [.105, .045, .03], .022, .019)), [-.12, -.07, -.06, .15, .2, .07], 64); };

export const VARSAYILAN = {
  isim: 'GUS', ten: '#eeb68c', kapak: '#dd9a78', gomlek: '#2f5f78', yaka: '#3d7690', pantolon: '#3a3350', kemer: '#201a2e',
  sac: '#b4552a', sacTip: 'normal', // normal | uzun | kel
  kas: null, kirli: true, // kas: null ise saç renginin koyusu; kirli: sakal gölgesi
  sapka: 'bekci', sapkaRenk: '#27405c', // bekci | kep | bere | asci | baret | yok
  kravat: '#e0a02c', onluk: null, biyik: null, gozluk: null, // renk ya da null
  ayak: 'tavsan', ayakRenk: '#f59ab5', // tavsan | spor
  agizda: '#ffdf85', // ağızdan sarkan şeyin (noodle, spagetti, pipet) rengi; yüzde nl/nw ile açılır
};
export class Kahraman {
  constructor(scene, ayar = {}) {
    const A = this.ayar = { ...VARSAYILAN, ...ayar }, say_ = {}; const mesh = (f, b, r) => { const k0 = b.join() + '|' + r + '|' + A.sacTip + '|' + A.sapka, k = k0 + '|' + (say_[k0] = (say_[k0] ?? 0) + 1); if (!GEO.has(k)) GEO.set(k, mesh0(f, b, r)); return GEO.get(k); }; this.K = { kirpik: A.kirpik, kapak: A.kapak, kas: A.kas ?? koyu(A.sac, .68), kirli: A.kirli, agizda: A.agizda };
    const g = this.root = new THREE.Group(); scene.add(g);
    const sk = toon({ color: A.ten, paint: .10, lift: [1.42, 1.18, 1.02] }), sh = toon({ color: A.gomlek, paint: .24, ps: 7 }), pa = toon({ color: A.pantolon, paint: .25, ps: 7 }), hr = toon({ color: A.sac, paint: .34, ps: 6, shade: '#e8c0ff' }), cp = toon({ color: A.sapkaRenk, paint: .2 }), go = toon({ color: '#f2b632', gloss: .35, paint: .12 }), blk = toon({ color: '#1f2436', paint: .1 }), col = toon({ color: A.yaka, paint: .2 });
    const T = this.torso = new THREE.Group(); g.add(T);
    const shirt = canvasTex(512, 640, (x, w, h) => { if (A.ciz) return A.ciz(x, w, h);
      x.strokeStyle = INK; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(256, 150); x.quadraticCurveTo(262, 380, 256, 640); x.stroke(); x.fillStyle = '#e9dfc8'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(282, 300 + i * 82, 11, 0, 7); x.fill(); x.lineWidth = 4; x.stroke(); }
      x.lineWidth = 5; x.strokeStyle = 'rgba(20,20,50,.75)'; x.strokeRect(76, 262, 104, 96); x.beginPath(); x.moveTo(76, 284); x.lineTo(128, 304); x.lineTo(180, 284); x.stroke();
      x.strokeStyle = 'rgba(20,30,60,.45)'; for (const l of [[60, 520, 140, 560], [450, 540, 380, 575], [90, 470, 150, 500], [440, 470, 390, 500]]) { x.beginPath(); x.moveTo(l[0], l[1]); x.quadraticCurveTo((l[0] + l[2]) / 2, l[3], l[2], l[3]); x.stroke(); }
      if (A.onluk) { x.fillStyle = A.onluk; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(170, 190); x.lineTo(342, 190); x.quadraticCurveTo(352, 330, 452, 380); x.lineTo(452, 660); x.lineTo(60, 660); x.lineTo(60, 380); x.quadraticCurveTo(160, 330, 170, 190); x.fill(); x.stroke(); x.lineWidth = 5; x.strokeRect(150, 440, 212, 110); }
      if (A.isim) { x.fillStyle = '#f6f1e2'; x.strokeStyle = INK; x.fillRect(330, 276, 122, 66); x.fillStyle = '#d8352f'; x.fillRect(330, 276, 122, 20); x.lineWidth = 5; x.strokeRect(330, 276, 122, 66); x.fillStyle = INK; let px = 36; x.font = '36px Anton'; const w0 = x.measureText(A.isim).width; if (w0 > 108) x.font = `${px * 108 / w0}px Anton`; x.textAlign = 'center'; x.fillText(A.isim, 391, 334); }
    });
    M(mesh(U(.16, ell(0, .17, .045, .255, .23, .235), ell(0, .42, 0, .205, .18, .155), cap([-.17, .50, 0], [.17, .50, 0], .075)), [-.32, -.1, -.27, .32, .66, .34], 72), toon({ color: A.gomlek, paint: .24, ps: 7, map: shirt, mode: 2, decal: [0, .30, .56, .70] }), null, T);
    M(mesh(U(.10, ell(0, -.02, .02, .245, .13, .215), cap([-.1, -.05, 0], [-.11, -.16, 0], .12), cap([.1, -.05, 0], [.11, -.16, 0], .12)), [-.3, -.32, -.26, .3, .14, .3], 60), pa, null, T);
    M(mesh(isect(ell(0, .02, .03, .262, .30, .236), box(0, .045, 0, .4, .024, .4, .005), .006), [-.3, .0, -.26, .3, .09, .3], 80), toon({ color: A.kemer, paint: .1 }), null, T);
    M(mesh(box(0, .045, .262, .045, .034, .014, .01), [-.07, -.01, .22, .07, .10, .3], 30), go, null, T);
    M(mesh(mirX(U(.02, cap([.02, .545, .150], [.115, .585, .06], .034, .03), cap([.115, .585, .06], [.10, .60, -.07], .03, .03))), [-.17, .48, -.13, .17, .65, .2], 56), col, null, T);
    this.tie = !A.kravat ? new THREE.Group() : M(mesh(U(.012, box(0, .500, .182, .026, .026, .02, .012), cap([.004, .47, .195], [.03, .30, .262], .022, .040)), [-.05, .24, .12, .1, .55, .33], 50), toon({ color: A.kravat, paint: .25, ps: 14 }), null, T);
    M(mesh(cap([0, .50, 0], [0, .68, .01], .085, .08), [-.1, .45, -.1, .1, .72, .12], 30), sk, null, T);
    const Hd = this.head = new THREE.Group(); T.add(Hd);
    this.fc = document.createElement('canvas'); this.fc.width = this.fc.height = FS; this.cx = this.fc.getContext('2d'); this.ft = new THREE.CanvasTexture(this.fc); this.ft.colorSpace = THREE.NoColorSpace; this.ft.anisotropy = 4; this.ft.premultiplyAlpha = true;
    M(mesh(U(.12, ell(0, .33, 0, .292, .29, .262), ell(0, .20, .012, .268, .205, .245)), [-.34, -.05, -.32, .34, .68, .32], 84), toon({ color: A.ten, paint: .10, lift: [1.42, 1.18, 1.02], map: this.ft, mode: 2, decal: [0, .285, .62, .62] }), null, Hd);
    M(mesh(mirX(ell(.292, .235, -.02, .046, .068, .040)), [-.36, .14, -.09, .36, .33, .05], 70), sk, null, Hd);
    let seed = 77; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const hs = [];
    for (let i = 0; i < 17; i++) { const a = Math.PI * (1.80 + (i / 16) * 1.40), bx = Math.cos(a) * .27, bz = Math.sin(a) * -.245; const side = Math.abs(bx) > .2 && bz > 0, len = side ? .0 + R() * .03 : .10 + R() * .06; hs.push(cap([bx * .98, .42, bz * .96], [bx * (side ? 1.12 : 1.26) + (R() - .5) * .06, .34 - len, bz * 1.24 + (R() - .5) * .04], .072, .010)); }
    if (A.sacTip !== 'kel') for (const [x0, x1, y1] of [[-.20, -.235, .465], [-.12, -.16, .475], [-.03, -.085, .485], [.06, .02, .475], [.14, .12, .49], [.21, .23, .47]]) hs.push(cap([x0, .53, .185 - Math.abs(x0) * .25], [x1, y1, .262 - Math.abs(x1) * .42], .05, .010));
    const uz = ell(0, .10, -.17, .275, .33, .125), tepe = [[-.16, .56, .02, -.24, .70, .06], [-.07, .60, .06, -.12, .77, .12], [.03, .61, .05, .04, .80, .09], [.12, .59, .03, .19, .75, .06], [.19, .54, -.02, .29, .65, 0], [0, .60, -.10, .02, .74, -.18]].map(q => cap(q.slice(0, 3), q.slice(3), .085, .012));
    M(mesh((a, b, c) => { let d = ell(0, .40, -.03, .298, .235, .265)(a, b, c); const cut = .40 - b + (c > 0 ? c * .62 : 0); d = -smin(-d, -cut, .01); if (A.sacTip === 'kel') d = -smin(-d, .44 - b, .02); if (A.sacTip === 'uzun') d = smin(d, uz(a, b, c), .06); if (A.sacTip === 'topuz') { d = smin(d, Math.hypot(a, b - .70, c + .12) - .135, .03); d = smin(d, ell(0, .30, -.16, .25, .20, .14)(a, b, c), .05); } if (A.sapka === 'yok' && A.sacTip !== 'kel' && A.sacTip !== 'topuz') for (const h of tepe) d = smin(d, h(a, b, c), .03); for (const h of hs) d = smin(d, h(a, b, c), .028); return d; }, [-.42, -.24, -.42, .42, .84, .34], 112), hr, null, Hd);
    const C = this.cap = new THREE.Group(); C.position.set(.01, .555, -.045); C.rotation.set(-.26, .10, -.11); Hd.add(C);
    if (A.sapka === 'bekci') {
      M(mesh(U(.05, ell(0, .125, -.01, .345, .085, .33), cyl(0, .03, 0, .285, .06, .02)), [-.38, -.06, -.38, .38, .25, .36], 84), cp, null, C);
      M(mesh(cyl(0, .012, 0, .297, .026, .01), [-.32, -.03, -.32, .32, .05, .32], 80), blk, null, C);
      M(mesh(isect(sub(rotd(ell(0, -.03, .20, .255, .030, .235), 'x', .26, [0, 0, .2]), cyl(0, 0, -.03, .245, .4)), box(0, 0, .4, .4, .3, .28), .01), [-.3, -.18, .05, .3, .08, .5], 84), toon({ color: '#1f2436', paint: .1, gloss: .25 }), null, C);
      M(mesh(U(.015, ell(0, .105, .322, .052, .056, .022), sph(0, .165, .315, .022)), [-.08, .03, .26, .08, .2, .36], 40), go, null, C); M(mesh(ell(0, .105, .343, .024, .028, .012), [-.04, .06, .31, .04, .15, .37], 24), toon({ color: '#d8352f' }), null, C);
    } else if (A.sapka === 'kep') {
      M(mesh(isect(ell(0, .0, -.005, .318, .225, .300), box(0, .20, 0, .5, .20, .5), .02), [-.36, -.03, -.34, .36, .26, .34], 84), cp, null, C); M(mesh(sph(0, .222, 0, .022), [-.04, .19, -.04, .04, .26, .04], 16), blk, null, C);
      M(mesh(isect(sub(rotd(ell(0, .0, .24, .215, .026, .245), 'x', .16, [0, 0, .2]), cyl(0, 0, -.03, .27, .4)), box(0, 0, .45, .4, .3, .30), .01), [-.3, -.18, .1, .3, .08, .56], 84), cp, null, C);
    } else if (A.sapka === 'bere') {
      C.position.set(.0, .50, -.045); M(mesh(isect(ell(0, .02, 0, .322, .285, .300), box(0, .24, 0, .5, .24, .5), .02), [-.36, -.03, -.34, .36, .34, .34], 84), cp, null, C); M(mesh(cyl(0, .03, 0, .325, .055, .03), [-.37, -.05, -.37, .37, .11, .37], 84), blk, null, C); M(mesh(sph(0, .335, 0, .075), [-.1, .24, -.1, .1, .43, .1], 34), toon({ color: '#f4ead6', paint: .4, ps: 22 }), null, C);
    } else if (A.sapka === 'asci') {
      C.position.set(.01, .545, -.045); const w = toon({ color: A.sapkaRenk, paint: .10, lift: [1.25, 1.2, 1.3] }); M(mesh(cyl(0, .07, 0, .275, .10, .03), [-.32, -.06, -.32, .32, .2, .32], 72), w, null, C); const pf = [ell(0, .26, 0, .25, .14, .25)]; for (let i = 0; i < 7; i++) { const q = i / 7 * 6.283; pf.push(sph(Math.cos(q) * .22, .24 + .02 * Math.sin(i * 3), Math.sin(q) * .22, .125)); } M(mesh(U(.03, ...pf), [-.4, .08, -.4, .4, .44, .4], 80), w, null, C);
    } else if (A.sapka === 'kasket') { // 1910'ların yassı kasketi
      C.position.set(.0, .545, -.03); C.rotation.set(-.10, .08, -.09); const bt = toon({ color: A.sapkaRenk, paint: .34, ps: 26 }), kn = toon({ color: koyu(A.sapkaRenk, .72), paint: .3, ps: 20 });
      M(mesh(isect(U(.09, ell(0, .085, -.02, .352, .105, .345), ell(0, .055, .15, .31, .075, .22), ell(.03, .12, -.12, .27, .085, .2)), box(0, .2, 0, .6, .2, .6), .015), [-.4, -.03, -.42, .4, .26, .42], 90), bt, null, C);
      M(mesh(isect(sub(rotd(ell(0, .0, .22, .245, .030, .225), 'x', .20, [0, 0, .2]), cyl(0, 0, -.03, .262, .4)), box(0, 0, .45, .4, .3, .30), .01), [-.3, -.18, .1, .3, .08, .52], 84), kn, null, C); M(mesh(sph(0, .195, -.02, .026), [-.05, .15, -.07, .05, .24, .03], 16), kn, null, C);
    } else if (A.sapka === 'silindir') {
      C.position.set(.0, .535, -.03); C.rotation.set(-.08, 0, -.07); const w = toon({ color: A.sapkaRenk, paint: .14, gloss: .30 });
      M(mesh(U(.02, cyl(0, .26, 0, .235, .26, .025, .07), cyl(0, .012, 0, .40, .018, .015)), [-.44, -.03, -.44, .44, .56, .44], 96), w, null, C); M(mesh(cyl(0, .085, 0, .238, .045, .01), [-.28, .02, -.28, .28, .15, .28], 72), toon({ color: '#a3243a', paint: .15 }), null, C);
    } else if (A.sapka === 'baret') {
      const w = toon({ color: A.sapkaRenk, paint: .12, gloss: .3 }); M(mesh(U(.03, isect(ell(0, .0, -.005, .330, .245, .315), box(0, .20, 0, .5, .20, .5), .02), isect(ell(0, .03, -.005, .055, .250, .325), box(0, .22, 0, .5, .20, .5), .02), isect(ell(0, .01, .04, .345, .022, .37), box(0, 0, 0, .5, .1, .5), .01)), [-.38, -.04, -.38, .38, .30, .44], 92), w, null, C);
    }
    if (A.biyik) M(mesh(mirX(U(.02, cap([.012, .188, .268], [.085, .176, .245], .030, .022), cap([.085, .176, .245], [.125, .150, .215], .022, .008))), [-.16, .12, .15, .16, .23, .31], 60), toon({ color: A.biyik, paint: .3, ps: 12 }), null, Hd);
    if (A.gozluk) M(mesh(U(.004, mirX((a, b, c) => Math.hypot(Math.hypot(a - .098, b - .322) - .092, c - .276 + Math.abs(a - .06) * .25) - .0150), cap([-.015, .335, .272], [.015, .335, .272], .012), mirX(cap([.182, .335, .235], [.285, .32, .02], .010))), [-.32, .19, -.03, .32, .45, .32], 110), toon({ color: A.gozluk, paint: .05, gloss: .2 }), null, Hd);
    if (A.etek) M(lathe([[.0, .10], [.20, .09], [.245, .02], [.275, -.10], [.315, -.26], [.365, -.425], [.35, -.43], [.0, -.40]], 48), toon({ color: A.etek, paint: .26, ps: 5, side: THREE.DoubleSide }), null, T);
    this.mat = { gomlek: sh, pantolon: pa, ten: sk }; this.arm = [0, 1].map(() => new Tube(sh, g)); this.cuff = [0, 1].map(() => M(mesh(cyl(0, 0, 0, .066, .026, .012), [-.08, -.04, -.08, .08, .04, .08], 30), col, null, g)); this.leg = [0, 1].map(() => new Tube(pa, g));
    this.hg = { grip: gripGeo(.066), fist: gripGeo(.012), open: openGeo() }; this.hand = [0, 1].map(() => M(this.hg.open, sk, null, g));
    const pk = toon({ color: A.ayakRenk, paint: .22, ps: 16 }), sf = A.ayak !== 'tavsan' ? null : mesh(U(.05, ell(0, .055, .05, .098, .066, .155), ell(0, .075, .15, .082, .062, .07)), [-.12, -.02, -.13, .12, .16, .25], 56), ea = sf && mesh(U(0, cap([-.036, .11, .10], [-.062, .155, -.05], .030, .022), cap([.036, .11, .10], [.066, .15, -.04], .030, .022)), [-.12, .06, -.1, .12, .2, .15], 56), ey = sf && mesh(mirX(ell(.032, .112, .196, .012, .016, .012)), [-.06, .09, .17, .06, .14, .22], 40), no = sf && mesh(ell(0, .09, .222, .014, .010, .010), [-.03, .07, .2, .03, .11, .24], 24), ik1 = toon({ color: INK, flat: 1 }), wh = toon({ color: '#fff2f2' });
    const spor = A.ayak !== 'spor' ? null : [mesh(U(.04, ell(0, .07, .0, .078, .062, .10), ell(0, .055, .11, .078, .048, .10)), [-.1, .0, -.13, .1, .16, .24], 56), mesh(isect(U(.03, ell(0, .02, .0, .088, .05, .118), ell(0, .02, .11, .090, .05, .118)), box(0, .016, .05, .2, .020, .3), .006), [-.11, -.01, -.14, .11, .05, .25], 60), mesh(U(0, ...[0, 1, 2].map(i => cap([-.036, .108 - i * .013, .055 + i * .032], [.036, .108 - i * .013, .055 + i * .032], .008))), [-.06, .06, .03, .06, .13, .15], 40)];
    const bot = A.ayak !== 'bot' ? null : [mesh(U(.04, ell(0, .072, -.005, .080, .066, .108), ell(0, .066, .115, .086, .056, .098), cyl(0, .145, -.025, .070, .075, .02)), [-.11, .0, -.14, .11, .24, .24], 64), mesh(isect(U(.03, ell(0, .02, .0, .090, .05, .120), ell(0, .02, .11, .094, .05, .112), box(0, .02, -.07, .075, .05, .05, .02)), box(0, .016, .05, .2, .022, .3), .006), [-.12, -.01, -.15, .12, .055, .25], 60), mesh(U(0, ...[0, 1, 2].map(i => cap([-.040, .150 - i * .020, .045 + i * .026], [.040, .150 - i * .020, .045 + i * .026], .0085)), ...[0, 1].map(i => cap([(i ? .040 : -.040), .130, .071], [(i ? -.040 : .040), .150, .045], .007))), [-.06, .08, .02, .06, .18, .14], 44)];
    this.foot = [0, 1].map(() => { const f = new THREE.Group(); g.add(f); if (A.ayak === 'bot') { M(bot[0], pk, null, f); M(bot[1], toon({ color: koyu(A.ayakRenk, .45), paint: .1 }), null, f); f.userData.bag = M(bot[2], toon({ color: '#ead9b4', paint: .1 }), null, f); return f; } if (A.ayak === 'spor') { M(spor[0], pk, null, f); M(spor[1], wh, null, f); M(spor[2], wh, null, f); return f; } M(sf, pk, null, f); M(ea, pk, null, f); M(ey, ik1, null, f); M(no, wh, null, f); return f; }); this.fKey = '';
  }
  face(f) { const k = JSON.stringify(f); if (k === this.fKey) return; this.fKey = k; drawFace(this.cx, f, this.K); this.ft.needsUpdate = true; }
  // P: {pos,yaw,hipY,lean,twist,roll,head:[pitch,yaw,roll],hand:[{p,e,g}],feet:[{p,yaw,pitch}],sq}; hand[0] = ekranın solundaki el (x<0)
  pose(P) {
    const g = this.root, T = this.torso; g.position.set(...(P.pos ?? [0, 0, 0])); g.rotation.set(0, P.yaw ?? 0, 0);
    T.position.set(P.hipX ?? 0, P.hipY ?? .46, P.hipZ ?? 0); T.rotation.set(P.lean ?? 0, P.twist ?? 0, P.roll ?? 0); const q = P.sq ?? 0; T.scale.set(1 - q * .5, 1 + q, 1 - q * .5);
    const h = P.head ?? [0, 0, 0]; this.head.rotation.set(h[0], h[1], h[2]); this.head.position.set(0, .655 + (P.neck ?? 0), .015); this.tie.rotation.z = P.tie ?? 0; T.updateMatrix(); const toR = v => V3(...v).applyMatrix4(T.matrix);
    [-1, 1].forEach((s, i) => {
      const A = P.hand?.[i] ?? {}, S = toR([s * .200, .495, 0]), hp = V3(...(A.p ?? [s * .34, .34, .05])), kind = A.g ?? 'open', ha = this.hand[i]; ha.geometry = this.hg[kind];
      const e = A.e ?? (A.g ? [0, s * 1.2, 0] : [Math.PI, 0, s * -.15]); ha.position.copy(hp); ha.rotation.set(e[0], e[1], e[2], 'YXZ'); ha.scale.set(A.flip ? -1 : 1, 1, 1); if (kind === 'open' && !A.g) ha.scale.x = s;
      const off = kind === 'open' ? V3(0, -.045, 0) : V3(0, 0, (kind === 'grip' ? .066 : .012) + .085), wr = off.applyEuler(ha.rotation).add(hp), pole = V3(...(A.pole ?? [s * .9, -.5, -.35])), el = ik(S, wr, A.l ?? .235, A.l ?? .235, pole);
      this.arm[i].set([S, el, wr], u => lerp(.090, .064, u) + .012 * Math.sin(u * Math.PI)); const c = this.cuff[i]; c.position.copy(wr); c.quaternion.setFromUnitVectors(V3(0, 1, 0), V3().subVectors(wr, el).normalize());
      const F = P.feet?.[i] ?? {}, fp = V3(...(F.p ?? [s * .115, 0, .02])), fg = this.foot[i]; fg.position.copy(fp); fg.rotation.set(F.pitch ?? 0, F.yaw ?? s * .18, 0, 'YXZ'); const an = V3(0, .10, -.02).applyEuler(fg.rotation).add(fp), hipP = toR([s * .105, -.06, .01]);
      this.leg[i].set([hipP, ik(hipP, an, .19, .19, V3(...(F.pole ?? [s * .25, 0, 1]))), an], u => lerp(.118, .074, u));
    });
  }
}
