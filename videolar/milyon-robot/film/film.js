// 1.000.000 ROBOT vs EN ÜŞENGEÇ BEKÇİ (60 sn, 9:16). Zamanlar words.json'daki kelimelere bağlıdır; ses.py aynı formülleri kullanır.
import * as THREE from 'three';
import { yonetmen, E, mixv, kf, imp, spring, blink, lidB, shake, nz, COL } from '../../src/yonetmen.js';
import { setLights, toon, V3, W, H } from '../../src/gfx.js';
import { cl, lerp, ss, rnd, M, Tube, group, rb } from '../../src/kit.js';
import { Kahraman, FACE, mixFace } from '../../src/kahraman.js';
import { yakin, uzak, at, kutu, birles } from './robot.js';
import { Depo, FIS, RAFX } from './depo.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, HI = PI / 2;

export default async function () {
  let D; const Y = await yonetmen({ isikYonu: [.30, .80, .62], palDegisti: () => {}, paletler: {
    uyku: ['#56669f', '#86a4e2', '#1b2a62', .0135, '#9fc4ff', .11, [.98, 1.01, 1.04], '#8fc4ff'], masa: ['#6b6796', '#a49cd0', '#232f66', .015, '#ffe0b0', .09, [1.04, 1.0, .97], '#9fb8ff'], alarm: ['#80486e', '#e2917f', '#541838', .0150, '#ff7a6a', .13, [1.05, .98, .98], '#ff9a9a'], tara: ['#9a5050', '#ffa07a', '#5c1420', .02, '#ff5a4a', .10, [1.16, .76, .72], '#ffb0a0'], sabah: ['#8a7898', '#f0ac78', '#e0a07c', .0125, '#ffd79a', .17, [1.04, 1, .95], '#ffe0b0'], iki: ['#4659ac', '#86aaff', '#131f66', .0145, '#7fb0ff', .15, [.92, .98, 1.12], '#8fc8ff'] } });
  const { sc, fxs, Q, L, wd, DUR, mood, view, add, put, elde, lamp, soft, smoke, star, ring, mote, dust, steam, boom, debris, halka, cam, ov } = Y;
  D = new Depo(sc); for (const h of D.huzme) fxs.add(h); fxs.add(D.ag);
  const norm = new Kahraman(sc, { isim: 'NORM', ten: '#ecb48e', kapak: '#d99a7c', sac: '#c98f3a', biyik: '#b57c2c', gomlek: '#4f7d5c', yaka: '#6b9a72', kravat: '#d95f52', pantolon: '#3b3a5c', kemer: '#241f33', sapka: 'bekci', sapkaRenk: '#2f5a4a', ayak: 'tavsan', ayakRenk: '#8fd8d0', kirli: true });
  const K = yakin(sc, 26), U = uzak(sc, 430);
  const isin = [0, 1].map(() => M(new THREE.CylinderGeometry(.007, .007, 1, 6).rotateX(HI), toon({ color: '#ff5a44', emi: '#ff3a24', emiK: 1.6, flat: 1, rim: 0, crease: false }), null, sc)); isin.forEach(o => o.layers.set(1));
  const mini = group(sc), miniT = new Tube(toon({ color: '#f2bf2a', paint: .1 }), sc, 22, 7); M(birles(at(kutu(.075, .085, .055, .015), 0, 0, 0), at(new THREE.CylinderGeometry(.016, .022, .05, 10), 0, -.06, 0)), toon({ color: '#f2bf2a', paint: .1, gloss: .2 }), null, mini); for (const s of [-1, 1]) M(rb(.010, .045, .022, .003), toon({ color: '#e6eaf5', gloss: .6 }), [s * .018, .062, 0], mini);
  const seker = [0, 1].map(() => M(rb(.044, .044, .044, .007), toon({ color: '#fffaf0', paint: .12, ps: 40 }), null, sc));

  // ================= zaman çapaları (ses.py ile AYNI) =================
  const T2 = Q.milyon.a - .06, T3 = Q.bekci.a - .05, T4 = Q.sarj.a - .06, T5 = Q.kural.a - .08, T5b = wd('kural', 'red') - .10, T6 = Q.uyku.a - .06, T7 = Q.ama.a - .06, T8 = Q.ama.b + .26, TAC = Q.ama.b + .78, T9 = TAC + .34, TK = TAC + .72, T10 = TK + .36, T11 = Q.panik.a - .22;
  const T12 = Q.kosmaz.a - .06, TW = wd('sandalye', 'warm'), T13 = Q.hareket.a - .06, TZ = Q.hareket.b + .10, T14 = Q.uc.a - .06, T15 = Q.mobilya.a - .30, TF = wd('mobilya', 'furn'), T16 = Q.mobilya.b + .38, TS = T16 + .86, T17 = Q.plan.a - .06, T18 = Q.cay.a - .06, TC = Q.cay.b + 2.02, T19 = TC - .50, T20 = TC + .36, TD = TC + .62;
  const T21 = Q.birakmaz.a - .06, T22 = Q.seker.a - .06, T23 = Q.santim.a - .06, T24 = wd('santim', 'inch') - .32, T25 = Q.pil.a - .06, T0 = wd('pil', 'zero') + .30, T26 = Q.pil.b + .34, TU = T26 + .42, T27 = TU + .62, T28 = Q.meger.a - .08, T29 = L[Q.meger.i].a + (wd('meger', 'they') - Q.meger.a > 1.2 ? wd('meger', 'they') - Q.meger.a : 1.55) - .06;
  const T30 = Q.sabah.a - .06, T31 = Q.hala.a - .06, TP = wd('hala', 'one'), T32 = Q.kablo.a - .06, T33 = Q.sucu.a - .06, T34 = Q.yine.a - .06, TAC2 = wd('yine', 'plug') + .14, T35 = TAC2 + .46;
  window.CAPA = { TAC, TK, TW, TZ, TF, TS, TC, TD, T0, TU, T27, TP, TAC2, T2, T10, T16, T20, T35 };

  // ================= ortak kurulum =================
  const YER = [0, 0, 1.93], EL = [-.14, .92, .40], IC = [-.055, 1.075, .405], MASA_EL = { p: [.34, .82, .60], e: [HI, 0, 0], l: .27 }, CAY0 = [-.70, .775, 2.84];
  const pil = t => t < TK ? 62 : t < T0 ? Math.max(1, Math.round(kf(t, [TK, 62], [Q.panik.a, 48, 'lin'], [T16, 24, 'lin'], [T21, 12, 'lin'], [T24 - .2, 1, 'lin']))) : 0;
  const sifirla = (o = {}) => { D.gizle(); norm.root.visible = false; norm.head.visible = true; K.visible(false); K.hide(); U.visible(false); D.masa.visible = o.masa ?? true; D.kolon.forEach(k => k.visible = o.kolon ?? true); isin.forEach(i => i.visible = false); mini.visible = miniT.m.visible = false; seker.forEach(s => s.visible = false); D.levha.material.uniforms.uMap.value = o.iki ? D.t2 : D.t1; D.huzme.forEach(h => { h.visible = o.huzme ?? true; h.quaternion.identity(); }); D.telsiz.visible = true; D.donut.visible = true; D.isikM.visible = true; D.kasik.visible = true; D.cay.scale.setScalar(1); D.sarj.scale.setScalar(1); D.uc.scale.setScalar(1); D.levha.visible = true; led(0, '#7dff8a'); led(1, '#5fc8ff'); D.telM.uniforms.uMap.value = D.telT[0]; };
  const led = (i, c) => { D.kolon[i].userData.led.uniforms.uColor.value.set(c); D.kolon[i].userData.led.uniforms.uEmi.value.set(c); };
  const hava = (a, b = a, u = 0) => { mood(a, b, u); const R = { uyku: ['#dff0ff', '#9fc4ff', .11], masa: ['#fff0cf', '#ffe0b0', .09], alarm: ['#ff9a86', '#ff7a6a', .14], tara: ['#ff9a86', '#ff5a4a', .10], sabah: ['#fff0c8', '#ffd79a', .20], iki: ['#a8d0ff', '#7fb0ff', .16] }, c = new THREE.Color(R[a][0]).lerp(new THREE.Color(R[b][0]), u); D.lamba.uniforms.uColor.value.copy(c); D.lamba.uniforms.uEmi.value.copy(c); D.sm.uniforms.uColor.value.set(R[a][1]).lerp(new THREE.Color(R[b][1]), u); D.sm.uniforms.uOp.value = lerp(R[a][2], R[b][2], u); };
  const sicakL = (k = 1) => [{ p: [.78, 1.25, 2.75], r: 2.6, c: '#ffc27a', k: .46 * k }, { p: [-.7, 2.1, 3.9], r: 3.4, c: '#ffd9b0', k: .32 * k }], tavanL = (z, c = '#bcd8ff', k = .5) => [0, 1].map(i => ({ p: [0, 5.4, z - i * 6], r: 9, c, k })), arkaL = (c, k = .7) => [{ p: [-1.6, 2.4, .2], r: 4, c, k }, { p: [1.6, 2.4, .2], r: 4, c, k }];
  const otur = (o = {}) => { const p = o.pos ?? YER, y = o.yaw ?? 0, sk = o.cok ?? 0; norm.root.visible = true; put(D.koltuk, p, y); norm.pose({ ...o, pos: p, yaw: y, hipY: .46 - sk, hipZ: .0, feet: o.feet ?? [{ p: [-.15, 0, .36], yaw: -.15 }, { p: [.15, 0, .36], yaw: .15 }] }); };
  const yuz = (a, b = a, u = 0, x = {}) => norm.face({ ...mixFace(a, b, cl(u)), ...x });
  const cayEl = (h, dy = -.07, ry = -1.9, rx = 0) => { elde(norm.root, D.cay, h, dy - .015, ry, rx); D.cay.scale.setScalar(1.22); D.kasik.visible = false; }, cayMasa = () => put(D.cay, CAY0, .25), buhar = (t, a = .13, c = [1, .95, .88]) => steam(t, [D.cay.position.x, D.cay.position.y + .15, D.cay.position.z], c, a, 9, .34);
  const fisler = (kc = 0, mc = 0) => { D.fisKoy(0, kc); D.fisKoy(1, mc); }, cekili = () => { D.fisKoy(0, 0, [FIS[0] + .10, .10, FIS[2] + .42], [.2, .5, HI - .12]); D.fisKoy(1, 0); D.sarjKoy(0); led(0, '#ff4a34'); };
  // ızgara: uzak kalabalığın yeri. i -> [x, z]
  const SUT = 9, izg = (i, z0 = -1.3) => { const r = Math.floor(i / SUT), k = i % SUT; return [(k - 4) * .90 + (rnd(i * 3) - .5) * .10, z0 - r * 1.02 - (rnd(i * 7) - .5) * .08]; };
  const uyuyanlar = (t, z0 = -1.3, x = {}) => { U.visible(true); for (let i = 0; i < U.n; i++) { const [a, z] = izg(i, z0); U.set(i, { p: [a, 0, z], yaw: (rnd(i) - .5) * .12, lean: .05 + .015 * S(t * 1.6 + i), h: 1 + .010 * S(t * 1.8 + i * .7), reach: 0, sc: 1.04, var: 0, ...x }); } U.flush(); };
  const hucum = (t, zf, o = {}) => { U.visible(true); const sp = o.sp ?? 11; for (let i = 0; i < U.n; i++) { const r = Math.floor(i / SUT), k = i % SUT, x = (k - 4) * .84 + (rnd(i) - .5) * .36 + (r % 2) * .2, z = zf - r * .98 - rnd(i * 3) * .5, ph = t * sp + rnd(i * 7) * 6.28; if (o.atla?.(x, z)) { U.set(i, { p: [0, -60, 0] }); continue; } U.set(i, { p: [x, 0, z], yaw: -x * .07 + (rnd(i * 11) - .5) * .3, ph, walk: 1.5, reach: .75 + .35 * S(ph * .7 + i), lean: .16 + .06 * S(ph), jump: .10 * Math.abs(S(ph * .5)), sc: .98 + .14 * rnd(i * 13), var: 1 }); } U.flush(); };
  const yatik = (i, u, ek = {}) => { const a = -(HI - .05 - .10 * rnd(i * 3)) * u; return { lean: a, roll: 0, ...ek, _y: .25 * S(-a) }; };
  const yerde = (z0 = -1.3, kapali = 'bitti') => { U.visible(true); U.ekran(kapali, 0); for (let i = 0; i < U.n; i++) { const [a, z] = izg(i, z0), q = yatik(i, 1); U.set(i, { p: [a + (rnd(i * 5) - .5) * .3, q._y + .05 * rnd(i), z + .3], yaw: (rnd(i) - .5) * .7, lean: q.lean, reach: .5 * rnd(i * 9), var: 0, sc: 1.02 }); } U.flush(); D.raflar(0, kapali, kapali); D.duvar(2); };
  // kahramanın çevresindeki yakın robotlar: [x, z, yaw]
  const cevre = [[-.98, 1.15, .62], [1.02, 1.10, -.66], [-1.62, .55, .55], [1.66, .50, -.6], [-.52, .35, .18], [.55, .30, -.2], [-1.15, -.25, .3], [1.12, -.30, -.3], [0, -.55, 0], [-2.2, 1.35, .9], [2.25, 1.35, -.95]];
  const isinKoy = (i, a, b) => { const o = isin[i], A = V3(...a), B = V3(...b); o.visible = true; o.position.copy(A).lerp(B, .5); o.scale.set(1, 1, A.distanceTo(B)); o.lookAt(B); };
  const DOMZ = 15.5, dusme = (t, t0) => { const u = cl((t - t0) / .42), e = u * u * u; return e + (u >= 1 ? -.05 * Math.exp(-(t - t0 - .42) * 9) * Math.abs(S((t - t0 - .42) * 17)) : 0); };

  // ================= ÇEKİMLER =================
  // 1) Robotun yüzünden tek hamlede geri uçuş
  add(0, [0, 0, -1, 9], (t, lt) => {
    sifirla(); hava('alarm'); const z = kf(lt, [0, -7.35], [.62, -7.15], [1.75, 2.0, 'io'], [2.45, 4.75, 'out'], [3.2, 4.66]); setLights([{ p: [.6, 2.0, Math.min(z + .4, 3.6)], r: 4.5, c: '#ffb08a', k: .8 * (1 - ss(1.5, 2.1, lt)) }, ...sicakL(.9), ...tavanL(z - 6, '#ff9a8a', .5)]); fisler(); cayMasa(); D.raflar(1); D.duvar(1); K.visible(true); K.ekran('uyanik', 44, 'uyanik', 44); U.ekran('uyanik', 44, 'uyanik', 44);
    const j = ss(.1, .7, lt); K.set(0, { p: [.02, .06 * Math.abs(S(t * 15)), lerp(-8.75, -8.25, j)], ph: t * 15, walk: 1.2, reach: .55 + .35 * S(t * 18), spread: .45, head: [-.12, .10 * S(t * 13), .10 * S(t * 17)], lean: .12, var: 1 }); K.flush();
    hucum(t, kf(lt, [0, .1], [3, .75]), { atla: (x, z) => Math.abs(x) < .75 && z < -6.6 && z > -9.6 });
    const es = kf(lt, [1.95, 0], [2.25, 1], [2.8, 1], [3.05, 0]); otur({ hand: [{ p: EL, g: 'open', e: [HI, 0, 0], l: .25 }, { p: mixv(MASA_EL.p, [.14, 1.18, .40], es), e: mixv([HI, 0, 0], [.2, -.5, .6], es), l: .28 }], head: [-.12 * es, .05 * S(t), .04], sq: .03 * es }); yuz(FACE.bored, { ...FACE.closed, browL: [.9, -.4], browR: [.9, -.4], mouth: { w: 78, o: 1.05, c: 0, s: 0 } }, es);
    return view([kf(lt, [0, .16], [.62, .10], [1.2, .5], [1.75, .3], [2.45, 0]), kf(lt, [0, .98], [.62, .92], [1.15, 3.3, 'io'], [1.75, 2.95], [2.45, 1.48, 'out']), z], [0, kf(lt, [0, .92], [.62, .90], [1.4, 1.5], [2.45, 1.16, 'out']), kf(lt, [0, -8.6], [.62, -8.6], [1.75, -4.5], [2.45, 1.93, 'out'])], kf(lt, [0, 40], [.62, 44], [1.3, 60], [2.45, 35, 'out']), { t, roll: .10 * S(lt * 3.2) * ss(.5, .9, lt) * (1 - ss(1.9, 2.4, lt)), sh: shake(t, .03, .03, 4) });
  }, { ad: 'kanca', lines: lt => .75 * ss(.55, .85, lt) * (1 - ss(1.7, 2.2, lt)) });

  // 2) Bir milyon: sessiz, mavi, dikey ölçek
  add(T2, [0, 0, -7, 10], (t, lt) => {
    sifirla({ masa: false, kolon: false }); hava('uyku'); setLights([...tavanL(-2, '#bcd8ff', .7), { p: [0, 1.8, -.5], r: 6, c: '#8fc4ff', k: .5 }]); uyuyanlar(t); U.ekran('uyku', 62); D.raflar(0); D.duvar(0); dust(t, [0, 3, -3], 80, [7, 7, 9], [.75, .88, 1], .5);
    return view([-.9 + lt * .30, 1.9 + lt * .55, 2.7 - lt * .35], [0, 3.9 + lt * .5, -9], 46, { t });
  }, { ad: 'milyon' });

  // 3) Bir bekçi: esneme
  add(T3, [0, 0, 1.9, 3.6], (t, lt) => {
    sifirla(); hava('masa'); setLights([...sicakL(1.1), ...arkaL('#8fb8ff', .45)]); uyuyanlar(t); U.ekran('uyku', 62); D.raflar(0); D.duvar(0); fisler(); cayMasa(); buhar(t); otur({ hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, MASA_EL], head: [.05 + .03 * S(t * 1.7), .06 * S(t * 1.1), .07], sq: .014 * S(t * 2.4) }); yuz(lidB({ ...FACE.bored, lid: .60 }, Math.max(blink(lt, .22), blink(lt, .75)))); dust(t, [0, 1.8, 1.5], 40, [3, 3, 4]);
    return view([.10 - lt * .06, 1.52, 4.62 - lt * .16], [0, 1.13, 1.93], 34, { t, ap: .004, f: 2.6 });
  }, { ad: 'bekci' });

  // 4) Telefon: bekçinin gözünden
  add(T4, [0, 0, 2.7, 2], (t, lt) => {
    sifirla(); hava('masa'); setLights([...sicakL(1.0), { p: [0, 1.5, 2.3], r: 1.6, c: '#ffd0c0', k: .25 }]); fisler(); cayMasa(); buhar(t); otur({ hand: [{ p: [-.40, .82, .62], e: [HI, 0, 0], l: .30 }, { p: [.10, .985, .66], g: 'grip', e: [-.5, .35, .05], l: .30 }], lean: .04 }); norm.head.visible = false; put(D.tel, [.035, 1.155, 2.545 - lt * .02], PI, -.72, .05 + .012 * S(t * 3)); D.telM.uniforms.uFlat.value = 1; const k = .5 + .5 * S(t * 9); lamp.add([.045, 1.08, 2.50], .5, [1, .35, .25], .22 * k);
    return view([.0, 1.64, 1.98 + lt * .04], [.035, 1.03, 2.62], 34, { t });
  }, { ad: 'telefon' });

  // 5) Kural: tabela, sonra kırmızı fiş
  add(T5, [1.2, 0, 2.4, 2.4], (t, lt) => {
    sifirla(); hava('masa'); const m = ss(T5b - .12, T5b + .30, t); setLights([{ p: [1.0, 2.1, 3.7], r: 3.0, c: '#ffe0b8', k: .75 }, { p: [1.5, 1.2, 3.3], r: 1.8, c: '#ff8a70', k: .30 * m }, ...arkaL('#8fb8ff', .5)]); uyuyanlar(t); U.ekran('uyku', 62); D.raflar(0); D.duvar(0); fisler(); cayMasa(); otur({ hand: [EL && { p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, MASA_EL], head: [.05, .3, .05] }); yuz({ ...FACE.bored, look: [.6, .1] }); star.add([1.40, 1.16, 2.74], .30 * m * (.7 + .3 * S(t * 7)), [1, .8, .6], .55 * m, .3);
    return view(mixv([.62, 1.55, 4.75 - lt * .10], [.98, 1.22, 3.72 - (lt - (T5b - T5)) * .10], m), mixv([1.18, 1.42, 2.6], [1.30, 1.06, 2.62], m), lerp(28, 27, m), { t });
  }, { ad: 'kural' });

  // 6) Uyuyan robot
  add(T6, [0, 0, -2.2, 3.4], (t, lt) => {
    sifirla({ masa: false, kolon: false }); hava('uyku'); setLights([{ p: [.9, 1.9, .2], r: 3.6, c: '#bfe0ff', k: .85 }, { p: [-1.3, .8, -.8], r: 2.4, c: '#5fb8ff', k: .5 }, ...tavanL(-4)]); uyuyanlar(t, -2.9); U.ekran('uyku', 62); D.raflar(0); D.duvar(0); K.visible(true); K.ekran('uyku', 62); const n = S(t * 2.6);
    [[0, -1.72, -.10], [-.84, -1.95, .1], [.86, -1.9, -.2]].forEach((p, i) => K.set(i, { p: [p[0], 0, p[1]], yaw: p[2], head: [.16 + .05 * S(t * 2.6 + i * 2), .04, .10 * (i ? -1 : 1) + .02 * n], h: 1 + .018 * S(t * 2.6 + i * 2), arms: [.05 * n, .05 * n], var: 0 })); K.flush();
    for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; soft.add([.26 + u * .22 + .04 * S(u * 9), 1.12 + u * .60, -1.55], .05 + .06 * u, [.55, .85, 1], .5 * S(u * PI)); }
    return view([.38 - lt * .06, 1.06, .02 - lt * .12], [0, .82, -1.7], 38, { t });
  }, { ad: 'uyku' });

  // 7) Küçük dert: telefon ölüyor, göz fişe kayar
  add(T7, [.1, 0, 2.2, 2.8], (t, lt) => {
    sifirla(); hava('masa'); const e = wd('ama', 'die') - T7, k = ss(e - .02, e + .20, lt); setLights([...sicakL(1.05), ...arkaL('#8fb8ff', .45), { p: [.1, 1.2, 2.6], r: .9, c: '#ff8a74', k: .5 * (.6 + .4 * S(t * 9)) }]); uyuyanlar(t); U.ekran('uyku', 62); D.raflar(0); D.duvar(0); fisler(); cayMasa(); buhar(t); const h = [.17, 1.02, .44];
    otur({ hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, { p: h, g: 'grip', e: [0, .55, 0], l: .25 }], head: [lerp(.17, .02, k), lerp(-.10, .24, k), .04], sq: .02 * imp(lt, e, 8) }); yuz(lidB({ ...FACE.bored, look: [.25, .7], lid: .46 }, blink(lt, .3)), FACE.sly, k); elde(norm.root, D.tel, [.12, 1.13, .47], 0, PI - .25, -.35);
    return view([.22, 1.50, 4.22 - lt * .12], [.10, 1.17, 1.95], 37, { t, ap: .003, f: 2.2 });
  }, { ad: 'telefon oluyor' });

  // 8) Fişi çeker
  const cekis = (t, tac, i) => { // i: 0 kırmızı, 1 mavi
    const s = i ? -1 : 1, u = kf(t, [tac, 0], [tac + .09, .75, 'out'], [tac + .30, 1]), pos = [s * .50, 0, 1.80], q = [s * FIS[0], FIS[1] + .02 + .05 * u, FIS[2] + .17 + u * .34], h = [q[0] - pos[0], q[1], q[2] - pos[2]], tut = { p: h, g: 'fist', e: [0, PI + s * .5, 0], l: .42, pole: [s * .5, -1, -.2] }, bos = { p: [-s * .36, .84, .62], e: [HI, 0, 0], l: .30 };
    D.isikM.visible = false;
    if (i) { D.fisKoy(1, u); } else { D.fisKoy(0, u); D.fisKoy(1, 0); } const zor = ss(tac - .34, tac - .03, t) * (1 - ss(tac, tac + .06, t)); otur({ pos, hand: i ? [tut, bos] : [bos, tut], roll: s * (.10 * zor - .16 * u), lean: .06, head: [.02, s * (.34 - .10 * u), -s * .05], sq: -.02 * zor + .03 * imp(t, tac, 8) });
    const P = [s * FIS[0], FIS[1], FIS[2] + .06]; star.add([P[0], P[1], P[2] + .1], .9 * imp(t, tac, 7), i ? [.6, .85, 1] : [1, .8, .5], imp(t, tac, 6), .5); debris(t, tac, P, 26, 1.6, i * 9, .03); halka(t, tac, [P[0], P[1], P[2] + .1], .05, .5, 12, .13, i ? [.7, .9, 1] : [1, .85, .6]); led(i, t > tac ? '#3a3f58' : i ? '#5fc8ff' : '#7dff8a');
  };
  const cekGor = (lt, s) => view([s * (.52 + lt * .05), 1.52, 5.05 - lt * .10], [s * .90, 1.16, 2.1], 39, { t: lt, sh: [0, 0, 0] });
  add(T8, [.7, 0, 2.2, 3], (t, lt) => {
    sifirla(); hava('masa'); setLights([...sicakL(1.0), { p: [1.1, 2.0, 3.6], r: 3, c: '#ffe0b8', k: .6 }, { p: [FIS[0], FIS[1], 3.0], r: 1.8, c: '#ffd070', k: 1.6 * imp(t, TAC, 7) }, ...arkaL('#8fb8ff', .45)]); uyuyanlar(t); U.ekran('uyku', 62); D.raflar(0); D.duvar(0); cayMasa(); cekis(t, TAC, 0); yuz(FACE.smug, FACE.smug, 0, { look: [.7, .1] }); const v = cekGor(lt, 1), q = shake(t, TAC, .03, 9); cam.position.x += q[0]; cam.position.y += q[1]; return v;
  }, { ad: 'TAK fis' });

  // 9) Kendi şarjını takar: THUNK
  add(T9, [1.3, 0, 2.6, 1.4], (t, lt) => {
    sifirla(); const u = ss(TK - .01, TK + .14, t); hava('masa', 'alarm', u); setLights([{ p: [.9, 1.7, 3.5], r: 2.4, c: '#ffe0b8', k: .8 * (1 - .7 * u) }, { p: [1.6, 1.5, 3.2], r: 2.4, c: '#ff5a44', k: 1.0 * u }]); fisler(); D.fisKoy(0, 0, [FIS[0] + .14, .10, FIS[2] + .42], [.2, .5, HI - .12]); const k = kf(t, [T9, .34], [TK - .12, .10, 'io'], [TK, 0, 'in']); D.sarjKoy(0, k); D.sarj.scale.setScalar(1.75); D.uc.visible = false; const cek = ss(TK + .06, TK + .24, t); led(0, t > TK ? '#ff4a34' : '#3a3f58'); norm.root.visible = true; const pos = [.42, 0, 1.75], h = [FIS[0] - pos[0] - .03 - .20 * cek, FIS[1] - .02 - .16 * cek, FIS[2] + .27 + k - pos[2] + .10 * cek]; otur({ pos, hand: [{ p: [-.3, .84, .6], e: [HI, 0, 0], l: .3 }, { p: h, g: 'fist', e: [0, PI + .5, 0], l: .50, pole: [.5, -1, -.2] }], roll: -.1 }); yuz(FACE.smug); star.add([FIS[0], FIS[1] - .02, FIS[2] + .14], .7 * imp(t, TK, 7), [1, .7, .5], imp(t, TK, 6), .2); halka(t, TK, [FIS[0], FIS[1], FIS[2] + .1], .06, .36, 12, .09);
    return view([1.04, 1.24, 3.86 - lt * .1], [1.27, 1.10, 2.62], 27, { t, sh: shake(t, TK, .02, 9) });
  }, { ad: 'THUNK' });

  // 10) Uyanış: gözler yakından uzağa kırmızıya döner
  add(T10, [0, 0, -3, 7], (t, lt) => {
    sifirla({ masa: false, kolon: false }); hava('alarm'); const dal = lt * 46 - 3; setLights([{ p: [.9, 2.0, .9], r: 3.4, c: '#ff9a80', k: .9 }, { p: [-1.4, 1, .2], r: 3, c: '#ff4a3a', k: .55 }, ...tavanL(-3, '#ff8a7a', .6)]); K.visible(true); K.ekran('uyku', pil(t), 'uyanik', pil(t)); U.ekran('uyku', pil(t), 'uyanik', pil(t)); D.duvar(dal > 50 ? 1 : 0); D.raflar((z, y, i) => -z + rnd(i) * 3 + y * .8 < dal ? 1 : 0);
    U.visible(true); for (let i = 0; i < U.n; i++) { const [x, z] = izg(i, -2.3), a = -z + rnd(i) * 2 < dal, q = a ? spring(lt, (-z + 3) / 46, 22, 9) : 0; U.set(i, { p: [x, .10 * a * Math.abs(S((q) * PI)), z], lean: .06 - .10 * q, reach: .25 * q, h: 1 + .04 * q, var: a ? 1 : 0, sc: 1.04 }); } U.flush();
    [[.40, -.75, -.28, .05], [-.62, -1.15, .2, .12]].forEach((p, i) => { const q = spring(lt, p[3], 20, 8), a = lt > p[3]; K.set(i, { p: [p[0], 0, p[1]], yaw: p[2], head: [lerp(.28, -.10, q), 0, lerp(.12, 0, q) + .03 * S(t * 40) * imp(lt, p[3], 5)], h: lerp(.96, 1.05, q), reach: .35 * q, spread: .25 * q, var: a ? 1 : 0 }); }); K.flush();
    return view([-.35 + lt * .1, 1.15, 1.42 - lt * .25], [.08, 1.75, -3.5], 48, { t, sh: shake(t, T10, .03, 5) });
  }, { ad: 'uyanis' });

  // 11) Telsiz önde, Norm ortada, ordu arkada
  const telsizCal = (t, a, b) => { const on = t > a - .05 && t < b ? 1 : 0, v = on * (.5 + .5 * Math.abs(S(t * 31) * S(t * 13))); D.telsiz.position.set(.36, .775 + .012 * v * Math.abs(S(t * 47)), .20); D.telsiz.rotation.set(0, -.25, .06 * v * S(t * 61)); D.telsiz.userData.led.material.uniforms.uEmiK.value = on ? 1.2 : .2; lamp.add([.39, .99, 3.0], .32, [1, .25, .15], .85 * on); for (let i = 0; i < 3; i++) { const q = (t * 2.2 + i / 3) % 1; ring.add([.36, 1.03, 3.0], .10 + q * .5, [1, .8, .45], on * .8 * (1 - q)); } };
  add(T11, [0, 0, .5, 5], (t, lt) => {
    sifirla(); hava('alarm'); setLights([...sicakL(1.1), ...arkaL('#ff7a66', .9), ...tavanL(-3, '#ff8a7a', .5)]); D.raflar(1); D.duvar(1); U.ekran('uyanik', pil(t), 'uyanik', pil(t)); hucum(t, kf(lt, [0, -5.5], [2.2, .55, 'lin']), {}); cekili(); cayMasa(); buhar(t); otur({ hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, MASA_EL], head: [.04, .10 * ss(.3, .6, lt), .04], sq: .012 * S(t * 2.4) }); yuz(lidB(FACE.bored, blink(lt, 1.0)), { ...FACE.bored, look: [.35, .6] }, ss(.25, .4, lt)); telsizCal(t, Q.panik.a, Q.panik.b);
    return view([.34 - lt * .04, 1.22, 4.55 - lt * .16], [.06, 1.18, 1.9], 36, { t, ap: .003, f: 2.4 });
  }, { ad: 'telsiz' });

  // 12) Espri: koşmuyor, koltuğa gömülür
  add(T12, [0, 0, 1.4, 3.4], (t, lt) => {
    sifirla(); hava('alarm'); setLights([...sicakL(1.2), ...arkaL('#ff7a66', .8)]); D.raflar(1); D.duvar(1); K.visible(true); K.ekran('uyanik', pil(t), 'uyanik', pil(t)); U.ekran('uyanik', pil(t), 'uyanik', pil(t)); hucum(t, -.9); cekili(); cayMasa();
    cevre.slice(0, 9).forEach((n, i) => K.set(i, { p: [n[0], .06 * Math.abs(S(t * 9 + i)), n[1] - .1], yaw: n[2], ph: t * 11 + i, walk: .8, reach: .7 + .3 * S(t * 11 + i * 2), spread: .2, head: [-.05, 0, .10 * S(t * 7 + i)], var: 1 })); K.flush();
    const g = ss(TW - .10, TW + .30, t), wob = .012 * S((t - TW) * 26) * Math.exp(-Math.max(0, t - TW) * 5) * (t > TW ? 1 : 0); otur({ cok: .055 * g + wob, hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, MASA_EL], head: [.02, 0, .03 + .05 * g], sq: .012 * S(t * 2.4) }); yuz(lidB(FACE.bored, blink(lt, .35)), { ...FACE.smug, lid: .60 }, g);
    return view([.05, 1.50, 4.02 - lt * .12], [0, 1.25, 1.93], 38, { t, ap: .003, f: 2.0 });
  }, { ad: 'kosmuyor' });

  // 13) Robot gözünden: sinek = hedef
  const SIN = t => [.20 * S(t * 5.1) + .10 * S(t * 11.3), 1.86 + .09 * S(t * 7.3), 2.72 + .05 * S(t * 4)], TARA_L = () => setLights([{ p: [0, 2, 4.4], r: 4, c: '#ff9a80', k: .7 }, ...arkaL('#ff5a44', .6)]);
  const heykel = (t, o = {}) => { otur({ hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, MASA_EL], cok: .055, head: [.02, 0, .08], ...o }); };
  add(T13, [0, 0, 2, 3], (t, lt) => {
    sifirla({ huzme: false }); hava('tara'); TARA_L(); D.raflar(1); D.duvar(1); U.ekran('tara', pil(t), 'tara', pil(t)); hucum(t * .4, -1.2); cekili(); cayMasa(); heykel(t); yuz(FACE.bored); D.levha.visible = false;
    if (t < TZ + .05) { const p = SIN(Math.min(t, TZ)); put(D.sinek, p, S(t * 6) * .6, 0, .2 * S(t * 15), 1.5); D.kanat.forEach((k, i) => k.rotation.z = (i ? -1 : 1) * (.5 + .7 * S(t * 170))); } if (t > TZ - .08 && t < TZ + .12) for (const i of [0, 1]) isinKoy(i, [(i - .5) * .55, 1.30, 4.6], SIN(TZ)); const p = SIN(TZ); star.add(p, .7 * imp(t, TZ, 6), [1, .6, .4], imp(t, TZ, 5), .4); halka(t, TZ, p, .02, .28, 12, .10, [.4, .35, .4]);
    return view([.02 * S(t * 2), 1.52, 4.75], [.04 * S(t * 1.3), 1.51, 2.4], 34, { t });
  }, { ad: 'hedef sinek' });

  // 14) Üç yıldır kıpırdamadı: örümcek ağı, lazer noktaları
  add(T14, [0, 0, 1.7, 3], (t, lt) => {
    sifirla(); hava('alarm'); setLights([...sicakL(1.2), ...arkaL('#ff7a66', .8)]); D.raflar(1); D.duvar(1); K.visible(true); K.ekran('tara', pil(t), 'tara', pil(t)); U.ekran('tara', pil(t), 'tara', pil(t)); uyuyanlar(t, -1.6, { var: 1, reach: .15 }); cekili(); cayMasa(); const kl = kf(lt, [0, 0], [.25, 1], [1.0, 1], [1.2, -1], [1.9, -1], [2.1, 0]);
    cevre.slice(0, 9).forEach((n, i) => K.set(i, { p: [n[0] * .96, 0, n[1] + .12], yaw: n[2], head: [-.06 + .03 * S(t * 3 + i), .06 * S(t * 2 + i), .22 * kl * (i % 2 ? 1 : -1)], reach: .12, lean: .10, var: 1 })); K.flush(); heykel(t); yuz(lidB(FACE.bored, blink(t, wd('uc', 'years') + .1)));
    D.ag.visible = true; D.ag.position.set(.44, 1.60, 1.86); D.ag.rotation.set(0, -.1, PI); D.ag.scale.setScalar(1.05); put(D.sinek, [.50, 1.44 - .10 * ss(.4, 1.6, lt), 1.95], 0, 0, 0, .8); D.kanat.forEach(k => k.rotation.z = 0); star.add([.05 + .16 * S(t * 2.1), 1.40 + .13 * S(t * 3.3), 2.24], .09, [1, .3, .2], .9); star.add([-.10 + .16 * C(t * 1.7), 1.30 + .16 * S(t * 2.6 + 1), 2.24], .09, [1, .3, .2], .9);
    return view([.55 - lt * .20, 1.60, 4.10 - lt * .06], [.05, 1.30, 1.9], 38, { t });
  }, { ad: 'uc yildir' });

  // 15) Karar: mobilya
  add(T15, [0, 0, 2, 3], (t, lt) => {
    sifirla({ huzme: false }); hava('tara'); TARA_L(); D.raflar(1); D.duvar(1); U.ekran('tara', pil(t), 'tara', pil(t)); uyuyanlar(t, -1.4, { var: 1 }); cekili(); cayMasa(); heykel(t, { sq: .008 * S(t * 2.4) }); yuz(lidB(FACE.bored, blink(lt, 1.1))); D.levha.visible = false;
    return view([.015 * S(t * 2), 1.50, 4.60 - .18 * ss(0, .3, lt)], [0, 1.22, 2.2], 34, { t });
  }, { ad: 'mobilya' });

  // 16) Robot başına saksı koyar, ordu döner gider
  const saksiBas = (dy = 0, rz = 0) => { norm.root.updateMatrixWorld(true); const v = V3(.0, .80 + dy, -.05).applyMatrix4(norm.head.matrixWorld); put(D.saksi, [v.x, v.y, v.z], 0, 0, -.06 + rz); };
  add(T16, [0, 0, 1.7, 3], (t, lt) => {
    sifirla(); hava('alarm', 'uyku', ss(.7, 1.5, lt)); setLights([...sicakL(1.2), ...arkaL('#8fd0b8', .7)]); const git = ss(.95, 1.35, lt); D.raflar(1, 'uyku', 'tamam'); D.duvar(0); K.visible(true); K.ekran('tamam', pil(t), 'tamam', pil(t)); U.ekran('tamam', pil(t), 'tamam', pil(t)); cekili(); cayMasa(); U.visible(true); for (let i = 0; i < U.n; i++) { const [x, z] = izg(i, -1.5), g = ss(.2 + rnd(i) * .5, .6 + rnd(i) * .5, lt); U.set(i, { p: [x, 0, z - 1.1 * g * Math.max(0, lt - .5)], yaw: PI * g * (i % 2 ? 1 : -1), ph: t * 9 + i, walk: g, var: 1, sc: 1.02 }); } U.flush();
    heykel(t, { sq: -.05 * imp(t, TS, 7) * C((t - TS) * 24), head: [.02 + .05 * imp(t, TS, 8), 0, .08] }); yuz(FACE.bored, FACE.bored, 0, { look: [0, lerp(0, -.8, ss(TS + .05, TS + .2, t))] });
    const zip = kf(lt, [.12, 0], [.50, .92, 'out'], [.86, .92], [1.12, 0, 'in']), pl = [-.62, zip, 1.62]; K.set(0, { p: pl, yaw: .75 - 2.9 * git, arms: [kf(lt, [.1, -1.5], [.5, -2.0], [.86, -1.75], [1.1, 0]), kf(lt, [.1, -1.5], [.5, -2.0], [.86, -1.75], [1.1, 0])], head: [-.12, 0, .1 * S(t * 8)], ph: t * 10, walk: git, var: 1 }); for (let i = 1; i < 8; i++) { const n = cevre[i + (i > 5 ? 1 : 0)], g = ss(.3 + rnd(i) * .3, .8 + rnd(i) * .3, lt); K.set(i, { p: [n[0] * (1 + .25 * g), 0, n[1] - 1.3 * Math.max(0, lt - .6) * g], yaw: n[2] + PI * g * (n[0] > 0 ? 1 : -1), ph: t * 10 + i, walk: g, var: 1 }); } K.flush();
    if (t < TS) { const h = [lerp(-.40, 0, ss(.45, .84, lt)), kf(lt, [.12, .95], [.50, 2.10, 'out'], [.78, 2.10], [.86, 1.93, 'in']), lerp(1.85, 1.88, ss(.4, .8, lt))]; put(D.saksi, h, .4); } else saksiBas(0, .06 * S((t - TS) * 20) * Math.exp(-(t - TS) * 6)); boom(t, TS, [0, 1.80, 1.88], 6, .30, .10); D.ag.visible = false;
    return view([.12, 1.66, 4.75 - lt * .08], [-.06, 1.34, 1.9], 38, { t, sh: shake(t, TS, .012, 9) });
  }, { ad: 'saksi' });

  // 17) Kusursuz plan
  const gidenler = (t, lt0) => { uyuyanlar(t, -2.4, { yaw: PI, var: 0, lean: .02 }); U.ekran('tamam', pil(t)); D.raflar(0, 'uyku'); D.duvar(0); };
  add(T17, [0, 0, 1.9, 3], (t, lt) => {
    sifirla(); hava('masa'); setLights([...sicakL(1.15), ...arkaL('#8fb8ff', .5)]); gidenler(t); cekili(); cayMasa(); buhar(t); heykel(t, { head: [-.02, 0, .05 + .03 * S(t * 2)], sq: .014 * S(t * 2.4) }); yuz(lidB(FACE.bored, blink(lt, .12)), { ...FACE.smug, lid: .62, browL: [.5, .1], browR: [.7, -.1] }, ss(.15, .4, lt)); saksiBas();
    return view([-.08 + lt * .05, 1.66, 4.45 - lt * .14], [0, 1.40, 1.93], 35, { t, ap: .003, f: 2.4 });
  }, { ad: 'kusursuz plan' });

  // 18) Çay uzakta: el milim milim uzanır
  const UZAN = [CAY0[0] - YER[0] + .13, .935, CAY0[2] - YER[2] - .03];
  add(T18, [-.2, 0, 2.3, 3], (t, lt) => {
    sifirla(); hava('masa'); setLights([...sicakL(1.0), { p: [-.9, 1.9, 3.5], r: 2.2, c: '#ffd9a0', k: .7 }, ...arkaL('#8fb8ff', .5)]); gidenler(t); cekili(); cayMasa(); buhar(t, .2); const e = Q.cay.b - T18, u = kf(lt, [0, 0], [e - .15, 0], [e + .30, .30], [e + .52, .30], [e + .85, .62], [e + 1.02, .62], [T19 - T18, .90]), tit = .004 * S(t * 47) * ss(e, e + .3, lt);
    heykel(t, { hand: [{ p: mixv([-.30, .82, .52], UZAN, u).map((v, i) => v + (i === 1 ? .06 * S(u * PI) + tit : 0)), e: [HI * (1 - .35 * u), 0, .5 * u], l: lerp(.27, .46, u), pole: [-.8, .4, -.3] }, MASA_EL], roll: .14 * u, head: [.02, -.22 * ss(.3, .6, lt), .03], hipX: -.02 * u }); saksiBas(); yuz(lidB({ ...FACE.bored }, blink(lt, .25)), { ...FACE.bored, look: [-.85, .45], lid: .42, browR: [.6, -.1] }, ss(.3, .5, lt)); for (let i = 0; i < 1; i++) star.add([CAY0[0] + .05, CAY0[1] + .15, CAY0[2] + .06], .22 * ss(.7, 1.0, lt) * (.7 + .3 * S(t * 6)), [1, .85, .6], .5, .3);
    return view([-.42, 1.46, 4.72 - lt * .10], [-.26, 1.18, 2.2], 36, { t });
  }, { ad: 'cay uzakta' });

  // 19) ÇIN
  add(T19, [-.7, 0, 2.8, 1.2], (t, lt) => {
    sifirla(); hava('masa'); setLights([{ p: [-.3, 1.5, 3.7], r: 2.2, c: '#ffe0b8', k: .85 }, ...sicakL(.6)]); gidenler(t); cekili(); cayMasa(); buhar(t, .16); const u = kf(t, [T19, .72], [TC, 1, 'io'], [TC + .05, .98]); heykel(t, { hand: [{ p: mixv([-.30, .82, .52], [UZAN[0] - .055, UZAN[1] + .075, UZAN[2] - .02], u).map((v, i) => v + (i === 1 ? .004 * S(t * 47) : 0)), e: [HI * .62, 0, .55], l: .46, pole: [-.8, .4, -.3] }, MASA_EL], roll: .14 }); yuz({ ...FACE.bored, look: [-.85, .5] }); saksiBas(); D.kasik.rotation.z = -.16 * (t > TC ? S((t - TC) * 60) * Math.exp(-(t - TC) * 7) : 0) + .0;
    const p = [CAY0[0] + .06, CAY0[1] + .235, CAY0[2]]; star.add(p, .42 * imp(t, TC, 5), [1, .95, .8], imp(t, TC, 4), .3); for (let i = 0; i < 3; i++) { const q = (t - TC - i * .07) / .45; if (q > 0 && q < 1) ring.add(p, .06 + q * .65, [1, .95, .8], .8 * (1 - q)); }
    return view([-.52, 1.18, 3.95 - lt * .12], [-.62, .945, 2.8], 22, { t, sh: shake(t, TC, .004, 6) });
  }, { ad: 'CIN' });

  // 20) Bütün kafalar aynı anda döner
  add(T20, [0, 0, -1.6, 5], (t, lt) => {
    sifirla({ masa: false, kolon: false }); const u = ss(TD - .02, TD + .12, t); hava('uyku', 'alarm', u); setLights([{ p: [0, 2.2, 1.4], r: 4.6, c: u > .5 ? '#ffa088' : '#bfe0ff', k: .8 }, ...tavanL(-3, u > .5 ? '#ff8a7a' : '#bcd8ff', .6)]); const q = spring(t, TD, 26, 11), a = t > TD + .03; K.visible(true); K.ekran('tamam', pil(t), 'uyanik', pil(t)); U.ekran('tamam', pil(t), 'uyanik', pil(t)); D.raflar(a ? 1 : 0); D.duvar(a ? 1 : 0); const g = ss(TD + .5, TD + .85, t);
    for (let i = 0; i < 15; i++) { const r = Math.floor(i / 3), k = i % 3 - 1, x = k * .86 + (r % 2) * .22 - .1, z = -.75 - r * .92, s = i % 2 ? 1 : -1; K.set(i, { p: [x, .05 * Math.abs(S(t * 12 + i)) * g, z + .5 * g * (t - TD - .5)], yaw: PI + s * PI * g, head: [-.04 * q, s * (PI) * q * (1 - g), .05 * S(i) * q], reach: .8 * g, h: 1 + .05 * imp(t, TD, 6), var: a ? 1 : 0, ph: t * 11 + i, walk: g }); } K.flush();
    U.visible(true); for (let i = 0; i < U.n; i++) { const [x, z] = izg(i, -5.6); U.set(i, { p: [x, .05 * g * Math.abs(S(t * 12 + i)), z], yaw: PI + PI * ss(TD - .02 + rnd(i) * .05, TD + .16 + rnd(i) * .05, t), reach: .7 * g, var: a ? 1 : 0, sc: 1.03 }); } U.flush();
    return view([.05, 1.42 + .1 * lt, 1.72 - lt * .16], [0, 1.12, -2.6], 40, { t, sh: shake(t, TD, .025, 8) });
  }, { ad: 'kafalar doner', lines: lt => .45 * ss(TD - T20, TD - T20 + .06, lt) * (1 - ss(TD - T20 + .3, TD - T20 + .7, lt)) });

  // 21) Bırakmıyor: yudum
  const yudum = (t, o = {}) => { const u = S(t * 5) * .5 + .5, k = o.k ?? 1, h = mixv(EL, IC, k); otur({ hand: [{ p: h, g: 'grip', e: [.1, -.7, 0], l: .25 }, MASA_EL], head: [-.10 * k + .02 * u, 0, .04], sq: .008 * S(t * 10), cok: .03, ...o }); cayEl(h, -.07 - .02 * k, -2.2, 0); D.cay.rotation.set(-.42 * k, 0, 0); D.cay.position.z -= .02 * k; D.cay.position.y += .025 * k; return u; };
  add(T21, [0, 0, .8, 4.4], (t, lt) => {
    sifirla(); hava('alarm'); setLights([...sicakL(1.15), ...arkaL('#ff7a66', .9), ...tavanL(-3, '#ff8a7a', .5)]); D.raflar(1); D.duvar(1); U.ekran('uyanik', pil(t), 'uyanik', pil(t)); hucum(t, kf(lt, [0, -4.2], [1.7, .5, 'lin'])); cekili(); const k = ss(.25, .65, lt); const u = yudum(t, { k }); saksiBas(); buhar(t, .16); yuz(lidB(FACE.bored, blink(lt, .2)), { ...FACE.closed, lid: .82, mouth: { w: 30, o: .06, c: 0, s: 0 } }, k);
    return view([-.10 + lt * .05, 1.60, 4.55 - lt * .22], [0, 1.30, 1.93], 36, { t, ap: .003, f: 2.5 });
  }, { ad: 'birakmiyor' });

  // 22) İki şekerli
  add(T22, [0, 0, 1.6, 3], (t, lt) => {
    sifirla(); hava('alarm'); setLights([...sicakL(1.25), ...arkaL('#ff7a66', .9)]); D.raflar(1); D.duvar(1); K.visible(true); K.ekran('uyanik', pil(t), 'uyanik', pil(t)); U.ekran('uyanik', pil(t), 'uyanik', pil(t)); hucum(t, -.8); cekili(); cevre.slice(0, 9).forEach((n, i) => K.set(i, { p: [n[0] * 1.0, .08 * Math.abs(S(t * 9 + i)), n[1] - .25 + .15 * lt], yaw: n[2], ph: t * 12 + i, walk: 1, reach: .8 + .3 * S(t * 12 + i * 2), head: [-.05, 0, .12 * S(t * 8 + i)], var: 1 })); K.flush();
    const h = [-.12, .925, .50]; otur({ cok: .03, hand: [{ p: h, g: 'grip', e: [.05, -.8, 0], l: .25 }, { p: kf(lt, [0, [.03, 1.13, .52]], [.75, [.03, 1.14, .52]], [1.0, [.30, .98, .50]]), g: 'open', e: [2.5, .2, .9], l: .27 }], head: [.10, -.05, .05], sq: .012 * S(t * 3) }); cayEl(h, -.07, -2.2); saksiBas(); buhar(t, .13); yuz({ ...FACE.bored, look: [-.2, .7], lid: .46 }, FACE.smug, ss(.62, .82, lt));
    const s0 = wd('seker', 'two') - .02, s1 = wd('seker', 'sug') + .06; [s0, s1].forEach((a, i) => { const u = t - a, y0 = 1.17, y1 = 1.0; if (u > -.25 && u < .22) { const y = u < 0 ? y0 : y0 - 6 * u * u; if (y > y1) put(seker[i], [-.10, y, 2.44], i, .3 * u * 9, .2); } halka(t, a + .18, [-.12, 1.03, 2.43], .02, .10, 8, .05, [1, .85, .65]); });
    return view([.02, 1.52, 3.98 - lt * .12], [-.01, 1.26, 1.93], 37, { t, ap: .003, f: 2.0 });
  }, { ad: 'iki sekerli' });

  // 23) Çember: bir milyon robot
  add(T23, [0, 0, .8, 6], (t, lt) => {
    sifirla(); hava('alarm'); setLights([...sicakL(1.5), ...arkaL('#ff7a66', 1.0), ...tavanL(-3, '#ff8a7a', .7)]); D.raflar(1); D.duvar(1); U.ekran('uyanik', pil(t), 'uyanik', pil(t)); const kap = ss(0, .9, lt); K.visible(true); K.ekran('uyanik', pil(t), 'uyanik', pil(t)); cekili(); yudum(t, { k: 1 }); saksiBas(); yuz({ ...FACE.closed, lid: .82, mouth: { w: 30, o: .06, c: 0, s: 0 } });
    for (let i = 0; i < 24; i++) { const h = i < 11 ? 0 : 1, a = (h ? (i - 11) / 13 : i / 11) * PI * 2 + .3, r = (h ? 2.75 : 1.92) + 1.4 * (1 - kap), x = S(a) * r, z = 2.05 + C(a) * r; K.set(i, { p: [x, .06 * Math.abs(S(t * 12 + i)) * (1 - kap), z], yaw: a + PI, ph: t * 13 + i, walk: 1 - kap, reach: 1.0 + .05 * S(t * 30 + i), lean: .20 * kap, head: [-.1, 0, .06 * S(t * 20 + i)], var: 1 }); } K.flush();
    U.visible(true); for (let i = 0; i < U.n; i++) { const [x, z] = izg(i, 7.4), d = Math.hypot(x, z - 2.05), y = Math.atan2(-x, 2.05 - z); if (d < 3.35) { U.set(i, { p: [0, -60, 0] }); continue; } U.set(i, { p: [x, .05 * Math.abs(S(t * 11 + i)), z], yaw: y, reach: .9, lean: .12, var: 1, ph: t * 12 + i, walk: .6 }); } U.flush();
    return view([.5 - lt * .25, 5.6 - lt * .5, 7.0 - lt * .5], [0, .75, 1.2], 38, { t, sh: shake(t, T23 + .9, .02, 6) });
  }, { ad: 'cember' });

  // 24) Bir santim: pençe burnun önünde (robot masanın üstünde)
  const ROB = [.0, .775, 2.80], ortam = t => { D.raflar(1); D.duvar(1); U.ekran('uyanik', pil(t), 'uyanik', pil(t)); };
  const saldiran = (t, o = {}) => { K.visible(true); K.set(0, { p: ROB, yaw: PI, reach: 1.02, spread: -.20, lean: .06, head: [-.02, 0, .03 * S(t * 23)], var: 1, ...o }); };
  add(T24, [0, 0, 2.4, 2.6], (t, lt) => {
    sifirla({ kolon: false }); hava('alarm'); setLights([{ p: [1.5, 1.9, 3.0], r: 2.6, c: '#ffd0a8', k: .8 }, { p: [-1.2, 1.2, 2.6], r: 2.4, c: '#ff5a44', k: .7 }, ...tavanL(-1, '#ff8a7a', .4)]); ortam(t); K.ekran('uyanik', 1, 'uyanik', 1); D.telsiz.visible = D.isikM.visible = false; const tit = .004 * S(t * 60); saldiran(t, { p: [ROB[0], ROB[1], ROB[2] + kf(lt, [0, .30], [.30, 0, 'out']) + tit] }); K.flush(); heykel(t, { cok: .03, head: [-.02, 0, 0], hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, MASA_EL] }); cayEl(EL, -.07, -2.2); saksiBas(); buhar(t, .1); yuz(lidB({ ...FACE.bored, look: [0, .15] }, blink(lt, .75)));
    return view([1.72 - lt * .06, 1.50, 2.86], [0, 1.33, 2.40], 32, { t });
  }, { ad: 'bir santim' });

  // 25) Yüzde sıfır
  add(T25, [0, 0, 2.6, 2.4], (t, lt) => {
    sifirla({ kolon: false }); hava('alarm'); setLights([{ p: [-.5, 2.1, 1.8], r: 2.4, c: '#ffd0a8', k: .75 }, { p: [1.0, 1.2, 1.9], r: 2.2, c: '#ff5a44', k: .5 }]); ortam(t); D.telsiz.visible = D.isikM.visible = false; const s = t > T0, o = t > T0 + .42; K.ekran('uyanik', 1, o ? 'bitti' : s ? 'sok' : 'uyanik', s ? 0 : 1); const d = ss(T0 + .42, T0 + .62, t); saldiran(t, { reach: 1.02 - .05 * d, head: [lerp(-.02, .28, d), 0, .03 * S(t * 23) * (1 - d) + .10 * d], h: 1 - .03 * d }); K.flush(); for (let i = 1; i < 9; i++) { const x = (i - 4.5) * .8; K.set(i, { p: [x, 0, 4.5 + (i % 2) * .6], yaw: PI, reach: .9, var: 1, head: [0, 0, .05 * S(t * 20 + i)] }); } K.flush(); U.visible(true); for (let i = 0; i < U.n; i++) { const [x, z] = izg(i, 0); U.set(i, { p: [x, 0, 6 - z], yaw: PI, reach: .8, var: 1 }); } U.flush(); lamp.add([0, 1.29, 2.58], .6 + .3 * imp(t, T0, 4), [1, .35, .25], .35 * (s ? imp(t, T0, 3) : .6 + .4 * S(t * 12)));
    return view([.28 - lt * .06, 1.62, 1.34 + lt * .10], [0, 1.47, 2.7], 38, { t, sh: shake(t, T0, .008, 8) });
  }, { ad: 'yuzde sifir' });

  // 26) Üfler; robot geriye devrilir
  add(T26, [0, 0, 2.6, 3], (t, lt) => {
    sifirla({ kolon: false }); hava('alarm', 'uyku', .35); setLights([{ p: [1.5, 1.9, 3.0], r: 2.8, c: '#ffd0a8', k: .8 }, { p: [-1.2, 1.4, 2.6], r: 2.4, c: '#ff8a74', k: .4 }]); ortam(t); K.ekran('bitti', 0, 'bitti', 0); D.telsiz.visible = D.isikM.visible = false; const d = dusme(t, TU + .16), f = ss(TU - .12, TU, t) * (1 - ss(TU + .22, TU + .34, t)); saldiran(t, { lean: .06 - 1.45 * d, reach: .97, head: [.28 - .4 * d, 0, .10], p: [0, ROB[1] - .55 * d * d, ROB[2] + .14 * d] }); K.flush();
    heykel(t, { cok: .03, lean: .05 * f, head: [-.02 - .05 * ss(TU - .30, TU - .12, t) * (1 - f) + .05 * f, 0, 0], sq: .04 * ss(TU - .3, TU - .1, t) * (1 - f), hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, MASA_EL] }); cayEl(EL, -.07, -2.2); saksiBas(); yuz(FACE.bored, { ...FACE.bored, mouth: { w: 22, o: .16, c: 0, s: 0 }, browL: [.4, 0], browR: [.6, 0] }, f); for (let i = 0; i < 9; i++) { const u = (t - TU) * 3.2 - i * .10; if (u > 0 && u < 1) smoke.add([.0 + .03 * S(i * 3), 1.25 + .03 * S(i * 5) + .03 * u, 2.24 + u * .40], .05 + .10 * u, [1, 1, 1], .55 * S(u * PI)); }
    return view([1.98, 1.56, 2.98 + .10 * d], [0, 1.30, 2.52 + .12 * d], 34, { t });
  }, { ad: 'ufler' });

  // 27) Domino
  const T27b = T27 + .86, DZ0 = T27b - .02, dz = z => DZ0 + (-1.0 - z) / DOMZ;
  add(T27, [0, 0, -1.6, 4], (t, lt) => {
    sifirla({ masa: false, kolon: false }); hava('alarm', 'uyku', .25); setLights([{ p: [-1.8, 2.4, .8], r: 4.4, c: '#ffd0a8', k: .9 }, { p: [1.4, 1.2, -1.2], r: 3, c: '#ff5a44', k: .5 }, ...tavanL(-3, '#ff9a8a', .5)]); D.raflar(1); D.duvar(1); K.visible(true); K.ekran('bitti', 0, 'sok', 1); U.ekran('bitti', 0, 'uyanik', 1); uyuyanlar(t, -8.4, { var: 1, reach: .8 });
    for (let i = 0; i < 21; i++) { const r = Math.floor(i / 3), k = i % 3, x = (k - 1) * .92 + .25, z = .35 - r * .98, t0 = T27 + .02 + r * .105 + k * .02, d = dusme(t, t0), a = -1.42 * d; K.set(i, { p: [x, .25 * S(-a) + .10 * imp(t, t0 + .42, 9) * Math.abs(S((t - t0) * 20)), z], lean: a + (d === 0 ? .06 : 0), reach: lerp(1.0, .35, d), spread: .5 * d, head: [-.1 * (1 - d), 0, d ? .12 * (rnd(i) - .5) : .05 * S(t * 24 + i)], var: d > .12 ? 0 : 1 }); boom(t, t0 + .40, [x, .05, z - .7], 3, .5, .20, i); } K.flush();
    return view([-2.7 + lt * .1, 1.55, 1.9 - lt * .9], [.25, .55, -1.6 - lt * 1.0], 38, { t, sh: shake(t, T27 + .42, .02, 3) });
  }, { ad: 'domino yandan' });
  add(T27b, [0, 0, -7, 11], (t, lt) => {
    sifirla(); hava('alarm', 'uyku', ss(.2, 1.7, lt)); const on = -1 - (t - DZ0) * DOMZ; setLights([{ p: [0, 3.0, Math.max(-24, on)], r: 7, c: '#ffd0a0', k: .9 }, ...sicakL(1.1), ...tavanL(-5, '#cfe0ff', .6)]); cekili(); U.ekran('bitti', 0, 'uyanik', 1); D.raflar((z, y, i) => dz(z) + rnd(i) * .12 + y * .02 < t ? 0 : 1, 'bitti', 'uyanik'); D.duvar(t > dz(-34) ? 2 : 1); U.visible(true);
    for (let i = 0; i < U.n; i++) { const [x, z] = izg(i, -1.0), t0 = dz(z) + Math.abs(x) * .012, d = dusme(t, t0), q = yatik(i, d); U.set(i, { p: [x, q._y + .0, z], lean: q.lean + (d === 0 ? .10 : 0), yaw: (rnd(i) - .5) * .25 * d, reach: lerp(.9, .5 * rnd(i * 9), d), var: d > .15 ? 0 : 1, sc: 1.03 }); } U.flush(); for (let k = 0; k < 5; k++) { const z = -2.5 - k * 5; boom(t, dz(z) + .40, [(k % 2 ? 1 : -1) * 1.6, .1, z], 7, 1.6, .5, k); }
    yudum(t, { k: ss(.9, 1.3, lt) }); saksiBas(); yuz(FACE.bored); K.visible(false);
    return view(kf(lt, [0, [0, 4.8, 6.4]], [.5, [0, 6.6, 5.2]], [2.3, [0, 8.6, .4], 'io']), kf(lt, [0, [0, .7, .6]], [.6, [0, .4, -4.0]], [2.3, [0, .2, -11], 'io']), 46, { t, sh: [.012 * S(t * 70), .012 * C(t * 61), 0].map(v => v * ss(.2, .5, lt) * (1 - ss(1.7, 2.2, lt))) });
  }, { ad: 'domino', lines: lt => .25 * ss(.2, .5, lt) * (1 - ss(1.4, 1.9, lt)) });

  // 28) Meğer: düşen robotun avucunda fiş
  const miniKablo = (a, b, c) => { miniT.m.visible = true; miniT.set([V3(...a), V3(...b), V3(...c)], () => .011); };
  add(T28, [0, 0, .2, 2.6], (t, lt) => {
    sifirla({ masa: false, kolon: false }); hava('uyku'); setLights([{ p: [.8, 2.2, 1.6], r: 3.6, c: '#ffe0c0', k: .75 }, { p: [-.4, 1.0, .5], r: 1.8, c: '#7fd0ff', k: .7 }]); yerde(-1.9); K.visible(true); const f = Math.max(.0, S(t * 23) * S(t * 7)); K.ekran('bitti', 0, f > .72 && lt < .5 ? 'bos' : 'uzgun', 0); K.set(0, { p: [-.10, .25, .10], lean: -HI + .20, yaw: .10, reach: .25, arms: [0, -.55 - .16 * ss(.35, .7, lt)], spread: .35, head: [.26 + .04 * S(t * 2), .16 * ss(.2, .6, lt), .08], var: 1 }); K.set(1, { p: [1.05, .25, -.45], lean: -HI + .1, yaw: -.5, reach: .5, var: 0 }); K.set(2, { p: [-1.15, .25, -.5], lean: -HI + .1, yaw: .4, reach: .2, var: 0 }); K.flush();
    const u = ss(.35, .75, lt), p = [.41, .68 + .06 * u + .006 * S(t * 9), -.10 + .06 * u]; put(mini, p, -.3, .55, -.15, 1.9); miniKablo([p[0] - .01, p[1] - .12, p[2] - .05], [.62, .25, -.1], [.45, .06, .75]); star.add([p[0], p[1] + .14, p[2] + .07], .24 * u * (.7 + .3 * S(t * 8)), [1, .9, .6], .8 * u, .3);
    return view([.32 - lt * .05, 1.95 - lt * .05, 1.72 - lt * .06], [.06, .46, -.38], 36, { t });
  }, { ad: 'avucta fis' });

  // 29) Sadece priz arıyorlarmış
  add(T29, [1.0, 0, 2.6, 2.4], (t, lt) => {
    sifirla(); hava('masa', 'uyku', .4); setLights([{ p: [.9, 2.0, 3.8], r: 3, c: '#ffe0b8', k: .8 }, { p: [.7, .8, 3.5], r: 1.8, c: '#7fd0ff', k: .55 }]); yerde(); cekili(); D.uc.visible = false; K.visible(true); const e = ss(wd('meger', 'out') - .1, wd('meger', 'out') + .4, t); K.ekran('uzgun', 0, 'uzgun', 0); K.set(0, { p: [2.02, 0, 3.22], yaw: -1.75, reach: 0, arms: [-1.50 + .20 * e + .03 * S(t * 11), -.25], lean: .03, head: [-.14 + .22 * e, .95 - .15 * e, .10 * e], h: 1 - .03 * e, var: 1 }); K.flush();
    const p = [1.60, .60 - .09 * e + .005 * S(t * 11), 3.43]; put(mini, [p[0] - .05, p[1] + .06, p[2] - .08], .5, -.35, .55, 1.7); miniKablo([p[0] - .02, p[1] - .02, p[2] - .06], [1.72, .30, 3.62], [2.14, .20, 3.36]); star.add([FIS[0], FIS[1] - .02, FIS[2] + .16], .20 * (.7 + .3 * S(t * 6)), [1, .5, .4], .6, .2);
    return view([.95 + lt * .05, 1.38, 5.35 - lt * .10], [1.58, .92, 2.95], 31, { t });
  }, { ad: 'priz arar' });

  // 30) Sabah altı
  add(T30, [0, 0, -.5, 7], (t, lt) => {
    sifirla(); hava('sabah'); setLights([{ p: [-1.4, 2.4, 4.6], r: 5, c: '#ffd9a0', k: .55 }, ...tavanL(-2, '#ffd9a0', .6)]); yerde(); cekili(); yudum(t, { k: kf(lt, [.2, 0], [.55, 1], [1.2, 1], [1.5, 0]) }); saksiBas(); buhar(t, .2, [1, .9, .75]); yuz(lidB(FACE.smug, blink(lt, .9))); dust(t, [0, 2.6, 1], 120, [6, 6, 8], [1, .85, .5], .8); for (let i = 0; i < 4; i++) soft.add([(i - 1.5) * 2.0, .3, -3 - i * 3], 4.5, [1, .7, .4], .10);
    return view([.55 - lt * .22, 2.75 - lt * .12, 7.0 - lt * .22], [0, 1.65, 0], 37, { t });
  }, { ad: 'sabah' });

  // 31) En büyük göz açılması telefona
  add(T31, [0, 0, 1.9, 2.8], (t, lt) => {
    sifirla(); hava('sabah'); setLights([{ p: [-1.2, 2.0, 3.8], r: 4, c: '#ffd9a8', k: .55 }, { p: [.2, 1.15, 2.7], r: 1.0, c: '#ff7a64', k: .5 }]); yerde(); cekili(); cayMasa(); buhar(t, .1); const k = ss(TP, TP + .07, t), k2 = ss(TP + .62, TP + .85, t), h = [.17, 1.0, .45]; otur({ pos: [S(t * 58) * .005 * k * (1 - k2), 0, 1.93], cok: .03, hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, { p: h, g: 'grip', e: [0, .55, 0], l: .25 }], head: [kf(t, [TP, .15], [TP + .14, .0, 'back']), -.06, .03 + .08 * k2], sq: .06 * k * (1 - k2) - .03 * k2 }); saksiBas(.05 * imp(t, TP + .02, 9)); yuz(mixFace({ ...FACE.bored, look: [.2, .65], lid: .48 }, { ...FACE.wide, look: [.12, .35] }, k), { ...FACE.sad, look: [.15, .5] }, k2); D.telM.uniforms.uMap.value = D.telT[1]; elde(norm.root, D.tel, [.12, 1.11, .48], 0, PI - .25, -.35); dust(t, [0, 1.8, 1.5], 40, [3, 3, 4], [1, .85, .55], .7);
    return view([.10, 1.56, 4.10 - lt * .12], [.03, 1.28, 1.93], 37, { t, ap: .003, f: 2.1 });
  }, { ad: 'hala yuzde bir' });

  // 32) Kablo telefona takılı değilmiş
  add(T32, [.7, 0, 3.1, 1.4], (t, lt) => {
    sifirla(); hava('sabah'); setLights([{ p: [.1, 1.5, 4.2], r: 2.4, c: '#ffe0b0', k: .75 }]); yerde(); D.fisKoy(0, 0, [FIS[0] + .10, .10, FIS[2] + .42], [.2, .5, HI - .12]); D.fisKoy(1, 0); led(0, '#ff4a34'); D.telsiz.visible = false; D.telM.uniforms.uMap.value = D.telT[1]; const sw = .075 * S(lt * 5.2) * Math.exp(-lt * .5); D.sarjKoy(0, 0, [.62 + sw, .575 + Math.abs(sw) * .12, 3.24]); D.uc.rotation.set(PI, 0, -sw * 3.2); D.uc.scale.setScalar(1.5); otur({ hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, MASA_EL], cok: .03 }); yuz(FACE.sad); saksiBas(); put(D.tel, [.36, .775 + .145, 3.02], .18, -.16, 0); put(D.cay, CAY0, .25); star.add([.62 + sw, .53, 3.28], .16 * (.6 + .4 * S(t * 8)), [1, .95, .8], .8, .3);
    return view([.38, .98 - lt * .02, 4.25 - lt * .10], [.47, .74, 3.12], 33, { t });
  }, { ad: 'bos kablo' });

  // 33) Suçu prizde bulur
  add(T33, [.3, 0, 2.2, 3], (t, lt) => {
    sifirla(); hava('sabah'); setLights([{ p: [-1.0, 2.0, 3.8], r: 4, c: '#ffd9a8', k: .55 }, { p: [1.2, 1.3, 3.2], r: 1.6, c: '#ff7a64', k: .4 }]); yerde(); cekili(); cayMasa(); const g = ss(wd('sucu', 'out') + .30, wd('sucu', 'out') + .55, t); otur({ pos: [-.10, 0, 1.93], cok: .02, hand: [{ p: [-.33, .82, .58], e: [HI, 0, 0], l: .27 }, MASA_EL], head: [.04, lerp(.38, -.36, g), .03] }); saksiBas(); yuz({ lid: .56, look: [.9, .1], pup: 28, browL: [-.5, .9], browR: [-.5, .9], mouth: { w: 74, c: -1.0, s: 0, o: 0 } }, { ...FACE.sly, look: [-.9, .1] }, g);
    return view([.40, 1.56, 4.72 - lt * .14], [lerp(.42, .15, g), 1.24, 2.0], 36, { t });
  }, { ad: 'suclu priz' });

  // 34) Aynı hata, ayna kadraj
  add(T34, [-.7, 0, 2.2, 3], (t, lt) => {
    sifirla(); const u = ss(TAC2 - .02, TAC2 + .16, t); hava('sabah', 'iki', u); setLights([{ p: [-1.1, 2.0, 3.6], r: 3, c: '#ffe0b8', k: .6 * (1 - .6 * u) }, { p: [-FIS[0], FIS[1], 3.0], r: 1.9, c: '#8fd0ff', k: 1.6 * imp(t, TAC2, 5) + .4 * u }, { p: [.8, 1.8, 3.8], r: 3, c: '#ffd9a8', k: .4 }]); yerde(); cayMasa(); D.cay.position.x = .55; cekis(t, TAC2, 1); D.fisKoy(0, 0, [FIS[0] + .10, .10, FIS[2] + .42], [.2, .5, HI - .12]); saksiBas(); yuz(FACE.smug, FACE.smug, 0, { look: [-.7, .1], lidL: 0 }); const v = cekGor(lt, -1), q = shake(t, TAC2, .03, 9); cam.position.x += q[0]; cam.position.y += q[1]; return v;
  }, { ad: 'TAK mavi' });

  // 35) Depo 2 uyanır
  add(T35, [0, 0, .5, 6], (t, lt) => {
    sifirla({ iki: true }); hava('iki'); const dal = lt * 34 - 2.5; setLights([...sicakL(1.05), ...arkaL('#6fb0ff', .9), ...tavanL(-3, '#8fc0ff', .6)]); U.ekran('bos', 100, 'mavi', 100); D.raflar((z, y, i) => -z + rnd(i) * 3 + y * .9 < dal ? 1 : 0, 'bos', 'mavi'); D.duvar(dal > 48 ? 0 : 2); U.visible(true); for (let i = 0; i < U.n; i++) { const [x, z] = izg(i, -.75), a = -z + rnd(i) * 2 < dal, q = a ? ss(.7, 1.2, lt) : 0; U.set(i, { p: [x, .05 * q * Math.abs(S(t * 12 + i)), z], yaw: -x * .06, lean: .05 + .08 * q, reach: .8 * q, var: a ? 1 : 0, sc: 1.05 }); } U.flush(); D.fisKoy(0, 0, [FIS[0] + .10, .10, FIS[2] + .42], [.2, .5, HI - .12]); D.fisKoy(1, 0, [-FIS[0] - .10, .10, FIS[2] + .42], [.2, -.5, -HI + .12]); led(0, '#3a3f58'); led(1, '#ff4a34');
    yudum(t, { k: ss(.45, .8, lt) }); saksiBas(); buhar(t, .15); yuz(lidB(FACE.bored, blink(lt, .3)), { ...FACE.bored, lid: .62, mouth: { w: 30, o: .06, c: 0, s: 0 } }, ss(.45, .8, lt));
    return view([0, 1.72, 4.85 - lt * .10], [0, 1.52, 1.93], 38, { t, sh: shake(t, T35, .02, 6) });
  }, { ad: 'depo 2', lines: lt => .3 * (1 - ss(.4, .9, lt)) });

  // ================= Robot görüşü arayüzü (ekran tuvaline çizilir) =================
  const d0 = ov.draw.bind(ov), k = W / 1080, yaz = (c, s, x, y, px, col, al = 'left', a = 1) => { c.globalAlpha = a; c.font = `${px * k}px Anton`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(40,5,12,.85)'; c.lineWidth = px * .16 * k; c.strokeText(s, x * k, y * k); c.fillStyle = col; c.fillText(s, x * k, y * k); c.globalAlpha = 1; };
  const kose = (c, x0, y0, x1, y1, r, w, col) => { c.strokeStyle = col; c.lineWidth = w * k; c.lineCap = 'square'; for (const [a, b, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { c.beginPath(); c.moveTo(a * k, (b + sy * r) * k); c.lineTo(a * k, b * k); c.lineTo((a + sx * r) * k, b * k); c.stroke(); } }, ekr = p => { const v = V3(...p).project(cam); return [(v.x * .5 + .5) * 1080, (.5 - v.y * .5) * 1920]; };
  const arayuz = t => {
    const c = ov.x, A = t >= T13 && t < T14, B = t >= T15 && t < T16; if (!A && !B) return; const R = '#ff7a5a', ok = '#8dffb0'; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(255,60,40,.05)'; for (let y = (t * 60) % 8; y < 1920; y += 8) c.fillRect(0, y * k, 1080 * k, 3 * k); { const y = ((t * .55) % 1) * 1920, g = c.createLinearGradient(0, (y - 130) * k, 0, y * k); g.addColorStop(0, 'rgba(255,90,60,0)'); g.addColorStop(1, 'rgba(255,120,80,.28)'); c.fillStyle = g; c.fillRect(0, (y - 130) * k, 1080 * k, 130 * k); } kose(c, 40, 420, 1040, 1660, 90, 9, 'rgba(255,122,90,.85)');
    yaz(c, 'RB-1M  VISION', 1030, 240, 44, R, 'right'); yaz(c, 'BATTERY ' + pil(t) + '%', 1030, 300, 40, '#ffc94a', 'right', .75 + .25 * S(t * 8)); for (let i = 0; i < 6; i++) yaz(c, (rnd(Math.floor(t * 12) + i * 7) * 1e6 | 0).toString(16).toUpperCase().padStart(5, '0'), 66, 500 + i * 38, 28, R, 'left', .55);
    if (A) { const loc = t > wd('hareket', 'move') - .05, z = t > TZ, p = ekr(z ? SIN(TZ) : SIN(t)), r = kf(t, [T13, 170], [T13 + .4, 135], [wd('hareket', 'move'), 120], [TZ, 84]), col = loc ? '#ff4a34' : '#ffc94a'; kose(c, p[0] - r, p[1] - r, p[0] + r, p[1] + r, r * .4, 11, col); c.strokeStyle = col; c.lineWidth = 4 * k; c.beginPath(); c.arc(p[0] * k, p[1] * k, r * .62 * k, t * 4, t * 4 + 4.4); c.stroke(); yaz(c, z ? 'TARGET REMOVED' : loc ? 'TARGET: MOVING!' : 'MOTION DETECTED', p[0], p[1] - r - 26, 54, col, 'center'); }
    if (B) { const son = t > TF - .02, a = [262, 560], b = [818, 1340], col = son ? ok : '#ffc94a'; kose(c, ...a, ...b, 80, 12, col); const y = lerp(a[1], b[1], .5 + .5 * S((t - T15) * 7)); if (!son) { c.fillStyle = 'rgba(255,200,90,.65)'; c.fillRect(a[0] * k, y * k, (b[0] - a[0]) * k, 6 * k); yaz(c, 'SCANNING... ' + Math.min(99, Math.round((t - T15) / (TF - T15) * 100)) + '%', 540, 535, 54, col, 'center'); } else { const u = E.back(cl((t - TF + .02) / .16)); c.save(); c.translate(540 * k, 500 * k); c.scale(u, u); c.fillStyle = '#123a2c'; c.strokeStyle = ok; c.lineWidth = 8 * k; c.beginPath(); c.roundRect(-345 * k, -72 * k, 690 * k, 116 * k, 18 * k); c.fill(); c.stroke(); c.restore(); if (u > .7) yaz(c, 'OBJECT: FURNITURE', 540, 526, 76, ok, 'center'); const l = [['THREAT', '0%'], ['COMFORT', '7/10'], ['SMELL', 'TEA']]; l.forEach((q, i) => { const t1 = TF + .28 + i * .16; if (t > t1) { yaz(c, q[0], 850, 760 + i * 118, 34, '#ffe0d0'); yaz(c, q[1], 850, 812 + i * 118, 52, ok); } }); } }
  };
  ov.draw = (t, h, tag) => { d0(t, h, tag); arayuz(t); if (t >= T13 && t < T14 || t >= T15 && t < T16) altyaziUstte(t); };
  const altyaziUstte = () => {};

  // ================= HUD: saat + sayaç =================
  const bin = n => Math.round(n).toLocaleString('en-US'), MIL = 1e6;
  const hud = t => {
    if (t < T2 + .05) return null; let n = 0, clock = '3:07 AM', pop = 0, sh = 0, col = 'g'; const say = (a, d, b0, b1) => { const u = cl((t - a) / d); n = lerp(b0, b1, E.io(u)); pop = u < 1 ? .62 : .9 * imp(t, a + d, 6); };
    if (t >= TK) { say(T10 + .10, .55, 0, MIL); clock = '3:08 AM'; } if (t >= T16) { say(T16 + .45, .5, MIL, 0); clock = '3:15 AM'; } if (t >= TD) { say(TD + .06, .4, 0, MIL); clock = '3:16 AM'; sh = imp(t, TD, 3); } if (t >= T10 && t < T11) sh = imp(t, T10 + .1, 3); if (t >= T27) { say(T27 + .35, 2.0, MIL, 0); clock = '3:18 AM'; } if (t >= T30) { clock = '6:00 AM'; n = 0; pop = .8 * imp(t, wd('sabah', 'zero'), 5); } if (t >= T35) { say(T35 + .15, .7, 0, MIL); clock = '6:01 AM'; sh = imp(t, T35, 3); }
    col = n < 1 ? 'g' : 'o'; const cik = t > T35 + 1.0 ? 1 - cl((t - T35 - 1.0) / .16) : 1; const atla = [T10, T16, TD, T27, T30, T35].some(q => t >= q && t < q + .45); return { clock, clockC: atla ? COL.YEL : null, n: bin(n), label: 'ATTACKING', col, pop, shake: sh, in: Math.min(cik, cl((t - T2 - .05) / .28)) };
  };
  Y.basla({ hud, etiket: t => t >= T3 && t < T4 ? { s: 'THE LAZIEST GUARD ALIVE', in: cl((t - T3 - .05) / .22) } : null, flas: [[TAC, .30, 20], [TK, .45, 18], [TD, .22, 16], [TAC2, .40, 18]], iris: { x: .5, y: .56, sure: .40 } });
}
