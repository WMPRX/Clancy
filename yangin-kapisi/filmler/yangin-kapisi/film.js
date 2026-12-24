// YANGIN KAPISI: emekli itfaiyeci, elinin tersi ve dinlemeyen genç. 9:16, ElevenLabs v4 anlatım.
import { yonetmen, E, mixv, kf, imp, spring, blink, lidB, shake, COL } from '../../src/yonetmen.js';
import { setLights, G as GU } from '../../src/gfx.js';
import { cl, lerp, ss, rnd } from '../../src/kit.js';
import { KALITE } from '../../src/sdf.js';
import { Kahraman, FACE, mixFace } from '../../src/kahraman.js';
import { makeCup, cupTex } from '../../src/dekor.js';
import { Otel, KAPI, ZK, ZB, KX, KY } from './otel.js';
import { alevKart, dumanKart } from './ates.js';
import { oksijenler } from './oksijen.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;

export default async function () {
  const paletler = { koridor: ['#6d5a8c', '#a08abc', '#2c2150', .022, '#ffd9a0', .06, [1.03, 1, .98], '#ffd0a0'], alarm: ['#7c4c76', '#c07c90', '#451a36', .030, '#ff9a80', .06, [1.05, .98, .97], '#ff9a80'], yangin: ['#90566a', '#ffb274', '#7a2c18', .024, '#ffb060', .06, [1.06, 1, .94], '#ffb060'], balkon: ['#5c62a6', '#93a2e4', '#232c68', .008, '#8fa6ff', .05, [1, 1, 1.02], '#a8baff'], kesit: ['#7a74aa', '#b8b2d8', '#2a3068', .004, '#8fa6ff', .05, [1.02, 1, 1], '#b0c0ff'], sabah: ['#8c7a9a', '#e8b07c', '#e0a27c', .012, '#ffcf8a', .06, [1.03, 1, .97], '#ffe0b0'] };
  const Y = await yonetmen({ paletler, isikYonu: [.30, .78, .60] }), { sc, fxs, Q, wd, DUR, mood, view, add, put, elde, lamp, soft, star, ring, dust, steam, boom, debris, halka } = Y;
  const ot = new Otel(sc, fxs), DU = dumanKart(fxs, 60), AL = alevKart(fxs, 70); Y.sprites.push(DU, AL);
  const sade = { isim: '', kravat: null, kirli: false };
  const H = new Kahraman(sc, { ...sade, isim: 'EMEKLİ', sapka: 'baret', sapkaRenk: '#d8303a', gomlek: '#5f8fc8', yaka: '#e6f0fb', pantolon: '#5f8fc8', kemer: '#3a5a90', sac: '#c4c0d0', biyik: '#ddd9e8', kas: '#a49fb4', ayak: 'tavsan' });
  const GR = { ...sade, sapka: 'yok', gomlek: '#7d54d4', yaka: '#b99cf4', pantolon: '#2f4a78', ayak: 'spor', ayakRenk: '#35c49a' };
  const G = new Kahraman(sc, { ...GR, sac: '#e6a838' }), GK = new Kahraman(sc, { ...GR, sac: '#4a4048', ten: '#c9a08c', kapak: '#a98474', gomlek: '#5d4a8c', yaka: '#857aa4', pantolon: '#2b3452', kirli: true, ayakRenk: '#4c8474' });
  KALITE.k = .62; const MS = [ // konuklar: arka planda, daha az üçgen
    new Kahraman(sc, { ...sade, sapka: 'yok', sacTip: 'uzun', sac: '#8a3f2c', gomlek: '#f08fb0', yaka: '#ffd8e4', pantolon: '#f08fb0', gozluk: '#2b2f48', ayak: 'tavsan' }), new Kahraman(sc, { ...sade, sapka: 'yok', sacTip: 'kel', sac: '#3a2a33', biyik: '#3a2a33', gomlek: '#f3e6cc', yaka: '#ffffff', pantolon: '#c8504a', ayak: 'spor', ayakRenk: '#4a4f78' }),
    new Kahraman(sc, { ...sade, sapka: 'bere', sapkaRenk: '#3f9f7a', sac: '#5a3a2a', gomlek: '#3f9f7a', yaka: '#d8f0dc', pantolon: '#3f9f7a', ayak: 'tavsan', ayakRenk: '#f3e6cf' }), new Kahraman(sc, { ...sade, sapka: 'asci', sapkaRenk: '#f6ecdc', sac: '#2f2a3a', gomlek: '#e9dfcc', yaka: '#e2404a', onluk: '#e2404a', biyik: '#2f2a3a', pantolon: '#3a3f60', ayak: 'spor', ayakRenk: '#2f3350' })]; KALITE.k = 1;
  const O2 = oksijenler(sc, 40), cay = makeCup(sc, cupTex('ÇAY', { zemin: '#fff4df', renk: '#c8303c', sus: '#ffd24a' }), { ic: 'sivi', sivi: '#b5401c', kapak: false });

  // ================= zaman çapaları (ses.py ile AYNI) =================
  const T2 = wd('alarm', 'yangın') - .06, T3 = Q.kosu.a - .08, T4 = wd('kosu', 'panikle') - .06, T5 = wd('kosu', 'acil') - .06, T6 = Q.ama.a - .06, T7 = wd('ama', 'kolu') - .06, TERS = wd('ama', 'ters'), T8 = wd('ama', 'metal') - .06, DOK = wd('ama', 'dokundu') + .10;
  const T9 = Q.isi.a - .06, T10 = wd('isi', 'kontrol') - .06, T11 = Q.guldu.a - .06, T12 = Q.laf.a - .06, T13 = Q.itf.a - .06, T14 = Q.acti.a - .05, T15 = wd('acti', 'kapıyı') - .06, TAC = wd('acti', 'açtı') + .10, TF = Q.acti.b + .50, T17 = wd('alev', 'onu') - .06, YERE = wd('alev', 'savurdu') + .12;
  const T18 = Q.kapat.a - .08, KAP = wd('kapat', 'kapattı') + .22, T19 = wd('kapat', 'herkesi') - .10, T20 = Q.ders.a - .34, T21 = wd('ders', 'yangında') - .06, T22 = wd('ders', 'sıcaklık') - .06, T23 = Q.oksijen.a - .06, AC2 = wd('oksijen', 'açtığınızda') + .12, T24 = wd('oksijen', 'içeri') - .05, T25 = wd('oksijen', 'alevi') - .05, PAT = wd('oksijen', 'patlama') + .05;
  const T26 = Q.tersi.a - .08, T27 = wd('tersi', 'ısıyı') - .05, HIS = wd('tersi', 'hissedersiniz'), T28 = Q.refleks.a - .06, CEK = wd('refleks', 'refleksle') + .16, T29 = wd('refleks', 'de') - .30, T30 = Q.son.a - .06, T31 = wd('son', 'kapıyı') - .06, DUR_ = wd('son', 'açmak') + .05, T32 = wd('son', 'açmadan') - .06, SIRT = wd('son', 'sırtıyla') + .05;

  // ================= ortak parçalar =================
  const hepsi = [H, G, GK, ...MS], EL = [-.14, .92, .40];
  const sifirla = (pal, ...gr) => { mood(pal); ot.goster(...gr); for (const k of hepsi) k.root.visible = false; cay.visible = false; O2.visible(false); GU.uKeyDir.value.set(.30, .78, .60).normalize(); };
  const onden = (x = .42) => GU.uKeyDir.value.set(x, .72, -.62).normalize(); // -z'ye bakan yüzler için ana ışığı önden ver
  const yerel = (p, y, q) => { const dx = q[0] - p[0], dz = q[2] - p[2]; return [C(y) * dx - S(y) * dz, q[1] - p[1], S(y) * dx + C(y) * dz]; }; // dünya noktası -> karakterin kendi uzayı
  const titre = (t, s = 0) => .86 + .14 * S(t * 17 + s) * S(t * 11.3 + s * 2);
  const alev = (p, w, h, sd, isi = .5, a = 1, hiz = .3) => AL.add([p[0], p[1] + h / 2, p[2]], [w, h], [isi, sd, hiz], a);
  const duman = (p, s, sd, k = .25, a = .8, sic = 0) => DU.add(p, s, [k, sd, sic], a, S(sd * 9) * .5);
  const tavanDuman = (t, z0, z1, k = 1, n = 12, col = .30) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n, z = lerp(z0, z1, u); duman([(rnd(i * 3) - .5) * 3.2 + S(t * .5 + i) * .25, KY - .18 - .30 * rnd(i * 5) + .05 * S(t * .9 + i), z], 1.5 + .7 * rnd(i * 7), i * .37 + .1, col + .12 * rnd(i), .82 * k); } };
  const firinAlev = (t, k = 1, n = 8) => { for (let i = 0; i < n; i++) { const z = ZK - 2.0 + i / n * 1.7, h = (1.3 + 1.0 * rnd(i * 3)) * k * titre(t, i); alev([(rnd(i * 7) - .5) * 1.5, -.02, z], 1.0 + .5 * rnd(i), h, i * .13 + .05, .45 + .3 * rnd(i * 5)); } };
  const kapiAlti = (t, k = 1) => { for (let i = 0; i < 5; i++) soft.add([-.5 + i * .25, .05, ZK + .16], .30, [1, .45, .10], .55 * k * titre(t, i)); }; // kapının altından sızan kızıllık
  const koridorL = (t, z, k = 1, kirmizi = 1) => { const y = [...ot.lamba].sort((a, b) => Math.abs(a[2] - z) - Math.abs(b[2] - z)).slice(0, 4); return [...y.map(p => ({ p: [p[0] * .85, p[1], p[2]], r: 4.4, c: '#ffc684', k: .62 * k })), { p: [0, 2.5, z], r: 5.5, c: '#ff3a34', k: .85 * kirmizi * Math.max(0, S(t * 7)) }]; };
  const lambaP = () => ot.lamba.forEach(p => lamp.add([p[0] * .97, p[1] + .02, p[2]], .95, [1, .70, .36], .34));
  const PANIK = (t, s = 0) => ({ lid: 0, look: [.3 * S(t * 5 + s), 0], pup: 19, browL: [1, -.7], browR: [1, -.7], mouth: { w: 66, o: .75 + .25 * S(t * 13 + s), c: 0, s: 0 }, sweat: .2 + .6 * ((t * .9 + s) % 1) });
  const konus = (l, t) => { const w = Y.data.words.find(q => q.l === Q[l].i && t >= q.a && t < q.b); return w ? .22 + .62 * Math.abs(S((t - w.a) * 19 + .5)) : .04; }; // dudak hareketi: yalnız kelime sırasında açılır
  const tut = (h = EL, e = [0, -1, 0], l = .25) => ({ p: h, g: 'grip', e, l });
  const cayVer = (k, h = EL, ry = -1.0) => elde(k.root, cay, h, -.10, ry);
  const caybuhar = (t, a = .13) => steam(t, [cay.position.x, cay.position.y + .19, cay.position.z], [1, .95, .9], a, 7, .28);
  // panikle koşu: kollar havada, bacaklar tur atar
  const kos = (k, pos, yaw, t, s = 0, o = {}) => { const ph = t * (o.hiz ?? 15) + s * 2.1, kol = o.kol ?? 1; k.root.visible = true; k.face(o.yuz ?? PANIK(t, s)); k.pose({ pos: [pos[0], (pos[1] ?? 0) + .07 * Math.abs(S(ph)), pos[2]], yaw, lean: .16, roll: .05 * S(ph), head: [-.10, .12 * S(t * 4 + s), .08 * S(ph)], hand: [-1, 1].map(i => ({ p: kol ? [i * (.36 + .05 * S(ph * .7 + i)), 1.28 + .10 * S(ph * 1.3 + i * 1.4), .10] : [i * .32, .72 + .10 * S(ph + i), .20 * S(ph + (i > 0 ? PI : 0))], g: kol ? 'open' : 'fist', e: kol ? [-.2, 0, i * -.35 + .25 * S(ph * 1.7 + i)] : [0, 0, 0], l: .29, flip: i < 0 })), feet: [-1, 1].map((i, j) => { const a = ph + j * PI; return { p: [i * .115, .17 * Math.max(0, S(a)), .02 + .22 * C(a)], pitch: -.3 * C(a) + .4 * Math.max(0, S(a)) }; }) }); };
  const dur = (k, pos, yaw, t, s = 0, o = {}) => { k.root.visible = true; k.face(o.yuz ?? PANIK(t, s)); const z = (o.zip ?? 0) * Math.abs(S(t * 9 + s)); k.pose({ pos: [pos[0], (pos[1] ?? 0) + z, pos[2]], yaw, sq: .014 * S(t * 3 + s), head: o.bas ?? [0, .10 * S(t * 2 + s), .04 * S(t * 3 + s)], hand: o.el ?? [-1, 1].map(i => ({ p: [i * .20, 1.02 + .02 * S(t * 20 + s), .30], g: 'fist', e: [0, i * -.4, 0], l: .25 })), lean: o.lean ?? 0, twist: o.twist ?? 0, roll: o.roll ?? 0, feet: o.ayak }); };
  // sakin yürüyüş, elde çay
  const yuru = (k, pos, yaw, t, yuz, h = EL) => { const ph = t * 7; k.root.visible = true; k.face(yuz); k.pose({ pos: [pos[0], .025 * Math.abs(S(ph)), pos[2]], yaw, twist: .05 * S(ph), head: [.03, .04 * S(t * 1.3), .03 * S(ph)], hand: [tut(h), { p: [.33, .40, .05 + .10 * S(ph)] }], feet: [-1, 1].map((i, j) => { const a = ph + j * PI; return { p: [i * .115, .06 * Math.max(0, S(a)), .02 + .12 * C(a)] }; }) }); cayVer(k, h); };
  const elYon = (yaw, u) => [0, PI * (1 + u) - yaw, 0]; // u=0 avuç kapıya, u=1 elin tersi kapıya bakar
  const isiCizgi = (t, x, y, z, k = 1, n = 6) => { for (let i = 0; i < n; i++) { const u = (t * .8 + i / n) % 1; soft.add([x + (rnd(i) - .5) * .5 + .05 * S(u * 9 + i), y + u * .5, z], .16 + .10 * u, [1, .42, .10], .34 * k * S(u * PI)); } };

  // ================= ÇEKİMLER =================
  // 1) Eski otel, gece: bir pencere çoktan yanıyor.
  add(0, [60, 4, 0, 8], (t, lt) => {
    sifirla('balkon', 'cephe'); setLights([{ p: [60, 1.6, 1.6], r: 4.5, c: '#ffc27a', k: 1 }, { p: [60.75, 6.2, 1.3], r: 4.2, c: '#ff7a2a', k: 1.5 * titre(t) }, { p: [60, 3.6, 1.8], r: 3, c: '#ffcf5a', k: .8 }]);
    for (let i = 0; i < 12; i++) { const u = (t * .32 + i / 12) % 1; duman([60.75 + .4 * S(i * 2 + u * 3) + u * .9, 6.5 + u * 4.2, .5 + .2 * rnd(i)], .7 + 1.7 * u, i * .31, .22 + .2 * u, .9 * (1 - u) * ss(0, .12, u), .55 * (1 - u * 2.2 > 0 ? 1 - u * 2.2 : 0)); }
    for (let i = 0; i < 5; i++) alev([60.45 + i * .15, 5.45, .22 + i * .02], .55, (1.1 + .5 * rnd(i)) * titre(t, i), i * .19, .6); lamp.add([60.75, 6.0, .4], 3.2, [1, .45, .12], .55 * titre(t));
    return view([60 + .9 - lt * .28, 1.1 + lt * .55, 11.6 - lt * 1.1], [60.12, 4.5 + lt * .42, 0], 38, { t, roll: -.03 + lt * .02 });
  }, { ad: 'otel' });

  // 2) Alarm zili.
  add(T2, [-1.8, 2.2, -6.6, 2.4], (t, lt) => {
    sifirla('alarm', 'koridor'); ot.alarm(t); setLights([{ p: [-1.0, 2.5, -6.0], r: 3.2, c: '#ffd9a8', k: .75 }, { p: [-1.45, 2.95, -6.6], r: 3.6, c: '#ff2a20', k: 1.6 * Math.max(.1, S(t * 7)) }]);
    lamp.add([-1.72, 2.75, -6.6], 1.9, [1, .16, .08], .25 + .6 * Math.max(0, S(t * 7))); for (let i = 0; i < 3; i++) { const u = (t * 2.6 + i / 3) % 1; ring.add([-1.60, 2.18, -6.6], .55 + u * 1.3, [1, .85, .6], .65 * (1 - u)); } tavanDuman(t, -8.5, -5, .8, 7);
    return view([.62 - lt * .14, 2.02, -5.75 - lt * .08], [-1.8, 2.16, -6.62], 38, { t, sh: [S(t * 91) * .008, C(t * 77) * .008, 0], roll: .05 * S(t * 9) });
  }, { ad: 'zil' });

  // 3) Kapılar birer birer patlar, konuklar koridora fırlar.
  add(T3, [0, 0, 1, 7], (t, lt) => {
    sifirla('alarm', 'koridor'); onden(.42); setLights(koridorL(t, 1)); lambaP(); tavanDuman(t, 7, -3.5, 1.2, 15);
    const D = [[4, 0, .02], [3, 1, .26], [2, 2, .50], [1, 3, .74]]; for (const [d, m, a] of D) { const o = ot.odalar[d], u = cl((lt - a) / .55); o.k.rotation.y = -1.9 * (u > 0 ? spring(lt, a, 13, 6) : 0); boom(t, T3 + a + .08, [o.s * 1.5, .1, o.z], 5, .5, .22, d);
      if (lt > a + .06) { const w = ss(a + .06, a + .55, lt), x = lerp(o.s * 1.75, o.s * .42, w); kos(MS[m], [x, .22 * S(cl((lt - a) / .5) * PI), o.z + .10 - .62 * Math.max(0, lt - a - .55)], lerp(-o.s * PI / 2, PI, ss(a + .3, a + .8, lt)), t, m); } }
    return view([.12 * S(lt), 1.42, -5.6 - lt * .35], [0, 1.25, 2], 45, { t, sh: shake(t, T3 + .1, .015, 3) });
  }, { ad: 'odalar' });

  // 4) Panik koşusu; arkada çayını döken yok: emekli itfaiyeci yürüyor.
  add(T4, [0, 0, 0, 5], (t, lt) => {
    sifirla('alarm', 'koridor'); const z = 3.4 - lt * 3.6; onden(.42); setLights(koridorL(t, z + 1)); lambaP(); tavanDuman(t, z + 7, z - 1, 1.15, 13);
    kos(MS[1], [-.86, 0, z + .35], PI, t, 1); kos(MS[0], [.84, 0, z + .1], PI, t, 0); kos(MS[2], [-.98, 0, z + 1.5], PI, t, 2); kos(MS[3], [.95, 0, z + 1.4], PI, t, 3); kos(G, [.42, 0, z + 2.2], PI, t, 5, { kol: 0, yuz: { ...FACE.bored, lid: .2, browL: [-.3, .9], browR: [-.3, .9], mouth: { w: 70, o: .35, c: 0, s: 0 } } });
    yuru(H, [-.22, 0, z + 3.0], PI, t, lidB(FACE.bored, blink(lt, .5))); caybuhar(t);
    return view([.05, 1.30, z - 2.35], [-.02, 1.05, z + 1.2], 45, { t, roll: .035 * S(t * 7) });
  }, { ad: 'panik', lines: () => .35 });

  // 5) Kapalı acil çıkış kapısı: hepsi önünde yığılır.
  add(T5, [0, 0, -7.4, 4], (t, lt) => {
    sifirla('alarm', 'koridor'); setLights([...koridorL(t, -7, .9), { p: [0, 2.5, -8.5], r: 2.6, c: '#3aff9a', k: .7 }, { p: [0, .3, -8.6], r: 1.8, c: '#ff7a20', k: .8 * titre(t) }]); lambaP(); kapiAlti(t); tavanDuman(t, -8.7, -4.6, 1, 10); lamp.add([0, 2.42, -8.8], 1.7, [.25, 1, .55], .30);
    const g = [[-.92, -7.25, 0], [.95, -7.2, 1], [-1.15, -6.35, 2], [1.12, -6.25, 3]]; for (const [x, z, m] of g) { const u = ss(0, .55, lt); u < .98 ? kos(MS[m], [x, 0, lerp(z + 2.4, z, u)], PI, t, m) : dur(MS[m], [x, 0, z], PI - Math.sign(x) * .75, t, m, { zip: .09, bas: [0, Math.sign(x) * -.35 + .4 * S(t * 5 + m), 0] }); }
    return view([.05, 1.75, -3.3 - lt * .55], [0, 1.30, -9], 40, { t, sh: shake(t, T5 + .5, .02, 6) });
  }, { ad: 'kapali kapi' });

  // 6) Emekli itfaiyeci: portre, tek yudum.
  add(T6, [0, 0, -4, 3.5], (t, lt) => {
    sifirla('koridor', 'koridor'); const z = -3.4 - lt * .22; onden(.42); setLights([...koridorL(t, -4.6, .9, .5), { p: [-.9, 1.9, -5.4], r: 3, c: '#ffd2a0', k: .7 }]); lambaP(); tavanDuman(t, 5, -4, .85, 10);
    const y = kf(lt, [.95, 0], [1.25, 1], [1.95, 1], [2.25, 0]), h = mixv(EL, [-.055, 1.035, .335], y); yuru(H, [0, 0, z], PI, t, lidB(mixFace(FACE.bored, { ...FACE.closed, lid: .8, mouth: { w: 26, o: .08, c: 0, s: 0 } }, y), blink(lt, .4)), h); caybuhar(t);
    return view([.16 - lt * .05, 1.26, -5.95], [0, 1.10, z], 35, { t });
  }, { ad: 'emekli' });

  // 7) El kola uzanır, durur, TERS döner.
  add(T7, [.4, 0, -8.6, 1.8], (t, lt) => {
    sifirla('koridor', 'koridor'); GU.uKeyDir.value.set(-.55, .66, .50).normalize(); setLights([{ p: [-.6, 1.9, -7.6], r: 2.8, c: '#ffd9ae', k: .95 }, { p: [1.0, 1.7, -7.6], r: 2.4, c: '#ff9a70', k: .5 }, { p: [.2, .3, -8.6], r: 1.6, c: '#ff7a20', k: .8 * titre(t) }]); ot.ac(0, .25);
    const p = [.98, 0, -8.18], y = PI + .42, a = t - TERS, u = ss(-.02, .34, a), q = kf(t, [T7, [.62, .80, -8.38]], [T7 + .42, [.50, 1.02, -8.70], 'out'], [TERS - .22, [.50, 1.02, -8.70]], [TERS + .12, [.44, 1.13, -8.55], 'out'], [TERS + .9, [.40, 1.17, -8.57]]);
    H.root.visible = true; H.face({ ...FACE.bored, look: [.5, .3] }); H.pose({ pos: p, yaw: y, lean: .10, head: [.12, .1, 0], hand: [tut([-.24, .84, .34]), { p: yerel(p, y, q), g: 'open', e: elYon(y, u), l: .30 }] }); cayVer(H, [-.24, .84, .34]);
    if (a > 0) { star.add([q[0] - .06, q[1] + .14, q[2] + .10], .55 * imp(t, TERS + .30, 5) * (t > TERS + .30 ? 1 : 0), [1, .9, .55], 1, a); halka(t, TERS + .28, [q[0], q[1] + .05, q[2] + .05], .10, .28, 10, .06); }
    return view([-.50 + lt * .05, 1.34, -7.42], [.60, 1.10, -8.62], 40, { t });
  }, { ad: 'el ters' });

  // 8) Elinin sırtı, kapının üst kısmında.
  const dokun = (t, o = {}) => { const p = [.22, .05 * (o.par ?? 1), -8.34], y = PI * 1.24, q = o.q ?? [-.20, 1.50, -8.885]; H.root.visible = true; H.pose({ pos: p, yaw: y, lean: -.02, sq: .02 + .006 * S(t * 2.4), head: o.bas ?? [-.10, .10, .05], hand: [tut([-.26, .86, .30]), { p: yerel(p, y, q), g: 'open', e: [-.10, -y, .10], l: .37 }], feet: [{ p: [-.115, -.05, .02], pitch: .32 }, { p: [.115, -.05, .02], pitch: .32 }] }); cayVer(H, [-.26, .86, .30]); caybuhar(t); };
  add(T8, [.2, 0, -8.4, 2.4], (t, lt) => {
    const k = ss(DOK, DOK + .5, t); sifirla('koridor', 'koridor'); GU.uKeyDir.value.set(-.55, .66, .50).normalize(); setLights([{ p: [-1.4, 2.0, -7.0], r: 3.4, c: '#ffd9ae', k: .95 }, { p: [1.0, 2.3, -7.4], r: 3, c: '#ff5a48', k: .5 * Math.max(0, S(t * 7)) }, { p: [0, 1.6, -8.5], r: 1.5, c: '#ff7a20', k: .8 * k }, { p: [.2, .3, -8.6], r: 1.6, c: '#ff7a20', k: .8 * titre(t) }]); ot.ac(0, .18 + .4 * k); kapiAlti(t);
    const q = kf(t, [T8, [-.30, 1.20, -8.55]], [DOK - .30, [-.21, 1.48, -8.72], 'io'], [DOK, [-.20, 1.50, -8.875], 'in']); H.face(lidB({ ...FACE.bored, look: [-.1, -.45], browR: [.6, -.1] }, blink(lt, .5))); dokun(t, { q });
    halka(t, DOK, [-.20, 1.57, -8.84], .10, .42, 14, .09, [1, .8, .5]); isiCizgi(t, -.20, 1.50, -8.84, k); star.add([-.20, 1.66, -8.80], .7 * (t > DOK ? imp(t, DOK, 6) : 0), [1, .75, .4], 1);
    return view([-1.52, 1.40, -7.32 - lt * .06], [.02, 1.20, -8.56], 41, { t, sh: shake(t, DOK, .008, 9) });
  }, { ad: 'dokunur' });

  // 9) Isı yükselir: metal alttan üste kızarır.
  add(T9, [0, 0, -8.4, 2.6], (t, lt) => {
    const u = ss(.1, 1.7, lt); sifirla('koridor', 'koridor'); setLights([{ p: [1.2, 1.9, -7.0], r: 3.4, c: '#ffd9ae', k: .75 }, { p: [0, lerp(.3, 1.9, u), -8.4], r: 2.4, c: '#ff6a1c', k: 1.1 * titre(t) }]); ot.ac(0, lerp(.25, .85, u)); kapiAlti(t, 1.3); H.face(FACE.bored); 
    for (let i = 0; i < 22; i++) { const w = (t * .62 + rnd(i)) % 1; const x = (rnd(i * 3) - .5) * 1.02, yy = .15 + w * 1.60 * (.35 + .65 * u); soft.add([x, yy, ZK + .20], [.055, .50], [1, .50, .12], .85 * S(w * PI)); if (i < 9) soft.add([x + .03 * S(t * 9 + i), yy + .24, ZK + .22], .10, [1, .82, .35], .9 * S(w * PI)); }
    for (let i = 0; i < 5; i++) soft.add([-.4 + i * .2, 1.80, ZK + .22], .5, [1, .30, .08], .40 * u * titre(t, i));
    return view([.10, lerp(.75, 1.42, u), -6.55 + .10 * lt], [0, lerp(.55, 1.22, u), -9], 39, { t });
  }, { ad: 'isi yukselir' });

  // 10) Termometre gibi bir el: göz ele kayar, ter damlası.
  add(T10, [.2, 0, -8.4, 2.2], (t, lt) => {
    sifirla('koridor', 'koridor'); GU.uKeyDir.value.set(-.55, .66, .50).normalize(); setLights([{ p: [-1.4, 1.9, -7.2], r: 3, c: '#ffd9ae', k: .95 }, { p: [0, 1.7, -8.5], r: 1.9, c: '#ff6a1c', k: 1.2 * titre(t) }]); ot.ac(0, .75); const k = ss(1.1, 1.35, lt); H.face(lidB({ ...mixFace({ ...FACE.bored, look: [0, 0] }, { ...FACE.bored, lid: .28, look: [-.45, .25], browL: [-.3, .7], browR: [.2, .5] }, k), sweat: .1 + .28 * lt }, Math.max(blink(lt, .45), blink(lt, 1.7)))); dokun(t, { bas: [-.08, .06, .05] }); isiCizgi(t, -.20, 1.48, -8.84, 1.2);
    return view([-1.16 + lt * .05, 1.42, -7.60], [.04, 1.32, -8.52], 41, { t });
  }, { ad: 'olcer' });

  // 11) Genç, kalabalığı yarıp güler.
  const kalabalikArka = t => { dur(MS[0], [-.95, 0, -3.7], PI - .2, t, 0); dur(MS[1], [.98, 0, -3.6], PI + .2, t, 1); dur(MS[2], [-.42, 0, -2.75], PI, t, 2); dur(MS[3], [.55, 0, -2.6], PI, t, 3); };
  add(T11, [0, 0, -4.4, 3.4], (t, lt) => {
    sifirla('alarm', 'koridor'); onden(.42); setLights([...koridorL(t, -4.8), { p: [.6, 2.0, -6.3], r: 3.2, c: '#ffdcb4', k: .7 }]); lambaP(); tavanDuman(t, 5, -4, .85, 10); kalabalikArka(t); const T_ = wd('guldu', 'öfkeyle') - T11, g = ss(T_ - .1, T_ + .15, lt), z = kf(lt, [0, -3.0], [.6, -4.55, 'out']);
    const gul = Math.abs(S(t * 15)) * g; dur(G, [.02, 0, z], PI, t, 0, { yuz: mixFace({ ...FACE.sly, lid: .3, browL: [-.4, 1.1], browR: [-.2, 1.1] }, { lid: .42, low: .22, look: [0, .1], pup: 28, browL: [-.5, 1.3], browR: [-.5, 1.3], mouth: { w: 104, o: .45 + .5 * gul, c: 0, s: 0 } }, g), bas: [-.22 * g + .05 * gul, .05 * S(t * 3), .06 * S(t * 7) * g], el: [{ p: mixv([-.30, .60, .24], [-.17, .72, .30], g), g: 'fist', e: [0, .5, 0], l: .25 }, { p: mixv([.40, .80, .30], [.17, 1.02, .56], g), g: 'fist', e: [0, 0, 0], l: .30 }], lean: -.08 * g + .03 * gul });
    return view([.06, 1.18, -6.80 - lt * .05], [0, 1.02, -4.5], 39, { t });
  }, { ad: 'genc guler' });

  // 12) "Kapıyı okşayacak zaman değil!"
  add(T12, [0, 0, -4.4, 3], (t, lt) => {
    sifirla('alarm', 'koridor'); onden(.42); setLights([...koridorL(t, -4.8), { p: [.6, 1.9, -6.0], r: 3, c: '#ffdcb4', k: .8 }]); lambaP(); tavanDuman(t, 5, -3.6, .85, 8); dur(MS[0], [-.95, 0, -3.5], PI - .2, t, 0); dur(MS[1], [.98, 0, -3.4], PI + .2, t, 1);
    const a = wd('laf', 'okşayacak') - T12, ok = ss(a - .15, a + .08, lt) * (1 - ss(a + .52, a + .72, lt)), b = konus('laf', t), son = ss(a + .55, a + .75, lt), sv = S((lt - a) * 13) * ok;
    dur(G, [0, 0, -4.55], PI, t, 0, { yuz: { ...mixFace({ lid: .12, look: [0, 0], pup: 24, browL: [-.6, 1.6], browR: [-.6, 1.6] }, { lid: .50, look: [.5, -.2], pup: 28, browL: [.7, .2], browR: [.9, -.4] }, ok), mouth: { w: 88, o: b, c: -.3, s: 0 } }, bas: [-.06 + .10 * b, .06 * S(t * 5) + .15 * ok, .05 * S(t * 9)], lean: .07 + .04 * b, el: [{ p: [-.22, .70, .28], g: 'fist', e: [0, .5, 0], l: .25 }, { p: mixv(mixv([.24, 1.12 + .05 * S(t * 16), .44], [.36 + .10 * sv, 1.24, .42], ok), [.33, 1.20, .40], son), g: ok > .5 ? 'open' : 'fist', e: ok > .5 ? [0, 0, -.35 + .25 * sv] : [0, 0, 0], l: .31 }] });
    return view([.10, 1.20, -6.42 - .06 * lt], [.03, 1.08, -4.55], 38, { t, sh: [.004 * S(t * 60) * b, .004 * C(t * 53) * b, 0] });
  }, { ad: 'laf' });

  // 13) "İçerisi fırın gibi, sakın açmayın!"
  add(T13, [0, 0, -8, 3], (t, lt) => {
    const b = konus('uyari', t), k = ss(Q.uyari.a - T13 - .12, Q.uyari.a - T13 + .1, lt); sifirla('koridor', 'koridor'); setLights([{ p: [.9, 2.0, -6.4], r: 3.4, c: '#ffd9ae', k: .95 }, { p: [0, 1.5, -8.6], r: 2.2, c: '#ff6a1c', k: 1.1 * titre(t) }, { p: [-1, 2.5, -7], r: 3, c: '#ff3a34', k: .6 * Math.max(0, S(t * 7)) }]); ot.ac(0, .8); kapiAlti(t, 1.2); isiCizgi(t, -.3, 1.3, -8.75, 1.2, 8); tavanDuman(t, -8.7, -7.6, .8, 5);
    H.root.visible = true; H.face({ ...mixFace(FACE.bored, { lid: .16, look: [0, 0], pup: 25, browL: [-.4, 1.2], browR: [-.4, 1.2] }, k), mouth: { w: 74, o: Math.max(.04, b * 1.05) * k, c: -.4, s: 0 }, sweat: .3 });
    H.pose({ pos: [0, 0, -8.02], yaw: lerp(.9, 0, ss(0, .35, lt)), lean: .05 * k + .03 * b, head: [-.03 + .05 * b, .04 * S(t * 3), .03 * S(t * 11) * k], sq: .015 * b, hand: [tut([-.20, .86, .36]), { p: mixv([.34, .70, .25], [.27, 1.12, .52], k), g: 'open', e: [-.12, 0, -.10], l: .31 }] }); cayVer(H, [-.20, .86, .36]); caybuhar(t);
    return view([.12, 1.26, -6.06 - .10 * lt], [0, 1.10, -8.02], 37, { t, sh: [.004 * S(t * 60) * b, .004 * C(t * 53) * b, 0] });
  }, { ad: 'uyari' });

  // 14) Genç, burnu havada yanından geçer.
  add(T14, [.4, 0, -7.8, 3], (t, lt) => {
    sifirla('alarm', 'koridor'); const L = T15 - T14, u = ss(0, L * .92, lt), z = lerp(-6.35, -8.12, u), x = lerp(.60, 1.02, u); setLights([...koridorL(t, -7.4, .8, .7), { p: [-.9, 2.1, -6.6], r: 3.4, c: '#ffd9ae', k: .8 }, { p: [0, 1.4, -8.6], r: 2, c: '#ff6a1c', k: .9 * titre(t) }]); ot.ac(0, .8); kapiAlti(t); tavanDuman(t, -8.8, -6.6, .8, 6);
    kos(G, [x, 0, z], PI + .12, t, 0, { kol: 0, hiz: 10, yuz: { ...FACE.closed, lid: .95, browL: [.8, .3], browR: [.8, .3], mouth: { w: 74, c: .8, s: .8, o: 0 } } }); G.head.rotation.set(-.26, .80, .05);
    const by = lerp(.75, 1.9, u); H.root.visible = true; H.face({ ...mixFace(FACE.bored, FACE.wide, .55), look: [.75, 0], mouth: { w: 60, o: .10 + .5 * Math.abs(S(t * 12)), c: 0, s: 0 }, sweat: .5 }); H.pose({ pos: [-.32, 0, -7.95], yaw: by * .75, head: [0, by * .22, 0], twist: .1 * u, hand: [tut([-.20, .84, .34]), { p: [.36, 1.02, .46], g: 'open', e: [0, 0, -.5], l: .32 }] }); cayVer(H, [-.20, .84, .34]);
    return view([-1.25, 1.40, -4.95 - .12 * lt], [.56, 1.04, -7.75], 42, { t });
  }, { ad: 'dinlemez' });

  // 15) TAK: kol çekilir. Müzik susar, içeriye hava emilir, bir nefeslik sessizlik.
  add(T15, [.4, 0, -8.4, 2.6], (t, lt) => {
    const ac = kf(t, [TAC, 0], [TAC + .10, .30, 'out'], [TF - .16, .38], [TF, .9, 'in']), k = ss(TAC - .02, TAC + .14, t), em = ss(TAC + .2, TAC + .5, t); sifirla('koridor', 'koridor'); mood('koridor', 'yangin', k); setLights([{ p: [-.6, 2.1, -6.6], r: 3.6, c: '#ffd9ae', k: .85 }, { p: [.85, 1.2, -8.75], r: 2.6, c: '#ff8a2a', k: 2.0 * k * titre(t) }, { p: [0, 1.4, -8.6], r: 1.8, c: '#ff6a1c', k: .8 }]); ot.ac(ac, .8 * (1 - .4 * k)); firinAlev(t, .75 + .25 * em);
    const p = [.98, 0, -8.34], y = -PI * .42, q = ot.nokta(ac, KAPI.kol, 1.0, .17), cek = ss(TAC - .28, TAC - .05, t); G.root.visible = true; G.face(mixFace(mixFace({ ...FACE.smug, look: [-.4, .1] }, { ...FACE.smug, lid: .35, browL: [-.5, 1.2], browR: [-.5, 1.2], look: [-.5, .2] }, cek * (1 - k)), { ...FACE.wide, look: [-.75, 0], sweat: .3 }, em));
    G.pose({ pos: p, yaw: y, lean: .05 + .05 * cek - .20 * k * (1 - .5 * em), head: [-.02, .10 + .12 * em, .03], hand: [{ p: [-.33, .42, .04] }, { p: yerel(p, y, q), g: 'fist', e: [0, 0, 0], l: .36 }] });
    for (let i = 0; i < 6; i++) soft.add([.62 + .03 * i, .25 + i * .32, ZK + .12], .85, [1, .55, .16], .42 * k * titre(t, i)); star.add([.60, 1.10, ZK + .25], .9 * (t > TAC ? imp(t, TAC, 6) : 0), [1, .85, .5], 1, .4); halka(t, TAC, [.55, 1.0, ZK + .2], .1, .7, 12, .15, [1, .85, .6]);
    if (em > 0) for (let i = 0; i < 26; i++) { const u = (t * 1.5 + rnd(i)) % 1, w = 1 - u; soft.add([lerp(.62, (rnd(i * 3) - .5) * 3, w), lerp(1.0, .3 + 1.8 * rnd(i * 5), w), lerp(ZK + .1, ZK + 2.6, w)], .05 + .05 * w, [.75, .90, 1], .8 * em * S(u * PI)); } // kapıya emilen hava
    return view([-.98 + lt * .04, 1.38, -6.30], [.40, 1.04, -8.55], 40, { t, sh: shake(t, TAC, .03, 9) });
  }, { ad: 'TAK' });

  // 16) Alev dalgası.
  add(TF, [0, 0, -7, 4], (t, lt) => {
    sifirla('yangin', 'koridor'); const w = kf(lt, [0, 0], [.35, .45, 'out'], [1.2, .62], [T17 - TF, 1.0, 'in']); ot.ac(kf(lt, [0, .9], [.14, 2.0, 'out'], [.5, 1.85]), 0); setLights([{ p: [0, 1.5, lerp(-9.5, -6, w)], r: 6.5, c: '#ff8a2a', k: 2.0 * titre(t) }, { p: [0, 2.4, -5.0], r: 4, c: '#ffb060', k: .9 }, ...koridorL(t, -5, .5, 0).slice(0, 3)]); firinAlev(t, 1.35, 7);
    tavanDuman(t, -8.6, -4.2, ss(0, .5, lt), 12, .20); for (let i = 0; i < 16; i++) { const u = (t * .85 + i / 16) % 1, z = lerp(ZK - .4, lerp(-7.2, -5.6, w), u); duman([(rnd(i) - .5) * (1 + 2.4 * u), 1.1 + 1.2 * u + .4 * rnd(i * 3), z - .2], .7 + 1.5 * u, i * .27, .18, .85 * S(Math.min(1, u * 1.2) * PI), .8 * (1 - u)); }
    const zf = lerp(-9.2, -6.15, w), al = []; for (let i = 0; i < 26; i++) { const u = rnd(i * 3), r = .25 + .75 * rnd(i * 5), a = i * 2.4; al.push([zf - 1.9 * u, C(a) * r * lerp(.45, 1.15, w) * (1 - .35 * u), .55 + S(a) * r * .75 * w, i]); } al.sort((a, b) => a[0] - b[0]); for (const [z, x, y, i] of al) alev([x, Math.max(-.05, y - .55), z], (.9 + .6 * rnd(i)) * lerp(.7, 1.2, w), (1.35 + .8 * rnd(i * 7)) * lerp(.7, 1.15, w) * titre(t, i), i * .17, .35 + .5 * rnd(i * 9), ss(0, .1, lt), .7);
    ot.yuzle([.05 * S(t * 9), 1.30 + .15 * w + .05 * S(t * 13), zf + .12], .75 + .65 * w, [.2 * S(t * 3), -.2], .75 + .25 * S(t * 15), 1);
    const gx = [.92, 0, -6.35]; dur(G, gx, -.25 + .1 * S(t * 30) * .2, t, 0, { yuz: { ...FACE.wide, pup: 15, look: [-.35, 0], mouth: { w: 70, o: .55 + .5 * ss(.3, .9, lt), c: 0, s: 0 }, sweat: .5 }, lean: -.10 - .06 * w, bas: [-.05, -.25, .06 * S(t * 40)], el: [{ p: [-.34, 1.20 + .02 * S(t * 40), .12], g: 'open', e: [0, 0, .4], l: .29, flip: true }, { p: [.34, 1.22 + .02 * C(t * 40), .12], g: 'open', e: [0, 0, -.4], l: .29 }] });
    debris(t, TF + .04, [0, 1, -8.6], 30, 3.4); boom(t, TF + .02, [0, .1, -8.3], 10, 1.4, .45); for (let i = 0; i < 24; i++) { const u = (lt * .9 + rnd(i)) % 1; star.add([(rnd(i * 3) - .5) * 3, .3 + 2.2 * rnd(i * 5) + .5 * u, lerp(-8.6, -4.6, u)], .10 + .08 * rnd(i), [1, .7, .25], S(u * PI)); }
    return view([-.12, 1.20, -3.55 + .35 * lt], [.12, 1.18, -8], 44, { t, sh: shake(t, TF, .07, 2.4), roll: .03 * S(t * 11) });
  }, { ad: 'alev dalgasi', lines: lt => .55 * ss(0, .2, lt) });

  // 17) Genç uçar, yüzüstü kayar, isli kalır.
  add(T17, [0, 0, -3, 4.5], (t, lt) => {
    sifirla('yangin', 'koridor'); ot.ac(1.85, 0); setLights([{ p: [0, 1.4, -8.0], r: 6, c: '#ff8a2a', k: 1.8 * titre(t) }, { p: [.6, 1.8, .6], r: 4, c: '#ffd9ae', k: .9 }, ...koridorL(t, -2, .6, .4).slice(0, 4)]); firinAlev(t, 1.3, 7); for (let i = 0; i < 7; i++) alev([(i - 3) * .24, -.02, ZK + .05 + .10 * i % .3], .8, (1.7 + .5 * rnd(i)) * titre(t, i), i * .23, .6, 1, .6); tavanDuman(t, -8.6, 0, 1, 14, .18);
    const D = YERE - T17, z = kf(lt, [0, -7.2], [D, -2.35, 'lin'], [D + .75, -1.45, 'out']), y = lt < D ? .25 + 3.9 * (lt / D) * (1 - lt / D) * .62 : .02 + .10 * Math.abs(S((lt - D) * 11)) * Math.exp(-(lt - D) * 7), don = lt < D ? kf(lt, [0, .2], [D * .85, 1.45 + PI * 0]) : PI / 2, yer = ss(D, D + .1, lt), kay = 1 - ss(D, D + .75, lt);
    GK.root.visible = true; GK.face(mixFace({ ...FACE.wide, pup: 15, mouth: { w: 74, o: 1.0 + .15 * S(t * 30), c: 0, s: 0 } }, { lid: .30, lidR: .22, look: [0, .1], pup: 18, browL: [1, -1], browR: [.4, -.4], mouth: { w: 74, c: 0, s: .2, o: .12 } }, ss(D + .3, D + .5, lt)));
    const sl = t * 26; GK.pose({ pos: [.04, y + .10, z], yaw: 0, head: [-1.42 * lerp(.6, 1, yer), .10 * S(t * 5) * (1 - yer), .10 * S(sl) * (1 - yer)], hand: [{ p: mixv([-.42, 1.25 + .08 * S(sl), .12], [-.44, 1.20, .16], yer), g: 'open', e: [0, 0, .5], l: .30, flip: true }, { p: mixv([.42, 1.25 + .08 * C(sl), .12], [.46, 1.12, .16], yer), g: 'open', e: [0, 0, -.5], l: .30 }], feet: [{ p: [-.16, .05, -.05 + .15 * S(sl) * (1 - yer)], pitch: .9 }, { p: [.16, .05, -.05 - .15 * S(sl) * (1 - yer)], pitch: .9 }] }); GK.root.rotation.x = don;
    boom(t, YERE, [0, .02, -1.6], 9, .9, .32); boom(t, YERE + .16, [0, .02, -1.0], 6, .7, .22, 3); debris(t, YERE, [0, .1, -1.6], 12, 1.8); const hx = [.04, .55, z + 1.25]; for (let i = 0; i < 7; i++) { const u = (t * .8 + i / 7) % 1; duman([hx[0] + .12 * S(i * 3 + u * 5), hx[1] + .1 + u * .8, hx[2] - .15 - (lt < D ? u * 1.4 : 0)], .16 + .34 * u, i * .29, .25, .85 * S(u * PI)); }
    return view([.22, kf(lt, [0, .95], [D, .55], [D + .8, .62]), 1.75 + .12 * lt], [.04, kf(lt, [0, 1.15], [D, .55], [D + .6, .60]), -2.5], 40, { t, sh: shake(t, YERE, .05, 7) });
  }, { ad: 'savrulma', lines: lt => .6 * (1 - ss(.7, 1.0, lt)) });

  // 18) İtfaiyeci kapıyı omuzlayıp kapatır; çay hâlâ elinde.
  add(T18, [0, 0, -8, 3], (t, lt) => {
    const a = kf(t, [T18, 1.75], [T18 + .35, 1.62], [KAP - .10, .28, 'io'], [KAP, 0, 'in']), kp = ss(KAP - .06, KAP, t), so = ss(KAP, KAP + .5, t); sifirla('yangin', 'koridor'); mood('yangin', 'koridor', kp); setLights([{ p: [.2, 1.5, -8.6], r: 5, c: '#ff8a2a', k: 1.9 * titre(t) * (1 - kp) }, { p: [1.0, 2.1, -6.2], r: 4, c: '#ffd9ae', k: .9 }, { p: [-1.2, 2.2, -6.6], r: 3, c: '#ffd9ae', k: .5 }]); ot.ac(a, .7 * ss(.6, 0, a));
    if (a > .02) { firinAlev(t, 1.2, 7); const ge = cl(a / 1.4); for (let i = 0; i < 8; i++) alev([lerp(.55, -.45, rnd(i * 3) * ge) + .1, -.02, ZK + .05 + .55 * ge * rnd(i)], .65 * (.4 + ge * .7), 1.7 * titre(t, i) * (.35 + .7 * ge), i * .21, .6, 1, .7); } else kapiAlti(t, 1.2); tavanDuman(t, -8.6, -5.6, .9, 9, .20);
    const p0 = ot.nokta(a, .80, 0, .66), p = [p0[0], 0, p0[2]], y = PI - a, q = ot.nokta(a, .95, 1.12, .09), ph = t * 16 * (1 - kp), gz = lerp(1, 0, so); H.root.visible = true; H.face(mixFace({ lid: .25, look: [.2, 0], pup: 26, browL: [-.4, 1.2], browR: [-.4, 1.2], mouth: { w: 80, o: .04, c: -.6, s: 0 }, sweat: .4 }, FACE.bored, so));
    H.pose({ pos: p, yaw: y + .55 * so, lean: .26 * gz, head: [-.05, lerp(.45, .60, so), .04], hand: [{ ...tut([-.30, .98, .20]), pole: [-1, -.3, 0] }, { p: yerel(p, y + .55 * so, q), g: 'open', e: [0, .15 - .55 * so, 0], l: .33 }], feet: [-1, 1].map((i, j) => { const w = ph + j * PI; return { p: [i * .125, .08 * Math.max(0, S(w)) * gz, -.10 * gz + .14 * C(w) * gz] }; }) }); cayVer(H, [-.30, .98, .20]);
    boom(t, KAP, [.1, .04, -8.7], 9, 1.0, .30); halka(t, KAP, [0, 1.0, -8.7], .3, 1.1, 16, .16, [1, .85, .7]); if (kp > 0) caybuhar(t);
    return view([1.30 - .05 * lt, 1.42, -5.72], [-.10, 1.08, -8.35], 43, { t, sh: shake(t, KAP, .05, 9) });
  }, { ad: 'kapatir' });

  // 19) Herkes balkona.
  add(T19, [0, 0, -2, 5.5], (t, lt) => {
    sifirla('koridor', 'koridor'); onden(.42); setLights([...koridorL(t, -2, .9, .4), { p: [.5, 1.9, -5.0], r: 3, c: '#ffd9ae', k: .75 }, { p: [0, 2.4, 6.5], r: 4, c: '#8fb4ff', k: 1 }]); lambaP(); tavanDuman(t, 7, -3, .85, 11); H.root.visible = true; const y = PI - .25;
    H.face(lidB({ ...FACE.bored, look: [-.15, 0] }, blink(lt, .9))); const sal = .10 * S(t * 9); H.pose({ pos: [-.46, 0, -3.35], yaw: y, twist: -.12, head: [0, .12, .03], hand: [tut(EL), { p: [.38, 1.22 + sal * .5, .06 - .14 * Math.abs(S(t * 4.5))], g: 'open', e: [-.9, -.6, -.5], l: .31 }] }); cayVer(H); caybuhar(t);
    const r = [[.55, -4.6, MS[0], 0], [.95, -3.7, MS[1], 1], [.35, -2.6, MS[2], 2], [.85, -1.6, MS[3], 3], [1.25, -5.15, GK, 5]]; for (const [x, z, k, s] of r) { const zz = z + lt * 3.3; kos(k, [lerp(x, x * .5, cl((zz + 2) / 8)), 0, zz], .05, t, s, k === GK ? { yuz: { ...FACE.sad, mouth: { w: 70, o: .35, c: 0, s: 0 } } } : {}); }
    return view([.15, 1.42, -6.15 + .1 * lt], [-.02, 1.12, -2], 41, { t });
  }, { ad: 'balkona' });

  // 20) Balkon: güvendeler. "Görüyorsunuz ya,"
  add(T20, [0, 0, ZB + 1.4, 4], (t, lt) => {
    sifirla('balkon', 'balkon'); setLights([{ p: [0, 2.0, ZB + 3.8], r: 4.4, c: '#ffe0b8', k: .85 }, { p: [0, 1.6, ZB + .6], r: 2.8, c: '#ffb35a', k: 1 }, { p: [-2, 2.2, ZB + 1], r: 2.4, c: '#ffc27a', k: .7 }, { p: [2, 2.2, ZB + 1], r: 2.4, c: '#ffc27a', k: .7 }]);
    const oh = s => ({ ...FACE.closed, lid: .85, mouth: { w: 44, o: .18 + .16 * S(t * 3 + s), c: 0, s: 0 }, browL: [.5, -.6], browR: [.5, -.6] }), kol = [{ p: [-.33, .34, .05] }, { p: [.33, .34, .05] }]; [[-1.02, .95, 0], [1.05, .9, 1], [-.58, .45, 2], [.62, .42, 3]].forEach(([x, z, m]) => dur(MS[m], [x, 0, ZB + z], -x * .15, t, m, { yuz: oh(m), el: kol }));
    dur(H, [0, 0, ZB + 1.65], 0, t, 0, { yuz: lidB(mixFace(FACE.bored, FACE.smug, ss(.5, .8, lt)), blink(lt, .35)), bas: [-.02, .05 * S(t * 1.4), .05], el: [tut(EL), { p: [.30, 1.02 + .04 * S(t * 8) * ss(.3, .5, lt), .46], g: 'open', e: [-.7, .2, -.3], l: .28 }] }); cayVer(H); caybuhar(t);
    return view([.10, 1.30, ZB + 4.15 - lt * .15], [0, 1.12, ZB + 1.5], 38, { t });
  }, { ad: 'balkon' });

  // ---- kesit sahnesi: solda koridor, sağda fırın
  const kesitL = (t, k = 1) => setLights([{ p: [38.6, 2.2, 1.4], r: 3.8, c: '#ffe0b8', k: .85 }, { p: [41.3, 1.2, .8], r: 4.2, c: '#ff7a24', k: 1.5 * k * titre(t) }, { p: [40, 3.6, 2.4], r: 4, c: '#b8c8ff', k: .4 }, { p: [40, -1.4, 2.2], r: 4, c: '#8fa6ff', k: .5 }]);
  const kesitAlev = (t, k = 1, n = 11) => { for (let i = 0; i < n; i++) { const h = (1.0 + .8 * rnd(i * 3)) * k * titre(t, i); alev([40.45 + 2.0 * ((i * 5) % n) / (n - 1), -.02, -.65 + i / n * 1.1], .75 + .35 * rnd(i), Math.min(2.6, h), i * .17, .35 + .5 * rnd(i * 5)); } };
  const kesitDuman = (t, n = 7) => { for (let i = 0; i < n; i++) duman([40.5 + 2.0 * (i + .5) / n, 2.42 + .06 * S(t + i), -.3 + .4 * rnd(i)], .85, i * .3, .16, .9, .35); };
  // 21) Kapının ardı: uslu görünen kapı, arkasında bekleyen alev.
  add(T21, [40, 1, 0, 4], (t, lt) => {
    sifirla('kesit', 'kesit'); kesitL(t); kesitDuman(t); kesitAlev(t, .8); ot.yuzle([41.25 + .05 * S(t * 3), 1.10 + .04 * S(t * 7), .52], .78, [-.9, .05], .15 + .1 * S(t * 5), .75);
    for (let i = 0; i < 5; i++) soft.add([39.90, .3 + i * .4, .4], .5, [1, .35, .1], .30 * (i / 4) * titre(t, i)); dur(H, [38.55, 0, .1], .95, t, 0, { yuz: lidB({ ...FACE.bored, look: [.6, 0] }, blink(lt, 1.1)), bas: [0, .15, .03], el: [tut(EL), { p: [.33, .34, .05] }] }); cayVer(H); caybuhar(t);
    return view([40.02, 1.55, 8.1 - lt * .75], [40.02, 1.30, 0], 35, { t });
  }, { ad: 'kesit' });

  // 22) Yüzlerce derece.
  const DER = t => kf(t, [T22 + .1, .04], [wd('ders', 'dereceye') + .1, .62, 'io'], [Q.ders.b - .05, .97, 'in']);
  add(T22, [40.6, 1, 1, 3.4], (t, lt) => {
    const u = DER(t); sifirla('kesit', 'kesit', 'termo'); kesitL(t, 1 + .6 * u); kesitDuman(t, 5); kesitAlev(t, .9 + .6 * u, 9); const s = ss(.6, .95, u); ot.termo.scale.setScalar(.80); ot.termo.position.set(40.66 + .012 * S(t * 47) * s, 1.0, 1.35); ot.termo.rotation.set(0, -.05, .03 * S(t * 31) * s); ot.derece(u, s); 
    if (s > .5) for (let i = 0; i < 6; i++) steam(t + i * .1, [40.62 + (i - 2.5) * .07, 3.45, 1.4], [1, .9, .8], .22 * (s - .5) * 2, 3, .5);
    return view([40.60 - .1 * lt, 1.95, 5.25 - lt * .16], [40.62, 1.88, 1], 37, { t, sh: [.006 * S(t * 70) * s, 0, 0] });
  }, { ad: 'termometre' });

  // 23) Kapı aniden açılırsa...
  const o2 = (i, p, yaw, t, o = {}) => O2.set(i, { p, yaw, ph: t * 15 + rnd(i) * 6.28, walk: 1, reach: .7, open: .5 + .5 * S(t * 11 + i), look: [0, 0], sc: .62 + .22 * rnd(i * 3), head: [0, 0, .08 * S(t * 9 + i)], ...o });
  add(T23, [39.6, .6, 0, 3], (t, lt) => {
    sifirla('kesit', 'kesit'); kesitL(t); kesitDuman(t); const a = kf(t, [AC2, 0], [AC2 + .16, 1.35, 'out'], [AC2 + .4, 1.25]), k = ss(AC2, AC2 + .2, t); ot.kKapi.rotation.y = -a; kesitAlev(t, .75 - .2 * k); ot.yuzle([41.25, 1.05, .52], .78, [-.9, .05 + .2 * k], .15 + .5 * k, .75 + .25 * k);
    const x0 = 40 - S(a) * (KAPI.kol) - C(a) * .16, z0 = -.62 + C(a) * KAPI.kol - S(a) * .16, p = [Math.min(39.42, x0 - .42), 0, .42], y = PI / 2 - .1; G.root.visible = true; G.face(mixFace({ ...FACE.smug, look: [.4, 0] }, { ...FACE.wide, look: [.4, 0] }, ss(AC2 + .2, AC2 + .35, t))); G.pose({ pos: p, yaw: y - .3 * k, lean: .06 - .22 * k, head: [0, -.35, 0], hand: [{ p: yerel(p, y - .3 * k, [x0, 1.0, z0]), g: 'fist', e: [0, 0, 0], l: .34 }, { p: [.33, .36, .05] }] });
    O2.visible(true); O2.hide(); for (let i = 0; i < 14; i++) o2(i, [37.75 + (i % 5) * .28 + .9 * k * Math.max(0, t - AC2) * 1.6 - .25, 0, .62 - Math.floor(i / 5) * .45 + .1 * rnd(i)], PI / 2 - .5, t, { walk: .3 + .7 * k, reach: .7 * k, jump: .08 * Math.abs(S(t * 8 + i)), look: [.6, .2], open: .8 * k }); O2.flush(); boom(t, AC2, [39.8, .1, .3], 5, .6, .2);
    return view([39.55, 1.10, 5.0 - .15 * lt], [39.62, .98, 0], 38, { t, sh: shake(t, AC2, .025, 8) });
  }, { ad: 'aniden' });

  // 24) Taze oksijen hücumu.
  add(T24, [40, .5, 0, 2.6], (t, lt) => {
    sifirla('kesit', 'kesit'); kesitL(t, 1.1); ot.kKapi.rotation.y = -1.5; kesitDuman(t, 5); kesitAlev(t, .75, 9); ot.yuzle([41.55, 1.02, .50], .80, [-.9, -.35], .35 + .2 * S(t * 8), 1.05); O2.visible(true); O2.hide(); const d = 3.4 * lt + .25 * lt * lt; let m = 0;
    for (let i = 0; i < 40; i++) { const r = i >> 2, x = 40.35 - r * .52 - rnd(i * 5) * .3 + d, z = -.42 + (i % 4) * .30 + (rnd(i) - .5) * .12; if (x < 37.4 || x > 41.55) continue; o2(m++, [x, .10 * Math.abs(S(t * 13 + i)), z], PI / 2 - .85, t, { sc: .74 + .24 * rnd(i * 3), reach: .9, spread: .3, lean: .18, open: .9 }); } O2.flush();
    for (let i = 0; i < 16; i++) { const u = (t * 1.7 + rnd(i)) % 1; soft.add([38 + 3.4 * u, .25 + 1.5 * rnd(i * 3), -.2 + .6 * rnd(i * 5)], [.55, .05], [.55, .85, 1], .55 * S(u * PI)); }
    return view([39.35 + lt * .38, .78, 3.55], [39.80 + lt * .38, .72, 0], 40, { t, roll: .02 * S(t * 9) });
  }, { ad: 'oksijen', lines: () => .25 });

  // 25) Patlama gibi büyür.
  add(T25, [40, 1, 0, 4], (t, lt) => {
    const b = kf(t, [PAT - .14, 0], [PAT, -.12, 'in'], [PAT + .16, 1, 'out'], [T26, 1.12]), p = ss(PAT, PAT + .1, t); sifirla('kesit', 'kesit'); mood('kesit', 'yangin', p * .8); kesitL(t, 1 + 1.4 * p); ot.kKapi.rotation.y = -lerp(1.5, 1.75, p); kesitDuman(t, 6);
    O2.visible(true); O2.hide(); if (t < PAT + .05) { for (let i = 0; i < 16; i++) o2(i, [40.5 + (i % 6) * .30 + rnd(i) * .1, .12 * Math.abs(S(t * 12 + i)), -.35 + (i % 3) * .36], PI / 2 - .4, t, { open: 1, eye: 1.15, pup: .7, sc: .7 }); } O2.flush(); const q = 1 + 1.25 * Math.max(b, -.3); kesitAlev(t, .85 * q, 12);
    if (p > 0) { const ag = Math.max(0, b); for (let i = 0; i < 22; i++) { const u = rnd(i * 3), x = lerp(41.2, 37.9, u * ag); alev([x, .05 + 1.0 * rnd(i * 7) * ag - .05, -.3 + .95 * rnd(i * 5) + .5 * ag * rnd(i)], 1.0 + .8 * rnd(i), (1.3 + .9 * rnd(i * 9)) * titre(t, i), i * .13, .45 + .4 * rnd(i), 1, .8); } for (let i = 0; i < 8; i++) duman([lerp(41, 38, rnd(i)), 2.0 + .3 * rnd(i * 3), .5 + .3 * rnd(i * 5)], 1.0 + .7 * ag, i * .3, .18, .85 * ag, .6); }
    ot.yuzle([lerp(41.4, 40.35, p), 1.05 + .45 * Math.max(0, b), lerp(.52, 1.35, p)], .8 + 1.15 * Math.max(0, b), [-.3 * (1 - p), -.1], .4 + .6 * p + .1 * S(t * 17), 1.05); boom(t, PAT, [40, .4, .7], 14, 2.0, .5); debris(t, PAT, [40, 1.0, .6], 40, 3.6); 
    return view([40.0, 1.35, 5.6 + .9 * p + .2 * lt], [40.0, 1.22, 0], 39, { t, sh: shake(t, PAT, .11, 3.2), roll: .02 * S(t * 13) * p });
  }, { ad: 'patlama', lines: lt => .6 * ss(PAT - T25, PAT - T25 + .1, lt) });

  // 26-28) Elin tersi: yaklaş, hisset, çek.
  const yakinEl = (t, q, yuz, o = {}) => { const p = [(o.x ?? 0) - .34, .04, -8.34], y = PI * .76; H.root.visible = true; H.face(yuz); H.pose({ pos: p, yaw: y, lean: o.lean ?? 0, head: o.bas ?? [-.08, -.06, 0], sq: o.sq ?? 0, hand: [{ p: yerel(p, y, q), g: 'open', e: [o.rx ?? -.08, -y, o.rz ?? -.05], l: .37, flip: true }, { p: [.30, .80, .34], g: 'grip', e: [0, 1, 0], l: .25 }], feet: [{ p: [-.115, -.04, .02], pitch: .3 }, { p: [.115, -.04, .02], pitch: .3 }] }); elde(H.root, cay, [.30, .80, .34], -.10, 1.0); };
  const kapiL = (t, k = 1) => setLights([{ p: [1.3, 1.9, -7.1], r: 3, c: '#ffe0bc', k: 1 }, { p: [.1, 1.7, -8.55], r: 1.7, c: '#ff6a1c', k: 1.4 * k * titre(t) }, { p: [-1.2, 2.2, -7.2], r: 2.6, c: '#ffc890', k: .5 }]);
  add(T26, [0, 0, -8.4, 1.9], (t, lt) => {
    sifirla('koridor', 'koridor'); kapiL(t); ot.ac(0, .85); const u = ss(.15, T27 - T26, lt); yakinEl(t, mixv([.24, 1.34, -8.50], [.14, 1.50, -8.80], u), { ...FACE.bored, look: [.5, -.2] }); isiCizgi(t, .14, 1.42, -8.84, 1.3, 9);
    const ph = S(t * 6) * .5 + .5; soft.add([.14, 1.58, -8.90], .75, [1, .40, .10], .30 + .20 * ph);
    return view([1.18 - .05 * lt, 1.46, -7.46 - .06 * lt], [-.02, 1.34, -8.62], 37, { t });
  }, { ad: 'elin tersi' });
  add(T27, [0, 0, -8.4, 1.7], (t, lt) => {
    sifirla('koridor', 'koridor'); kapiL(t, 1.2); ot.ac(0, .95); const k = ss(HIS - .1, HIS + .3, t); yakinEl(t, [.14 + .004 * S(t * 50) * k, 1.50, -8.85], mixFace({ ...FACE.bored, look: [.6, -.3] }, { ...FACE.bored, lid: .22, look: [.6, -.3], browL: [.6, -.3], browR: [.9, -.3], sweat: .3 }, k)); isiCizgi(t, .14, 1.42, -8.86, 1.8, 12);
    for (let i = 0; i < 3; i++) { const u = (t * 1.9 + i / 3) % 1; ring.add([.14, 1.56, -8.80], .16 + u * .5, [1, .55, .2], .8 * (1 - u)); } for (let i = 0; i < 7; i++) { const w = (t * 1.1 + rnd(i)) % 1; alev([-.12 + i * .07, 1.30 + w * .4, ZK + .16], .09, .17, i * .2, .6, .85 * S(w * PI)); }
    return view([1.02, 1.50, -7.82 - .05 * lt], [-.0, 1.40, -8.72], 36, { t });
  }, { ad: 'hisseder' });
  add(T28, [-.2, 0, -8.2, 2.4], (t, lt) => {
    sifirla('koridor', 'koridor'); kapiL(t); ot.ac(0, .85); const k = kf(t, [CEK, 0], [CEK + .09, 1, 'out']), s = ss(CEK + .55, CEK + .75, t), sal = S((t - CEK) * 34) * k * (1 - s); yakinEl(t, mixv([.14, 1.50, -8.85], [.20 + .05 * sal, 1.36, -8.36 + .03 * sal], k), mixFace({ ...FACE.bored, look: [.6, -.3] }, { ...FACE.wide, look: [.4, -.2], mouth: { w: 44, o: .42, c: 0, s: 0 } }, k), { lean: -.16 * k, sq: .05 * imp(t, CEK, 5) * (t > CEK ? 1 : 0), rz: -.05 + .5 * sal, x: -.10 * k, bas: [-.08, -.06 + .15 * k, .05 * k] }); isiCizgi(t, .14, 1.42, -8.84, 1.2);
    if (t > CEK) { star.add([.14, 1.56, -8.82], .9 * imp(t, CEK, 5), [1, .8, .4], 1, .5); halka(t, CEK, [.14, 1.55, -8.82], .08, .34, 12, .08, [1, .8, .5]); for (let i = 0; i < 4; i++) { const u = cl((t - CEK) * 1.3 - i * .12); if (u > 0 && u < 1) soft.add([.20 + .05 * S(i * 2 + u * 5), 1.52 + u * .45, -8.34], .10 + .18 * u, [1, .95, .9], .45 * (1 - u)); } }
    return view([1.46, 1.42, -7.16], [-.12, 1.22, -8.46], 41, { t, sh: shake(t, CEK, .014, 8) });
  }, { ad: 'refleks' });

  // 29) Avuç sağlam: göster, sonra çayı iki elle kavra.
  add(T29, [0, 0, -4.2, 3], (t, lt) => {
    sifirla('koridor', 'koridor'); onden(.42); setLights([...koridorL(t, -4.8, .9, 0), { p: [.7, 1.9, -5.9], r: 3, c: '#ffe0bc', k: .9 }]); lambaP(); const KR = wd('refleks', 'korunur') - .05, a = ss(.05, .35, lt), b = ss(KR, KR + .30, t), y = PI, av = mixv(mixv([.36, .62, .20], [.29, 1.13, .56], a), [.10, .90, .45], b), h = mixv(EL, [-.055, 1.0, .36], ss(KR + .25, KR + .5, t)); H.root.visible = true; H.face(lidB(mixFace(FACE.bored, { ...FACE.smug, look: [.35, .0] }, ss(.3, .5, lt)), Math.max(blink(lt, .9), .9 * ss(KR + .3, KR + .5, t))));
    H.pose({ pos: [0, 0, -4.2], yaw: y, head: [0, .06 * S(t * 1.6), .05], sq: .012 * S(t * 2.4), hand: [tut(h), { p: av, g: 'open', e: [-.10 + .3 * b, -.9 * b, -.08 + .10 * S(t * 7) * a * (1 - b)], l: .31 }] }); cayVer(H, h); caybuhar(t);
    const w = [-.29, 1.22, -4.80]; if (b < .5) { for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; ring.add([w[0], w[1], w[2]], .30 + u * .40, [.45, 1, .55], .75 * a * (1 - u)); } for (let i = 0; i < 4; i++) { const f = t * 2.2 + i * 1.57; star.add([w[0] + .20 * C(f), w[1] + .20 * S(f), w[2] - .05], .15 + .05 * S(t * 9 + i), [.75, 1, .7], a); } }
    return view([-.08, 1.24, -6.25 + .06 * lt], [-.02, 1.08, -4.2], 35, { t });
  }, { ad: 'avuc' });

  // 30-32) Sabah: genç bu kez öğrendi mi?
  const OD = ot.odalar[3], sabah = (t, lt, uz, el, yon, yuzG, yuzH, o = {}) => { // OD: sağ duvarda 107 numara
    sifirla('sabah', 'koridor'); onden(-.45); setLights([{ p: [-1.2, 2.0, OD.z - 1.6], r: 4, c: '#ffe6bc', k: .85 }, { p: [1.5, 2.2, 1.8], r: 3, c: '#ffc684', k: .6 }, { p: [.6, 2.0, -2.4], r: 3, c: '#ffc684', k: .6 }]); lambaP(); dust(t, [0, 1.6, -.5], 46, [3.4, 2.4, 4], [1, .88, .6], .6); const p = [1.08, 0, OD.z + .30], y = PI / 2 + .70;
    GK.root.visible = true; GK.face(yuzG); GK.pose({ pos: p, yaw: y, lean: o.lean ?? .03, sq: .012 * S(t * 2.6), head: o.bas ?? [0, .30, .03], hand: [{ p: [-.33, .36, .05] }, { p: yerel(p, y, el), g: 'open', e: [o.rx ?? 0, yon - y, 0], l: .36 }] });
    H.root.visible = true; H.face(yuzH); H.pose({ pos: [.26, 0, OD.z + 1.34], yaw: PI - .10, sq: .012 * S(t * 2.2 + 1), head: o.hbas ?? [0, -.22, .04], hand: [tut(o.hh ?? EL), { p: o.hel ?? [.33, .36, .05], ...(o.hg ?? {}) }] }); cayVer(H, o.hh ?? EL); caybuhar(t); for (let i = 0; i < 4; i++) { const u = (t * .5 + i / 4) % 1; duman([p[0] + .06 * S(i + u * 5), 1.52 + u * .4, p[2]], .10 + .16 * u, i * .3, .45, .55 * S(u * PI)); } // saçından hâlâ duman çıkıyor
  };
  const TOPUZ = [1.70, 1.0, OD.z + .36], UST = [1.755, 1.50, OD.z + .12];
  add(T30, [.6, 0, -.6, 3], (t, lt) => {
    sabah(t, lt, 0, [1.42, .72, OD.z + .42], PI / 2, lidB({ ...FACE.sad, lid: .30, look: [.3, .1] }, blink(lt, .5)), lidB({ ...FACE.bored, look: [.7, 0] }, blink(lt, .8))); return view([-.52, 1.40, OD.z - 2.45 + .10 * lt], [.80, 1.06, OD.z + .56], 42, { t });
  }, { ad: 'sabah' });
  add(T31, [.8, 0, -.4, 2.6], (t, lt) => {
    const a = kf(t, [T31 + .10, 0], [T31 + .42, .82, 'out'], [DUR_, .86], [DUR_ + .10, .74, 'out']), k = ss(DUR_, DUR_ + .10, t); sabah(t, lt, 0, mixv([1.40, .74, OD.z + .42], TOPUZ, a), PI / 2, mixFace({ ...FACE.bored, lid: .25, look: [.5, .3], browL: [-.3, .9], browR: [-.3, .9] }, { ...FACE.wide, look: [-.7, 0], sweat: .3 }, k), mixFace({ ...FACE.bored, look: [.8, 0] }, { ...FACE.bored, lid: .36, look: [.8, 0], browR: [1.1, -.2], browL: [-.3, .4] }, k), { lean: .12 - .14 * k, bas: [0, .28 + .40 * k, .02], rx: 0 });
    return view([-.30, 1.38, OD.z - 1.95 + .05 * lt], [.90, 1.12, OD.z + .50], 41, { t });
  }, { ad: 'hizli degil' });
  add(T32, [.8, 0, -.4, 2.6], (t, lt) => {
    const f = ss(.12, .50, lt), g = kf(t, [T32 + .3, 0], [SIRT, 1, 'io']), d = ss(SIRT, SIRT + .15, t), n = ss(Q.son.b - .25, Q.son.b, t), h = mixv(EL, [-.055, 1.035, .335], ss(Q.son.b + .05, Q.son.b + .3, t)); 
    sabah(t, lt, 0, mixv(mixv(TOPUZ, [1.52, 1.18, OD.z + .30], f), UST, g), PI / 2 + PI * f, lidB(mixFace({ ...FACE.bored, lid: .2, look: [.6, -.4] }, { ...FACE.smug, lid: .25, look: [-.5, 0], mouth: { w: 90, c: 1.2, s: 0, o: 0 }, browL: [.6, -.3], browR: [.6, -.3] }, ss(SIRT + .35, SIRT + .6, t)), blink(t, SIRT + .2)), lidB(mixFace({ ...FACE.bored, look: [.8, -.1] }, { ...FACE.smug, look: [.2, 0] }, ss(SIRT + .2, SIRT + .5, t)), .9 * n), { lean: .04, bas: [-.05, .28 + .42 * d, .03 * S(t * 3)], hh: h, hel: mixv([.33, .36, .05], [.27, 1.06, .46], ss(SIRT + .15, SIRT + .45, t)), hg: t > SIRT + .2 ? { g: 'fist', e: [0, -.3, 0], l: .29 } : {} });
    halka(t, SIRT, [1.70, 1.58, UST[2]], .08, .30, 12, .07); if (t > SIRT) for (let i = 0; i < 4; i++) star.add([1.62, 1.60 + .16 * S(i * 1.57 + t * 2), UST[2] + .18 * C(i * 1.57 + t * 2)], .16 * (1 - ss(SIRT + .5, SIRT + 1, t)), [.75, 1, .7], 1);
    return view([-.36 - .04 * lt, 1.38, OD.z - 2.05 - .10 * lt], [.88, 1.12, OD.z + .50], 41, { t });
  }, { ad: 'sormak' });

  // ================= HUD: saat + kapının ardındaki sıcaklık =================
  const hud = t => {
    if (t < T5 || (t >= T26 && t < T30)) return null; let n = '?°', col = 'o', label = 'KAPININ ARDI', clock = '00:07', pop = 0, sh = 0, b0 = T5; const yv = v => 5 * Math.round(v / 5) + '°';
    if (t >= DOK) { n = yv(kf(t, [DOK, 60], [T11 - .3, 400, 'io'])); pop = t < T11 - .3 ? .35 : 0; }
    if (t >= T11) { n = '400°'; clock = '00:08'; } if (t >= TF) { n = yv(kf(t, [TF, 400], [TF + .7, 800, 'out'])); pop = .5 + .4 * imp(t, TF, 3); sh = imp(t, TF, 1.2); label = 'KORİDOR'; }
    if (t >= KAP) { n = yv(kf(t, [KAP, 800], [KAP + .8, 60, 'out'])); pop = .7 * imp(t, KAP, 4); col = t > KAP + .5 ? 'g' : 'o'; } if (t >= T20) { n = '18°'; label = 'BALKON'; col = 'g'; clock = '00:10'; }
    if (t >= T21) { label = 'KAPININ ARDI'; clock = 'KESİT'; col = 'o'; n = t < T22 ? '25°' : yv(25 + 575 * cl((DER(t) - .04) / .93)); if (t < T22) col = 'g'; pop = t > T22 && t < Q.ders.b ? .45 : 0; } if (t >= T23) { n = '600°'; pop = 0; } if (t >= PAT) { n = yv(kf(t, [PAT, 600], [PAT + .5, 1000, 'out'])); pop = .5 + .5 * imp(t, PAT, 3); sh = imp(t, PAT, 1.5); }
    if (t >= T30) { clock = '07:00'; label = 'DERS ALINDI'; b0 = T30; const o = SIRT + .25; n = t < o ? 0 : 1; col = t < o ? 'o' : 'g'; pop = t < o ? 0 : imp(t, o, 4); sh = 0; }
    return { clock, clockC: [T11, T20, T30].some(q => t >= q && t < q + .45) ? COL.YEL : null, n, label, col, pop, shake: sh, in: cl((t - b0) / .28) };
  };
  Y.basla({ hud, etiket: t => t >= T6 + .12 && t < T7 ? { s: 'EMEKLİ İTFAİYECİ', in: cl((t - T6 - .12) / .25) } : null, flas: [[TAC, .30, 20], [TF, .42, 14], [PAT, .36, 16]], iris: { x: .5, y: .60, sure: .40 } });
}
