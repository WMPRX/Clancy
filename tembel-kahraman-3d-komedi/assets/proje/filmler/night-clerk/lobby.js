// SET: hotel lobby. Norm's desk at z=2.75, elevator facade at z=-7.5, back wall z=-9.
import * as THREE from 'three';
import { toon } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, mirX, mesh } from '../../src/sdf.js';
import { M, rb, lathe, group, rnd, signTex, canvasTex, INK, speck } from '../../src/kit.js';
import { oda, masa, masaLambasi, telsiz, tabela } from '../../src/dekor.js';
const PI = Math.PI;
export const LIFT = [0, 0, -7.5], BELL = [.44, .775, 2.96];
export class Lobby {
  constructor(sc) {
    oda(sc, { en: 6.6, boy: 18, yuk: 4.5, zOn: 9, zemin: ['#cdbfae', '#6a5a86'], duvar: '#4f8a86', serit: '#d59a3a', tavan: '#6a5c9c', lambaAra: 60 });
    const brass = toon({ color: '#d99a35', paint: .18, gloss: .3 }), dark = toon({ color: '#3a3158', paint: .2 }), wood = toon({ color: '#7a4a38', paint: .3, ps: 3 }), red = toon({ color: '#b5303f', paint: .22, ps: 3 }), cream = toon({ color: '#e8dcc6', paint: .12 });
    // carpet runner
    M(rb(1.9, .02, 11, .008), red, [0, .010, -2.4], sc); for (const s of [-1, 1]) M(rb(.09, .024, 11, .006), brass, [s * .86, .011, -2.4], sc);
    // ceiling beams
    for (let i = 0; i < 7; i++) M(rb(6.6, .20, .22, .03), wood, [0, 4.42, 5.2 - i * 2.2], sc).layers.set(1); for (const s of [-1, 1]) M(rb(.22, .18, 17, .03), wood, [s * 1.7, 4.43, .3], sc).layers.set(1);
    // room doors + sconces along the side walls
    this.sconce = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = 1.2 - i * 2.5; const d = group(sc, [s * 3.27, 0, z]); M(rb(.10, 2.3, 1.15, .03), wood, [0, 1.15, 0], d); M(rb(.13, .75, .75, .02), toon({ color: '#8f5a42', paint: .3 }), [0, 1.62, 0], d); M(rb(.13, .75, .75, .02), toon({ color: '#8f5a42', paint: .3 }), [0, .62, 0], d); M(mesh(sph(0, 0, 0, .05), [-.07, -.07, -.07, .07, .07, .07], 14), brass, [-s * .10, 1.1, .42], d);
      const q = [s * 3.16, 2.05, z - 1.25]; M(lathe([[.03, -.12], [.05, -.02], [.12, .10], [.11, .10]], 20), toon({ color: '#ffe2a8', emi: '#ffc060', emiK: .6, flat: .7, side: THREE.DoubleSide }), q, sc); this.sconce.push([q[0] - s * .05, q[1] + .08, q[2]]); }
    // portraits on the back wall: the Colonel, twice
    const por = canvasTex(384, 512, (x, w, h) => { x.fillStyle = '#5a3f5a'; x.fillRect(0, 0, w, h); speck(x, w, h, 40, '#e0a060', .16, 20, 90); x.fillStyle = '#b5303f'; x.beginPath(); x.ellipse(w / 2, h * 1.02, 150, 170, 0, 0, 7); x.fill(); x.fillStyle = '#eec09a'; x.beginPath(); x.ellipse(w / 2, h * .50, 88, 108, 0, 0, 7); x.fill(); x.fillStyle = '#3a3358'; x.fillRect(w / 2 - 78, h * .08, 156, 130); x.fillRect(w / 2 - 130, h * .31, 260, 24); x.strokeStyle = '#7a4a2a'; x.lineWidth = 30; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2 - 82, h * .57); x.quadraticCurveTo(w / 2 - 40, h * .63, w / 2, h * .58); x.quadraticCurveTo(w / 2 + 40, h * .63, w / 2 + 82, h * .57); x.stroke(); x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.arc(w / 2 + s * 34, h * .47, 10, 0, 7); x.fill(); } });
    for (const s of [-1, 1]) { const g = group(sc, [s * 2.55, 2.2, -8.94]); M(rb(1.15, 1.5, .08, .03), brass, null, g); M(rb(.93, 1.26, .02, .005), toon({ color: '#ffffff', map: por, paint: .1 }), [0, 0, .045], g); }
    // ---- elevator
    const E = this.lift = group(sc, LIFT), W2 = .90, HH = 2.45;
    for (const s of [-1, 1]) { M(rb(.72, 3.7, 1.5, .05), dark, [s * (W2 + .36), 1.85, -.75], E); M(rb(.13, HH + .1, .16, .03), brass, [s * (W2 + .02), HH / 2, .02], E); M(rb(.10, 3.7, .06, .02), brass, [s * (W2 + .66), 1.85, .02], E); }
    M(rb(2 * W2 + .1, 1.25, 1.5, .04), dark, [0, HH + .62, -.75], E); M(rb(2 * W2 + .2, .13, .16, .03), brass, [0, HH + .04, .02], E); M(rb(3.4, .16, 1.6, .04), brass, [0, 3.76, -.72], E);
    M(rb(1.9, HH, .06, .01), this.glow = toon({ color: '#8fe6cf', emi: '#58e8bf', emiK: .5, flat: .8, paint: .06 }), [0, HH / 2, -1.44], E); M(rb(1.9, .05, 1.4, .01), toon({ color: '#5a7f8a', paint: .1 }), [0, .03, -.72], E);
    const dt = canvasTex(256, 768, (x, w, h) => { x.fillStyle = '#c98a34'; x.fillRect(0, 0, w, h); speck(x, w, h, 40, '#fff0b0', .18, 20, 80); speck(x, w, h, 30, '#5a2a30', .14, 20, 80); x.strokeStyle = '#5a3340'; x.lineWidth = 9; x.strokeRect(18, 18, w - 36, h - 36); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(18, h - 60 - i * 62); x.lineTo(w / 2, h - 170 - i * 62); x.lineTo(w - 18, h - 60 - i * 62); x.stroke(); } x.beginPath(); x.arc(w / 2, 170, 78, 0, 7); x.stroke(); x.beginPath(); x.arc(w / 2, 170, 46, 0, 7); x.stroke(); });
    this.door = [-1, 1].map(s => M(rb(W2, HH, .07, .012), toon({ color: '#ffffff', map: dt, uvt: [1, 1, 0, 0], paint: .08, gloss: .12 }), [s * W2 / 2, HH / 2, -.14], E));
    // floor dial
    const D = group(E, [0, 2.92, .03]), dtx = canvasTex(512, 512, (x, w) => { x.fillStyle = '#f3e6c8'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.fillStyle = INK; x.font = '64px Anton'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 7; i++) { const a = PI - i / 6 * PI * .84 - PI * .08; x.fillStyle = i === 6 ? '#c22a3a' : INK; x.fillText(i === 6 ? '13' : String(i + 1), 256 + Math.cos(a) * 190, 256 - Math.sin(a) * 190); } });
    M(new THREE.CircleGeometry(.40, 40, 0, PI), brass, [0, -.02, 0], D); M(new THREE.CircleGeometry(.36, 40, 0, PI), toon({ color: '#ffffff', map: dtx, paint: .05, uvt: [1, 1, 0, 0] }), [0, 0, .01], D); this.needle = group(D, [0, .02, .03]); M(rb(.030, .26, .02, .008), toon({ color: '#c22a3a' }), [0, .13, 0], this.needle); M(new THREE.CircleGeometry(.05, 20), brass, [0, 0, .015], this.needle);
    // ---- desk
    const B = this.desk = group(sc); this.plaque = tabela(B, [0, .37, 3.14], 1.5, .34, signTex('HOTEL ETERNAL', null, { h: 232, bg: '#2f2650', bd: '#e0a23a', c1: '#ffd98a', sk: '#1b1428', s1: 128 })); masa(B, [0, 0, 2.75], { en: 2.9, ust: '#c07a48', govde: '#5a2f42', on: '#7a4058' }); masaLambasi(B, [-1.12, .775, 2.62]); this.radio = telsiz(B, [-.47, .775, 2.98]);
    this.bell = group(B, BELL); M(lathe([[0, 0], [.115, 0], [.120, .012], [.105, .022], [0, .022]], 36), dark, null, this.bell); this.dome = M(lathe([[.104, .024], [.106, .040], [.092, .078], [.060, .104], [.020, .116], [0, .118]], 40), toon({ color: '#f5b933', paint: .10, gloss: .55 }), null, this.bell); this.btn = M(mesh(U(.004, cyl(0, .012, 0, .010, .022, .003), ell(0, .036, 0, .024, .013, .024)), [-.03, -.02, -.03, .03, .055, .03], 26), brass, [0, .118, 0], this.bell);
    const sg = this.sign = group(B, [.86, .775, 2.80]); sg.rotation.y = -.22; M(rb(.50, .03, .14, .01), brass, [0, .015, 0], sg); tabela(sg, [0, .21, 0], .56, .36, signTex('NEVER RING', 'THIS MEANS YOU, NORM.', { h: 660, s1: 250, s2: 104 })).rotation.x = -.08;
    // chair back
    const C = this.chair = group(sc); M(mesh(U(.03, box(0, .72, 0, .33, .44, .055, .05), box(0, 1.10, .0, .27, .12, .05, .05)), [-.40, .2, -.1, .40, 1.30, .1], 56), toon({ color: '#8f2f46', paint: .22, ps: 6, gloss: .12 }), null, C); for (const x of [-.18, 0, .18]) for (const y of [.62, .84, 1.06]) M(mesh(sph(0, 0, 0, .020), [-.03, -.03, -.03, .03, .03, .03], 12), brass, [x, y, .055], C);
    // ceiling fan + pull chain
    const F = this.fan = group(sc, [0, 3.55, 1.1]); M(new THREE.CylinderGeometry(.03, .03, .95, 12), dark, [0, .47, 0], F); this.rot = group(F); M(mesh(U(.03, cyl(0, .02, 0, .17, .08, .03), ell(0, -.08, 0, .12, .07, .12)), [-.2, -.18, -.2, .2, .13, .2], 40), brass, null, this.rot); for (let i = 0; i < 4; i++) { const b = group(this.rot); b.rotation.y = i * PI / 2; const m = M(rb(1.12, .030, .30, .012), wood, [.74, 0, 0], b); m.rotation.x = .22; }
    this.pull = group(sc); for (let i = 0; i < 46; i++) M(new THREE.SphereGeometry(.013, 8, 6), brass, [0, i * .042, 0], this.pull); M(mesh(U(.01, ell(0, -.04, 0, .040, .052, .040)), [-.06, -.11, -.06, .06, .03, .06], 22), red, null, this.pull);
    // fly
    const f = this.fly = group(sc), fb = toon({ color: '#33304a', paint: .15, gloss: .3 }); M(mesh(U(.02, ell(0, 0, -.018, .026, .024, .036), ell(0, .004, .022, .022, .020, .018)), [-.04, -.04, -.07, .04, .04, .05], 28), fb, null, f); M(mesh(mirX(ell(.017, .012, .034, .015, .017, .013)), [-.04, -.02, .01, .04, .04, .06], 34), toon({ color: '#e2404a', gloss: .5, paint: .05 }), null, f); this.wing = [-1, 1].map(s => { const w = group(f, [s * .010, .018, -.012]); M(mesh(ell(s * .036, 0, -.012, .036, .003, .020), [Math.min(0, s * .08), -.008, -.05, Math.max(0, s * .08), .008, .03], 24), toon({ color: '#dff0ff', emi: '#bfe0ff', emiK: .3, flat: .6 }), null, w); return w; });
    // guest book: closed on the desk / open in the hand; reservation card
    this.bookC = group(B, [-.86, .775, 2.98]); this.bookC.rotation.y = .25; M(rb(.36, .05, .27, .012), red, [0, .028, 0], this.bookC); M(rb(.34, .035, .255, .006), cream, [.008, .028, .004], this.bookC);
    const pt = canvasTex(1024, 640, (x, w, h) => { x.fillStyle = '#f0e4c8'; x.fillRect(0, 0, w, h); speck(x, w, h, 40, '#b08a50', .12, 20, 90); x.fillStyle = INK; x.font = '92px Anton'; x.textAlign = 'center'; x.fillText('GUEST', 256, 118); x.fillText('BOOK', 768, 118); x.strokeStyle = 'rgba(60,50,90,.65)'; x.lineWidth = 5; for (let i = 0; i < 7; i++) for (const a of [50, 562]) { x.beginPath(); x.moveTo(a, 200 + i * 62); x.lineTo(a + 412, 200 + i * 62); x.stroke(); } x.fillStyle = 'rgba(40,30,60,.35)'; x.fillRect(504, 0, 16, h); });
    this.bookO = group(sc); M(rb(.62, .40, .03, .01), red, [0, 0, -.022], this.bookO); M(rb(.57, .36, .03, .006), toon({ color: '#ffffff', map: pt, paint: .05 }), null, this.bookO);
    const ct = canvasTex(768, 480, (x, w, h) => { x.fillStyle = '#efe0bd'; x.fillRect(0, 0, w, h); speck(x, w, h, 50, '#9a6a3a', .20, 20, 80); x.strokeStyle = '#8a3040'; x.lineWidth = 14; x.strokeRect(22, 22, w - 44, h - 44); x.textAlign = 'center'; x.fillStyle = '#8a3040'; x.font = '92px Anton'; x.fillText('RESERVATION', w / 2, 142); x.fillStyle = INK; x.font = '210px Anton'; x.fillText('1893', w / 2, 370); });
    this.card = group(sc); M(rb(.40, .25, .012, .004), toon({ color: '#ffffff', map: ct, paint: .06, lift: [1.1, 1.1, 1.1] }), null, this.card);
  }
  hide() { for (const o of [this.fly, this.bookO, this.card, this.pull]) o.visible = false; this.bookC.visible = this.desk.visible = this.chair.visible = this.bell.visible = this.fan.visible = this.sign.visible = this.plaque.visible = true; this.spin(0); this.doors(0); this.press(0); this.needle.rotation.z = -1.32; }
  doors(k) { this.door.forEach((d, i) => d.position.x = (i ? 1 : -1) * (.45 + .82 * k)); this.glow.uniforms.uEmiK.value = .22 + .33 * k; }
  press(k) { this.btn.position.y = .118 - .014 * k; }
  spin(a) { this.rot.rotation.y = a; }
  flyAt(p, t, yaw = 0, s = 1, land = 0) { this.fly.visible = true; this.fly.position.set(...p); this.fly.rotation.set(0, yaw, 0); this.fly.scale.setScalar(s); const a = land > .5 ? .25 + .05 * Math.sin(t * 9) : .5 * Math.sin(t * 190); this.wing.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * a; w.rotation.y = (i ? -1 : 1) * .55 * (land > .5 ? 1 : 0); }); }
}
