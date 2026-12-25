// PENGUEN MARKET — başlangıç filmi (22 sn). Yeni film bu dosyanın kopyasıdır: çekimleri tek tek değiştir.
// Her çekim: add(başlangıç, [gölge merkezi x,y,z, yarıçap], (t, lt) => { sahneyi kur; return view(...) }, { ad, lines })
//   t = filmin zamanı, lt = çekimin kendi zamanı. Her çekim her şeyi baştan kurar (sifirla); önceki çekimden bir şey kalmaz.
import { yonetmen, E, mixv, kf, imp, spring, blink, lidB, shake, COL } from '../../src/yonetmen.js';
import { setLights } from '../../src/gfx.js';
import { cl, lerp, ss, rnd } from '../../src/kit.js';
import { Kahraman, FACE, mixFace } from '../../src/kahraman.js';
import { ordu } from '../../src/kalabalik.js';
import { makeCup, cupTex } from '../../src/dekor.js';
import { penguenler } from './penguen.js';
import { Market, BUZ } from './market.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;

export default async function () {
  const Y = await yonetmen(), { sc, Q, wd, mood, view, add, put, elde, lamp, soft, star, ring, dust, steam, boom, debris, halka } = Y;
  const nuri = new Kahraman(sc, { isim: 'NURİ', sapka: 'kep', sapkaRenk: '#e2404a', onluk: '#3f9f7a', gomlek: '#e9c46a', yaka: '#f4e2b0', kravat: null, sac: '#4a3140', biyik: '#4a3140', pantolon: '#3d4a78', ayak: 'spor', ayakRenk: '#e2404a', kirli: false });
  const P = penguenler(sc, 100), mk = new Market(sc), kola = makeCup(sc, cupTex('KOLA', { zemin: '#e2404a', renk: '#fff4df', sus: '#fff4df' }), { ic: 'sivi', sivi: '#5a2a22', kapak: false, pipet: '#fff4df' });

  // ================= zaman çapaları: sözcüklere bağlı (ses.py ile AYNI olmalı) =================
  const T2 = wd('kanca', 'bu') - .06, TY = Q.yuz.a - .04, TB = Q.bir.a - .05, TK = Q.kural.a - .06, TA = Q.ama.a - .06, TAC = Q.ama.b + .52; // TAC: buzluk açılır (TAK)
  const TP = Q.panik.a - .24, TS = Q.spor.a - .06, TT = Q.tabela.a - .06, TI = wd('tabela', 'as'), TR = Q.sira.a - .08, TH = Q.hala.a - .06, ILIK = wd('hala', 'ıl'), TE = Q.yine.a - .06, TAC2 = wd('yine', 'aç') + .16, TF = TAC2 + .50;

  // ================= ortak kurulum parçaları =================
  const BANKO = [0, 0, 1.93], EL = [-.14, .92, .40]; // kahramanın yeri ve bardağı tuttuğu el (kök uzayında)
  const sifirla = () => { mood('gece'); nuri.root.visible = kola.visible = mk.sira.visible = false; P.visible(false); mk.banko.visible = true; mk.buzluk(0); };
  const tavanL = (z, k = .55) => [0, 1, 2].map(i => ({ p: [(i % 2 ? 1 : -1) * 1.8, 3.4, z - i * 2.6], r: 6, c: '#ffe3b0', k })); // çekimin baktığı bölgeye tavan lambası
  const bankoL = (k = 1) => [{ p: [-.85, 1.5, 3.2], r: 4.2, c: '#ffc58a', k: .55 * k }, { p: [1.3, 1.9, 3.2], r: 3, c: '#ffe0a8', k: .40 * k }];
  const buzL = (k = 1) => [{ p: [0, 1.4, -9.4], r: 5.5, c: '#8fd4ff', k: k * .62 }];
  const yuz = (a, b, u, x = {}) => nuri.face({ ...mixFace(a, b, cl(u)), ...x });
  const YUDUM = { mouth: { w: 26, o: .10, c: 0, s: 0 } }; // pipet ağızda
  const atkili = i => i % 9 === 0 ? 1 : 0; // her dokuzuncu penguen atkılı
  // pipetten içer, istifini bozmaz
  const icer = (t, pos = BANKO, yaw = 0, sag = { p: [.36, .82, .62], e: [PI / 2, 0, 0], l: .27 }) => { const u = S(t * 5) * .5 + .5, h = [-.07, .955, .385]; nuri.root.visible = true; nuri.pose({ pos, yaw, hand: [{ p: h, g: 'grip', e: [.1, -.9, 0], l: .25 }, sag], head: [.12 + .02 * u, 0, .04], sq: .008 * S(t * 10) }); elde(nuri.root, kola, h, -.10, -2.6); return u; };
  // yerde sürünen soğuk hava
  const sis = (t, p, k = 1, n = 10) => { for (let i = 0; i < n; i++) { const u = (t * .7 + i / n) % 1; soft.add([p[0] + (rnd(i) - .5) * 1.6, p[1] + .1 + .5 * rnd(i * 3) + u * .2, p[2] + u * 1.9], .5 + u * .9, [.75, .92, 1], .16 * k * S(u * PI)); } };

  // ================= ÇEKİMLER =================
  // 1) Tehlike hareket halindeyken başla: kapı patlar, penguen kameraya atlar.
  add(0, [0, 0, -8.6, 5], (t, lt) => {
    sifirla(); mood('soguk'); setLights([...buzL(1.1), { p: [1.8, 2.2, -6.6], r: 5, c: '#ffd2a0', k: .7 }]);
    mk.buzluk(kf(lt, [0, .5], [.22, 2.35, 'out'], [.5, 2.1])); P.visible(true); P.hide();
    const u = cl(lt / 1.55), z = kf(lt, [0, -10.6], [.5, -9.2, 'out'], [1.0, -8.7], [1.6, -7.35, 'in']), y = kf(lt, [0, 0], [.95, .02], [1.55, .55, 'out']);
    P.set(0, { p: [.05, y, z], ph: t * 13, walk: 1 - ss(.9, 1.1, lt), spread: kf(lt, [.2, .2], [.6, 1.2, 'back']) + .25 * S(t * 40), open: kf(lt, [.2, .2], [.6, 1.4, 'back']), eye: 1.1, pup: .8, lean: .1 + .15 * ss(.9, 1.3, lt), head: [-.12, .1 * S(t * 20), .05 * S(t * 26)] });
    for (let i = 1; i < 14; i++) P.set(i, { p: [(rnd(i) - .5) * 1.5 + (i % 2 ? .75 : -.75) * u * 1.6, 0, -10.7 - (i >> 2) * .5 + 2.2 * u * (.5 + rnd(i * 3) * .7)], ph: t * 12 + i, walk: 1, spread: .5, open: .7, yaw: (rnd(i * 7) - .5) * .5, var: i % 5 === 0 ? 1 : 0 });
    P.flush(); boom(t, .02, [0, .1, -9.9], 12, 1.7, .55); debris(t, .03, [0, 1.2, -10.2], 34, 3.2); sis(t, [0, 0, -10], 1.5);
    return view(kf(lt, [0, [-.75, .82, -6.2]], [.6, [-.42, .80, -5.85], 'out'], [1.7, [-.36, .80, -5.72]]), [0, kf(lt, [0, .9], [1.6, .98]), -9], kf(lt, [0, 44], [.5, 50, 'out'], [1.6, 46]), { t, ap: .010, f: Math.abs(z + 5.8), sh: shake(t, .04, .05, 4), roll: kf(lt, [.1, 0], [.5, -.06, 'out'], [1.6, -.02]) });
  }, { ad: 'kanca', lines: lt => .5 * ss(.1, .3, lt) * (1 - ss(1.1, 1.5, lt)) });

  // 2) Tek hamlede geri uçuş (x sapması, kamera kahramanın içinden geçmesin diye): ölçek (yüz penguen), mekân, en sonda sakin sakin kola içen Nuri.
  add(T2, [0, 0, -2, 10], (t, lt) => {
    sifirla(); const z = kf(lt, [0, -8.6], [.95, 1.2, 'io'], [1.45, 4.5, 'out']); setLights([...bankoL(), ...tavanL(Math.min(-1, z - 4), .6)]); P.visible(true); mk.buzluk(2.1);
    ordu(P, t, kf(lt, [0, -.6], [1.5, .15]), { cols: 9, dx: .72, dz: .92, sp: 10, poz: i => ({ spread: .3 + .3 * S(t * 9 + i), open: .5, var: atkili(i) }) });
    const u = icer(t); yuz(FACE.bored, FACE.bored, 0, { ...YUDUM, lid: .52 + .06 * u });
    return view([kf(lt, [0, 0], [.6, .55], [1.05, 1.05], [1.45, 0, 'out']), kf(lt, [0, 1.75], [.45, 3.1, 'io'], [1.4, 1.42, 'io']), z], [0, kf(lt, [0, 1.6], [1.4, .98]), z - 6], kf(lt, [0, 66], [1.0, 56], [1.45, 39, 'out']), { t, roll: .09 * S(lt * 3) * (1 - ss(.9, 1.4, lt)), ap: .010 * ss(1.1, 1.4, lt), f: 2.55 });
  }, { ad: 'geri ucus', lines: lt => .8 * (1 - ss(.8, 1.2, lt)) });

  // 3) Sessizlik: kapalı buzluk, camda bir çift göz.
  add(TY, [0, 0, -9, 6], (t, lt) => {
    sifirla(); mood('soguk'); setLights([{ p: [0, 2.6, -7.6], r: 5, c: '#bfe6ff', k: .8 }, ...tavanL(-4, .35)]); mk.buzluk(.012 * Math.max(0, S(t * 22)), [S(t * 3.2) * .9, .1]); sis(t, [0, 0, -10.3], .8); dust(t, [0, 1.6, -7], 60, [6, 3, 5], [.8, .92, 1]);
    return view([.35, 1.35, -5.6 - lt * .55], [0, 1.40, -10.4], 40, { t });
  }, { ad: 'yuz penguen' });

  // 4) Kahraman: göz kapağı yarı kapalı, "sıfır telaş"ta esner.
  add(TB, [0, 0, 1.9, 4.5], (t, lt) => {
    sifirla(); mood('sicak'); setLights([...bankoL(1.1), ...tavanL(0, .5)]); const e = Q.sifir.a - Q.bir.a, es = kf(lt, [e, 0], [e + .25, 1], [e + .75, 1], [e + 1.05, 0]); nuri.root.visible = true;
    yuz(lidB(FACE.bored, Math.max(blink(lt, .25), es * .9)), { ...FACE.closed, browL: [.8, -.4], browR: [.8, -.4], mouth: { w: 80, o: 1.1, c: 0, s: 0 } }, es);
    nuri.pose({ pos: BANKO, hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, { p: kf(es, [0, [.36, .80, .62]], [1, [.17, 1.16, .44]]), e: kf(es, [0, [PI / 2, 0, 0]], [1, [.2, -.5, .6]]), l: .26 }], head: [-.10 * es, .05 * S(t * 1.1), .05], sq: .012 * S(t * 2.4) + .025 * es });
    elde(nuri.root, kola, EL); dust(t, [0, 1.5, 1.5], 40, [4, 2, 4]);
    return view([.16 - lt * .05, 1.34, 4.5 - lt * .2], [0, 1.20, 1.95], 32, { t, ap: .018, f: 2.45 });
  }, { ad: 'kasiyer' });

  // 5) Kural: tabelaya itiş; "Buzluğu" derken kapının tamamı görünür.
  add(TK, [0, 0, -9.6, 4], (t, lt) => {
    sifirla(); mood('soguk'); setLights([{ p: [.6, 2.0, -8.4], r: 4, c: '#ffe6c0', k: .95 }, ...tavanL(-6, .3)]); const b = wd('kural', 'bu') - TK, m = ss(b - .15, b + .30, lt); mk.buzluk(0, [-.3, -.8]); mk.levha.rotation.z = (1 - spring(lt, .02, 15, 6)) * .35; sis(t, [0, 0, -10.2], .7);
    return view(mixv([.35, 1.02, -7.75 - lt * .12], [-.55, 1.30, -7.1], m), mixv([-.04, 1.12, -10.3], [.05, 1.30, -10.3], m), lerp(30, 40, m), { t, ap: .008 });
  }, { ad: 'tek kural' });

  // 6) Küçük, kişisel dert: kola ılık. Göz buzluğa kayar.
  add(TA, [.1, 0, 2.4, 3], (t, lt) => {
    sifirla(); mood('sicak'); setLights([...bankoL(1.05), ...tavanL(0, .45)]); const e = Q.ama.b - TA, k = ss(e - .18, e + .04, lt), h = [-.10, .96, .42]; nuri.root.visible = true; yuz(lidB({ ...FACE.bored, look: [-.15, .6], lid: .40 }, blink(lt, .2)), FACE.sly, k);
    nuri.pose({ pos: BANKO, hand: [{ p: h, g: 'grip', e: [.12, -.95, 0], l: .25 }, { p: [.36, .82, .62], e: [PI / 2, 0, 0], l: .27 }], head: [lerp(.18, .02, k), .16 * k, .04], sq: .02 * imp(lt, e, 8) });
    elde(nuri.root, kola, h); steam(t, [kola.position.x, kola.position.y + .20, kola.position.z], [1, .9, .8], .15, 8, .30);
    return view([.14, 1.38, 3.62 - lt * .12], [0, 1.10, 1.95], 42, { t, ap: .012, f: 1.55 });
  }, { ad: 'kola ilik' });

  // 7) TAK: el kulpta; tam TAC anında çeker. Müzik susar, ışık değişir.
  const kapida = (t, tac) => {
    const ac = kf(t, [tac, 0], [tac + .10, .30, 'out'], [tac + .45, .42]); mk.buzluk(ac, t < tac ? [.5, .5] : null); nuri.root.visible = true;
    const q = [-.87 + C(ac) * 1.58 + S(ac) * .17, 1.12, BUZ[2] + .03 + S(ac) * 1.58 + C(ac) * .17], b = [1.44, 0, -9.80], y = -PI * .38, dx = q[0] - b[0], dz = q[2] - b[2], h = [-.26, .84, .34]; // q: kulpun dünya konumu
    nuri.pose({ pos: b, yaw: y, lean: .06 - .16 * ss(tac - .02, tac + .1, t), hand: [{ p: h, g: 'grip', e: [0, -1, 0], l: .24 }, { p: [C(y) * dx - S(y) * dz, 1.12, S(y) * dx + C(y) * dz], g: 'fist', e: [0, 0, 0], l: .36 }], head: [-.02, .10, .03] }); elde(nuri.root, kola, h);
    for (let i = 0; i < 6; i++) soft.add([.55, .4 + i * .36, -10.25], 1.0, [.55, .88, 1], .30 * ss(tac, tac + .08, t));
    halka(t, tac, [.75, 1.0, -10.2], .1, .7, 12, .16, [.85, .95, 1]); sis(t, [.4, 0, -10.2], 1.6 * ss(tac, tac + .2, t)); star.add([.72, 1.15, -10.1], .8 * imp(t, tac, 7), [.8, .95, 1], imp(t, tac, 6), .4);
  };
  const kapiIsik = (t, tac) => setLights([{ p: [1.7, 2.2, -8.2], r: 4, c: '#ffd9a8', k: .75 }, { p: [.3, 1.3, -9.7], r: 3.4, c: '#8fe0ff', k: 1.3 * ss(tac - .01, tac + .06, t) }]);
  add(TAC - .42, [.6, 0, -9.8, 3.4], (t, lt) => {
    sifirla(); mood('sicak', 'soguk', ss(TAC - .02, TAC + .16, t)); kapiIsik(t, TAC); yuz(FACE.smug, FACE.smug, 0, { look: [-.5, .1] }); kapida(t, TAC);
    return view([-.75 + lt * .05, 1.42, -7.72], [.62, 1.10, -10.0], 40, { t, ap: .006, sh: shake(t, TAC, .035, 9) });
  }, { ad: 'TAK' });

  // 8) Panik telsizde, tehlike arkada, kahraman ortada kıpırtısız.
  add(TP, [0, 0, .4, 6], (t, lt) => {
    sifirla(); mood('kovalamaca'); setLights([...bankoL(1.15), { p: [0, 2.2, -1.4], r: 5, c: '#9fe4ff', k: .6 }, ...tavanL(-2, .5)]); P.visible(true); mk.buzluk(2.1);
    ordu(P, t, kf(lt, [0, -3.6], [2.4, .25, 'lin']), { cols: 8, dx: .74, dz: .85, sp: 10, atla: (x, z) => z > .55 && Math.abs(x) < .7, poz: i => ({ spread: .5 + .5 * S(t * 11 + i), open: .5 + .5 * S(t * 7 + i), var: atkili(i), jump: .10 * Math.abs(S(t * 6 + i * 2)) }) });
    const u = icer(t), on = t > Q.panik.a - .05 && t < Q.panik.b ? 1 : 0, v = on * (.5 + .5 * Math.abs(S(t * 31) * S(t * 13))); yuz(lidB(FACE.bored, Math.max(blink(lt, .5), blink(t, Q.kosmaz.a + .08))), FACE.bored, 0, YUDUM);
    mk.telsiz.position.y = .775 + .010 * v * Math.abs(S(t * 47)); mk.telsiz.rotation.set(0, .25, .05 * v * S(t * 61)); mk.telsiz.userData.led.material.uniforms.uEmiK.value = on ? 1.1 : .2; lamp.add([-.39, .99, 3.0], .30, [1, .25, .15], .8 * on);
    for (let i = 0; i < 3; i++) { const q = (t * 2.2 + i / 3) % 1; ring.add([-.46, 1.03, 3.03], .10 + q * .40, [1, .8, .45], on * .75 * (1 - q)); }
    return view([-.42 + lt * .05, 1.12, 4.42 - lt * .20], [-.02, 1.13, 1.9], 38, { t, ap: .012, f: kf(lt, [.1, 1.55], [.5, 2.0], [1.2, 2.35]) });
  }, { ad: 'telsiz' });

  // 9) Espri: müzik yok, yakın plan, gagalar etrafında.
  add(TS, [0, 0, 1.4, 4], (t, lt) => {
    sifirla(); mood('kovalamaca'); setLights([...bankoL(1.2), { p: [0, 2.3, .6], r: 3.5, c: '#9fe4ff', k: .5 }]); P.visible(true); P.hide();
    [[-.62, 1.40, .35], [.64, 1.36, -.35], [-1.05, .95, .45], [1.10, .98, -.45], [-.30, .85, .1], [.36, .80, -.1]].forEach((n, i) => P.set(i, { p: [n[0], .30 + .05 * Math.abs(S(t * 9 + i)), n[1]], yaw: n[2], spread: .7 + .4 * S(t * 13 + i), open: .6 + .6 * S(t * 9 + i * 2), look: [-Math.sign(n[0]) * .7, .3], head: [-.05, -n[2] * .4, .1 * S(t * 7 + i)], sc: 1.05, var: i === 1 ? 1 : 0 })); P.flush();
    icer(t); yuz(lidB(FACE.bored, blink(lt, .10)), FACE.smug, ss(.35, .6, lt), lt < .35 ? YUDUM : {});
    return view([.02, 1.30, 3.68 - lt * .16], [0, 1.14, 1.9], 42, { t, ap: .010, f: 1.6 });
  }, { ad: 'o spor' });

  // 10) Çözüm: tabela yere iner, bütün kafalar aynı anda döner.
  add(TT, [0, 0, -7.6, 4.5], (t, lt) => {
    sifirla(); mood('gece'); setLights([...buzL(.7), { p: [1.8, 2.4, -5.6], r: 5, c: '#ffe0b0', k: .95 }]); P.visible(true); P.hide(); mk.buzluk(2.1);
    const y = kf(t, [TI - .30, .55], [TI - .12, .60], [TI, 0, 'in']), sq = t > TI ? .10 * Math.exp(-(t - TI) * 12) * C((t - TI) * 38) : 0; put(mk.sira, [1.35, y, -7.7], -.30); mk.sira.scale.set(1 + sq, 1 - sq, 1 + sq); boom(t, TI, [1.35, .02, -7.6], 7, .7, .24);
    const h = [.24, .86, .36]; nuri.root.visible = true; yuz(FACE.bored, FACE.smug, ss(TI + .1, TI + .3, t), { look: [-.4, .2] }); nuri.pose({ pos: [2.05, 0, -7.95], yaw: -.35, hand: [{ p: [-.42, .72 + y, .32], g: 'fist', e: [0, -.4, 0], l: .30 }, { p: h, g: 'grip', e: [0, 1, 0], l: .24 }], head: [.04, -.25, .03] }); elde(nuri.root, kola, h);
    for (let i = 0; i < 30; i++) { const k = ss(TI + .06 + rnd(i) * .10, TI + .20 + rnd(i) * .10, t), x = -3.3 + (i % 6) * .66 + rnd(i) * .2, z = -6.3 - Math.floor(i / 6) * .72 - rnd(i * 3) * .2; P.set(i, { p: [x, .06 * (1 - k) * Math.abs(S(t * 9 + i)), z], yaw: lerp((rnd(i * 5) - .5) * 5, .85, k), spread: lerp(.6 + .5 * S(t * 12 + i), 0, k), open: lerp(.8, .1, k), look: [.6 * k, .3 * k], head: [0, 0, .12 * k * S(i)], eye: 1 + .12 * k, var: atkili(i) }); }
    P.flush(); return view([.55, 1.35, -3.55 - lt * .2], [.35, .80, -7.6], 45, { t, ap: .005, f: 4.1, sh: shake(t, TI, .02, 9) });
  }, { ad: 'tabela' });

  // 11) Geri dönüş: kusursuz tek sıra, uslu uslu buzluğa girer. Sayaç giren penguene bağlı.
  // Üçerli sıra: tek sırada saniyede 46 penguen geçerse bir karede bir aralığa yakın yol alır ve film geri akıyormuş gibi görünür.
  // yol(s): eşikten s metre gerideki kuyruk noktası; içeriden başlar, S çizip kameranın arkasına kadar uzar
  const yol = s => [1.05 * S((s - 2.4) * .50) * ss(2.2, 4.4, s), -11.4 + s];
  // girdi(t): önce ağır, sonra hızlandırılmış çekim; 100. penguen girince kapı kapanır (TKP)
  const ARA = .60, girdi = t => { const d = Math.max(0, t - TR - .15); return 46.5 * (d < .6 ? d * d / 1.2 : d - .3); }, kac = t => Math.min(100, Math.floor(girdi(t))), TKP = TR + 2.68;
  add(TR, [0, 0, -7, 8], (t, lt) => {
    sifirla(); mood('gece'); setLights([...buzL(.9), ...tavanL(-3, .7)]); P.visible(true); mk.buzluk(2.1 * (1 - ss(TKP - .10, TKP, t))); put(mk.sira, [1.45, 0, -9.3], -.2); const g = girdi(t);
    for (let i = 0; i < 100; i++) { const s = .6 + (Math.floor(i / 3) - g / 3) * ARA, k = (i % 3 - 1) * .52; if (s < .3) { P.set(i, { p: [0, -50, 0] }); continue; } const a = yol(s), b = yol(Math.max(0, s - .12)), y = Math.atan2(b[0] - a[0], b[1] - a[1]); P.set(i, { p: [a[0] + k * C(y), 0, a[1] - k * S(y)], yaw: y, ph: s * 9 + i % 3, walk: 1, open: 0, look: [0, .2], var: atkili(i) }); }
    P.flush(); boom(t, TKP, [0, .05, -9.9], 7, .8, .26); sis(t, [0, 0, -10.2], .8);
    return view(kf(lt, [0, [2.5, 3.1, -2.6]], [1.8, [2.1, 2.7, -3.4]], [2.65, [.6, 1.9, -5.4]]), kf(lt, [0, [-.1, .35, -7.6]], [1.8, [0, .5, -8.2]], [2.65, [.1, 1.0, -10.2]]), 46, { t, sh: shake(t, TKP, .025, 9) });
  }, { ad: 'sira' });

  // 12) En büyük göz açılması tehlikeye değil, ılık kolaya.
  add(TH, [0, 0, 1.9, 4], (t, lt) => {
    sifirla(); mood('safak'); setLights([{ p: [-1.4, 2.0, 3.6], r: 4.5, c: '#ffd9a8', k: .5 }, ...tavanL(0, .3)]); nuri.root.visible = true; const k = ss(ILIK, ILIK + .07, t), k2 = ss(ILIK + .42, ILIK + .62, t), h = [-.07, .955, .385];
    yuz(mixFace({ ...FACE.bored, ...YUDUM }, { ...FACE.wide, look: [-.05, .3] }, k), { ...FACE.sad, look: [0, .05] }, k2);
    nuri.pose({ pos: [S(t * 58) * .005 * k * (1 - k2), 0, 1.93], hand: [{ p: h, g: 'grip', e: [.1, -.9, 0], l: .25 }, { p: [.36, .82, .62], e: [PI / 2, 0, 0], l: .27 }], head: [kf(t, [ILIK, .13], [ILIK + .14, .02, 'back']), 0, .03 + .08 * k2], sq: .05 * k * (1 - k2) - .03 * k2 });
    elde(nuri.root, kola, h, -.10, -2.6); dust(t, [0, 1.5, 1.5], 50, [4, 2, 4], [1, .85, .55], .7);
    return view([.08, 1.38, 3.75 - lt * .12], [0, 1.14, 1.93], 41, { t, ap: .010, f: 1.62 });
  }, { ad: 'hala ilik' });

  // 13) Aynı hata, aynı kadraj.
  add(TE, [.6, 0, -9.8, 3.4], (t, lt) => {
    sifirla(); mood('safak', 'soguk', ss(TAC2 - .02, TAC2 + .16, t)); kapiIsik(t, TAC2); yuz(FACE.bored, FACE.smug, .5, { look: [-.5, .1] }); kapida(t, TAC2);
    return view([-.75 + lt * .05, 1.42, -7.72], [.62, 1.10, -10.0], 40, { t, ap: .006, sh: shake(t, TAC2, .035, 9) });
  }, { ad: 'TAK 2' });

  // 14) Açılış kadrajına dönüş; iris kapanır, film başa bağlanır.
  add(TF, [0, 0, -8.6, 5], (t, lt) => {
    sifirla(); mood('soguk'); setLights([...buzL(1.1), { p: [1.8, 2.2, -5.6], r: 5, c: '#ffd2a0', k: .7 }]); mk.buzluk(2.2 * spring(lt, 0, 14, 7)); P.visible(true); P.hide();
    for (let i = 0; i < 26; i++) { const u = cl(lt / 1.5), a = rnd(i) - .5; P.set(i, { p: [a * (1.4 + 3 * u) - .5 * u, .16 * Math.abs(S(t * 8 + i * 2)), -10.9 - (i >> 2) * .4 + 4.0 * u * (.5 + rnd(i * 3) * .6)], yaw: a * .6, ph: t * 12 + i, walk: 1, spread: .6 + .5 * S(t * 12 + i), open: .8, eye: 1.05, var: atkili(i) }); }
    P.flush(); boom(t, TF + .03, [0, .1, -9.9], 10, 1.5, .5); sis(t, [0, 0, -10], 1.5); icer(t, [.72, 0, -6.6], -.12, {}); yuz(lidB(FACE.bored, blink(lt, .5)), FACE.bored, 0, YUDUM);
    return view([.10, 1.22, -4.35 - lt * .12], [.22, 1.06, -8], 40, { t, ap: .008, f: 2.2, sh: shake(t, TF, .03, 6) });
  }, { ad: 'final', lines: lt => .3 * (1 - ss(.4, .9, lt)) });

  // ================= HUD: saat + sayaç. Sayaç, sonuç görüldükten hemen sonra değişir =================
  const hud = t => {
    if (t < Q.yuz.a) return null; let n = 100, col = 'g', label = 'BUZLUKTA', clock = '00:00', pop = 0, sh = 0;
    if (t >= TP) { label = 'SERBEST'; col = 'o'; clock = '00:03'; pop = imp(t, TP + .02, 5); sh = imp(t, TP + .02, 3); }
    if (t >= TT) clock = '00:15';
    if (t >= TR) { n = 100 - kac(t); pop = n > 0 && n < 100 ? .6 : n === 0 ? .9 * imp(t, TKP - .1, 5) : 0; if (n === 0) col = 'g'; clock = '00:1' + (5 + Math.min(4, Math.floor((t - TR) * 1.8))); }
    if (t >= TH) clock = '06:00';
    if (t >= TF) { clock = '06:01'; n = Math.round(100 * E.io(cl((t - TF - .08) / .45))); col = 'o'; pop = t < TF + .53 ? .7 : .9 * imp(t, TF + .53, 6); sh = imp(t, TF, 3); }
    const atla = [TP, TT, TH, TF].some(q => t >= q && t < q + .45); // saat atlayınca kısa süre sarı
    return { clock, clockC: atla ? COL.YEL : null, n, label, col, pop, shake: sh, in: cl((t - Q.yuz.a) / .28) };
  };
  Y.basla({ hud, etiket: t => t >= TB && t < TK ? { s: 'EN ÜŞENGEÇ KASİYER', in: cl((t - TB) / .25) } : null, flas: [[TAC, .40, 22], [TAC2, .40, 22]], iris: { x: .57, y: .60, sure: .36 } });
}
