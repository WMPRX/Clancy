// Müze salonu, lahitler ve aksesuarlar (hepsi prosedürel)
import * as THREE from 'three';
import { toon, fx, V3, hex } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, sub, isect, rotd, mirX, mesh, smin } from '../../src/sdf.js';
import { M, canvasTex, INK, lerp, cl, ss, rb, lathe, group, rnd, speck, signTex, TRS } from '../../src/kit.js';
import { makeCup, makeCleaner, cupTex, masaLambasi, monitor, telsiz } from '../../src/dekor.js';

// ---- hiyeroglif benzeri uydurma işaretler
function glyph(x, k, cx, cy, s, c) {
  x.save(); x.translate(cx, cy); x.scale(s / 50, s / 50); x.strokeStyle = x.fillStyle = c; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
  if (k === 0) { x.moveTo(-40, 0); x.quadraticCurveTo(0, -36, 40, 0); x.quadraticCurveTo(0, 26, -40, 0); x.moveTo(-6, 18); x.lineTo(-14, 42); x.moveTo(12, 16); x.quadraticCurveTo(30, 44, 42, 30); x.stroke(); x.beginPath(); x.arc(0, -3, 11, 0, 7); x.fill(); }
  else if (k === 1) { x.ellipse(0, -22, 13, 19, 0, 0, 7); x.moveTo(0, -3); x.lineTo(0, 44); x.moveTo(-24, 8); x.lineTo(24, 8); x.stroke(); }
  else if (k === 2) { for (const y of [-18, 4, 26]) { x.moveTo(-42, y); for (let i = 0; i < 6; i++) x.lineTo(-42 + (i + .5) * 14, y - 10), x.lineTo(-42 + (i + 1) * 14, y); } x.stroke(); }
  else if (k === 3) { x.moveTo(-30, 30); x.quadraticCurveTo(-34, -6, 0, -6); x.quadraticCurveTo(16, -40, 30, -28); x.lineTo(44, -20); x.lineTo(28, -16); x.quadraticCurveTo(24, 22, -30, 30); x.fill(); x.beginPath(); x.moveTo(-2, 22); x.lineTo(-2, 44); x.moveTo(8, 20); x.lineTo(8, 44); x.stroke(); }
  else if (k === 4) { x.arc(0, 0, 24, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 8, 0, 7); x.fill(); }
  else if (k === 5) { x.moveTo(-4, 44); x.quadraticCurveTo(-26, -10, 4, -44); x.quadraticCurveTo(26, -8, -4, 44); x.stroke(); }
  else if (k === 6) { x.moveTo(-40, 24); x.quadraticCurveTo(-24, 0, -8, 20); x.quadraticCurveTo(6, 38, 18, 12); x.quadraticCurveTo(24, -26, 40, -22); x.stroke(); x.beginPath(); x.arc(38, -24, 8, 0, 7); x.fill(); }
  else { x.ellipse(0, 6, 20, 28, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-20, -6); x.lineTo(-38, -20); x.moveTo(20, -6); x.lineTo(38, -20); x.moveTo(-20, 16); x.lineTo(-36, 30); x.moveTo(20, 16); x.lineTo(36, 30); x.stroke(); }
  x.restore();
}
export const TX = {
  wall: () => canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#c7a274'; x.fillRect(0, 0, w, h); speck(x, w, h, 90, '#a57f56', .35, 20, 110); speck(x, w, h, 50, '#e6c896', .35, 20, 90);
    x.strokeStyle = 'rgba(70,40,50,.55)'; x.lineWidth = 5; for (let r = 0; r < 8; r++) { const y = r * 128; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (let c = 0; c < 4; c++) { const X = c * 256 + (r % 2) * 128; x.beginPath(); x.moveTo(X, y); x.lineTo(X, y + 128); x.stroke(); } }
    x.fillStyle = '#e8c98e'; x.fillRect(0, 384, w, 256); x.fillStyle = '#b5402f'; x.fillRect(0, 384, w, 20); x.fillRect(0, 620, w, 20); x.fillStyle = '#25707f'; x.fillRect(0, 408, w, 12); x.fillRect(0, 604, w, 12); x.strokeStyle = 'rgba(60,30,40,.8)'; x.lineWidth = 4; for (const y of [384, 404, 420, 604, 616, 640]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    const C = ['#8f3128', '#1f5f74', '#3a2a50', '#a86a1c']; for (let i = 0; i < 8; i++) { glyph(x, (i * 3) % 8, 64 + i * 128, 480, 46, C[i % 4]); glyph(x, (i * 5 + 2) % 8, 64 + i * 128, 562, 30, C[(i + 1) % 4]); }
  }),
  floor: () => canvasTex(1024, 1024, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#94849f' : '#544d7c'; x.fillRect(i * 256, j * 256, 256, 256); } speck(x, w, h, 70, '#fff0dd', .13, 20, 120); speck(x, w, h, 70, '#33264e', .16, 20, 100); x.strokeStyle = 'rgba(40,25,55,.7)'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 256, 0); x.lineTo(i * 256, h); x.moveTo(0, i * 256); x.lineTo(w, i * 256); x.stroke(); } }),
  carpet: () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#b52c36'; x.fillRect(0, 0, w, h); speck(x, w, h, 60, '#7d1b30', .35, 10, 70); x.fillStyle = '#eab13c'; x.fillRect(22, 0, 16, h); x.fillRect(w - 38, 0, 16, h); x.fillStyle = '#7d1b30'; x.fillRect(50, 0, 6, h); x.fillRect(w - 56, 0, 6, h); for (const y of [128, 384]) { x.fillStyle = '#eab13c'; x.beginPath(); x.moveTo(256, y - 74); x.lineTo(330, y); x.lineTo(256, y + 74); x.lineTo(182, y); x.fill(); x.fillStyle = '#b52c36'; x.beginPath(); x.moveTo(256, y - 50); x.lineTo(306, y); x.lineTo(256, y + 50); x.lineTo(206, y); x.fill(); glyph(x, y > 200 ? 4 : 0, 256, y, 30, '#eab13c'); } }),
  column: () => canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#d8b782'; x.fillRect(0, 0, w, h); speck(x, w, h, 60, '#a57f56', .3, 20, 80); const band = (y, hh, c) => { x.fillStyle = c; x.fillRect(0, y, w, hh); x.strokeStyle = 'rgba(50,28,45,.85)'; x.lineWidth = 6; x.strokeRect(-9, y, w + 18, hh); }; band(60, 46, '#b5402f'); band(106, 30, '#25707f'); band(136, 30, '#eab13c'); band(820, 40, '#eab13c'); band(860, 40, '#b5402f'); band(480, 26, '#25707f'); for (let i = 0; i < 8; i++) { glyph(x, (i * 3 + 1) % 8, 64 + i * 128, 270, 60, i % 2 ? '#8f3128' : '#1f5f74'); glyph(x, (i * 5) % 8, 64 + i * 128, 400, 44, '#5a3a4a'); glyph(x, (i * 7 + 2) % 8, 64 + i * 128, 640, 58, i % 2 ? '#1f5f74' : '#a86a1c'); } for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#25707f' : '#b5402f'; x.beginPath(); x.moveTo(i * 64, 1024); x.quadraticCurveTo(i * 64 + 4, 930, i * 64 + 32, 905); x.quadraticCurveTo(i * 64 + 60, 930, i * 64 + 64, 1024); x.fill(); x.stroke(); } }),
  lid: () => canvasTex(768, 1536, (x, w, h) => {
    const X = 384; x.fillStyle = '#e3a838'; x.fillRect(0, 0, w, h); speck(x, w, h, 60, '#b9781f', .35, 14, 70); speck(x, w, h, 40, '#ffdc80', .35, 14, 60); x.strokeStyle = INK; x.lineWidth = 8; x.lineCap = 'round';
    // nemes (başlık) şeritleri
    x.save(); x.beginPath(); x.moveTo(190, 560); x.quadraticCurveTo(150, 60, X, 60); x.quadraticCurveTo(618, 60, 578, 560); x.closePath(); x.fillStyle = '#e9b244'; x.fill(); x.clip(); for (let i = -9; i < 10; i++) { x.fillStyle = '#28589c'; x.beginPath(); x.moveTo(X + i * 26, 60); x.lineTo(X + i * 26 + 15, 60); x.lineTo(X + i * 62 + 34, 600); x.lineTo(X + i * 62, 600); x.fill(); } x.restore(); x.beginPath(); x.moveTo(190, 560); x.quadraticCurveTo(150, 60, X, 60); x.quadraticCurveTo(618, 60, 578, 560); x.stroke();
    // yüz
    x.fillStyle = '#f3c564'; x.beginPath(); x.ellipse(X, 330, 118, 150, 0, 0, 7); x.fill(); x.stroke(); for (const s of [-1, 1]) { x.fillStyle = '#fff6df'; x.beginPath(); x.moveTo(X + s * 20, 318); x.quadraticCurveTo(X + s * 54, 276, X + s * 92, 312); x.quadraticCurveTo(X + s * 54, 338, X + s * 20, 318); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(X + s * 54, 308, 14, 0, 7); x.fill(); x.lineWidth = 12; x.beginPath(); x.moveTo(X + s * 22, 268); x.quadraticCurveTo(X + s * 58, 236, X + s * 98, 268); x.stroke(); x.beginPath(); x.moveTo(X + s * 92, 312); x.lineTo(X + s * 112, 318); x.stroke(); x.lineWidth = 8; } x.beginPath(); x.moveTo(X - 14, 372); x.quadraticCurveTo(X, 386, X + 14, 372); x.stroke(); x.fillStyle = '#c4553f'; x.beginPath(); x.ellipse(X, 416, 34, 11, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#28589c'; x.fillRect(X - 17, 470, 34, 92); x.strokeRect(X - 17, 470, 34, 92); x.beginPath(); x.moveTo(X - 17, 500); x.lineTo(X + 17, 500); x.moveTo(X - 17, 530); x.lineTo(X + 17, 530); x.stroke();
    // yakalık + çapraz kollar
    for (const [r, c] of [[250, '#25808c'], [214, '#c4452f'], [180, '#f3c564'], [150, '#28589c']]) { x.fillStyle = c; x.beginPath(); x.ellipse(X, 560, r, r * .62, 0, 0, Math.PI); x.fill(); x.beginPath(); x.ellipse(X, 560, r, r * .62, 0, 0, Math.PI); x.stroke(); }
    x.lineWidth = 74; x.strokeStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * 215, 800); x.lineTo(X - s * 60, 700); x.stroke(); } x.lineWidth = 58; x.strokeStyle = '#f3c564'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * 215, 800); x.lineTo(X - s * 60, 700); x.stroke(); } x.strokeStyle = INK; x.lineWidth = 8;
    // sütunlar halinde işaretler
    for (let r = 0; r < 4; r++) { const y = 880 + r * 150; x.fillStyle = ['#25808c', '#c4452f', '#28589c', '#25808c'][r]; x.fillRect(120, y, 528, 26); x.strokeRect(120, y, 528, 26); for (let c = 0; c < 4; c++) glyph(x, (r * 3 + c * 5) % 8, 206 + c * 119, y + 88, 42, r % 2 ? '#28589c' : '#8f2f28'); }
  }),
  sky: (night = true) => canvasTex(1024, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); (night ? ['#1a2560', '#33448f', '#5c6cc0'] : ['#5fa6dc', '#ffcf9a', '#ff9e6e']).forEach((c, i) => g.addColorStop(i / 2, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); if (night) { for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(255,250,230,${.3 + .7 * rnd(i)})`; x.beginPath(); x.arc(rnd(i + 5) * w, rnd(i * 3) * h, 1.5 + rnd(i * 8) * 3, 0, 7); x.fill(); } } x.fillStyle = night ? '#fff3c9' : '#fff6d8'; x.beginPath(); x.arc(560, 380, 170, 0, 7); x.fill(); if (night) { x.fillStyle = 'rgba(220,190,140,.5)'; for (const [a, b, r] of [[500, 330, 34], [610, 420, 46], [560, 480, 22], [640, 310, 20]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } } x.fillStyle = night ? 'rgba(22,28,78,.85)' : 'rgba(255,235,220,.85)'; for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(120 + k * 380 + i * 52, 260 + k * 230 + Math.sin(i * 2 + k) * 16, 82, 26, 0, 0, 7); x.fill(); } }),
};

// ---- skarabe
export function makeScarab(parent) {
  const g = new THREE.Group(); parent.add(g); const au = toon({ color: '#cf8c22', gloss: .30, paint: .22, ps: 26, shade: '#ffc8a0', emi: '#ff9a1a', emiK: .04 }), en = toon({ color: '#17808f', gloss: .35, paint: .25, ps: 30 }), rd = toon({ color: '#e0342f', gloss: .5, emi: '#ff3a1a', emiK: .1 });
  const bd = ell(0, .024, .016, .064, .040, .078); M(mesh(U(.010, bd, ell(0, .027, -.064, .054, .032, .026), ell(0, .020, -.098, .040, .016, .020), cap([-.016, .018, -.112], [-.020, .018, -.122], .006, .004), cap([.016, .018, -.112], [.020, .018, -.122], .006, .004), cap([0, .018, -.114], [0, .018, -.126], .006, .004)), [-.08, -.02, -.13, .08, .08, .11], 72), au, null, g);
  const el = ell(0, .028, .018, .064, .041, .076); M(mesh(isect(isect(el, box(0, .07, .054, .09, .045, .078, .004), .003), (a, b, c) => .0035 - Math.abs(a), .002), [-.08, .01, -.04, .08, .085, .11], 96), en, null, g);
  const lg = []; for (const [z, a] of [[-.055, -.55], [.005, 0], [.055, .55]]) { lg.push(cap([.048, .016, z], [.080, .022, z + a * .045], .0105, .009), cap([.080, .022, z + a * .045], [.088, .004, z + a * .100], .009, .006)); } M(mesh(mirX(U(.003, ...lg)), [-.12, -.01, -.17, .12, .06, .11], 100), au, null, g);
  M(mesh(isect((a, b, c) => Math.abs(ell(0, .024, .016, .064, .040, .078)(a, b, c) - .0015) - .0035, box(0, .06, -.030, .08, .045, .0065, .003), .002), [-.08, 0, -.05, .08, .09, -.01], 70), toon({ color: '#8f2f28', paint: .1 }), null, g); const eyes = M(mesh(mirX(sph(.034, .030, -.092, .0085)), [-.05, .015, -.12, .05, .05, -.07], 40), rd, null, g); g.userData = { au, en, rd }; return g;
}
// ================= SALON =================
export const LOW = 4.7, UPX = 5.9, UPY = 4.3, SP = 1.9, Z0 = -2.6; // lahit dizilimi
export function slot(i) { const tier = i < 50 ? 0 : 1, k = i % 50, side = k % 2 ? 1 : -1, r = k >> 1; return { p: [side * (tier ? UPX : LOW), tier ? UPY : .14, Z0 - r * SP], yaw: side > 0 ? -Math.PI / 2 : Math.PI / 2, side, row: r, tier }; }
export class Hall {
  constructor(sc, fxs) {
    const tw = TX.wall(), tf = TX.floor(), tc = TX.column(), stone = toon({ color: '#c9a878', paint: .25, ps: 1.2 }), dark = toon({ color: '#5a4466', paint: .2, ps: 1 }), gold = toon({ color: '#eab13c', gloss: .3, paint: .15 }); const L = 62, zc = -19;
    const S = this.g = new THREE.Group(); sc.add(S);
    M(new THREE.PlaneGeometry(16, L).rotateX(-Math.PI / 2), toon({ color: '#ffffff', map: tf, uvt: [4, L / 4, 0, 0], paint: .10, ps: .6, crease: false }), [0, 0, zc], S); M(rb(3.0, .03, 42, .01), toon({ color: '#ffffff', map: TX.carpet(), uvt: [1, 14, 0, 0], paint: .12, ps: 2 }), [0, .012, -21.5], S);
    for (const s of [-1, 1]) {
      M(new THREE.PlaneGeometry(L, 10.5).rotateY(-s * Math.PI / 2), toon({ color: '#ffffff', map: tw, uvt: [L / 5, 2.1, 0, 0], paint: .14, ps: .7, crease: false }), [s * 7.2, 5.2, zc], S); M(rb(3.1, .30, 48.6, .03), stone, [s * 5.75, UPY - .16, -24.6], S); M(rb(.10, .34, 48.6, .03), toon({ color: '#b5402f', paint: .2, ps: 1.5 }), [s * 4.17, UPY - .16, -24.6], S); M(rb(1.5, .14, 48.4, .03), toon({ color: '#8d7596', paint: .2, ps: 1.2 }), [s * 4.95, .07, -24.7], S);
      M(rb(.07, .07, 48.4, .02), gold, [s * 4.28, UPY + .74, -24.6], S);
      // korkuluk
      const br = new THREE.InstancedMesh(new THREE.CylinderGeometry(.026, .026, .74, 8), gold, 100); for (let i = 0; i < 100; i++) br.setMatrixAt(i, new THREE.Matrix4().makeTranslation(s * 4.28, UPY + .37, -.6 - i * .485)); br.frustumCulled = false; S.add(br);
    }
    // sütunlar
    const cg = mesh_col(), cap1 = lathe([[.30, 0], [.33, .1], [.30, .16], [.36, .34], [.52, .56], [.56, .62], [.0, .62]], 28), base = lathe([[0, .3], [.36, .3], [.44, .22], [.46, .02], [.46, 0]], 28), cm = toon({ color: '#ffffff', map: tc, uvt: [1, 1, 0, 0], paint: .12, ps: 1.5 }), capm = toon({ color: '#25808c', paint: .22, ps: 3 }); const N = 18, ic = [new THREE.InstancedMesh(cg, cm, N), new THREE.InstancedMesh(cap1, capm, N), new THREE.InstancedMesh(base, stone, N)]; this.lamps = [];
    for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1, z = -.75 - (i >> 1) * SP * 3, m = new THREE.Matrix4(); ic[0].setMatrixAt(i, m.makeTranslation(s * 4.0, .2, z)); ic[1].setMatrixAt(i, m.makeTranslation(s * 4.0, 3.40, z)); ic[2].setMatrixAt(i, m.makeTranslation(s * 4.0, 0, z)); this.lamps.push([s * 3.58, 2.55, z]); } ic.forEach(o => { o.frustumCulled = false; S.add(o); });
    const up = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .22, 5.9, 20), cm, N); for (let i = 0; i < N; i++) up.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i % 2 ? 1 : -1) * 4.4, UPY + 2.95, -.75 - (i >> 1) * SP * 3)); up.frustumCulled = false; S.add(up);
    // aplik lambalar
    const lg = lathe([[0, -.16], [.05, -.13], [.10, .02], [.13, .10], [.10, .11], [0, .10]], 20), lm = new THREE.InstancedMesh(lg, gold, N), fl = new THREE.InstancedMesh(mesh(U(.03, sph(0, .13, 0, .062), cap([0, .15, 0], [.01, .29, 0], .05, .008)), [-.09, .05, -.09, .09, .32, .09], 30), toon({ color: '#ffd76a', emi: '#ffae3a', emiK: .55, flat: .7, rim: 0 }), N); this.lamps.forEach((p, i) => { lm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)); fl.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)); }); for (const o of [lm, fl]) { o.frustumCulled = false; S.add(o); }
    // tavan + kirişler
    M(new THREE.PlaneGeometry(16, L).rotateX(Math.PI / 2), toon({ color: '#3a3260', paint: .2, ps: .5 }), [0, 10.2, zc], S); const bm = new THREE.InstancedMesh(rb(14.6, .5, .5, .05), dark, 10); for (let i = 0; i < 10; i++) bm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, 9.9, 2 - i * 5.7)); bm.frustumCulled = false; S.add(bm);
    // kemerli pencereler
    this.skyN = TX.sky(true); this.skyD = TX.sky(false); const ws = new THREE.Shape(); ws.moveTo(-.8, 0); ws.lineTo(.8, 0); ws.lineTo(.8, 1.5); ws.absarc(0, 1.5, .8, 0, Math.PI); ws.lineTo(-.8, 0); this.winM = toon({ color: '#ffffff', map: this.skyN, uvt: [.4, .4, .5, .1], flat: 1, paint: 0, rim: 0, emi: '#26326a', emiK: .35 }); const wg = new THREE.ShapeGeometry(ws, 20), fr = new THREE.ExtrudeGeometry((() => { const o = new THREE.Shape(); o.moveTo(-1, -.2); o.lineTo(1, -.2); o.lineTo(1, 1.5); o.absarc(0, 1.5, 1, 0, Math.PI); o.lineTo(-1, -.2); o.holes.push(new THREE.Path(ws.getPoints(20))); return o; })(), { depth: .16, bevelEnabled: false }); this.wins = [];
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = -3.6 - (i >> 1) * 5.7; for (const [g, m, o] of [[wg, this.winM, .06], [fr, stone, .02]]) { const q = M(g, m, [s * (7.2 - o), 6.9, z], S); q.rotation.y = -s * Math.PI / 2; } const b = M(rb(.06, 2.3, .06, .01), dark, [s * 7.1, 8.0, z], S); M(rb(.06, .06, 1.6, .01), dark, [s * 7.1, 8.2, z], S); this.wins.push([s * 7.1, 8, z, s]); }
    // uç duvar: dev firavun maskesi + yuvarlak pencere
    M(new THREE.PlaneGeometry(15, 10.5), toon({ color: '#ffffff', map: tw, uvt: [3, 2.1, 0, 0], paint: .14, ps: .7, crease: false }), [0, 5.2, -49.6], S); const rw = M(new THREE.CircleGeometry(2.6, 48), toon({ color: '#ffffff', map: this.skyN, uvt: [1, 1, 0, 0], flat: 1, paint: 0, rim: 0, emi: '#26326a', emiK: .35 }), [0, 6.6, -49.5], S); this.rwM = rw.material; M(new THREE.TorusGeometry(2.7, .22, 14, 48), gold, [0, 6.6, -49.4], S);
    const gz = toon({ color: '#a8672f', map: TX.lid(), mode: 2, decal: [0, 1.0, .98, 2.0], paint: .12, ps: 2, gloss: .15 }); this.lidGeo = lidGeo(); const gm = M(this.lidGeo, gz, [0, .1, -48.6], S); gm.scale.set(2.5, 2.4, 3.4);
    // yakın duvar + kapı
    M(new THREE.PlaneGeometry(15, 10.5).rotateY(Math.PI), toon({ color: '#ffffff', map: tw, uvt: [3, 2.1, 0, 0], paint: .14, ps: .7, crease: false }), [0, 5.2, 9.5], S);
    // asma afiş
    this.banner = M(new THREE.PlaneGeometry(7.0, 1.15, 24, 1), toon({ color: '#ffffff', map: signTex('100 REAL MUMMIES', null, { h: 168, s1: 128 }), side: THREE.DoubleSide, paint: .1, crease: false }), [0, 5.9, -5.4], S); for (const s of [-1, 1]) M(new THREE.CylinderGeometry(.018, .018, 3.4, 6), dark, [s * 3.45, 8.1, -5.4], S);
    // ---- lahitler
    const NC = this.NC = 100; const rim = mesh(sub(cofS(.47, .23, 0), cofS(.40, .4, .20), .01), [-.55, -.04, -.27, .55, 1.95, .27], 92); this.base = new THREE.InstancedMesh(rim, toon({ color: '#9c5b34', paint: .3, ps: 4, vc: false }), NC); this.back = new THREE.InstancedMesh(mesh((a, b, c) => Math.max(cofS(.42, .4, 0)(a, b, c), Math.abs(c + .17) - .02), [-.5, -.02, -.24, .5, 1.95, -.1], 60), toon({ color: '#3b2350', paint: .25, ps: 5 }), NC);
    this.lid = new THREE.InstancedMesh(this.lidGeo, toon({ color: '#a8672f', map: gz.uniforms.uMap.value, mode: 2, decal: [0, 1.0, .98, 2.0], paint: .12, ps: 5, gloss: .12, vc: false }), NC); const col = new THREE.Color(); for (let i = 0; i < NC; i++) { col.setHSL(.09 + (rnd(i) - .5) * .06, .35, .80 + rnd(i * 3) * .12); this.lid.setColorAt(i, col); } for (const o of [this.base, this.back, this.lid]) { o.frustumCulled = false; sc.add(o); }
    this._b = new THREE.Matrix4(); this._l = new THREE.Matrix4(); this._r = new THREE.Matrix4(); for (let i = 0; i < NC; i++) this.coffin(i, 0); this.flush();
  }
  coffin(i, open, shake = 0) { const s = slot(i); TRS(this._b, s.p, [0, s.yaw, shake * .05]); this.base.setMatrixAt(i, this._b); this.back.setMatrixAt(i, this._b); TRS(this._l, [-.47, 0, .24], [0, -open, 0]); TRS(this._r, [.47, 0, .045], [0, 0, 0]); this._l.multiply(this._r); this._b.multiply(this._l); this.lid.setMatrixAt(i, this._b); }
  flush() { this.base.instanceMatrix.needsUpdate = this.back.instanceMatrix.needsUpdate = this.lid.instanceMatrix.needsUpdate = true; }
  sky(day) { this.winM.uniforms.uMap.value = this.rwM.uniforms.uMap.value = day ? this.skyD : this.skyN; const e = day ? '#5a3a1a' : '#26326a'; this.winM.uniforms.uEmi.value = hex(e); this.rwM.uniforms.uEmi.value = hex(e); }
}
const mesh_col = () => lathe([[.36, 0], [.345, .4], [.33, 1.6], [.30, 3.22]], 32);
const wAt = y => y < 0 ? 0 : y > 1.42 ? lerp(1, .70, ss(1.42, 1.86, y)) : y < 1.2 ? lerp(.62, 1, Math.pow(y / 1.2, 1.15)) : 1;
const cofS = (hw, hd, inset, zc = 0) => (a, b, c) => { const w = hw * wAt(cl(b, 0, 1.9)); const top = 1.90 - (hw < .45 ? .07 : 0), bot = hw < .45 ? .07 : 0; const dy = Math.max(bot - b, b - top + Math.max(0, Math.abs(a) - w * .35) * .55); const dx = (Math.abs(a) - w) * .93; const zz = inset ? Math.max(-(c - (-.14)), c - 9) : Math.abs(c - zc) - hd; const r = .04; const qx = dx + r, qy = dy + r, qz = zz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
const lidGeo = () => { const s = cofS(.47, .045, 0), f = U(.05, ell(0, 1.50, .03, .175, .22, .11), ell(0, 1.52, .0, .30, .30, .085)), ar = U(.03, cap([.27, .93, .035], [-.08, 1.09, .055], .045), cap([-.27, .93, .035], [.08, 1.09, .055], .045)), bd = ell(0, .62, .0, .34, .66, .085), ft = ell(0, .14, .02, .22, .13, .13); return mesh((a, b, c) => { let d = smin(s(a, b, c), bd(a, b, c), .05); d = smin(d, f(a, b, c), .03); d = smin(d, ar(a, b, c), .02); return Math.max(smin(d, ft(a, b, c), .04), -.045 - c); }, [-.52, -.03, -.08, .52, 1.95, .20], 120); };

// ================= GİŞE / MASA ALANI =================
export class Desk {
  constructor(sc, fxs) {
    const S = this.g = new THREE.Group(); sc.add(S); const wd = toon({ color: '#8a4a34', paint: .3, ps: 3 }), wd2 = toon({ color: '#6b3630', paint: .3, ps: 3 }), D = toon({ color: '#2b2f48', paint: .15 }), gold = toon({ color: '#eab13c', gloss: .3, paint: .15 }), red = toon({ color: '#d5303a', paint: .16, ps: 5, gloss: .15 }), cream = toon({ color: '#7d86a6', paint: .12 });
    M(rb(2.3, .07, .85, .025), wd, [-.25, .74, 2.75], S); M(rb(2.1, .70, .70, .02), wd2, [-.25, .36, 2.75], S); M(rb(1.9, .46, .03, .01), wd, [-.25, .38, 3.11], S);
    // masa lambası
    masaLambasi(S, [-1.10, .775, 2.6]);
    // monitör
    monitor(S, [-.74, .775, 2.60]);
    // kettle
    const kt = this.kettle = group(S, [.62, .775, 2.62]); M(lathe([[0, 0], [.10, 0], [.115, .02], [.095, .17], [.07, .21], [0, .215]], 32), red, [0, .02, 0], kt); M(new THREE.CylinderGeometry(.115, .125, .025, 28), D, [0, .01, 0], kt); M(mesh(U(.01, cap([.08, .20, 0], [.18, .17, 0], .015), cap([.18, .17, 0], [.13, .05, 0], .015)), [.05, 0, -.03, .22, .24, .03], 40), D, null, kt); M(mesh(cap([-.08, .15, 0], [-.145, .20, 0], .024, .014), [-.18, .1, -.04, -.04, .24, .04], 30), red, null, kt); M(mesh(sph(0, .235, 0, .02), [-.03, .2, -.03, .03, .27, .03], 16), D, null, kt);
    this.radio = telsiz(S, [-.36, .775, 2.98]); this.led = this.radio.userData.led;
    for (const [x, z, r] of [[-.10, 2.95, .2], [-.14, 2.92, -.25]]) { const q = M(rb(.20, .006, .27, .003), cream, [x + .62, .782 + r * .004, z + .06], S); q.rotation.y = r; }
    // kaide, minder, tabela
    const P = this.ped = group(S, [1.42, 0, 2.55]); M(rb(.62, .10, .62, .02), toon({ color: '#c9a878', paint: .25, ps: 3 }), [0, .05, 0], P); M(rb(.46, .74, .46, .02), toon({ color: '#ffffff', map: canvasTex(256, 384, (x, w, h) => { x.fillStyle = '#d8b782'; x.fillRect(0, 0, w, h); speck(x, w, h, 26, '#a57f56', .35, 10, 50); x.strokeStyle = 'rgba(70,40,50,.6)'; x.lineWidth = 6; x.strokeRect(26, 26, w - 52, h - 52); glyph(x, 7, 128, 130, 70, '#1f5f74'); glyph(x, 0, 128, 260, 60, '#8f3128'); }), paint: .15, ps: 3 }), [0, .46, 0], P); M(rb(.56, .08, .56, .02), toon({ color: '#c9a878', paint: .25, ps: 3 }), [0, .86, 0], P); M(mesh(U(.04, box(0, .935, 0, .17, .035, .17, .035), ell(0, .95, 0, .15, .045, .15)), [-.2, .88, -.2, .2, 1.02, .2], 50), toon({ color: '#7d2447', paint: .25, ps: 8 }), null, P);
    const sg = this.sign = group(P, [0, .60, .245]); M(rb(.60, .30, .02, .01), toon({ color: '#ffffff', map: signTex('DO NOT TOUCH', 'SERIOUSLY, GUS.', { s1: 190, s2: 104 }), paint: .06 }), null, sg);
    this.scarab = makeScarab(sc); this.cupTex = cupTex('NOODLES'); this.cup = makeCup(sc, this.cupTex);
    this.cleaner = makeCleaner(sc, signTex('TOP SPEED: 4 MPH', null, { h: 186, s1: 108, y: .555, bg: '#fff3d6', bd: '#1b1428', c1: '#1b1428', sk: '#fff3d6' }));
    // ıslak zemin levhası
    const wf = this.wet = group(S, [-2.2, 0, 3.0]); for (const s of [-1, 1]) { const q = M(rb(.36, .66, .02, .01), toon({ color: '#ffffff', map: signTex('WET FLOOR', null, { h: 1024, bg: '#f7c62b', bd: '#1b1428', c1: '#1b1428', sk: '#f7c62b', s1: 230 }), paint: .08 }), [0, .32, s * .09], wf); q.rotation.x = -s * .24; } wf.rotation.y = .5;
  }
}
export const PED = [1.42, .985, 2.55];
