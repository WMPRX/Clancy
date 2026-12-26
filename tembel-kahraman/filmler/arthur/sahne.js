// ORTAK SAHNE: setler, oyuncular, eşyalar, deniz ve ışıklar tek elden. Perde dosyaları yalnızca bunu kullanır.
import * as THREE from 'three';
import { yonetmen, E, mixv, kf, imp, spring, blink, lidB, shake, nz } from '../../src/yonetmen.js';
import { setLights, toon, G, V3 } from '../../src/gfx.js';
import { M, cl, lerp, ss, rnd, group, rb, canvasTex, INK, Inst, Tube, lathe } from '../../src/kit.js';
import { sph, cyl, U, mesh } from '../../src/sdf.js';
import { KADRO, yolcular, kisi, dur, yuru, otur, konus, FACE, mixFace } from './kisiler.js';
import { esyalar, yazi, duvarSaati } from './esya.js';
import { setler } from './setler.js';
import { Gok, Deniz, Gemi, carpathia, buzdagi, filika, dalga } from './gemi.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;
const PALET = {
  klinik: ['#6f7ba8', '#9fb0d0', '#5a6a94', .012, '#bfe6ff', .06, [1, 1, 1.02], '#bfe6ff'],
  amber: ['#75618c', '#b0906e', '#3a2a48', .014, '#ffcf8a', .08, [1.04, 1, .95], '#ffd9a0'],
  gun: ['#777da8', '#c2a480', '#b9c8dc', .004, '#ffcf8a', .1, [1.0, 1, 1.0], '#ffe6c0'],
  aksam: ['#7a5f94', '#e08f62', '#c97a78', .006, '#ffb07a', .12, [1.05, .99, .96], '#ffc08a'],
  geced: ['#5d5c9e', '#8794d8', '#1c2a66', .006, '#8fa6ff', .085, [1, 1, 1.02], '#a8bcff'],
  alarm: ['#5f4f86', '#8f7fb8', '#3a1f4a', .018, '#ff8a6a', .08, [1.06, .98, .98], '#ff9a7a'],
  buz: ['#54669e', '#7fa0d8', '#1a3468', .008, '#bfe6ff', .10, [.97, 1.0, 1.06], '#bfe6ff'],
  safakd: ['#857aa8', '#e0a884', '#d8a8a0', .006, '#ffcf8a', .12, [1.03, 1, .97], '#ffd9a0'],
  sisli: ['#8d95b4', '#c9b8b0', '#c3ced6', .030, '#ffe6c4', .10, [1.0, 1, 1.0], '#fff0d8'],
};
const L_ = (x, y, z, r, c, k) => ({ p: [x, y, z], r, c, k });
export const ISIK = {
  dogum: [L_(.2, 2.6, -.8, 5.5, '#e8fbff', .30), L_(-2, 1.8, .6, 5, '#ffe6c8', .22)], sokak: [], ofis: [L_(-.8, 2.4, .6, 6, '#ffd9a0', .55), L_(1.6, 2.2, -1.6, 4, '#ffc88a', .45)],
  restoran: [L_(0, 1.35, -.7, 3.6, '#ffb060', .60), L_(-1.1, 2.0, -3.5, 3.2, '#ffc88a', .55), L_(1.1, 2.0, -3.5, 3.2, '#ffc88a', .55), L_(0, 2.4, 1.4, 5, '#ffa0b0', .35)], ev: [L_(-1.0, 2.3, .4, 5, '#ffe2b0', .42), L_(1.4, 2.2, -1.8, 4, '#ffc88a', .35)],
  saatci: [L_(-1.0, 2.4, .7, 5, '#ffd9a0', .55), L_(1.2, 2.2, -1.2, 4, '#ffc88a', .40)], ranza: [L_(-.1, 2.1, -1.0, 3.8, '#ffb04a', .75), L_(1.4, 1.1, -1.7, 2.6, '#6fb0e0', .5)],
  kamara: [L_(.42, 1.35, -1.6, 2.8, '#ffb060', .55), L_(0, 2.5, -1.2, 5.5, '#ffd9a0', .40), L_(-2.2, 1.9, .2, 4, '#ffc88a', .30)], koridor: [0, 1, 2, 3].map(i => L_(0, 2.4, .3 - i * 2.8, 3.8, '#ffd9a0', .42)), altg: [0, 1, 2, 3].map(i => L_(0, 2.5, -1.0 - i * 3.2, 3.4, '#ff7a5a', .65)),
  guverte: [-7.5, -1.6, 1.6, 7.5].map(z => L_(-2.4, 2.3, z, 4.8, '#ffb866', .62)), guverteC: [], mutfak: [L_(0, 2.1, -1.0, 4.4, '#ffdf9a', .42), L_(-2, 1.8, .8, 4.5, '#cfe6ff', .25)],
  merdiven: [L_(-1.2, 2.3, .8, 4, '#ffc88a', .6), L_(1.2, 3.8, -2.1, 4, '#ffc88a', .6), L_(0, 4.4, -5, 5, '#ffd9a0', .5)], kicKapi: [L_(0, 2.6, .1, 4.2, '#ff9a5a', .62), L_(-1.2, 1.4, 1.6, 4, '#ffd0a0', .40)], kicGuverte: [L_(-2, 2.2, 5, 5, '#ffb866', .5), L_(2, 2.2, 5, 5, '#ffb866', .5)], iskele: [],
};
const HAVA = { dogum: 'klinik', sokak: 'gun', ofis: 'amber', restoran: 'amber', ev: 'amber', saatci: 'amber', ranza: 'sicak', kamara: 'amber', koridor: 'amber', altg: 'alarm', guverte: 'geced', guverteC: 'safakd', mutfak: 'sicak', merdiven: 'amber', kicKapi: 'alarm', kicGuverte: 'geced', iskele: 'gun', iskeleNY: 'gun' };

export async function sahne() {
  const Y = await yonetmen({ paletler: PALET, isikYonu: m => m === 'aksam' || m === 'safakd' ? [.62, .42, .55] : [.34, .74, .66] }), { sc, Q, wd, mood } = Y, D = group(sc), on = {};
  const tek = (ad, f) => { if (!on[ad]) on[ad] = f(); return on[ad]; }, var_ = ad => on[ad];
  const temizle = []; // sifirla() sonunda çağrılan gizleyiciler
  const KS = {}, k = ad => { if (!KS[ad]) { KS[ad] = KADRO[ad.replace(/_\d+$/, '')](D); KS[ad].root.visible = false; } return KS[ad]; }, L = setler(D), ES = esyalar(sc);
  const kalab = () => tek('kalab', () => yolcular(D, 44)), uzak = () => tek('uzak', () => yolcular(D, 90, 7, .20)), dz = () => tek('deniz', () => new Deniz(sc)), gk = () => tek('gok', () => new Gok(sc)), ti = () => tek('titanic', () => new Gemi(sc)), ca = () => tek('carp', () => carpathia(sc)), bd = () => tek('buz', () => buzdagi(sc)), fl = i => tek('fl' + i, () => filika(sc)), sal = () => tek('sal', () => salYap(D));
  // meşe parçası (kapı büyüklüğünde), +x uzun ekseni, üst yüz y=0
  const salYap = p => { const g = group(p), t = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#a8662f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { x.globalAlpha = .4; x.strokeStyle = i % 3 ? '#7a4420' : '#c98a4a'; x.lineWidth = 2 + 2 * rnd(i); const y = rnd(i * 3) * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + 26 * (rnd(i) - .5), w * .7, y - 26 * (rnd(i * 5) - .5), w, y + 14 * (rnd(i * 7) - .5)); x.stroke(); } x.globalAlpha = 1; x.strokeStyle = '#5a3018'; x.lineWidth = 12; x.strokeRect(46, 46, w - 92, h - 92); x.strokeStyle = '#d9a060'; x.lineWidth = 5; x.strokeRect(60, 60, w - 120, h - 120); for (const [a, b] of [[300, 180], [720, 330]]) { x.strokeStyle = '#6b3a1c'; x.lineWidth = 4; for (const r of [10, 22, 34]) { x.beginPath(); x.ellipse(a, b, r * 1.7, r, 0, 0, 7); x.stroke(); } } }); M(rb(2.1, .16, 1.05, .04), toon({ color: '#8a5228', paint: .3, ps: 4 }), [0, -.08, 0], g); const y = M(new THREE.PlaneGeometry(2.04, .99).rotateX(-PI / 2), toon({ color: '#ffffff', map: t, uvt: [1, 1, 0, 0], paint: .14, crease: false }), [0, .003, 0], g); for (let i = 0; i < 9; i++) { const o = M(new THREE.ConeGeometry(.05 + .05 * rnd(i), .22 + .30 * rnd(i * 3), 4).rotateZ(PI / 2), toon({ color: '#c98a4a', paint: .3 }), [-1.06 - .04 * rnd(i), -.08, -.44 + i * .11], g); o.rotation.x = rnd(i * 5) * 3; } const mt = toon({ color: '#d9a43a', gloss: .4, paint: .2 }); for (const x of [-.98, .98]) for (const z of [-.46, .46]) M(new THREE.SphereGeometry(.028, 12, 8), mt, [x, .01, z], g); return g; };
  // düğüm düğüm sis kümesi: beyaz, yumuşak tombul bulutlar
  const sisI = () => tek('sisI', () => { const o = new Inst(sc, mesh(U(.09, sph(0, 0, 0, .30), sph(.30, -.03, .05, .24), sph(-.30, -.04, -.03, .23), sph(.10, .17, .02, .22), sph(-.13, .14, .05, .20), sph(.52, -.10, 0, .16), sph(-.52, -.10, 0, .15)), [-.75, -.36, -.36, .75, .46, .38], 56), toon({ color: '#eef3f6', paint: .06, ps: 2, flat: .55, lift: [1.1, 1.1, 1.12], sis: .5, crease: false, idm: 2, rim: .3 }), 60); return o; });
  // ek eşyalar: uçan silindir şapka, konuşma balonu, plaka
  const ek = (ad, f) => { const g = tek('ek_' + ad, () => { const g = group(D); f(g); (on.eklr ??= []).push(g); return g; }); g.visible = true; if (g.parent !== D) D.add(g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0, 'YXZ'); g.scale.setScalar(1); return g; };
  temizle.push(() => { for (const g of on.eklr ?? []) g.visible = false; });
  const sapka = () => ek('sapka', g => { M(mesh(U(.02, cyl(0, .26, 0, .235, .26, .025, .07), cyl(0, .012, 0, .40, .018, .015)), [-.44, -.03, -.44, .44, .56, .44], 96), toon({ color: '#2a2238', paint: .14, gloss: .3 }), null, g); M(mesh(cyl(0, .085, 0, .238, .045, .01), [-.28, .02, -.28, .28, .15, .28], 72), toon({ color: '#a3243a', paint: .15 }), null, g); });
  const plaka = (ad, w, h, cizim, { px = 512, renk = '#5a3018', emi = null } = {}) => ek(ad, g => { M(rb(w + .06, h + .06, .04, .02), toon({ color: renk, paint: .3 }), [0, 0, 0], g); M(new THREE.PlaneGeometry(w, h), toon({ color: '#ffffff', map: canvasTex(px * 2, Math.round(px * 2 * h / w), cizim), uvt: [1, 1, 0, 0], paint: .06, crease: false, ...(emi ? { emi, emiK: .35 } : {}) }), [0, 0, .022], g); });
  // patlak kenarlı konuşma balonu
  const balon = (ad, metin, { w = 1.0, h = .55, renk = '#c93b34', zemin = '#fff6e4' } = {}) => ek(ad, g => { const sh = new THREE.Shape(), n = 28; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, r = i % 2 ? 1.34 : .98, x = C(a) * w * .60 * r, y = S(a) * h * .66 * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } M(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }), toon({ color: zemin, paint: .06, flat: .4 }), [0, 0, 0], g); M(new THREE.PlaneGeometry(w * 1.04, h * .76), toon({ color: '#ffffff', map: canvasTex(1024, Math.round(1024 * h * .76 / (w * 1.04)), (x, W, H) => { x.fillStyle = zemin; x.fillRect(0, 0, W, H); x.font = `${H}px Anton`; x.textBaseline = 'middle'; const m = x.measureText(metin), u = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent, q = Math.min(1, (W * .95 - 20) / m.width, (H * .94 - 20) / (u + d)); yazi(x, metin, W / 2, H / 2 + (u - d) / 2 * q, H * q, renk, { kon: 20 }); }), uvt: [1, 1, 0, 0], paint: 0, flat: .4, crease: false, idm: 2 }), [0, 0, .034], g); });
  const sekil = (ad, P, renk, d = .05) => ek(ad, g => { const sh = new THREE.Shape(); P.forEach(([a, b], i) => i ? sh.lineTo(a, b) : sh.moveTo(a, b)); M(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), toon({ color: renk, paint: .06, flat: .7 }), null, g); });
  const KALP = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * PI * 2; return [.0625 * 16 * S(a) ** 3, .0625 * (13 * C(a) - 5 * C(2 * a) - 2 * C(3 * a) - C(4 * a))]; }), ZH = [[-.5, .6], [.5, .6], [.5, .32], [-.08, -.32], [.5, -.32], [.5, -.6], [-.5, -.6], [-.5, -.32], [.08, .32], [-.5, .32]];
  // sıvı damlaları (çay, su): her karede boşaltılır
  const damla = new Inst(sc, new THREE.IcosahedronGeometry(1, 1), toon({ color: '#9a5a2a', paint: .1, gloss: .5 }), 90), su = new Inst(sc, new THREE.IcosahedronGeometry(1, 1), toon({ color: '#8fd0ee', paint: .1, gloss: .5, flat: .3 }), 220); Y.insts.push(damla, su);
  const T = id => { if (!Q[id]) throw new Error('satır yok: ' + id); return Q[id].a - .07; }; // çekim başı: satırdan bir nefes önce
  const N = D.children;
  const sifirla = () => { D.rotation.set(0, 0, 0); D.position.set(0, 0, 0); D.scale.setScalar(1); for (const q of Object.values(KS)) { q.root.visible = false; q.root.scale.setScalar(q === KS.cocuk ? .66 : 1); q.torso.scale.setScalar(1); q.cap.visible = true; q.head.scale.setScalar(q === KS.cocuk ? 1.22 : 1); } KS.arthur?.giy(); KS.arthur?.mat.pantolon.uniforms.uColor.value.set('#4a5a7a'); on.kalab?.visible(false); on.uzak?.visible(false); L.gizle(); ES.gizle(); on.deniz?.gizle(); on.gok?.goster(null); for (const a of ['titanic', 'carp']) if (on[a]) on[a].root.visible = false; for (const a of ['buz', 'sal', 'fl0', 'fl1', 'fl2', 'fl3', 'fl4', 'fl5']) if (on[a]) on[a].visible = false; if (on.sisI) { on.sisI.o.visible = false; } for (const f of temizle) f(); };
  // setin değişebilen parçaları her çekim başında ilk hâline döner (kareler sırasız üretilir)
  const kapilar0 = s => s.kapilar?.forEach(q => q.userData.ac(0)), VARS = {
    dogum: s => { s.araba.visible = true; s.araba.position.set(0, 0, 0); s.araba.rotation.y = 0; s.kapi1.userData.ac(0); s.kapi2.userData.ac(0); }, ofis: s => { s.damga.visible = false; s.kapi.userData.ac(0); }, ev: s => { s.kapi.userData.ac(0); s.saat.userData.kur(8, 0); }, restoran: s => s.alev.scale.set(1, 1, 1),
    kamara: s => { s.dosek.scale.set(1, 1, 1); s.yorgan.scale.set(1, 1, 1); s.lum.userData.cam.material.uniforms.uColor.value.set('#5f8fc4'); s.avize.rotation.set(0, 0, 0); s.lamba.position.set(.42, .75, -1.88); s.kapi.userData.ac(0); }, koridor: s => { kapilar0(s); s.demirAc(1); s.demir.visible = true; }, altg: s => s.lev.forEach(l => l.ac(1)),
    guverte: s => { kapilar0(s); s.pen.uniforms.uEmiK.value = .75; s.pen.uniforms.uColor.value.set('#ffd98a'); s.filika.forEach((f, i) => { f.visible = true; f.position.set(3.75, .55, i ? 3.2 : -3.2); f.rotation.set(0, PI / 2, 0); }); s.ipler([1, 1]); s.korkuluk.forEach(q => q.visible = true); }, guverteC: s => VARS.guverte(s), iskeleNY: s => VARS.iskele(s),
    mutfak: s => { s.kapi.userData.ac(0); s.catlak.visible = true; s.asili.forEach(q => q.rotation.set(0, 0, 0)); s.lamba.rotation.set(0, 0, 0); s.lamba.visible = true; s.lum.visible = true; }, kicKapi: s => { s.kapi.userData.ac(0); s.kapi.userData.kol.rotation.z = 0; s.levha.visible = true; s.levha.scale.setScalar(1); s.kapi.userData.me.position.z = .02; s.kapi.userData.me.rotation.z = 0; }, kicGuverte: s => { s.kapi.userData.me.rotation.set(0, 0, 0); s.kapi.userData.ac(0); },
    iskele: s => { s.direk.visible = s.tabela.visible = s.borda.visible = s.kopru.visible = true; s.direk.position.set(3.7, 0, -3.2); s.kapakAc(1); }, ranza: s => s.lamba.position.set(-.1, 2.28, -1.2),
  };
  // set aç: {mood, isik:[...], k: ışık çarpanı}
  const ac = (ad, o = {}) => { sifirla(); mood(o.mood ?? HAVA[ad] ?? 'sicak', o.mood2 ?? o.mood ?? HAVA[ad] ?? 'sicak', o.mu ?? 0); setLights([...(o.isik ?? (ISIK[ad] ?? [])).map(l => ({ ...l, k: l.k * (o.k ?? 1) })), ...(o.ek ?? [])]); if (!ad) return null; const s = L.al(ad); s.g.visible = true; VARS[ad]?.(s); return s; };
  // dışarı: gök + deniz (+ gemi)
  const dis = (t, { gok = 'gece', bulut = 0, donus = 0, deniz = {} } = {}) => { gk().goster(gok, t, { bulut, donus }); if (deniz) dz().goster(t, { renk: gok === 'gece' ? '#1b3f86' : '#3f86b4', ...deniz }); };
  const kirp = (t, s = 0) => { const p = 2.9 + .9 * rnd(s + 3), u = (t + s * 1.37) % p; return Math.max(blink(u, .4), rnd(Math.floor((t + s * 1.37) / p) + s) > .7 ? blink(u, .66) : 0); };
  const yz = (q, f, t = 0, s = 0) => q.face(lidB(f, kirp(t, s)));
  // eline ver: oyuncunun kök uzayında
  const ver = (ad, q, p, r = [0, 0, 0], s = 1) => { const o = ES.e[ad]; ES.koy(o, q.root, p, r, s); return o; }, koy = (ad, par, p, r = [0, 0, 0], s = 1) => { const o = ES.e[ad]; ES.koy(o, par ?? D, p, r, s); return o; };
  // kalabalığı kur: f(i) -> kisi seçenekleri ; n kişi
  const kala = (t, n, f, K = kalab()) => { K.visible(true); for (const q of K.k) q.o.count = n; for (let i = 0; i < n; i++) { const o = f(i); if (o) kisi(K, i, t, o); else K.set(i, { p: [0, -60, 0] }); } K.flush(); };
  // saat ellerde: kadran kameraya dönük
  const saatElde = (q, t, h, dk, { p = [.03, .84, .40], r = [-.25, 0, 0], s = 1.35, kapak = 1, o = {} } = {}) => { const c = ver('cepSaati', q, p, r, s); c.userData.kur(h, dk); c.userData.kapak(kapak); return c; };
  const sisKur = (n, f) => { const o = sisI(); o.o.visible = true; o.begin(); for (let i = 0; i < n; i++) { const [p, s, r] = f(i); o.add(p, [0, r ?? 0, 0], s); } o.end(); };
  const add = (a, sh, fn, o) => Y.add(a, sh, fn, o);
  // ekran ortası film adı, HUD ve etiket çizelgesi film.js'te
    // suda yüzen küçük buz parçası (temizlenir)
  const bd2 = i => { const g = buzdagi(sc, 3 + i * 5, [.55 + .3 * rnd(i), .38, .45]); temizle.push(() => { g.visible = false; }); return g; };
  return { ...Y, Y, sekil, KALP, ZH, bd2, damla, su, duvarSaati, Inst, Tube, lathe, add, D, k, L, ES, kalab, uzak, dz, gk, ti, ca, bd, fl, sal, sisKur, ek, sapka, plaka, balon, T, sifirla, temizle, ac, dis, kirp, yz, ver, koy, kala, saatElde, tek, THREE, S, C, PI, E, mixv, kf, imp, spring, blink, lidB, shake, nz, cl, lerp, ss, rnd, group, rb, M, canvasTex, toon, V3, G, INK, yazi, dur, yuru, otur, konus, FACE, mixFace, dalga, setLights, L_, ISIK };
}
