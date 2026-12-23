// KADRO: yaşlı rehber (sakin kahraman) ve genç dağcı (panik). Mont, eldiven, bere dokuları burada çizilir.
import * as THREE from 'three';
import { toon } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, mirX, mesh } from '../../src/sdf.js';
import { M, group, canvasTex, speck, rnd, INK, rb } from '../../src/kit.js';
import { Kahraman } from '../../src/kahraman.js';
const S = Math.sin, C = Math.cos;
const orgu = (a, b) => canvasTex(256, 256, (x, w) => { x.fillStyle = a; x.fillRect(0, 0, w, w); x.lineCap = 'round'; for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { x.strokeStyle = b; x.lineWidth = 5; const X = i * 32 + 16, Y = j * 32 - 8; x.beginPath(); x.moveTo(X - 13, Y - 13); x.lineTo(X, Y + 8); x.lineTo(X + 13, Y - 13); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 9, Y - 13); x.lineTo(X, Y + 1); x.lineTo(X + 9, Y - 13); x.stroke(); } });
// şişme mont: dikiş hatları, fermuar, arma
const mont = (renk, koyu, acik, arma) => canvasTex(1024, 1280, (x, w, h) => {
  x.fillStyle = renk; x.fillRect(0, 0, w, h); const N = 9; for (let i = 0; i < N; i++) { const y = i * h / N, q = x.createLinearGradient(0, y, 0, y + h / N); q.addColorStop(0, koyu); q.addColorStop(.28, acik); q.addColorStop(.6, renk); q.addColorStop(1, koyu); x.globalAlpha = .75; x.fillStyle = q; x.fillRect(0, y, w, h / N); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); for (let k = 0; k <= w; k += 16) x.lineTo(k, y + 7 * S(k * .02 + i)); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); for (let k = 0; k <= w; k += 16) x.lineTo(k, y + 12 + 7 * S(k * .02 + i)); x.stroke(); x.setLineDash([]); x.strokeStyle = 'rgba(20,15,40,.30)'; x.lineWidth = 4; for (let k = 0; k < 16; k++) { const X = rnd(i * 16 + k) * w; x.beginPath(); x.moveTo(X, y + 14); x.quadraticCurveTo(X + 8, y + 36, X - 5 + 10 * rnd(k), y + 40 + 26 * rnd(k * 3)); x.stroke(); } }
  speck(x, w, h, 500, '#ffffff', .22, 1, 4); x.fillStyle = '#23263c'; x.fillRect(w / 2 - 20, 0, 40, h); x.strokeStyle = '#d9dff0'; x.lineWidth = 7; for (let y = 6; y < h; y += 18) { x.beginPath(); x.moveTo(w / 2 - 10, y); x.lineTo(w / 2 + 10, y); x.stroke(); } x.fillStyle = '#f2b632'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(w / 2 - 15, 330, 30, 64, 10); x.fill(); x.stroke();
  if (arma) { x.save(); x.translate(720, 560); x.fillStyle = '#f6f1e2'; x.beginPath(); x.roundRect(-92, -62, 184, 124, 20); x.fill(); x.lineWidth = 8; x.stroke(); x.fillStyle = '#2f5fa8'; x.beginPath(); x.moveTo(-70, 40); x.lineTo(-18, -42); x.lineTo(8, 0); x.lineTo(28, -24); x.lineTo(70, 40); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-34, -16); x.lineTo(-18, -42); x.lineTo(-2, -16); x.lineTo(-18, -6); x.fill(); x.restore(); }
});
const kol = (renk, koyu, acik) => canvasTex(128, 512, (x, w, h) => { const N = 7; for (let i = 0; i < N; i++) { const y = i * h / N, q = x.createLinearGradient(0, y, 0, y + h / N); q.addColorStop(0, koyu); q.addColorStop(.3, acik); q.addColorStop(.65, renk); q.addColorStop(1, koyu); x.fillStyle = q; x.fillRect(0, y, w, h / N + 1); x.fillStyle = INK; x.fillRect(0, y, w, 4); } });
const doku = (m, map, uvt) => { m.uniforms.uMap.value = map; m.uniforms.uMapMode.value = 1; m.uniforms.uUvT.value.set(...uvt); m.uniforms.uColor.value.set('#ffffff'); };
function giydir(K, o) {
  const T = K.torso, H = K.head, bag = toon({ color: '#2b2f48', paint: .2, tex: [.5, 0, 0, 0] }), krk = toon({ color: '#f1e6d2', paint: .45, ps: 9, tex: [.5, 0, 0, .15] });
  const g = T.children[0].material; g.uniforms.uMap.value = mont(...o.mont, true); g.uniforms.uTex.value.set(.22, 0, 0, .15);
  doku(K.arm[0].m.material, kol(...o.mont), [1, 1, 0, 0]); K.arm[0].m.material.uniforms.uTex.value.set(.25, 0, 0, .15);
  const el = toon({ color: '#ffffff', map: orgu(o.eldiven, o.eldivenK), uvt: [7, 7, 0, 0], paint: .15, tex: [.35, 0, 0, .15] }); K.hand.forEach(h => { h.material = el; }); K.cuff.forEach(c => { c.material = krk; c.scale.set(1.12, 1.35, 1.12); });
  // sırt çantası askıları, göğüs kayışı, çanta
  M(mesh(mirX(U(.02, cap([.125, .56, .06], [.135, .44, .205], .026), cap([.135, .44, .205], [.150, .22, .262], .026), cap([.150, .22, .262], [.20, .06, .16], .024))), [-.26, .0, -.02, .26, .63, .32], 70), bag, null, T); M(mesh(U(.006, box(0, .335, .268, .15, .014, .012, .006), box(.03, .335, .280, .030, .024, .010, .006)), [-.18, .29, .22, .18, .38, .31], 60), bag, null, T);
  M(mesh(U(.05, box(0, .30, -.27, .20, .27, .11, .09), box(0, .60, -.25, .17, .07, .10, .06), box(0, .16, -.39, .14, .10, .05, .04)), [-.28, -.02, -.5, .28, .72, -.1], 64), toon({ color: o.canta, paint: .28, tex: [.5, .1, 0, .8] }), null, T); M(mesh(U(0, ...[0, 1, 2].map(i => tor(0, .74 + i * .028, -.25, .11, .018))), [-.15, .70, -.4, .15, .83, -.1], 60), toon({ color: '#f2b632', paint: .3, ps: 30, tex: [.6, 0, 0, 0] }), null, T);
  // atkı
  const at = toon({ color: '#ffffff', map: orgu(o.atki, o.atkiK), uvt: [9, 9, 0, 0], paint: .15, tex: [.35, 0, 0, .15] }); M(mesh(U(.03, (a, b, c) => tor(0, .565, .01, .118, .058)(a, b, c) + .008 * S(Math.atan2(c, a) * 14 + b * 30), cap([.07, .54, .15], [.12, .34, .275], .046, .052)), [-.2, .28, -.18, .22, .65, .34], 84), at, null, T);
  // kafa lambası
  const L = group(H, o.lamba.p); L.rotation.x = o.lamba.rx; M(mesh(U(.01, box(0, 0, 0, .062, .046, .026, .018), (a, b, c) => cyl(0, 0, 0, .040, .022, .008)(a, c - .03, b)), [-.08, -.07, -.05, .08, .07, .08], 48), toon({ color: '#2f3550', gloss: .3 }), null, L); const cam = toon({ color: '#fff3c8', emi: '#ffdf9a', emiK: 1, flat: 1, crease: false }); M(new THREE.CircleGeometry(.034, 28), cam, [0, 0, .054], L); K.cam = cam; K.lam = L;
  M(mesh((a, b, c) => { const R = Math.hypot(a / o.bant[0], c / o.bant[1]); return Math.max(Math.abs(R - 1) * .30 - .012, Math.abs(b) - .022); }, [-.42, -.04, -.42, .42, .04, .42], 100), toon({ color: '#e2404a', tex: [.4, 0, 0, 0] }), o.bant[2], H);
}
export function kadro(sc) {
  const reh = new Kahraman(sc, { isim: '', sapka: 'bere', sapkaRenk: '#b8433f', sac: '#e4e0ea', kas: '#cfc9dc', biyik: null, ten: '#e6a884', kapak: '#cf8d72', gomlek: '#2f6fa8', yaka: '#24507c', pantolon: '#38405f', kravat: null, ayak: 'spor', ayakRenk: '#7a4a35', kirli: false });
  giydir(reh, { mont: ['#2f74b0', '#1f4f82', '#5aa0d8'], eldiven: '#d8a24a', eldivenK: '#a06f2c', canta: '#6d7b46', atki: '#e8dcc0', atkiK: '#b9a67c', lamba: { p: [0, .585, .272], rx: -.12 }, bant: [.335, .312, [0, .585, -.045]] });
  // pala bıyık: ağzın iki yanından sarkar, ortası açık kalır
  M(mesh(mirX(U(.03, cap([.010, .178, .272], [.075, .182, .262], .034, .036), cap([.075, .182, .262], [.140, .135, .232], .036, .024), cap([.140, .135, .232], [.170, .070, .205], .024, .007))), [-.21, .04, .14, .21, .24, .33], 84), toon({ color: '#c9c3dc', paint: .45, ps: 11, tex: [.5, .25, 0, 0], texC: '#8f88ab', lift: [1.1, 1.05, 1.15] }), null, reh.head);
  const bere = reh.cap.children, kn = toon({ color: '#ffffff', map: orgu('#c44a44', '#8d2c33'), uvt: [6, 6, 0, 0], paint: .15, tex: [.35, 0, 0, .15] }); bere[0].material = kn; bere[1].material = toon({ color: '#ffffff', map: orgu('#e8dcc0', '#b9a67c'), uvt: [8, 8, 0, 0], paint: .12, tex: [.35, 0, 0, .15] });
  const genc = new Kahraman(sc, { isim: '', sapka: 'baret', sapkaRenk: '#ffc42e', sac: '#6d3b2a', ten: '#f0b78e', kapak: '#e09c7c', gomlek: '#f0702c', yaka: '#a94418', pantolon: '#33405f', kravat: null, ayak: 'spor', ayakRenk: '#2f8f7e', kirli: false });
  giydir(genc, { mont: ['#ee6f2a', '#b2481a', '#ffa25a'], eldiven: '#38a08c', eldivenK: '#1f6b61', canta: '#8a3b52', atki: '#4fc0c4', atkiK: '#2a8188', lamba: { p: [0, .715, .300], rx: -.18 }, bant: [.325, .310, [0, .665, -.045]] });
  // gövdeleri eğilebilir taşıyıcıya al: root yerel kalır, taşıyıcı dünyada döner
  for (const K of [reh, genc]) { K.tas = group(sc); K.tas.add(K.root); K.dur = d => { K.tas.position.set(...d.P); K.tas.rotation.set(0, 0, d.a); }; }
  // karanlıkta görünen gözler
  for (const K of [reh, genc]) { const g = K.kg = group(K.head); K.kgB = [-1, 1].map(s => { const e = group(g, [s * .098, .322, .285]); M(new THREE.CircleGeometry(.072, 32), toon({ color: '#ffffff', flat: 1, rim: 0, paint: 0, crease: false }), null, e); e.userData.b = M(new THREE.CircleGeometry(.024, 24), toon({ color: '#000000', flat: 1, rim: 0 }), [0, 0, .006], e); return e; }); g.visible = false; }
  // tükürük damlası: yüzeyde ilerleyen parlak damla + arkasında bıraktığı ıslak iz
  const su = toon({ color: '#58c4ee', emi: '#2f9fd8', emiK: .28, gloss: .9, paint: .04, rim: 1.4 }), dg = mesh(U(.03, sph(0, 0, 0, .040), cap([0, .0, 0], [0, .085, 0], .030, .004)), [-.06, -.06, -.06, .06, .11, .06], 40), yz = mesh(ell(0, 0, 0, .05, .05, .02), [-.06, -.06, -.03, .06, .06, .03], 20);
  const damla = M(dg, su, null, sc), iz = Array.from({ length: 12 }, () => M(yz, su, null, sc)); damla.visible = false;
  return { reh, genc, damla, iz };
}
// yüz yüzeyi: (x,y) için z (kafa uzayı)
export const yuzZ = (x, y) => { const f = (cy, cz, a, b, c) => { const q = 1 - (x / a) ** 2 - ((y - cy) / b) ** 2; return q > 0 ? cz + c * Math.sqrt(q) : -.05; }; return Math.max(f(.33, 0, .292, .29, .262), f(.20, .012, .268, .205, .245)) + .008; };
