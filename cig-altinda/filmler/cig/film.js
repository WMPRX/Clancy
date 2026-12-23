// ÇIĞ ALTINDA — 85 sn, dikey. Fikir: seyirci de gömülenler gibi yönünü yanlış bilir. Kar altındaki çekimlerde kamera BAŞ AŞAĞI durur, bu yüzden
// karakterler düz görünür; ama kar kırıntıları ve tükürük gerçek yerçekimine uyar ve kadrajda "yukarı" akar. "Baş aşağı" cümlesinde kamera 180° döner.
import * as THREE from 'three';
import { yonetmen, E, mixv, kf, imp, spring, nz, blink, lidB, shake, COL } from '../../src/yonetmen.js';
import { setLights } from '../../src/gfx.js';
import { cl, lerp, ss, rnd } from '../../src/kit.js';
import { FACE, mixFace } from '../../src/kahraman.js';
import { makeCup, cupTex } from '../../src/dekor.js';
import { Dag, Kesit, GENC, REH, YUZEY, yer, yuk } from './dag.js';
import { kadro, yuzZ } from './kadro.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, yr = (d, p) => yer(d, [p[0], p[1] + .32, p[2]]); // yüz hizası: kafa mili 1.115

export default async function () {
  const Y = await yonetmen({
    paletler: { // [ortam, ana ışık, sis, sis yoğunluğu, demet, op, çarpan, kenar]
      firtina: ['#56679a', '#7f95c4', '#6d86b8', .034, '#fff', 0, [.98, 1, 1.04], '#dfeaff'], cigp: ['#54659a', '#8096c6', '#6279ae', .036, '#fff', 0, [.98, 1, 1.05], '#dfeaff'],
      zifir: ['#04050c', '#020308', '#010206', .10, '#fff', 0, [1, 1, 1], '#05070f'], derin: ['#38406a', '#4a5b8c', '#0a1030', .060, '#fff', 0, [1, 1, 1.03], '#8fb6ff'],
      kesit: ['#5b6ca2', '#8297c4', '#3a5596', .008, '#fff', 0, [1.02, 1.01, 1.02], '#cfe2ff'], safakk: ['#706c98', '#d99c68', '#d9a294', .012, '#fff', 0, [1.04, 1.0, .97], '#ffe2b4'],
    },
    isikYonu: m => m === 'derin' ? [-.35, -.55, .85] : m === 'kesit' ? [-.35, .65, .80] : m === 'safakk' ? [.45, .50, .62] : [-.35, .75, .60],
  });
  const { sc, Q, wd, DUR, mood, view, add, put, elde, lamp, soft, smoke, star, ring, mote, puffs, dust, steam, boom, debris, halka } = Y;
  Y.chips.o.geometry = new THREE.IcosahedronGeometry(.62, 0); const { reh, genc, damla, iz } = kadro(sc), dag = new Dag(sc), ks = new Kesit(sc), cay = makeCup(sc, cupTex('ÇAY', { zemin: '#e2404a', renk: '#fff4df', sus: '#ffd24a' }), { ic: 'sivi', sivi: '#a8431f', kapak: false });

  // ================= çapalar (ses.py ile AYNI) =================
  const K2 = wd('kanca', 'iki') - .06, K3 = wd('kanca', 'saniyeler') + .10, K4 = wd('kanca', 'metrelerce') - .05, G1 = Q.karanlik.a - .10, LAM = wd('karanlik', 'belliydi') - .02, G2 = Q.sikisti.a - .06, G3 = wd('sikisti', 'hareketsiz') - .06;
  const R1 = Q.rehber.a - .06, R1b = wd('rehber', 'kazmaya') - .06, R2 = wd('rehber', 'yaşlı') - .06, R3 = wd('rehber', 'ona') - .06, R4 = wd('rehber', 'ağzından') - .08, DAM = wd('rehber', 'bıraktı') + .10, F1 = Q.ofke.a - .06, F2 = Q.oksijen.a - .06, F3 = wd('oksijen', 'sen') - .06;
  const E1 = Q.esme.a - .06, E2 = wd('esme', 'deli') - .06, B1 = Q.sert.a - .06, B2 = wd('sert', 'parmakları') - .06, TOK = wd('sert', 'çarptı') + .10, B3 = wd('sert', 'nefes') - .10, B4 = wd('sert', 'biraz') - .06, S1 = Q.sakin.a - .10;
  const C1 = Q.cene.a - .10, C2 = wd('cene', 'sağ') - .06, C3 = wd('cene', 'hissedince') - .06, DON = wd('cene', 'hemen'), C4 = wd('cene', 'tam') - .06, Y1 = Q.yon.a - .10, Y2 = wd('yon', 'baş') - .10, Y3 = wd('yon', 'yön') - .06;
  const T1 = Q.ters.a - .06, T2 = wd('ters', 'toprağa') - .06, T3 = wd('ters', 'aşağıya') - .06, V1 = Q.yercekimi.a - .06, V2 = wd('yercekimi', 'yanılmaz') - .06, V3 = wd('yercekimi', 'tükürük') - .06, PLP = wd('yercekimi', 'aşağı') + .06, V4 = PLP - .22;
  const D1 = Q.delik.a - .06, D2 = wd('delik', 'hava') - .30, PAT = wd('delik', 'hava') + .04, D3 = wd('delik', 've') - .04, L1 = Q.ders.a - .10, L2 = wd('ders', 'daha') - .06, L3 = wd('ders', 'yerçekimini') - .06, GUM = Q.ders.b + .62;

  // ================= ortak parçalar =================
  const yumRenk = s => { ks.yumM.uniforms.uColor.value.set(s ? '#e9f0fd' : '#a9c3ea'); ks.yumM.uniforms.uTex.value.set(s ? .15 : .4, s ? .05 : .2, .9, .3); };
  const sifirla = () => { yumRenk(false); for (const K of [reh, genc]) { K.tas.visible = K.root.visible = false; K.kg.visible = false; K.cam.uniforms.uEmiK.value = 1; K.dur({ P: [0, 0, 0], a: 0 }); } dag.goster(false); ks.goster(false); damla.visible = cay.visible = dag.dal.visible = dag.agac.visible = dag.baston.visible = false; iz.forEach(o => o.visible = false); dag.bulut.begin(); dag.bulut.end(); ks.yum.begin(); ks.yum.end(); };
  const gor = (K, d) => { K.tas.visible = K.root.visible = true; if (d) K.dur(d); K.tas.updateMatrixWorld(true); };
  // gövde uzayında kurulan kamera: karakter kadrajda düz durur, dünya ters döner
  const gv = (d, p, l, fov, o = {}) => view(yr(d, p), yr(d, l), fov, { roll: -d.a + (o.eg ?? 0), ...o });
  const TERS = { P: [0, 0, 0], a: PI }; // ikisini birlikte ters gösteren kadraj
  const yuz = (K, a, b = a, u = 0, x = {}) => K.face({ ...mixFace(a, b, cl(u)), ...x });
  const PANIK = { lid: 0, look: [0, 0], pup: 20, browL: [.8, -.9], browR: [.8, -.9], mouth: { w: 62, o: .42, c: 0, s: 0 }, sweat: .1 }, KIZGIN = { lid: .20, look: [.3, 0], pup: 24, browL: [-.5, 1.5], browR: [-.5, 1.5], mouth: { w: 78, o: .30, c: 0, s: 0 } }, YORGUN = { lid: .34, look: [0, -.2], pup: 26, browL: [.4, -1.1], browR: [.4, -1.1], mouth: { w: 50, o: .5, c: 0, s: 0 }, sweat: .4 };
  const konus = (t, k = 1) => .10 + .62 * k * Math.abs(S(t * 15.3) * S(t * 6.1 + 1)) + .12 * Math.abs(S(t * 23));
  // kafa lambaları: alından ışık + karşı kardan seken dolgu
  const lambaL = (d, k = 1, c = '#ffd9a4') => [{ p: yr(d, [.05, 1.62, 1.05]), r: 2.8, c, k: 1.2 * k }, { p: yr(d, [-.35, .85, 1.35]), r: 2.4, c: '#9fb8f0', k: .34 * k }];
  const parla = (d, k = 1, r = .34) => lamp.add(yr(d, [0, 1.42, .34]), r, [1, .86, .55], .55 * k);
  // dünya yerçekimiyle dökülen kırıntı akışı (kadraj ters olduğu için "yukarı" gider)
  const kirinti = (t, p, n = 14, r = .3, v = 1) => { for (let i = 0; i < n; i++) { const u = (t * 1.5 * v + rnd(i * 3)) % 1; Y.chips.add([p[0] + (rnd(i) - .5) * r * 2, p[1] - .10 * u - 1.0 * u * u, p[2] + (rnd(i * 7) - .5) * r + .1 * u], [t * 6 + i, t * 5, i], [.018 + .024 * rnd(i), .016 + .02 * rnd(i * 9), .016 + .024 * rnd(i * 5)]); } };
  const buhar = (t, d, k = 1, f = 1) => { for (let i = 0; i < 8; i++) { const u = (t * f + i / 8) % 1; smoke.add(yr(d, [.02 * S(i * 3), .92 + .02 * S(i), .34 + u * .30]), .06 + u * .22, [.86, .93, 1], .12 * k * S(u * PI)); } };
  const tipi = (t, c, n = 150, R = [7, 5, 4], hz = 1, a = .9) => { for (let i = 0; i < n; i++) { const w = (k, s) => (((rnd(i * 3 + k) + t * s) % 1) + 1) % 1 - .5; mote.add([c[0] + w(0, .95 * hz) * R[0], c[1] + w(1, -.34 * hz * (1 + rnd(i))) * R[1], c[2] + w(2, .25 * hz) * R[2]], .028 + .055 * rnd(i * 9), [.94, .97, 1], a); } };
  const sis = (t, c, n = 12, a = .16, R = 9) => { for (let i = 0; i < n; i++) { const u = (t * .16 + rnd(i)) % 1; smoke.add([c[0] + (u - .5) * R, c[1] + (rnd(i * 3) - .3) * 2.2, c[2] - rnd(i * 5) * 6], 2.2 + 2 * rnd(i * 7), [.80, .87, .98], a * S(u * PI)); } };
  // damla: yol u=0 çene ortası -> 1 sağ yanak -> 1.6 şakak (rehberin kafa uzayı)
  const YOL = u => { const p = kf(u, [0, [.0, .070], 'lin'], [.35, [-.055, .100], 'lin'], [1, [-.180, .205], 'lin'], [1.6, [-.262, .330], 'lin']); return [p[0], p[1], yuzZ(p[0], p[1])]; };
  const damlaKoy = (u, s = 1, izli = true) => { s *= .72; reh.tas.updateMatrixWorld(true); const H = reh.head, w = q => H.localToWorld(H.position.clone().set(...q)), a = YOL(u), b = YOL(Math.max(0, u - .05)), e = YOL(u + .05), p = w([a[0], a[1], a[2] + .012]), d = w(e).sub(w(b)); damla.visible = true; damla.position.copy(p); damla.rotation.set(0, 0, Math.atan2(d.y, d.x) + PI / 2, 'YXZ'); damla.scale.setScalar(s); iz.forEach((o, i) => { const q = u * (i + .3) / 12; o.visible = izli && u > .06; if (!o.visible) return; const c = YOL(q); o.position.copy(w([c[0], c[1], c[2] - .004])); H.getWorldQuaternion(o.quaternion); o.scale.setScalar(.16 + .12 * rnd(i) + .10 * q / Math.max(u, .1)); }); return p; };
  // sıkışmış durma: kollar kısa, gövde karda
  const sikis = (K, d, t, o = {}) => { const s = o.s ?? 0; K.pose({ hand: [{ p: [-.33 + .01 * S(t * 31) * s, .78, .30], e: [-.3, .2, .2], l: .20 }, { p: [.33 + .01 * S(t * 27) * s, .74, .30], e: [-.3, -.2, -.2], l: .20 }], head: [0, 0, 0], sq: .010 * S(t * 2.2), ...o }); gor(K, d); };
  // kazı: eller sırayla başın üstüne uzanır
  const kazi = (d, t, h = 9, o = {}) => { const a = S(t * h), b = S(t * h + PI), el = (s, q) => ({ p: [s * (.17 + .05 * q), 1.86 + .13 * q, .24 + .05 * S(t * h * 2)], e: [.35 - .5 * q, 0, s * -.25], l: .50, pole: [s, -.2, .2] }); genc.pose({ hand: [el(-1, a), el(1, b)], head: [-.24 + .03 * S(t * h * 2), .06 * a, .05 * a], roll: .04 * a, sq: .02 * S(t * h * 2), hipX: .02 * a, ...o }); gor(genc, d); };
  const cephe = (d, t, n = 20, yy = 1.76) => { ks.yum.begin(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, p = yr(d, [C(a) * .30 * (.5 + .7 * rnd(i)), yy + .10 * rnd(i * 3) + .02 * S(t * 18 + i), .10 + S(a) * .24]); ks.yum.add(p, [i, i * 2, i * 3], .35 + .45 * rnd(i * 5)); } ks.yum.end(); };

  // ================= 1. DIŞARISI: ÇIĞ =================
  const YER1 = [[-.62, 0, .1], [.62, 0, .45]], zem = p => [p[0], yuk(p[0], p[2]) - .02, p[2]];
  const yuru = (K, p, t, k, o = {}) => { const a = S(t * 7 + k * 2), y = i => Math.max(0, (i ? 1 : -1) * C(t * 7 + k * 2)) * .10; K.root.visible = K.tas.visible = true; K.pose({ pos: zem(p), hand: [{ p: [-.34, .52 + .05 * a, .20 - .10 * a], e: [PI, 0, .2] }, { p: [.34, .52 - .05 * a, .20 + .10 * a], e: [PI, 0, -.2] }], feet: [{ p: [-.115, y(0), .02 + .13 * a] }, { p: [.115, y(1), .02 - .13 * a] }], lean: .16, head: [-.05, 0, .04 * a], hipY: .45 + .015 * Math.abs(a), ...o }); K.tas.updateMatrixWorld(true); };
  add(0, [0, 1, -4, 11], (t, lt) => {
    sifirla(); dag.goster(true); mood('firtina'); setLights([{ p: [0, 2.2, 2.6], r: 5, c: '#ffe2b8', k: .35 }]); const z = kf(lt, [0, -27], [.5, -24], [K2, -14, 'in']);
    dag.cig(t, z, 6.5); boom(t, .02, [-2, 9.5, -31], 12, 6, 3.4); yuz(reh, FACE.bored, FACE.bored, 0, { look: [0, .1] }); yuz(genc, { ...FACE.bored, lid: .25 }); yuru(reh, YER1[0], t, 0); yuru(genc, YER1[1], t, 1.3);
    tipi(t, [0, 1.6, 1.5]); sis(t, [0, 1.2, -3]);
    return view(kf(lt, [0, [1.6, 6.4, -12]], [K2 * .8, [.15, 1.55, 5.0], 'io'], [K2, [.12, 1.50, 4.8]]), kf(lt, [0, [-.8, 8.0, -30]], [K2 * .8, [0, 1.35, 0], 'io'], [K2, [0, 1.35, 0]]), kf(lt, [0, 50], [K2 * .8, 40]), { t, sh: shake(t, .04, .10, 1.2), roll: .05 * S(lt * 2) });
  }, { ad: 'cig kopar', lines: lt => .55 * (1 - ss(.9, 1.5, lt)) });
  add(K2, [0, .6, 0, 4], (t, lt) => {
    sifirla(); dag.goster(true); mood('cigp'); setLights([{ p: [.2, 1.9, 2.4], r: 4, c: '#ffe0b4', k: .5 }]); const d = K3 - K2, k = ss(.28, .42, lt); dag.cig(t, kf(lt, [0, -12], [d, -5.2, 'in']), 7);
    yuz(reh, lidB(FACE.bored, blink(lt, .5)), FACE.bored, 0, { look: [.7 * k, 0] }); yuz(genc, { ...FACE.bored, lid: .2 }, PANIK, k, { look: [-.5 * k, 0] });
    yuru(reh, YER1[0], t * .6, 0, { head: [0, .15, .02] }); genc.pose({ pos: zem(YER1[1]), hand: [{ p: mixv([-.34, .55, .2], [-.24, 1.08, .34], k), e: [.1, .3, .2] }, { p: mixv([.34, .55, .2], [.26, 1.06, .34], k), e: [.1, -.3, -.2] }], head: [0, -.35 * k * (1 - ss(.7, .85, lt)), .05 * S(t * 40) * k], sq: .05 * imp(lt, .32, 7) }); gor(genc);
    tipi(t, [0, 1.6, 1.5]); return view([.10, 1.50, 3.7 - lt * .25], [0, 1.22, .1], 37, { t, sh: [S(t * 61) * .010 * (1 + lt * 2), C(t * 53) * .010 * (1 + lt * 2), 0] });
  }, { ad: 'fark eder' });
  add(K3, [0, 1, -1, 6], (t, lt) => {
    sifirla(); dag.goster(true); mood('cigp'); setLights([{ p: [0, 2, 2.6], r: 4, c: '#dfeaff', k: .4 }]); const d = K4 - K3; dag.cig(t, kf(lt, [0, -4.4], [d, 2.6, 'in']), 6.5, 17); yuz(reh, lidB(FACE.bored, blink(lt, .3)), FACE.bored, 0, { look: [0, .1] }); yuz(genc, PANIK, PANIK, 0, { mouth: { w: 78, o: 1.0, c: 0, s: 0 }, look: [0, -.1] });
    yuru(reh, YER1[0], t * .5, 0, { head: [0, 0, .02] }); genc.pose({ pos: zem([.62 + .2 * lt, 0, .45 + lt * .9]), hand: [{ p: [-.46, 1.42 + .1 * S(t * 24), .1], e: [0, 0, .4], l: .33 }, { p: [.46, 1.42 + .1 * S(t * 24 + 2), .1], e: [0, 0, -.4], l: .27 }], feet: [{ p: [-.12, .1 * Math.max(0, S(t * 16)), .1] }, { p: [.12, .1 * Math.max(0, -S(t * 16)), .1] }] }); gor(genc);
    for (let i = 0; i < 16; i++) smoke.add([(rnd(i) - .5) * 5, .3 + 3 * rnd(i * 3), 1.4 + rnd(i * 5)], 2.2 * ss(d * .55, d, lt) + .2, [.86, .92, 1], .9 * ss(d * .55, d * .95, lt)); tipi(t, [0, 1.6, 1.5], 120);
    return view([.05, 1.15, 4.3 - lt * .2], [0, 1.35, 0], 44, { t, sh: [S(t * 67) * .03, C(t * 59) * .03, 0], roll: -.05 });
  }, { ad: 'yutar', lines: () => .4 });
  add(K4, [0, 4, 0, 5], (t, lt) => { // yüzeyde tek baston; kamera kesit boyunca metrelerce iner ve karanlığa girer
    sifirla(); ks.goster(true, 4, true); const d = G1 - K4, u = kf(lt, [0, 0], [.45, .03], [d - .12, 1, 'io']); mood('kesit', 'zifir', ss(.55, 1, u)); put(dag.baston, [.35, YUZEY + .02, -.2], .4, 0, -.30 + .05 * Math.exp(-lt * 4) * S(lt * 22)); setLights([{ p: [0, lerp(6, 2.4, u), 2.2], r: 4.5, c: '#dfeaff', k: .7 * (1 - ss(.55, .98, u)) }]);
    boom(t, K4 - .15, [.35, YUZEY, .1], 10, 1.4, .5); tipi(t, [0, 6, 1.5], 110, [6, 3, 4], .7, .8 * (1 - u)); const y = lerp(5.35, 1.7, u);
    return view([.75, y + .10, 3.6], [.75, y, 0], 40, { t });
  }, { ad: 'metrelerce' });

  // ================= 2. KARIN ALTI (kamera ters, kimse bilmiyor) =================
  const gozler = (K, k, bl, bak, sc = 1) => { K.kg.visible = k > 0; K.kgB.forEach(e => { e.scale.set(sc, sc * Math.max(.05, 1 - bl) * k, 1); e.userData.b.position.set(bak[0] * .038, -bak[1] * .038, .006); }); };
  add(G1, [0, 2, 0, 3], (t, lt) => { // zifiri karanlık: önce yalnız gözler, sonra lambalar
    sifirla(); ks.goster(true, 0); const on = t < LAM ? 0 : t < LAM + .10 ? 1 : t < LAM + .17 ? .15 : 1, l2 = t < LAM + .34 ? 0 : t < LAM + .42 ? 1 : t < LAM + .48 ? .2 : 1; mood('zifir', 'derin', Math.max(on * .7, l2)); setLights([...lambaL(REH, on), ...lambaL(GENC[0], l2)]); reh.cam.uniforms.uEmiK.value = on; genc.cam.uniforms.uEmiK.value = l2; if (on > .5) parla(REH); if (l2 > .5) parla(GENC[0]);
    const a = ss(.55, .62, lt), bk = [kf(lt, [.7, 0], [.9, .8], [1.3, .8], [1.5, -.8]), 0]; const ust = kf(t, [LAM + .5, 0], [LAM + .7, 1], [LAM + 1.1, 1], [LAM + 1.3, -1]);
    sikis(reh, REH, t, { head: [-.12 * ust, .05 * S(t), 0] }); sikis(genc, GENC[0], t, { s: 1, head: [-.2 * ust, .12 * S(t * 3), 0] }); yuz(reh, lidB(FACE.bored, blink(t, LAM + .95)), FACE.bored, 0, { look: [0, -.8 * ust] }); yuz(genc, PANIK, PANIK, 0, { look: [0, -.9 * ust] });
    if (on < .3) gozler(reh, 1, Math.max(.5, blink(lt, 1.15)), [0, 0]); if (l2 < .3) gozler(genc, a, Math.max(blink(lt, .85), blink(lt, 1.08)), bk, 1.12);
    return view([-.12, 2.28, 4.2 - lt * .05], [-.12, 2.28, 0], 40, { t, roll: PI });
  }, { ad: 'zifiri' });
  add(G2, [0, 2, 0, 3], (t, lt) => { // ikili: genç kıpırdamaya çalışır, rehber çalışmaz
    sifirla(); ks.goster(true, 0); mood('derin'); setLights([...lambaL(REH), ...lambaL(GENC[0])]); parla(REH); parla(GENC[0]); const w = ss(.2, .4, lt) * Math.abs(S(lt * 2.4)); sikis(reh, REH, t, { head: [0, -.12, .02] }); sikis(genc, GENC[0], t, { s: 3, roll: .10 * S(t * 16) * w, head: [.05, .2 * S(t * 11) * w, .10 * S(t * 16 + 1) * w], sq: .03 * S(t * 19) * w });
    yuz(reh, lidB(FACE.bored, blink(lt, .9)), FACE.bored, 0, { look: [-.7, 0] }); yuz(genc, PANIK, { ...PANIK, lid: .3, mouth: { w: 90, o: 0, c: -.8, s: 0 } }, w); kirinti(t, yr(GENC[0], [0, 1.3, .3]), 10, .35);
    return view([-.12, 2.26, 4.2 - lt * .12], [-.12, 2.28, 0], 40, { t, roll: PI });
  }, { ad: 'ikisi de' });
  add(G3, [-.6, 2, 0, 2.4], (t, lt) => { // rehberin yüzüne tek kar tanesi konar; umurunda değil
    sifirla(); ks.goster(true, 0); mood('derin'); setLights(lambaL(REH, 1.1)); parla(REH); sikis(reh, REH, t, { head: [.02, .04 * S(t * .9), .03] }); yuz(reh, lidB(FACE.bored, Math.max(blink(lt, .55), blink(lt, 1.35))), { ...FACE.bored, browR: [.9, -.1] }, ss(.9, 1.1, lt), { look: [kf(lt, [.7, 0], [.85, -.8], [1.3, -.8], [1.45, 0]), .05] }); buhar(t, REH, .6, .5); kirinti(t, yr(REH, [0, 1.2, .3]), 6, .4, .6);
    return gv(REH, [.10, 1.13, 2.05 - lt * .06], [0, .95, 0], 38, { t, ap: .008, f: 1.75 });
  }, { ad: 'sikisip' });
  add(R1, [.6, 2, 0, 2.4], (t, lt) => { // panik: gözler etrafı tarar, soluk soluğa
    sifirla(); ks.goster(true, 0); mood('derin'); setLights(lambaL(GENC[0], 1.1, '#ffd29a')); parla(GENC[0]); const b = kf(lt, [.2, 0], [.32, -1], [.62, -1], [.74, 1], [1.05, 1], [1.17, 0]); sikis(genc, GENC[0], t, { s: 2, head: [-.04, .32 * b, .05 * S(t * 22)] }); yuz(genc, PANIK, PANIK, 0, { look: [.8 * b, -.1], sweat: .1 + .22 * lt, mouth: { w: 60, o: .34 + .18 * S(t * 13), c: 0, s: 0 } }); buhar(t, GENC[0], 1, 1.5); kirinti(t, yr(GENC[0], [0, 1.2, .3]), 8, .4);
    return gv(GENC[0], [-.12, 1.12, 2.15 - lt * .10], [0, .97, 0], 38, { t, ap: .008, f: 1.85, sh: [S(t * 43) * .004, C(t * 37) * .004, 0] });
  }, { ad: 'panik' });
  add(R1b, [.6, 2, 0, 2.4], (t, lt) => { // elleri kaldırır, kollarını sıvar
    sifirla(); ks.goster(true, 0); mood('derin'); setLights(lambaL(GENC[0], 1.1, '#ffd29a')); parla(GENC[0]); const u = kf(lt, [0, 0], [.35, 1, 'back']), a = S(t * 15) * ss(.4, .5, lt); genc.pose({ hand: [{ p: mixv([-.33, .78, .3], [-.27, 1.12, .40], u), e: [.1, .3, .2 + .25 * a], l: .27 }, { p: mixv([.33, .74, .3], [.27, 1.12, .40], u), e: [.1, -.3, -.2 + .25 * a], l: .27 }], head: [-.16 * u, 0, .04 * a], sq: .03 * u }); gor(genc, GENC[0]); yuz(genc, PANIK, { ...KIZGIN, look: [0, -.8], mouth: { w: 70, o: 0, c: -.6, s: 0 }, sweat: .45 }, ss(.3, .45, lt)); buhar(t, GENC[0], .8, 1.5); kirinti(t, yr(GENC[0], [0, 1.4, .3]), 12, .4);
    return gv(GENC[0], [.2, 1.00, 2.55 - lt * .12], [0, 1.03, 0], 40, { t });
  }, { ad: 'kazmaya hazir' });
  add(R2, [-.6, 2, 0, 2.4], (t, lt) => { // rehber fısıldar
    sifirla(); ks.goster(true, 0); mood('derin'); setLights(lambaL(REH, 1.05)); parla(REH); const f = wd('rehber', 'fısıl') - R2, k = ss(f - .1, f + .15, lt), h = ss(.45, .8, lt); reh.pose({ hand: [{ p: [-.33, .76, .30], e: [-.3, .2, .2], l: .2 }, { p: mixv([.33, .74, .3], [.20, .86, .44], h), e: [.1, -.5, .5], l: .24 }], head: [.04, -.24 * k, .05], sq: .01 * S(t * 2) }); gor(reh, REH); yuz(reh, lidB(FACE.bored, blink(lt, .3)), { ...FACE.bored, look: [-.7, 0], mouth: { w: 30, o: .06 + .16 * Math.abs(S(t * 12) * S(t * 5)), c: 0, s: 0 } }, k); buhar(t, REH, .9 * k, 1);
    return gv(REH, [.18, 1.10, 2.00 - lt * .08], [.02, .95, 0], 38, { t, ap: .010, f: 1.7 });
  }, { ad: 'fisildar' });
  add(R3, [0, 2, 0, 3], (t, lt) => { // "dur": tek el kalkar, genç donar
    sifirla(); ks.goster(true, 0); mood('derin'); setLights([...lambaL(REH), ...lambaL(GENC[0])]); parla(REH); parla(GENC[0]); const du = wd('rehber', 'durma') - R3, k = kf(lt, [du - .15, 0], [du + .08, 1, 'back']), a = S(t * 14) * (1 - ss(du, du + .1, lt)); reh.pose({ hand: [{ p: mixv([-.30, .78, .3], [-.46, 1.16, .40], k), e: [.1, .1, .15], l: .30 }, { p: [.33, .74, .3], e: [-.3, -.2, -.2], l: .2 }], head: [0, -.30, .03] }); gor(reh, REH); genc.pose({ hand: [{ p: [-.30, 1.66 + .10 * a, .30], e: [.2, 0, .2], l: .42 }, { p: [.30, 1.66 - .10 * a, .30], e: [.2, 0, -.2], l: .42 }], head: [-.1, .35 * ss(du, du + .15, lt), .03 * a] }); gor(genc, GENC[0]);
    yuz(reh, FACE.bored, FACE.bored, 0, { look: [-.8, 0] }); yuz(genc, { ...KIZGIN, look: [0, -.8] }, { ...PANIK, mouth: { w: 34, o: .12, c: 0, s: 0 } }, ss(du, du + .12, lt), { look: [.8 * ss(du, du + .1, lt), -.8 * (1 - ss(du, du + .1, lt))] }); kirinti(t, yr(GENC[0], [0, 1.5, .3]), 12 * (lt < du + .3 ? 1 : 0), .35);
    return view([-.12, 2.26, 4.2 - lt * .10], [-.12, 2.28, 0], 40, { t, roll: PI });
  }, { ad: 'dur' });
  add(R4, [-.8, 2, 0, 1.8], (t, lt) => { // damla belirir ve bırakılır; müzik susar
    sifirla(); ks.goster(true, 0); mood('derin'); setLights([...lambaL(REH, 1.1), { p: yr(REH, [.3, .8, .9]), r: 1.4, c: '#ffffff', k: .35 }]); const u = kf(t, [DAM - 1.0, 0], [DAM - .1, .82], [DAM, 1, 'back']); sikis(reh, REH, t, { head: [.02, 0, .02], sq: 0 }); yuz(reh, FACE.bored, FACE.bored, 0, { look: [0, .7 * ss(.3, .5, lt)], lid: .46, mouth: { w: 34, o: .10 + .05 * u, c: 0, s: 0 } }); if (t > DAM - 1.0) { damlaKoy(.0, .25 + .85 * u + .10 * imp(t, DAM, 6) * S(t * 40), false); star.add([damla.position.x, damla.position.y, damla.position.z + .06], .30 * imp(t, DAM, 4), [.8, .97, 1], imp(t, DAM, 4), .4); }
    return gv(REH, [.10 - lt * .02, 1.00, 1.42 - lt * .08], [0, .885, .2], 34, { t, ap: .008, f: 1.10 });
  }, { ad: 'damla' });
  add(F1, [.6, 2, 0, 2.2], (t, lt) => { // genç öfkelenir
    sifirla(); ks.goster(true, 0); mood('derin'); setLights(lambaL(GENC[0], 1.15, '#ffb98a')); parla(GENC[0]); const k = ss(.35, .65, lt); sikis(genc, GENC[0], t, { s: 3 * k, head: [.05, .28, .03 + .03 * S(t * 34) * k], sq: .03 * k * S(t * 25) * .5 }); yuz(genc, { ...PANIK, lid: .45, pup: 26, browL: [.6, 0], browR: [.6, 0], mouth: { w: 50, o: 0, c: -.4, s: 0 } }, { ...KIZGIN, mouth: { w: 86, o: 0, c: -1.2, s: 0 } }, k, { look: [.85, .1] }); buhar(t, GENC[0], 1.3 * k, 1.8);
    return gv(GENC[0], [.06, 1.12, 1.80 - lt * .10], [.02, .98, 0], 38, { t, ap: .010, f: 1.5 });
  }, { ad: 'ofke' });
  add(F2, [0, 2, 0, 3], (t, lt) => { // bağırır; önde damlalı rehber
    sifirla(); ks.goster(true, 0); mood('derin'); setLights([...lambaL(REH, .95), ...lambaL(GENC[0], 1.05, '#ffc08e')]); parla(REH); parla(GENC[0]); const o = konus(t); genc.pose({ hand: [{ p: [-.34, .92 + .05 * S(t * 9), .36], e: [.3, .3, .3], l: .24 }, { p: [.36, 1.0 + .08 * S(t * 11), .42], e: [.6, -.4, -.4], l: .26 }], head: [-.05, .34, .05 * S(t * 12)], sq: .03 * o }); gor(genc, GENC[0]); sikis(reh, REH, t, { head: [0, -.10, .02] }); yuz(genc, KIZGIN, KIZGIN, 0, { look: [.85, 0], mouth: { w: 82, o: o * 1.25, c: 0, s: 0 } }); yuz(reh, lidB(FACE.bored, blink(lt, .6)), FACE.bored, 0, { look: [0, .5] }); damlaKoy(.06 + .03 * S(t * 3), 1); buhar(t, GENC[0], 1.2, 1.6);
    return view([-.12, 2.26, 4.1 - lt * .12], [-.12, 2.28, 0], 40, { t, roll: PI, sh: [S(t * 47) * .005 * o, C(t * 39) * .005 * o, 0] });
  }, { ad: 'oksijen' });
  add(F3, [.6, 2, 0, 2.2], (t, lt) => {
    sifirla(); ks.goster(true, 0); mood('derin'); setLights(lambaL(GENC[0], 1.2, '#ffb07e')); parla(GENC[0]); const o = konus(t, 1.15), u = kf(lt, [0, .3], [.2, 1, 'back']); genc.pose({ hand: [{ p: [-.34, .80, .34], e: [-.2, .2, .2], l: .22 }, { p: [.30, lerp(.9, 1.02, u) + .04 * S(t * 16), .52], e: [.5, -.6, -.2], l: .27 }], head: [-.04 + .05 * S(t * 15) * o, .20, .05 * S(t * 10)], sq: .05 * o, lean: .10 }); gor(genc, GENC[0]); yuz(genc, KIZGIN, KIZGIN, 0, { look: [.6, 0], browL: [-.6, 1.7], browR: [.1, 1.4], mouth: { w: 92, o: o * 1.5, c: 0, s: 0 }, sweat: .5 }); buhar(t, GENC[0], 1.5, 1.8);
    return gv(GENC[0], [.05, 1.08, 1.72 - lt * .16], [.03, .97, 0], 40, { t, ap: .006, f: 1.4, sh: [S(t * 51) * .008 * o, C(t * 44) * .008 * o, 0] });
  }, { ad: 'sacmaliyorsun' });
  add(E1, [.6, 2, 0, 2.6], (t, lt) => { // "yukarı"ya bakar ve başlar
    sifirla(); ks.goster(true, 1); mood('derin'); const d = GENC[1], k = ss(.45, .6, lt); setLights([...lambaL(d, 1.15, '#ffd29a'), { p: yr(d, [0, 1.9, .7]), r: 1.6, c: '#ffd9a4', k: .5 }]); parla(d); kazi(d, t, 13 * 1, { head: [-.30, 0, .04 * S(t * 13)] }); yuz(genc, { ...KIZGIN, look: [0, -1] }, { ...KIZGIN, look: [0, -.9], mouth: { w: 80, o: .34, c: 0, s: 0 }, sweat: .3 }, k); cephe(d, t); if (lt > .2) kirinti(t, yr(d, [0, 1.75, .3]), 40, .42, 1.3); debris(t, E1 + .35, yr(d, [0, 1.75, .3]), 26, 1.6);
    return gv(d, [-.10, .92, 2.75 - lt * .10], [0, 1.26, 0], 42, { t, sh: [S(t * 26) * .006, C(t * 26) * .006, 0] });
  }, { ad: 'yukari sandigi' });
  add(E2, [.6, 1.6, 0, 2.6], (t, lt) => { // deli gibi: kadrajda kırıntılar yukarı düşer
    sifirla(); ks.goster(true, 1); mood('derin'); const d = { P: [.68, 2.68 - .20 * lt / (B1 - E2), 0], a: PI - .04 }; setLights([...lambaL(d, 1.1, '#ffd29a'), { p: yr(d, [0, 1.95, .7]), r: 1.8, c: '#ffd9a4', k: .7 }]); kazi(d, t, 21); yuz(genc, PANIK, PANIK, 0, { look: [0, -.9], browL: [-.3, 1.0], browR: [-.3, 1.0], sweat: .2 + .3 * ((lt * 1.2) % 1), mouth: { w: 74, o: .55 + .2 * S(t * 21), c: 0, s: 0 } }); cephe(d, t * 2, 20, 1.78); kirinti(t, yr(d, [0, 1.80, .35]), 60, .5, 1.9); for (let i = 0; i < 5; i++) debris(t, E2 + i * .28, yr(d, [0, 1.8, .3]), 14, 1.9, i * 9);
    for (let i = 0; i < 8; i++) { const u = (t * 2.4 + i / 8) % 1; smoke.add(yr(d, [(rnd(i) - .5) * .7, 1.7 + u * .4, .45]), .2 + .4 * u, [.86, .93, 1], .30 * S(u * PI)); }
    return gv(d, [.28, 1.02, 2.15 - lt * .08], [0, 1.42, .05], 44, { t, roll: -d.a + .10, sh: [S(t * 42) * .012, C(t * 42) * .012, 0] });
  }, { ad: 'deli gibi', lines: () => .35 });
  add(B1, [.6, 1.2, 0, 2.8], (t, lt) => { // tünel uzamış; rehber sağda sakin
    sifirla(); ks.goster(true, 2); mood('derin'); const d = { P: [.68, 2.24 - .11 * lt, 0], a: PI + .03 }; setLights([...lambaL(d, 1.0, '#ffd29a'), ...lambaL(REH, .9)]); parla(REH, .8); kazi(d, t, 19); sikis(reh, REH, t, { head: [0, -.2, .02] }); yuz(genc, PANIK, PANIK, 0, { look: [0, -.9] }); yuz(reh, lidB(FACE.bored, blink(lt, .4)), FACE.bored, 0, { look: [-.6, -.5] }); damlaKoy(.12, 1); kirinti(t, yr(d, [0, 1.75, .3]), 40, .45, 1.6);
    return view([-.10, 1.55, 4.5 - lt * .2], [-.10, 1.48, 0], 41, { t, roll: PI });
  }, { ad: 'tunel' });
  const TD = { P: [.68, 2.05, 0], a: PI + .03 };
  add(B2, [.6, .5, 0, 1.8], (t, lt) => { // TOK: parmaklar sert tabakaya çarpar
    sifirla(); ks.goster(true, 2); mood('derin'); const d = TD, vur = t < TOK ? S(lt * 17) : 0, k = kf(t, [TOK - .14, 0], [TOK, 1, 'in'], [TOK + .10, .55, 'out'], [TOK + .35, .8]); setLights([{ p: yr(d, [.1, 1.25, .9]), r: 2.2, c: '#ffd29a', k: 1.15 }, { p: yr(d, [-.4, 1.9, .7]), r: 1.5, c: '#ffe6c0', k: .7 }]); const tt = t > TOK ? .02 * S(t * 70) * Math.exp(-(t - TOK) * 5) : 0, el = (s, q) => ({ p: [s * .17 + tt, 1.78 + .07 * q * (1 - k) + .13 * k, .24], e: [.2, 0, s * -.2], l: .50, pole: [s, -.2, .2] }); genc.pose({ hand: [el(-1, vur), el(1, -vur)], head: [-.28, 0, .03] }); gor(genc, d); yuz(genc, PANIK, { ...PANIK, pup: 16, mouth: { w: 90, o: 0, c: -1, s: .4 } }, ss(TOK, TOK + .06, t), { look: [0, -1] });
    kirinti(t, yr(d, [0, 1.62, .3]), t < TOK ? 40 : 8, .4, 1.6); halka(t, TOK, yr(d, [0, 1.74, .34]), .1, .55, 12, .13, [1, .9, .7]); star.add(yr(d, [0, 1.74, .42]), .7 * imp(t, TOK, 6), [1, .9, .6], imp(t, TOK, 6), .3); debris(t, TOK, yr(d, [0, 1.66, .3]), 20, 1.3, 3, .04);
    return gv(d, [.16, 1.20, 1.78 - lt * .05], [0, 1.33, .1], 47, { t, sh: shake(t, TOK, .04, 9) });
  }, { ad: 'sert tabaka' });
  add(B3, [.6, 1, 0, 2.2], (t, lt) => { // nefesi daralır
    sifirla(); ks.goster(true, 2); mood('derin'); const n = S(t * 6.5); setLights([...lambaL(TD, .8 - .12 * lt / 2, '#ffc89a')]); parla(TD, .7); genc.pose({ hand: [{ p: [-.10, .72, .36], e: [.2, .5, .6], l: .22 }, { p: [.36, 1.50, .26], e: [.2, 0, -.3], l: .34 }], head: [-.06 + .05 * n, .08 * S(t * 1.3), .10], sq: .035 * n, lean: .04 * n }); gor(genc, TD); yuz(genc, lidB(YORGUN, blink(lt, .5) * .9), YORGUN, 0, { mouth: { w: 56, o: .42 + .30 * n, c: 0, s: 0 }, look: [.1 * S(t * 2), -.3] }); buhar(t, TD, 1.5, 1.05);
    return gv(TD, [-.10, 1.12, 1.95 - lt * .10], [0, .98, 0], 40, { t, ap: .010, f: 1.65 });
  }, { ad: 'nefes' });
  add(B4, [0, 1.6, 0, 3], (t, lt) => { // hava azalır: lamba titrer
    sifirla(); ks.goster(true, 2); const ti = .72 + .28 * (S(t * 31) * S(t * 17) > -.2 ? 1 : .2); mood('derin', 'zifir', .28 + .12 * (1 - ti)); setLights([...lambaL(TD, .8 * ti, '#ffb98a'), ...lambaL(REH, .7)]); parla(REH, .7); parla(TD, .6 * ti); genc.cam.uniforms.uEmiK.value = ti; const n = S(t * 7.5); genc.pose({ hand: [{ p: [-.33, 1.52, .26], e: [.2, 0, .3], l: .34 }, { p: [.16, .74, .36], e: [.2, -.5, -.6], l: .22 }], head: [.10 + .06 * n, .1, .14], sq: .03 * n }); gor(genc, TD); sikis(reh, REH, t, { head: [0, -.10, .02] }); yuz(genc, YORGUN, YORGUN, 0, { lid: .46, mouth: { w: 58, o: .5 + .3 * n, c: 0, s: 0 } }); yuz(reh, lidB(FACE.bored, blink(lt, .7)), FACE.bored, 0, { look: [-.5, -.3] }); damlaKoy(.16, 1); buhar(t, TD, 1.3, 1.2);
    return view([-.10, 1.62, 4.15 - lt * .10], [-.10, 1.58, 0], 41, { t, roll: PI });
  }, { ad: 'zorlasir' });
  add(S1, [-.8, 2, 0, 2.2], (t, lt) => { // sakin: sessizlik
    sifirla(); ks.goster(true, 2); mood('derin'); setLights(lambaL(REH, 1.15)); parla(REH); const e = ss(1.0, 1.25, lt) * (1 - ss(1.95, 2.15, lt)); sikis(reh, REH, t, { head: [-.04 * e, .05 * S(t * .8), .03], sq: .016 * S(t * 1.7) }); yuz(reh, lidB(FACE.bored, Math.max(blink(lt, .45), e)), { ...FACE.closed, mouth: { w: 60, o: 0, c: .5, s: 0 } }, e * .6); damlaKoy(.20 + .02 * S(t * 2), 1); buhar(t, REH, .5, .4);
    return gv(REH, [.05, 1.12, 1.98 - lt * .09], [0, .96, 0], 37, { t, ap: .010, f: 1.68 });
  }, { ad: 'sakin' });
  add(C1, [-.8, 2, 0, 1.8], (t, lt) => { // damla çeneden yola çıkar
    sifirla(); ks.goster(true, 2); mood('derin'); setLights([...lambaL(REH, 1.1), { p: yr(REH, [-.3, .8, .9]), r: 1.4, c: '#ffffff', k: .4 }]); const u = kf(lt, [.15, .10], [C2 - C1, .52]); sikis(reh, REH, t, { head: [.01, 0, .02], sq: 0 }); yuz(reh, { ...FACE.bored, lid: .42 }, FACE.bored, 0, { look: [-.35 * ss(.3, .8, lt), .75] }); damlaKoy(u, 1.05 + .05 * S(t * 9)); star.add([damla.position.x + .02, damla.position.y, damla.position.z + .05], .12, [.9, 1, 1], .5 + .3 * S(t * 6), t);
    return gv(REH, [-.10, .92, 1.05 - lt * .04], [-.06, .825, .2], 33, { t, ap: .007, f: .78 });
  }, { ad: 'ceneden' });
  add(C2, [-.8, 2, 0, 1.8], (t, lt) => { // sağ yanağa süzülür, gözler izler
    sifirla(); ks.goster(true, 2); mood('derin'); setLights([...lambaL(REH, 1.1), { p: yr(REH, [-.4, .9, .9]), r: 1.4, c: '#ffffff', k: .4 }]); const d = C3 - C2, u = kf(lt, [0, .52], [d, 1.04]); sikis(reh, REH, t, { head: [.01, .10, .02], sq: 0 }); yuz(reh, { ...FACE.bored, lid: .36 }, FACE.bored, 0, { look: [-.75 - .15 * lt / d, .55 - .35 * lt / d] }); damlaKoy(u, 1.05 + .05 * S(t * 9)); star.add([damla.position.x + .02, damla.position.y, damla.position.z + .05], .12, [.9, 1, 1], .5 + .3 * S(t * 6), t);
    return gv(REH, [-.34 + lt * .04, 1.02, 1.22 - lt * .05], [-.06, .93, .15], 36, { t, ap: .007, f: .98 });
  }, { ad: 'sag yanaga' });
  add(C3, [-.8, 2, 0, 2.2], (t, lt) => { // anlar ve başını çevirir
    sifirla(); ks.goster(true, 2); mood('derin'); setLights([...lambaL(REH, 1.1), { p: yr(REH, [.9, .6, .8]), r: 1.8, c: '#bfe0ff', k: .5 * ss(DON, DON + .2, t) }]); parla(REH, .8); const a = ss(.12, .24, lt), k = kf(t, [DON, 0], [DON + .16, 1.1, 'out'], [DON + .32, 1]); reh.pose({ hand: [{ p: [-.33, .78, .30], e: [-.3, .2, .2], l: .2 }, { p: [.33, .74, .3], e: [-.3, -.2, -.2], l: .2 }], head: [.22 * k, .62 * k, -.24 * k], sq: .03 * imp(lt, .14, 8) }); gor(reh, REH); yuz(reh, mixFace({ ...FACE.bored, look: [-.8, .2] }, { ...FACE.bored, lid: .18, look: [-.3, 0], browR: [1, -.2], browL: [.6, 0] }, a), { ...FACE.sly, look: [.75, .5], lid: .34 }, ss(DON - .05, DON + .1, t)); damlaKoy(1.04 + .05 * lt, 1);
    return gv(REH, [.12 + .1 * k, 1.10, 1.95 - lt * .06], [.04 * k, .94, 0], 38, { t, ap: .008, f: 1.65 });
  }, { ad: 'hisseder' });
  add(C4, [-.6, 2.4, 0, 3], (t, lt) => { // tam tersi yön: damlanın tersini işaret eder
    sifirla(); ks.goster(true, 2); mood('derin'); const k = kf(lt, [.08, 0], [.38, 1, 'back']); setLights([...lambaL(REH, 1.0), { p: yr(REH, [1.1, .5, .8]), r: 2.4, c: '#bfe0ff', k: .7 * k }, ...lambaL(TD, .6)]); parla(REH, .8); reh.pose({ hand: [{ p: [-.33, .78, .30], e: [-.3, .2, .2], l: .2 }, { p: mixv([.30, .76, .34], [.60, .62, .40], k), g: 'fist', e: [.35, 1.0, 0], l: .27 }], head: [.18, .58, -.20] }); gor(reh, REH); yuz(reh, { ...FACE.smug, look: [.75, .5] }); damlaKoy(1.12, 1); genc.pose({ hand: [{ p: [-.2, 1.35, .3], e: [.2, 0, .3], l: .3 }, { p: [.2, 1.35, .3], e: [.2, 0, -.3], l: .3 }], head: [.12, .1, .1] }); gor(genc, TD); yuz(genc, YORGUN);
    // yön okları: damla nereye akıyorsa aşağı orası
    for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; star.add(yr(REH, [.70 + .55 * u, .20 - .62 * u, .46]), .20, [.6, .95, 1], .9 * S(u * PI) * k, t * 2); }
    return gv(REH, [.12, .92, 2.75 - lt * .08], [.16, .86, 0], 42, { t });
  }, { ad: 'tam tersi' });

  // ================= 3. GERÇEK: KAMERA DÖNER =================
  const kesitL = () => [{ p: yr(REH, [0, 1.2, 1.3]), r: 2.4, c: '#ffd9a4', k: .75 }, { p: yr(TD, [0, 1.1, 1.3]), r: 2.4, c: '#ffd29a', k: .75 }, { p: [.7, .2, 1.4], r: 2.6, c: '#ffd0a0', k: .5 }];
  const donus = (t, d = TD) => { kazi(d, t, 15); sikis(reh, REH, t, { head: [.10, .42, -.12] }); yuz(genc, PANIK, PANIK, 0, { look: [0, -.9], browL: [-.3, 1], browR: [-.3, 1] }); yuz(reh, lidB(FACE.bored, blink(t, Y2 + 1.6)), FACE.bored, 0, { look: [.4, .1] }); damlaKoy(1.1, 1); kirinti(t, yr(d, [0, 1.70, .3]), 40, .45, 1.6); };
  const levha = (k, l, p, r, s) => { l.visible = k > .01; l.position.set(...p); l.rotation.z = r; l.scale.setScalar(Math.max(.01, s)); };
  add(Y1, [0, 2, 0, 5], (t, lt) => { // hâlâ ters: "yukarı" levhası gencin inandığı yönü gösterir
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights(kesitL()); donus(t); parla(REH, .8); const s = kf(lt, [.55, 0], [.80, 1, 'back']); levha(s, ks.yon, [-.35, .98, .50], PI + .05, s); tipi(t, [0, 6.2, .5], 60, [8, 2, 3], .5, .7); if (lt < .05) return view([-.05, 1.6, 4.3], [-.05, 1.6, 0], 40, { t, roll: PI });
    return view([-.05, 1.62 - lt * .02, 4.35 + lt * .06], [-.05, 1.55, 0], 41, { t, roll: PI });
  }, { ad: 'ters kesit' });
  add(Y2, [0, 2, 0, 6], (t, lt) => { // dünya döner: baş aşağı oldukları görünür
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights(kesitL()); donus(t); parla(REH, .8); const d = Math.min(1.75, Y3 - Y2 - .15), u = kf(lt, [.12, 0], [d, 1.015, 'io'], [d + .2, 1]), pu = ss(0, 1, u); levha(1, ks.yon, [-.35, .98, .50], PI + .05, 1); tipi(t, [0, 6.2, .5], 90, [9, 2.4, 3], .5, .8);
    return view([lerp(-.05, 0, pu), lerp(1.6, 1.86, pu), lerp(4.45, 5.55, pu)], [lerp(-.05, 0, pu), lerp(1.55, 1.86, pu), 0], lerp(41, 43, pu), { t, roll: PI * (1 - u) });
  }, { ad: 'kamera doner' });
  add(Y3, [0, 2, 0, 6], (t, lt) => { // levha da gerçeği öğrenir
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights(kesitL()); donus(t); parla(REH, .8); const q = wd('yon', 'tamamen') - Y3, r = kf(lt, [q, 0], [q + .28, 1, 'in']), s2 = kf(lt, [q + .28, 0], [q + .52, 1, 'back']), P = [-.35, .98, .50]; levha(1 - r, ks.yon, P, PI + .05 + r * 9, 1 - r); levha(s2, ks.yon2, P, .04, s2); tipi(t, [0, 6.2, .5], 90, [9, 2.4, 3], .5, .8); halka(t, Y3 + q + .28, P, .1, .6, 12, .12);
    return view([0, 1.86 - lt * .04, 5.55 - lt * .12], [0, 1.86 - lt * .06, 0], 43, { t });
  }, { ad: 'yon duygusu' });
  add(T1, [.5, 1.4, 0, 3], (t, lt) => { // genç gerçekte tepetaklak toprağa kazıyor
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights([...kesitL()]); kazi(TD, t, 19); yuz(genc, PANIK, PANIK, 0, { look: [0, -.9], browL: [-.3, 1], browR: [-.3, 1], sweat: .3, mouth: { w: 70, o: .4 + .2 * S(t * 19), c: 0, s: 0 } }); parla(TD, .7); kirinti(t, yr(TD, [0, 1.6, .3]), 40, .45, 1.6); levha(1, ks.yon2, [-.35, .98, .50], .04, 1); ks.solucan(t, .35 * ss(.9, 1.1, lt) , [-.8, .6]);
    return view([.42 + lt * .03, 1.05, 3.25 - lt * .12], [.42, .92, 0], 41, { t });
  }, { ad: 'topraga' });
  add(T2, [.7, .2, 0, 2], (t, lt) => { // solucan çıkar, seyreder
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights([{ p: [.5, .7, 1.2], r: 2.4, c: '#ffd9a4', k: 1.0 }, { p: [1.5, .5, 1.1], r: 1.8, c: '#ffe8cc', k: .5 }]); kazi(TD, t, 21); yuz(genc, PANIK, PANIK, 0, { look: [0, -.9] }); kirinti(t, yr(TD, [0, 1.6, .3]), 40, .4, 1.8); debris(t, T2 + .2, [.68, .05, .3], 16, 1.5, 2, .05); debris(t, T2 + .8, [.68, .05, .3], 16, 1.5, 5, .05); const u = kf(lt, [.12, .2], [.42, 1.05, 'back'], [.6, 1]); ks.solucan(t, u, [-.95, .35 * S(t * 21) * .6 + .2], blink(lt, .75));
    return view([.95, .42, 1.95 - lt * .06], [.88, .24, 0], 40, { t });
  }, { ad: 'solucan' });
  add(T3, [.7, .2, 0, 2], (t, lt) => { // göz göze
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights([{ p: [.5, .7, 1.2], r: 2.4, c: '#ffd9a4', k: 1.0 }, { p: [1.4, .5, 1.1], r: 1.8, c: '#ffe8cc', k: .5 }]); const k = ss(.55, .68, lt); kazi(TD, t * (1 - k) + (T3 + .6) * k, 21, k > 0 ? { head: [-.20, -.45 * k, .06] } : {}); yuz(genc, { ...PANIK, look: [0, -.9] }, { ...FACE.wide, look: [-.9, -.5], mouth: { w: 34, o: .12, c: 0, s: 0 } }, k); if (k < 1) kirinti(t, yr(TD, [0, 1.6, .3]), 30, .4, 1.8); ks.solucan(t, 1, [lerp(-.9, -.75, k), .5], Math.max(blink(lt, .95), blink(lt, 1.18)));
    return view([.90, .55, 2.12 - lt * .10], [.80, .46, 0], 41, { t });
  }, { ad: 'goz goze' });
  // yerçekimi: damla şakaktan kopar ve gerçekten düşer
  const KOP = V2 + .10, dus = t => Math.max(0, t - KOP);
  add(V1, [-.6, 2, 0, 2.4], (t, lt) => {
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights([{ p: [-.6, 2.2, 1.5], r: 2.6, c: '#ffd9a4', k: 1.0 }, { p: [-1.6, 1.4, 1.2], r: 2, c: '#9fc4ff', k: .5 }]); parla(REH, .8); sikis(reh, REH, t, { head: [0, .06, 0] }); yuz(reh, lidB(FACE.bored, blink(lt, .8)), { ...FACE.bored, look: [-.7, -.3] }, ss(1.0, 1.2, lt)); damlaKoy(1.12 + .42 * ss(.2, V2 - V1, lt), 1.05);
    return view([-.98 + lt * .03, 2.02, 2.15 - lt * .06], [-1.0, 2.06, 0], 38, { t, ap: .006, f: 1.8 });
  }, { ad: 'bas asagi rehber' });
  const DP = [-.98, 1.80, .42]; // damlanın koptuğu nokta (dünya)
  add(V2, [-.4, 1, 0, 2.6], (t, lt) => { // ağır çekim düşüş, kamera takip eder
    sifirla(); ks.goster(true, 2, true); mood('kesit'); const d = V3 - V2, y = kf(lt, [.08, 1.86], [.30, 1.80], [d, 1.0, 'in']); setLights([{ p: [-.7, y + .3, 1.3], r: 2.2, c: '#e6f2ff', k: .7 }, { p: [-.8, 2.2, 1.4], r: 2, c: '#ffd9a4', k: .7 }]); sikis(reh, REH, t); yuz(reh, FACE.bored, FACE.bored, 0, { look: [-.6, -.9] }); put(damla, [DP[0], y, DP[2]], 0, 0, 0, 1.25 + .08 * S(t * 18)); star.add([DP[0] + .03, y + .02, DP[2] + .1], .22, [.9, 1, 1], .6, t * 2); for (let i = 1; i < 6; i++) soft.add([DP[0], y + i * .09, DP[2]], .07, [.6, .9, 1], .35 * (1 - i / 6) * ss(.25, .5, lt));
    return view([DP[0] + .02, y + .06, 1.75], [DP[0] + .02, y + .02, 0], 36, { t, ap: .010, f: 1.35 });
  }, { ad: 'kopar' });
  add(V3, [0, .8, 0, 3.4], (t, lt) => { // geniş: iki yöndeki çaba ve düşen damla
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights(kesitL()); const d = V4 - V3, y = kf(lt, [0, 1.35], [d, .28, 'in']); kazi(TD, t, 6, { head: [-.1, .5, .05] }); sikis(reh, REH, t); yuz(reh, FACE.bored, FACE.bored, 0, { look: [-.5, -.8] }); yuz(genc, { ...FACE.wide, look: [.8, 0] }); put(damla, [-.98, y, .46], 0, 0, 0, 1.6); for (let i = 1; i < 9; i++) soft.add([-.98, y + i * .10, .44], .10, [.6, .9, 1], .40 * (1 - i / 9)); star.add([-.96, y + .03, .55], .3, [.9, 1, 1], .7, t * 2); ks.solucan(t, .9, [-.9, .4]); levha(1, ks.yon2, [-.38, .62, .46], .04, 1);
    return view([-.10, 1.30, 3.80 - lt * .1], [-.10, 1.22, 0], 41, { t });
  }, { ad: 'damla duser' });
  add(V4, [-.9, .1, 0, 1.6], (t, lt) => { // plip: solucanın yanına
    sifirla(); ks.goster(true, 2, true); mood('kesit'); setLights([{ p: [-.8, .8, 1.2], r: 2.2, c: '#ffe6c8', k: 1.0 }, { p: [0, .6, 1.0], r: 1.6, c: '#9fc4ff', k: .4 }]); ks.sol.position.x = -.60; const u = lt - .22, y = kf(t, [PLP - .22, .75], [PLP, .06, 'in']); if (t < PLP) put(damla, [-.98, y, .40], 0, 0, 0, 1.25); else { put(damla, [-.98, .045, .40], 0, 0, 0, 1); damla.scale.set(1.7 + 1.5 * E.out(cl(u / .15)), .5, 1.6); debris(t, PLP, [-.98, .06, .4], 12, 1.1, 4, .035); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = cl(u / .45); soft.add([-.98 + C(a) * .34 * q, .06 + 1.5 * q * (1 - q) * .55, .4 + S(a) * .2 * q], .06, [.7, .95, 1], .9 * (1 - q)); } halka(t, PLP, [-.98, .08, .42], .06, .34, 10, .06, [.8, .95, 1]); }
    ks.solucan(t, lerp(1, .82, imp(t, PLP, 3)), t < PLP + .30 ? [-.8, t < PLP ? .9 : -.4] : [kf(t, [PLP + .5, -.8], [PLP + .65, 0]), kf(t, [PLP + .5, -.4], [PLP + .65, 0])], Math.max(blink(t, PLP + .02), blink(t, PLP + .78))); const r = view([-.76, .30, 1.72 - lt * .05], [-.76, .16, 0], 36, { t, ap: .006, f: 1.35, sh: shake(t, PLP, .010, 10) }); return r;
  }, { ad: 'plip' });

  // ================= 4. KURTULUŞ =================
  add(D1, [-1.1, 3.4, 0, 3.2], (t, lt) => { // rehber dönmüş, tek eliyle sakin sakin yüzeye kazar; kar inceldikçe ışık artar
    sifirla(); ks.goster(true, 3, true); mood('kesit'); const u = lt / (D2 - D1), d = { P: [-1.22, 2.10 + .16 * u, .05], a: 0 }, h = 7, a = S(t * h); setLights([{ p: [-1.22, 4.7, 1.1], r: 2.2, c: '#dff2ff', k: .5 + .5 * u }, ...lambaL(d, .8), { p: [.2, 2.2, 1.3], r: 2, c: '#ffd29a', k: .6 }]); reh.pose({ hand: [{ p: [-.18, 1.90 + .13 * a, .22], e: [.2, 0, .2], l: .50, pole: [-1, -.2, .2] }, { p: [.30, .62, .30], e: [-.4, -.2, -.2], l: .24 }], head: [-.22, .05 * a, .03], sq: .012 * S(t * h), feet: [{ p: [-.14, .06 * Math.max(0, a), .05] }, { p: [.14, .06 * Math.max(0, -a), .05] }] }); gor(reh, d); yuz(reh, lidB(FACE.bored, blink(lt, .9)), FACE.smug, .5, { look: [0, -.8] }); kirinti(t, [-1.32, 4.02 + .15 * u, .35], 34, .35, 1.0); parla(d, .6);
    const g2 = { P: [-.22, 1.70 + .06 * u, .05], a: 0 }; genc.pose({ hand: [{ p: [-.22, 1.86 + .06 * S(t * 5), .22], e: [.2, 0, .2], l: .5 }, { p: [.25, .9, .34], e: [0, -.3, -.2] }], head: [-.2, -.25, .05] }); gor(genc, g2); yuz(genc, { ...FACE.wide, look: [-.4, -.8] }); for (let i = 0; i < 6; i++) soft.add([-1.3 + (rnd(i) - .5) * .4, 4.4 - i * .16, .34], .7, [.8, .93, 1], .05 + .08 * u);
    return view([-.74, 3.00 + .22 * u, 3.7], [-.74, 3.08 + .22 * u, 0], 42, { t });
  }, { ad: 'incelen kar' });
  const delik = [0, 0, .6], gz = yuk(0, .6);
  add(D2, [0, .3, .4, 3.4], (t, lt) => { // el yüzeyi deler
    sifirla(); dag.goster(true, true); mood('safakk'); dag.kenar.position.set(0, gz, .6); dag.koyu.position.set(0, gz + .015, .6); const on = t > PAT; dag.kenar.visible = dag.koyu.visible = on; setLights([{ p: [.8, 1.6, 2.6], r: 4, c: '#ffd9a4', k: .5 }]); const u = kf(t, [PAT - .06, -.62], [PAT + .10, .10, 'out'], [PAT + .3, .0]), w = S(t * 9) * ss(PAT + .3, PAT + .45, t); const si = t < PAT ? .03 * Math.abs(S(lt * 38)) : 0;
    reh.pose({ pos: [0, gz - 1.98 + u, .6], hand: [{ p: [-.06 + .07 * w, 2.22, .10], e: [0, 0, .25 * w], l: .66, pole: [-1, -.2, .2] }, { p: [.3, .6, .2] }] }); gor(reh); reh.root.visible = on; yuz(reh, FACE.bored); yumRenk(true); ks.yum.begin(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = Math.max(0, t - PAT), r = .10 + .22 * rnd(i) + q * (1.1 + rnd(i * 3)), y = gz + .03 + si + q * (2.6 + 2 * rnd(i * 5)) - 4.9 * q * q; if (y > gz - .2) ks.yum.add([C(a) * r, y, .6 + S(a) * r], [i + q * 6, i * 2, q * 5], .7 + .6 * rnd(i * 7)); } ks.yum.end(); boom(t, PAT, [0, gz, .6], 12, .9, .5); debris(t, PAT, [0, gz + .1, .6], 40, 2.2);
    for (let i = 0; i < 9; i++) { const q = (t * .9 + i / 9) % 1; smoke.add([.12 * S(i * 3), gz + .2 + q * 1.3, .7], .3 + q * .7, [1, .95, .90], .34 * S(q * PI) * ss(PAT, PAT + .2, t)); } dust(t, [0, 1, 1], 60, [5, 3, 4], [1, .9, .7], .8);
    return view([.25, .92, 3.5 - lt * .12], [0, .52, .6], 40, { t, sh: shake(t, PAT, .045, 7) });
  }, { ad: 'hava deligi' });
  add(D3, [0, .3, .4, 3.4], (t, lt) => { // ikisi de çıkar, ilk nefes
    sifirla(); dag.goster(true, true); mood('safakk'); dag.kenar.position.set(0, gz, .6); dag.koyu.position.set(0, gz + .015, .6); dag.kenar.visible = dag.koyu.visible = true; setLights([{ p: [.8, 1.7, 2.8], r: 4, c: '#ffd9a4', k: .6 }]); const a = kf(lt, [0, -.55], [.26, .06, 'out'], [.4, 0]), b = kf(lt, [.30, -1.2], [.58, .08, 'out'], [.75, 0]), n = ss(.8, 1.15, lt) * (1 - ss(1.4, 1.7, lt)); reh.pose({ pos: [-.42, gz - .62 + a, .55], yaw: .15, hand: [{ p: [-.44, .74, .30], e: [PI / 2, 0, 0], l: .24 }, { p: [.32, .74, .36], e: [PI / 2, 0, 0], l: .24 }], head: [0, .20 * S(t * .9), .03] }); gor(reh); genc.pose({ pos: [.44, gz - .60 + b + .03 * n, .62], yaw: -.12, hand: [{ p: [-.30, .74, .36], e: [PI / 2, 0, 0], l: .24 }, { p: [.46, .74, .28], e: [PI / 2, 0, 0], l: .24 }], head: [-.30 * n, 0, .05], sq: .05 * n }); gor(genc);
    yuz(reh, lidB(FACE.bored, blink(lt, .7)), FACE.smug, ss(1.0, 1.2, lt)); yuz(genc, { ...FACE.wide, mouth: { w: 70, o: .85, c: 0, s: 0 } }, { ...FACE.closed, mouth: { w: 86, o: .40, c: 0, s: 0 } }, n); boom(t, D3 + .05, [-.4, gz, .7], 7, .6, .34); boom(t, D3 + .36, [.44, gz, .75], 8, .6, .36, 3); debris(t, D3 + .34, [.44, gz + .1, .7], 26, 1.8, 7); dust(t, [0, 1, 1], 70, [5, 3, 4], [1, .9, .7], .8);
    for (let i = 0; i < 6; i++) { const q = (lt * .9 + i / 6) % 1; smoke.add([.46, gz + .75 + q * .3, 1.05 + q * .3], .1 + q * .3, [1, .97, .94], .3 * S(q * PI) * ss(1.3, 1.5, lt)); }
    return view([.10, .92, 3.35 - lt * .10], [.02, .62, .6], 40, { t });
  }, { ad: 'kurtulus' });
  // final: gün doğumunda oturan ikili
  const OT = [[-.52, 0, .5], [.55, 0, .62]], otur = (K, p, o = {}) => { K.root.visible = K.tas.visible = true; const z = zem(p); K.pose({ pos: [z[0], z[1] - .04, z[2]], hipY: .20, hipZ: -.05, feet: [{ p: [-.16, .02, .40], pitch: -.5, pole: [-.3, 1, .4] }, { p: [.16, .02, .40], pitch: -.5, pole: [.3, 1, .4] }], ...o }); K.tas.updateMatrixWorld(true); }, CAY = [-.05, .62, .40];
  const rOt = (t, o = {}) => { otur(reh, OT[0], { yaw: .12, hand: [{ p: CAY, g: 'grip', e: [.1, -.9, 0], l: .24 }, { p: [.30, .36, .34], e: [PI / 2, 0, 0], l: .22 }], head: [.02, .06 * S(t * .7), .03], sq: .012 * S(t * 2), ...o }); reh.root.visible = true; elde(reh.root, cay, CAY, -.10, -2.6); steam(t, [cay.position.x, cay.position.y + .2, cay.position.z], [1, .96, .9], .20, 9, .34); };
  const dalKur = (t) => { dag.dal.visible = dag.agac.visible = true; const q = t > GUM - .30 ? .16 * Math.exp(-(t - GUM + .30) * 4) * S((t - GUM + .30) * 26) : 0, yk = t < GUM - .30 ? -.04 * (1 + .2 * S(t * 3)) : .10 + q; put(dag.dal, [.42, 2.18 + yk * .5, .62], 0, 0, yk); };
  add(L1, [0, .5, .4, 4], (t, lt) => { // gün doğumu, geniş
    sifirla(); dag.goster(true, true); mood('safakk'); setLights([{ p: [.6, 1.7, 2.8], r: 4.2, c: '#ffd9a4', k: .5 }]); rOt(t); yuz(reh, lidB(FACE.bored, blink(lt, .8)), FACE.smug, .3); otur(genc, OT[1], { yaw: -.14, hand: [{ p: [-.30, .36, .34], e: [PI / 2, 0, 0], l: .22 }, { p: [.30, .36, .34], e: [PI / 2, 0, 0], l: .22 }], head: [.05, .10, .04], sq: .02 * S(t * 3) }); yuz(genc, { ...FACE.bored, lid: .30, look: [.2, 0], mouth: { w: 60, o: 0, c: .2, s: 0 } }); dalKur(t); dust(t, [0, 1.4, 1], 80, [6, 4, 5], [1, .9, .7], .8);
    return view(kf(lt, [0, [.9, 3.0, 7.2]], [L2 - L1, [.25, 1.75, 5.0], 'io']), kf(lt, [0, [0, 1.3, -1]], [L2 - L1, [.03, .86, .5], 'io']), 42, { t });
  }, { ad: 'gun dogumu' });
  add(L2, [.5, .5, .6, 2.6], (t, lt) => { // genç hâlâ kürek gibi ellerine bakar, utanır
    sifirla(); dag.goster(true, true); mood('safakk'); setLights([{ p: [1.0, 1.5, 2.4], r: 3.4, c: '#ffd9a4', k: .6 }]); dalKur(t); const k = ss(.55, .75, lt); otur(genc, OT[1], { yaw: -.05, hand: [{ p: [-.17, .72 + .02 * S(t * 3), .44], e: [.5, .3, .2], l: .25 }, { p: [.17, .72 + .02 * S(t * 3 + 1), .44], e: [.5, -.3, -.2], l: .25 }], head: [lerp(.20, .02, k), -.30 * k, .05], sq: .014 * S(t * 2.4) }); yuz(genc, lidB({ ...FACE.sad, look: [0, .8] }, blink(lt, .4)), { ...FACE.sad, lid: .3, look: [-.8, 0], mouth: { w: 70, o: 0, c: -.3, s: .6 } }, k); dust(t, [.5, 1.2, 1.4], 60, [4, 3, 3], [1, .9, .7], .8);
    return view([.50, 1.12, 2.75 - lt * .08], [.55, .92, .6], 38, { t, ap: .010, f: 2.0 });
  }, { ad: 'hizli kazmak' });
  add(L3, [0, .8, .5, 3.6], (t, lt) => { // yerçekimi son sözü söyler
    sifirla(); dag.goster(true, true); mood('safakk'); setLights([{ p: [.6, 1.7, 2.8], r: 4.2, c: '#ffd9a4', k: .55 }]); const u = t - GUM, dy = kf(t, [GUM - .30, 1], [GUM, 0, 'in']), carp = u >= 0; rOt(t, { head: [.02, kf(t, [GUM + .25, .05], [GUM + .42, .40]), .03] }); yuz(reh, lidB(FACE.bored, blink(lt, .5)), FACE.smug, ss(GUM + .35, GUM + .55, t), { look: [kf(t, [GUM + .18, 0], [GUM + .28, .85]), 0] });
    otur(genc, OT[1], { yaw: -.08, hipY: .20 - .05 * imp(t, GUM, 5), hand: [{ p: [-.30, .36, .34], e: [PI / 2, 0, 0], l: .22 }, { p: [.30, .36, .34], e: [PI / 2, 0, 0], l: .22 }], head: [kf(t, [GUM - .02, -.04], [GUM + .05, .26, 'out'], [GUM + .35, .06]), kf(lt, [.3, 0], [.5, -.35], [1.3, -.35], [1.5, 0]), .03], sq: carp ? -.14 * Math.exp(-u * 7) * C(u * 24) : 0 }); yuz(genc, { ...FACE.bored, lid: .28, look: [-.4, 0], mouth: { w: 70, o: 0, c: .7, s: 0 } }, lidB({ ...FACE.bored, lid: .55 }, blink(t, GUM + .62)), carp ? 1 : 0); if (carp && u < .16) yuz(genc, FACE.closed);
    dalKur(t); genc.head.updateMatrixWorld(true); const hp = genc.head.localToWorld(genc.head.position.clone().set(0, .80, -.02)), P0 = [.92, 2.26, .64]; if (t < GUM - .30) { dag.dalKar.visible = true; } else dag.dalKar.visible = false; yumRenk(true); ks.yum.begin(); if (t >= GUM - .30) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .15 * Math.sqrt(i / 2); ks.yum.add([lerp(hp.x, P0[0] - .3, dy) + C(a) * r, lerp(hp.y - .03 + .07 * (1 - r * 2), P0[1], dy) , hp.z + S(a) * r], [i, i * 2, i * 3], 1.25); } ks.yum.end(); if (carp) { boom(t, GUM, [hp.x, hp.y - .1, hp.z], 10, .6, .34); debris(t, GUM, [hp.x, hp.y, hp.z], 40, 1.5); } dust(t, [0, 1.4, 1], 70, [6, 4, 5], [1, .9, .7], .8);
    return view([.10, 1.42, 4.05 - lt * .10], [.06, .98, .5], 40, { t, sh: shake(t, GUM, .025, 8) });
  }, { ad: 'yercekimi' });

  // ================= HUD: oksijen sayacı =================
  const O2 = t => kf(t, [G2, 100], [R1, 94], [F1, 81], [E1, 72], [B1, 57], [B3, 44], [S1, 31], [C1, 29], [Y1, 25], [V1, 19], [D1, 14], [PAT, 11], [PAT + .15, 11], [PAT + .85, 100, 'out']);
  const hud = t => { if (t < G2 || t > L1 + .1) return null; const n = Math.round(O2(t)), dis = t > PAT, vur = [E1, TOK, B3].reduce((q, a) => q + imp(t, a, 5), 0), kr = n < 35 && !dis ? .5 + .5 * S(t * 9) : 0; return { clock: dis ? 'YÜZEY: 0 METRE' : 'KARIN 3 METRE ALTI', clockC: dis ? COL.YEL : null, n: '%' + n, label: 'OKSİJEN', col: n > 60 ? 'g' : 'o', pop: dis ? (t < PAT + .85 ? .22 : .9 * imp(t, PAT + .85, 6)) : Math.min(.5, .5 * vur + .25 * kr), shake: imp(t, TOK, 4) + imp(t, PAT, 3), in: cl((t - G2) / .28) * (1 - cl((t - L1) / .1)) * (t < C1 || t > C4 ? 1 : 0) * (t > C4 ? cl((t - C4) / .25) : 1) }; };
  const etiket = t => t >= R1 && t < R2 ? { s: 'GENÇ DAĞCI', in: cl((t - R1) / .25) } : t >= R2 && t < R4 ? { s: 'YAŞLI REHBER', in: cl((t - R2) / .25) } : null;
  window.CAPA = { K2, K3, K4, G1, LAM, G2, G3, R1, R1b, R2, R3, R4, DAM, F1, F2, F3, E1, E2, B1, B2, TOK, B3, B4, S1, C1, C2, C3, DON, C4, Y1, Y2, Y3, T1, T2, T3, V1, V2, V3, PLP, V4, D1, D2, PAT, D3, L1, L2, L3, GUM };
  Y.basla({ hud, etiket, flas: [[K4 - .02, .85, 6], [TOK, .28, 20], [PAT, .55, 9]], iris: { x: .62, y: .58, sure: .40 } });
}
