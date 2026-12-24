// OYUNCULAR: hepsi Kahraman motorundan türetilir; üstüne kelepçe, sakal, cübbe, bant gibi parçalar eklenir.
import * as THREE from 'three';
import { toon, V3 } from '../../src/gfx.js';
import { sph, ell, box, cap, cyl, tor, U, sub, isect, rotd, mirX, mesh, detay } from '../../src/sdf.js';
import { M, cl, lerp, ss, INK, rnd, lathe, group, Tube, canvasTex, speck, rb } from '../../src/kit.js';
import { Kahraman, FACE, mixFace } from '../../src/kahraman.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;
export const DEMIR = () => toon({ color: '#5d6478', paint: .22, ps: 9, gloss: .38, desen: 'metal', ds: 3.2, dk: 1.1 });
export const ALTIN = () => toon({ color: '#f0b52e', paint: .14, ps: 6, gloss: .5, emi: '#5a3a00', emiK: .35 });

// ---- yüzler
const Y = (o, b = FACE.bored) => ({ ...b, ...o, mouth: { ...b.mouth, ...(o.mouth ?? {}) } });
export const YUZ = {
  sakin: Y({ lid: .30, browL: [.15, .15], browR: [.15, -.15 * -1], mouth: { w: 66, c: -.15 } }),
  kararli: Y({ lid: .30, low: .10, browL: [-.35, 1.0], browR: [-.35, 1.0], mouth: { w: 72, c: -.45 } }),
  ofkeli: Y({ lid: .22, low: .12, pup: 24, browL: [-.55, 1.7], browR: [-.55, 1.7], mouth: { w: 92, c: -.8, o: .26 }, dis: 1 }),
  uzgun: Y({ lid: .34, look: [0, .45], pup: 33, browL: [.5, -1.2], browR: [.5, -1.2], mouth: { w: 74, c: -1.2 } }),
  aglama: Y({ lid: .62, look: [0, .4], pup: 33, browL: [.45, -1.5], browR: [.45, -1.5], mouth: { w: 80, c: -1.4, o: .10 }, yas: .8 }),
  sok: Y({ lid: 0, pup: 17, browL: [1.2, -.5], browR: [1.2, -.5], mouth: { w: 46, c: 0, o: .42 } }),
  korku: Y({ lid: .02, pup: 13, browL: [1.0, -1.4], browR: [1.0, -1.4], mouth: { w: 96, c: 0, o: .24 }, dis: 1, sweat: .6 }),
  alay: Y({ lid: .36, browL: [.1, .7], browR: [.9, -.3], mouth: { w: 86, c: .9, s: .8 } }),
  kahkaha: Y({ lid: .86, browL: [.6, -.2], browR: [.6, -.2], mouth: { w: 104, c: .6, o: .55 }, dis: .0 }),
  tatmin: Y({ lid: .52, browL: [.2, -.1], browR: [.2, -.1], mouth: { w: 66, c: .55 } }),
  zor: Y({ lid: .58, low: .20, browL: [-.6, 1.6], browR: [-.6, 1.6], mouth: { w: 88, c: 0, o: .20 }, dis: 1, sweat: .4 }),
  baygin: Y({ lid: .97, browL: [.5, -.4], browR: [.2, -.2], mouth: { w: 58, c: -.2, o: .2 } }),
  bos: Y({ lid: .16, pup: 25, browL: [-.1, .35], browR: [-.1, .35], mouth: { w: 60, c: -.12 } }),
};
export { mixFace };

export function kelepce(par, mat, r = .078) { // y ekseni çevresinde demir bilezik: bant + perçin + kilit
  const g = group(par), w = .044, h = .056;
  M(lathe([[r, -h], [r + w * .75, -h], [r + w, -h * .72], [r + w, -h * .30], [r + w * .82, -h * .22], [r + w * .82, h * .22], [r + w, h * .30], [r + w, h * .72], [r + w * .75, h], [r, h], [r, -h]], 30), mat, null, g);
  const pr = new THREE.SphereGeometry(.0125, 8, 6), pm = toon({ color: '#9aa3b8', paint: .1, gloss: .4 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; for (const y of [-1, 1]) M(pr, pm, [C(a) * (r + w), y * h * .52, S(a) * (r + w)], g); }
  const k = group(g, [0, 0, r + w]); M(rb(.062, .070, .030, .008), toon({ color: '#3b4054', paint: .2, gloss: .3 }), [0, 0, .008], k); const an = M(new THREE.CylinderGeometry(.011, .011, .01, 10).rotateX(PI / 2), toon({ color: '#ffb545', emi: '#ff8a1a', emiK: .8 }), [0, .006, .026], k); M(rb(.008, .022, .008, .002), toon({ color: '#ffb545', emi: '#ff8a1a', emiK: .8 }), [0, -.010, .024], k);
  g.userData = { kilit: k, isik: an }; return g;
}
export class Oyuncu extends Kahraman {
  constructor(sc, ayar, det = .62) { detay(det); const tut = new THREE.Group(); sc.add(tut); super(tut, { kravat: null, isim: '', sapka: 'yok', ayak: 'spor', kirli: false, ...ayar }); detay(1); this.tut = tut; this.olcek = ayar.olcek ?? 1; Array.isArray(this.olcek) ? this.root.scale.set(...this.olcek) : this.root.scale.setScalar(this.olcek); this.kel = null; tut.visible = false; }
  kelepceli(r = .078, rk = .092) { this.kel = [0, 1].map(i => kelepce(this.cuff[i], DEMIR(), r)).concat([0, 1].map(i => { const k = kelepce(this.foot[i], DEMIR(), rk); k.position.set(0, .185, -.02); return k; })); return this; }
  tak(a = [1, 1, 1, 1]) { this.kel?.forEach((k, i) => { k.visible = !!a[i]; }); return this; }
  gizle() { this.tut.visible = false; }
  // tek çağrıda oyun: P poz, f yüz; düşme/uçma için tut:{p,r} dış dönüşüm
  oyna(P, f, tut) { this.tut.visible = true; this.tut.position.set(...(tut?.p ?? [0, 0, 0])); this.tut.rotation.set(...(tut?.r ?? [0, 0, 0]), 'YXZ'); this.pose(P); this.face(f ?? YUZ.sakin); this.tut.updateMatrixWorld(true); return this; }
  elDunya(i, o = [0, 0, 0]) { this.root.updateWorldMatrix(true, true); return this.hand[i].localToWorld(V3(...o)); }
  bilekDunya(i) { return this.cuff[i].localToWorld(V3()); }
}
const T = (ten, kapak) => ({ ten, kapak });
const forma = (no, c1, c2, serit) => (x, w, h) => { x.fillStyle = serit; x.fillRect(0, 210, w, 26); x.fillStyle = c2; x.globalAlpha = .9; x.fillRect(0, 236, w, 10); x.globalAlpha = 1; if (no) { x.font = '170px Anton'; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 14; x.strokeText(no, 256, 440); x.fillStyle = c1; x.fillText(no, 256, 440); } x.strokeStyle = 'rgba(20,20,40,.4)'; x.lineWidth = 5; for (const l of [[70, 520, 150, 570], [440, 540, 370, 580], [100, 470, 160, 505]]) { x.beginPath(); x.moveTo(l[0], l[1]); x.quadraticCurveTo((l[0] + l[2]) / 2, l[3], l[2], l[3]); x.stroke(); } };

export function kadro(sc) {
  const K = {};
  const sen = K.sen = new Oyuncu(sc, { ...T('#eeb48c', '#dc9a78'), sac: '#2c2638', kas: '#1f1a28', gomlek: '#c8cdd6', yaka: '#c8cdd6', kolRenk: '#eeb48c', pantolon: '#39415c', ayakRenk: '#8a5a3c', gogus: forma('412', '#e8553f', '#8b92a6', '#6d7690') }, .74).kelepceli();
  const kucuk = K.kucuk = new Oyuncu(sc, { ...T('#f1bb95', '#dfa07c'), sac: '#2c2638', kas: '#1f1a28', gomlek: '#a86f4c', yaka: '#8d5a3e', pantolon: '#4a4560', ayakRenk: '#7a5238', gogus: (x) => { x.fillStyle = '#c99a5e'; x.fillRect(150, 380, 120, 110); x.strokeStyle = INK; x.lineWidth = 6; x.setLineDash([16, 10]); x.strokeRect(150, 380, 120, 110); }, olcek: .68, kafa: 1.12 }, .5).kelepceli(.082, .096);
  const dev = K.dev = new Oyuncu(sc, { ...T('#d99a74', '#c4835f'), sacTip: 'kel', sac: '#7a3b22', kas: '#5a2a18', gomlek: '#8f2436', yaka: '#f0b52e', kolRenk: '#d99a74', pantolon: '#2a2438', ayakRenk: '#f0b52e', kirli: true, olcek: 1.62, govde: [1.42, 1.08, 1.30], kafa: .80, omuz: 1.12, kolK: 1.62, elK: 1.45, bacK: 1.30, gogus: (x, w, h) => { x.fillStyle = '#f0b52e'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); const c = 256, y = 330; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 42 : 100; x[i ? 'lineTo' : 'moveTo'](c + C(a) * r, y + S(a) * r); } x.closePath(); x.fill(); x.stroke(); x.fillStyle = INK; x.font = '64px Anton'; x.textAlign = 'center'; x.fillText('1', c, y + 26); } });
  { const h = dev.head; M(mesh(U(.03, cap([-.17, .10, .13], [0, .045, .225], .055, .07), cap([.17, .10, .13], [0, .045, .225], .055, .07), cap([-.17, .10, .13], [-.255, .24, .03], .05, .03), cap([.17, .10, .13], [.255, .24, .03], .05, .03)), [-.32, -.05, -.02, .32, .30, .32], 60), toon({ color: '#7a3b22', paint: .35, ps: 12, desen: 'ahsap', ds: 5 }), null, h);
    M(mesh(U(.02, ell(0, .60, -.02, .055, .10, .22), ell(0, .66, -.10, .045, .10, .16)), [-.1, .45, -.3, .1, .8, .24], 50), toon({ color: '#7a3b22', paint: .35, ps: 12, desen: 'ahsap', ds: 5 }), null, h);
    dev.bant = [0, 1].map(i => { const g = new THREE.Group(); dev.hand[i].add(g); return g; }); const bm = ALTIN(); dev.bantEl = [0, 1].map(i => { const g = new THREE.Group(); dev.cuff[i].add(g); for (let k = 0; k < 4; k++) { const q = M(new THREE.TorusGeometry(.074, .017, 8, 24).rotateX(PI / 2 + (k % 2 ? .12 : -.12)), bm, [0, -.045 + k * .026, 0], g); } return g; }); }
  const spr = K.spr = new Oyuncu(sc, { ...T('#c98a63', '#b27450'), sac: '#e8e4f0', kas: '#8d88a0', gomlek: '#38c172', yaka: '#38c172', kolRenk: '#c98a63', pantolon: '#1f2a44', ayakRenk: '#ff5a3c', olcek: [1.02, 1.14, 1.02], govde: [.86, 1, .86], kafa: [.94, .86, .94], kolK: .84, bacK: .86, gogus: forma('11', '#ffffff', '#ffffff', '#1f7a4a') });
  { M(mesh(sub(cyl(0, .47, 0, .312, .034, .02), cyl(0, .47, 0, .285, .1)), [-.36, .4, -.34, .36, .54, .34], 60), toon({ color: '#ff5a3c', paint: .15 }), null, spr.head).scale.set(1, 1, .93); }
  const cir = K.cir = new Oyuncu(sc, { ...T('#f3c3a0', '#e0a783'), sacTip: 'uzun', sac: '#e2b04a', kas: '#a97a28', gomlek: '#2f6fd0', yaka: '#ffffff', kolRenk: '#f3c3a0', pantolon: '#f3f1ea', ayakRenk: '#2f6fd0', olcek: 1.12, kolK: 1.12, gogus: forma('98', '#ffd24a', '#ffffff', '#1d4a94') });
  const uzn = K.uzn = new Oyuncu(sc, { ...T('#b9836a', '#a26c55'), sacTip: 'kel', sac: '#2a1f36', kas: '#2a1f36', gomlek: '#6a3fa0', yaka: '#4a2a78', pantolon: '#2b2340', ayakRenk: '#2b2340', olcek: [1.08, 1.58, 1.08], kafa: [.92, .60, .92], govde: [.92, 1, .92], kolK: .92, gogus: forma('', '#fff', '#c9a5ff', '#4a2a78') });
  const usta = K.usta = new Oyuncu(sc, { ...T('#e0a988', '#c98e70'), sacTip: 'kel', sac: '#efeae2', kas: '#f4f0e8', gomlek: '#8a5636', yaka: '#e2cfa4', pantolon: '#5a3a2a', ayakRenk: '#5b4330', olcek: .74, kafa: 1.06, gogus: (x, w, h) => { x.fillStyle = '#e2cfa4'; x.beginPath(); x.moveTo(170, 130); x.lineTo(256, 420); x.lineTo(342, 130); x.fill(); x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(150, 120); x.lineTo(270, 470); x.moveTo(362, 120); x.lineTo(256, 420); x.stroke(); } }, .66);
  { const hw = toon({ color: '#f1ede4', paint: .22, ps: 9, desen: 'ahsap', ds: 4, dk: .55, shade: '#e6dcff' }), h = usta.head; const sak = []; for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; sak.push(cap([u * .17, .13 - Math.abs(u) * .0, .20 - u * u * .08], [u * .09, -.20 - (1 - u * u) * .16 - (i % 2) * .03, .23 - u * u * .02], .062, .012)); }
    M(mesh(U(.035, ...sak, cap([-.235, .22, .08], [-.17, .10, .18], .035, .05), cap([.235, .22, .08], [.17, .10, .18], .035, .05)), [-.32, -.44, -.02, .32, .32, .36], 74), hw, null, h);
    M(mesh(mirX(U(.02, cap([.02, .188, .262], [.10, .165, .245], .030, .026), cap([.10, .165, .245], [.185, .05, .215], .024, .006))), [-.24, 0, .1, .24, .25, .34], 60), hw, null, h);
    const ro = toon({ color: '#8a5636', paint: .24, ps: 5, desen: 'kumas', ds: 1.8, dk: 1, side: THREE.DoubleSide }); usta.etek = M(lathe([[.235, .56], [.25, .46], [.262, .34], [.285, .20], [.315, .09], [.305, .085], [.27, .2]], 36), ro, null, usta.root); const ku = toon({ color: '#2f5f58', paint: .2, ps: 8, desen: 'kumas', ds: 3 }); usta.kusak = M(mesh(isect(ell(0, .03, .03, .275, .30, .250), box(0, .05, 0, .4, .052, .4, .01), .01), [-.32, -.04, -.28, .32, .13, .32], 60), ku, null, usta.torso); M(mesh(U(.01, box(.10, -.06, .275, .035, .13, .010, .01), sph(.10, .05, .272, .042)), [0, -.22, .2, .2, .12, .33], 36), ku, null, usta.torso);
    usta.serit = M(rb(.05, .10, .012, .004), ALTIN(), [-.10, .02, .285], usta.torso); usta.serit.rotation.z = .4; usta.serit.visible = false; }
  usta.kelepceli(); usta.tak([0, 0, 0, 0]);
  K.genc = new Oyuncu(sc, { ...T('#e0a988', '#c98e70'), sac: '#5a3a26', kas: '#4a2e1e', gomlek: '#8a5636', yaka: '#e2cfa4', pantolon: '#5a3a2a', ayakRenk: '#5b4330', gogus: (x) => { x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(150, 120); x.lineTo(270, 470); x.moveTo(362, 120); x.lineTo(256, 420); x.stroke(); } }, .5).kelepceli();
  const guv = (r) => new Oyuncu(sc, { ...T(...r), sapka: 'bekci', sapkaRenk: '#222b45', gomlek: '#33406a', yaka: '#2a3458', pantolon: '#1f2438', kravat: '#c43a3a', isim: 'GÜVENLİK', sac: '#3a2a22', olcek: 1.16 }, .5); K.g1 = guv(['#eeb68c', '#dd9a78']); K.g2 = guv(['#b77d5c', '#a06a4b']);
  const og = (s, g, sa, tip = 'normal') => new Oyuncu(sc, { ...T('#efb992', '#dba07c'), sac: s, gomlek: g, yaka: g, sacTip: tip, pantolon: '#3a4260', olcek: 1.0, gogus: forma('', '#fff', '#fff', 'rgba(255,255,255,.8)') }, .42); K.o1 = og('#7a4a2a', '#e08a3a'); K.o2 = og('#c0602a', '#3a8ac0', 0, 'uzun'); K.o3 = og('#3a2a3a', '#b8485e');
  for (const k in K) K[k].adi = k; return K;
}

// ---- köpek: küçük, uzun kulaklı, bir gözü sütlü
export class Kopek {
  constructor(sc) {
    detay(.7); const g = this.root = new THREE.Group(); sc.add(g); this.t = new THREE.Group(); g.add(this.t); const b = toon({ color: '#e6d6bd', paint: .22, ps: 9, desen: 'kumas', ds: 1.5, dk: .7 }), br = toon({ color: '#8a5a3a', paint: .24, ps: 9 }), k = toon({ color: INK, flat: .6, gloss: .3 }), w = toon({ color: '#fbf8ef', paint: .02, crease: false }), sut = toon({ color: '#b9cfe2', paint: .05, crease: false });
    M(mesh(U(.10, ell(0, .30, -.02, .115, .115, .20), ell(0, .32, .13, .10, .115, .10)), [-.17, .13, -.27, .17, .5, .28], 48), b, null, this.t); M(mesh(ell(.02, .365, -.06, .105, .062, .12), [-.12, .28, -.2, .15, .45, .08], 30), br, null, this.t);
    const H = this.head = group(this.t, [0, .40, .20]); M(mesh(U(.05, ell(0, .07, .02, .115, .105, .105), ell(0, .025, .12, .058, .048, .075)), [-.17, -.06, -.12, .17, .22, .23], 48), b, null, H); M(mesh(ell(.052, .095, .062, .062, .058, .062), [-.03, .02, -.02, .13, .17, .14], 26), br, null, H); M(mesh(ell(0, .055, .192, .022, .017, .016), [-.04, .03, .16, .04, .08, .22], 20), k, null, H);
    this.goz = [-1, 1].map(s => { const q = group(H, [s * .050, .095, .108]); M(new THREE.SphereGeometry(.027, 14, 10), s < 0 ? w : sut, null, q); if (s < 0) M(new THREE.SphereGeometry(.015, 12, 8), k, [0, 0, .016], q); else M(new THREE.SphereGeometry(.012, 12, 8), toon({ color: '#8fa9c4', flat: .5 }), [0, 0, .018], q); return q; });
    this.kul = [-1, 1].map(s => { const q = group(H, [s * .095, .14, .0]); M(mesh(cap([0, 0, 0], [s * .05, -.13, .02], .028, .042), [-.12, -.2, -.05, .12, .05, .08], 26), br, null, q); return q; });
    this.kuy = group(this.t, [0, .36, -.20]); M(mesh(cap([0, 0, 0], [0, .15, -.09], .028, .014), [-.05, -.05, -.14, .05, .2, .05], 24), b, null, this.kuy);
    const lg = mesh(U(.02, cap([0, 0, 0], [0, -.20, 0], .042, .030), ell(0, -.215, .018, .036, .026, .048)), [-.06, -.26, -.06, .06, .06, .09], 28); this.bac = [[-.07, .13], [.07, .13], [-.075, -.15], [.075, -.15]].map(([x, z]) => { const q = group(this.t, [x, .24, z]); M(lg, b, null, q); return q; });
    this.cek = M(mesh(ell(0, 0, 0, .020, .028, .018), [-.04, -.04, -.04, .04, .04, .04], 16), toon({ color: '#8a4a3a', paint: .4, ps: 40 }), [0, .0, .205], H); this.cek.visible = false; g.visible = false; detay(1);
  }
  // mod: ayakta | yuru | otur | yat
  oyna(t, { p = [0, 0, 0], yaw = 0, mod = 'ayakta', hiz = 9, bas = [0, 0, 0], kuy = 1, cek = false, sc = 1, r = [0, 0, 0] } = {}) {
    const g = this.root; g.visible = true; g.position.set(...p); g.rotation.set(r[0], yaw + r[1], r[2], 'YXZ'); g.scale.setScalar(sc); this.cek.visible = cek; const y = mod === 'yuru', ph = t * hiz; this.t.position.set(0, y ? Math.abs(S(ph)) * .03 : .004 * S(t * 3), 0); this.t.rotation.set(0, 0, 0);
    this.bac.forEach((q, i) => { q.rotation.set(y ? S(ph + (i === 0 || i === 3 ? 0 : PI)) * .7 : 0, 0, 0); }); this.head.rotation.set(bas[0], bas[1], bas[2]);
    if (mod === 'otur') { this.t.rotation.x = -.55; this.t.position.set(0, -.05, .02); this.bac[2].rotation.x = this.bac[3].rotation.x = -1.0; this.bac[0].rotation.x = this.bac[1].rotation.x = .55; this.head.rotation.x += .5; }
    if (mod === 'yat') { this.t.position.y = -.185; this.bac.forEach((q, i) => { q.rotation.x = i < 2 ? -1.45 : 1.3; }); }
    this.kuy.rotation.set(-.2, 0, S(t * 9 * kuy) * .5 * kuy); this.kul.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (y ? Math.abs(S(ph)) * .5 : .04 * S(t * 2 + i)); });
  }
  gizle() { this.root.visible = false; }
}
