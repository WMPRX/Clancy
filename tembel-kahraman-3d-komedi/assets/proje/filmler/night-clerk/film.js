// THE NIGHT CLERK — 60 s, 9:16. Every time below hangs on a spoken word (words.json); ses.py uses the same anchors.
import { yonetmen, E, mixv, kf, imp, spring, blink, lidB, shake, COL } from '../../src/yonetmen.js';
import { G as GL, setLights, toon } from '../../src/gfx.js';
import { M, cl, lerp, ss, rnd, group } from '../../src/kit.js';
import { ell, cyl, box, U, mesh } from '../../src/sdf.js';
import { Kahraman, FACE, mixFace } from '../../src/kahraman.js';
import { makeCup, cupTex } from '../../src/dekor.js';
import { ghosts } from './ghosts.js';
import { Lobby, LIFT, BELL } from './lobby.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;

export default async function () {
  const Y = await yonetmen({ paletler: { dawn: ['#8878a4', '#dba284', '#d99a8c', .013, '#ffcf8a', .12, [1.03, 1, .98], '#ffd9b0'] } }), { sc, Q, wd, DUR, mood, view, add, put, elde, lamp, soft, smoke, star, ring, dust, steam, boom, debris, halka } = Y;
  const norm = new Kahraman(sc, { isim: 'NORM', sapka: 'bellhop', gomlek: '#b23446', yaka: '#e9b23c', kravat: null, sac: '#54384e', pantolon: '#2f2c4c', kemer: '#e9b23c', kirli: true, ayak: 'spor', ayakRenk: '#3a3358' });
  { const r = toon({ color: '#c22f42', paint: .16 }), g = toon({ color: '#f2b632', gloss: .3, paint: .1 }); norm.cap.position.set(.03, .575, -.03); norm.cap.rotation.set(-.10, 0, -.13); M(mesh(U(.03, cyl(0, .085, 0, .185, .085, .02), ell(0, .165, 0, .180, .030, .180)), [-.23, -.03, -.23, .23, .22, .23], 56), r, null, norm.cap); M(mesh(cyl(0, .025, 0, .194, .026, .01), [-.23, -.02, -.23, .23, .07, .23], 48), g, null, norm.cap); M(mesh(ell(0, .20, 0, .030, .022, .030), [-.05, .16, -.05, .05, .24, .05], 18), g, null, norm.cap); }
  const gh = ghosts(sc, 100), K = gh.K, L = new Lobby(sc), cup = makeCup(sc, cupTex('COFFEE', { zemin: '#f4ead6', renk: '#a23b34', sus: '#f2b632' }), { ic: 'sivi', sivi: '#5a2f24', kapak: false }); Y.insts.push(...gh.props);

  // the Colonel's roar: a proper mouth (dark cavity, tongue, two rows of teeth), shown only in the roar shot
  const maw = group(sc); M(mesh(ell(0, 0, 0, .50, .46, .07), [-.56, -.52, -.1, .56, .52, .1], 60), toon({ color: '#3f1f4a', flat: .6, rim: 0 }), null, maw); M(mesh(ell(0, -.24, .045, .30, .17, .06), [-.36, -.44, -.04, .36, -.03, .13], 40), toon({ color: '#e8717c', paint: .1 }), null, maw); for (const x of [-.24, -.08, .08, .24]) M(mesh(box(x, .12 - Math.abs(x) * .12, .055, .070, .075, .03, .02), [x - .1, -.02, 0, x + .1, .24, .11], 20), toon({ color: '#fff6dc', paint: .04 }), null, maw);

  // ================= anchors (SAME in ses.py) =================
  const T2 = wd('hook', 'survive') - .06, TY = Q.hundred.a - .05, TB = Q.clerk.a - .05, TK = Q.rule.a - .06, TBL = wd('rule', 'bell') - .10, TN = Q.never.a - .06, TFY = Q.fly.a - .06;
  const TAC = Q.fly.b + .85, TL = TAC + .62, TP = Q.boss.a - .22, TC = Q.chair.a - .06, THO = Q.hot.a - .06, TFN = Q.fan.a - .06, PUL = wd('fan', 'fan') + .12, TV = PUL + .72;
  const TSU = Q.fact.b + .08, TKA = TSU + 1.62, SPL = TKA + .22, TPF = Q.perfect.a - .06, TCO = Q.boss2.a - .55, TLK = Q.look.a - .06, ROAR = Q.look.b + .22, TBK = Q.book.a - .06, UP = wd('book', 'up'), TNM = Q.name.a - .06, TSI = Q.name.b + .10;
  const TTU = Q.turns.a - .06, TWA = Q.wait.a - .06, TSN = Q.since.a - .06, TKE = Q.keys.a - .06, TQ = Q.keys.b + .04, TSA = Q.six.a - .06, TBA = Q.back.a - .06, WID = wd('back', 'back') + .06, TE = Q.back.b + .78, TAC2 = TE + .58, TF = TAC2 + .52, TF2 = Q.out.b + .06;

  // ================= shared pieces =================
  const POS = [0, 0, 1.93], EL = [-.16, .93, .40], REST = { p: [.34, .82, .60], e: [PI / 2, 0, 0], l: .27 };
  const reset = () => { mood('gece'); GL.uShadowOn.value = 1; norm.root.visible = cup.visible = maw.visible = false; K.visible(false); L.hide(); L.chair.position.set(0, 0, 1.60); L.chair.rotation.set(0, 0, 0); norm.cap.position.y = .575; };
  const face = (a, b, u, x = {}) => norm.face({ ...mixFace(a, b, cl(u)), ...x });
  const hold = (h = EL, rx = 0) => elde(norm.root, cup, h, -.09, -.55, rx);
  const pose = (t, o = {}) => { norm.root.visible = true; norm.pose({ pos: POS, hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, REST], head: [0, .05 * S(t * 1.1), .04], sq: .012 * S(t * 2.4), ...o }); };
  // drinks from the rim; the mug hides the mouth
  const sip = (t, o = {}, right = REST) => { const u = S(t * 5) * .5 + .5, h = [-.045, 1.165 + .008 * u, .405]; pose(t, { hand: [{ p: h, g: 'grip', e: [-.25, -.75, 0], l: .27 }, right], head: [-.03 - .02 * u, 0, .03], ...o }); hold(h, -.42 - .05 * u); return u; };
  const hatOf = i => i % 7 === 3 ? 1 : i % 6 === 2 ? 2 : 0, bagOf = i => i % 3 !== 1;
  const G = (i, t, p, o = {}) => { const s = o.sc ?? .92 + .14 * rnd(i * 13), r = rnd(i * 7) * 6.283, y = o.yaw ?? 0, q = [p[0], p[1] + .05 * S(t * 2.6 + r) * (o.still ? .3 : 1), p[2]];
    K.set(i, { var: hatOf(i), roll: .06 * S(t * 2.1 + r), blink: blink((t + rnd(i) * 3) % 2.6, .6), spread: .15 + .1 * S(t * 3 + r), ...o, p: q, sc: s });
    if (o.bag) { const a = [q[0] + (C(y) * .43 + S(y) * .10) * s, q[1] + .17 * s, q[2] + (-S(y) * .43 + C(y) * .10) * s], w = .12 * S(t * 3 + r); gh.cs.add(a, [0, y, w], s); gh.st.add(a, [0, y, w], s); }
    if (o.key) { const a = [q[0] + (C(y) * -.36 + S(y) * .20) * s, q[1] + .40 * s, q[2] + (S(y) * .36 + C(y) * .20) * s]; gh.kb.add(a, [0, y + .3, .2 * S(t * 4 + r)], 1.15 * s); gh.kt.add([a[0], a[1] + .135 * s, a[2] + .005], [0, y + .3, .15], 1.0 * s); } };
  const gone = i => K.set(i, { p: [0, -50, 0] });
  const show = () => { K.visible(true); K.hide(); };
  // floating mob, front row at zf; five wide, two storeys
  const mob = (t, zf, { n = 100, skip = null, o = null, dz = 1.0, w = 1.12, up = 1.22 } = {}) => { K.visible(true); for (let i = 0; i < 100; i++) { const row = Math.floor(i / 10), k = i % 5, lv = Math.floor((i % 10) / 5), x = (k - 2) * w + (rnd(i) - .5) * .5 + (lv ? .3 : 0), y = .06 + lv * up + rnd(i * 3) * .45, z = zf - row * dz - rnd(i * 5) * .6; if (i >= n || skip?.(x, y, z)) { gone(i); continue; } const r = rnd(i * 9) * 6.28; G(i, t, [x + .12 * S(t * 1.7 + r), y + .10 * S(t * 3 + r), z], { yaw: -x * .10, spread: .7 + .5 * S(t * 9 + r), arms: [-1.1, -1.1], open: .7 + .6 * S(t * 6 + r), look: [cl(-x * .3, -.8, .8), -.1], eye: 1.05, lean: .12, bag: bagOf(i) && row < 3, ...(o?.(i, x, y, z) ?? {}) }); } K.flush(); };
  const deskL = (k = 1) => [{ p: [-.85, 1.6, 3.3], r: 4.2, c: '#ffc58a', k: .62 * k }, { p: [1.2, 2.1, 3.4], r: 3.4, c: '#ffdca8', k: .42 * k }];
  const liftL = (k = 1, z = -5.9) => [{ p: [0, 1.7, z], r: 5.5, c: '#6ff0c8', k: .72 * k }];
  const wallL = (k = .5) => [{ p: [-2.4, 2.3, -.8], r: 4, c: '#ffbf70', k }, { p: [2.4, 2.3, -.8], r: 4, c: '#ffbf70', k }, { p: [-2.4, 2.3, -4.5], r: 4, c: '#ffbf70', k: k * .9 }, { p: [2.4, 2.3, -4.5], r: 4, c: '#ffbf70', k: k * .9 }];
  const sconces = (a = .35) => { for (const q of L.sconce) if (q[2] < .6) lamp.add(q, .85, [1, .72, .38], a); };
  const mist = (t, p, k = 1, n = 9, w = 1.6) => { for (let i = 0; i < n; i++) { const u = (t * .6 + i / n) % 1; soft.add([p[0] + (rnd(i) - .5) * w, p[1] + .1 + .5 * rnd(i * 3) + u * .3, p[2] + u * 2.0], .6 + u * 1.0, [.55, 1, .85], .15 * k * S(u * PI)); } };
  const radioOn = (t, q) => { const on = t > q.a - .05 && t < q.b ? 1 : 0, v = on * (.5 + .5 * Math.abs(S(t * 31) * S(t * 13))); L.radio.position.y = .775 + .012 * v * Math.abs(S(t * 47)); L.radio.rotation.set(0, .25, .06 * v * S(t * 61)); L.radio.userData.led.material.uniforms.uEmiK.value = on ? 1.1 : .2; lamp.add([-.44, .99, 3.0], .30, [1, .25, .15], .8 * on); for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1; ring.add([-.51, 1.04, 3.03], .10 + u * .42, [1, .8, .45], on * .75 * (1 - u)); } };
  const flyPath = (t, c, r = .3, s = 0) => [c[0] + S(t * 5.1 + s) * r + S(t * 13 + s) * .05, c[1] + S(t * 7.3 + s * 2) * r * .4 + C(t * 17) * .02, c[2] + C(t * 5.1 + s) * r * .6];
  const FT = [BELL[0], BELL[1] + .182, BELL[2] + .012]; // where the fly sits on the bell

  // ================= SHOTS =================
  // 1) Start inside the danger: doors burst, a ghost flies into the lens.
  add(0, [0, 0, -5.6, 5], (t, lt) => {
    reset(); mood('tehlike'); setLights([...liftL(1.3), { p: [1.5, 2.2, -3.6], r: 5, c: '#ffd2a0', k: .8 }]); L.doors(kf(lt, [0, .25], [.25, 1, 'out'])); L.needle.rotation.z = -1.32 + .1 * S(t * 40); show();
    const z = kf(lt, [0, -7.6], [.55, -5.7, 'out'], [1.0, -4.5], [1.6, -2.75, 'in']);
    G(0, t, [.04, kf(lt, [0, .35], [1.0, .66], [1.6, .98]), z], { var: 0, sc: 1.05, spread: kf(lt, [.2, .3], [.7, 1.3, 'back']) + .15 * S(t * 30), arms: [-1.0, -1.0], open: kf(lt, [.2, .3], [.7, 2.0, 'back']), eye: 1.12, pup: .8, lean: .1 + .22 * ss(.9, 1.6, lt), roll: .10 * S(t * 9), blink: 0 });
    for (let i = 1; i < 26; i++) { const u = cl(lt / 1.7), a = (rnd(i) - .5) * 2, b = .1 + rnd(i * 3) * 2.5; G(i, t, [a * (.5 + 1.5 * u), lerp(.3 + rnd(i * 3) * 1.4, b, u), -8.1 - (i >> 2) * .30 + 3.6 * u * (.5 + rnd(i * 5) * .6)], { spread: .8 + .5 * S(t * 11 + i), arms: [-1.2, -1.2], open: 1 + .6 * S(t * 8 + i), yaw: a * .4, look: [-a * .5, 0], bag: bagOf(i) }); }
    K.flush(); boom(t, .02, [0, .1, -7.0], 10, 1.6, .5); mist(t, [0, 0, -7.4], 1.6);
    return view(kf(lt, [0, [-.45, 1.05, -1.9]], [.7, [-.22, 1.15, -1.55], 'out'], [1.9, [-.10, 1.22, -1.55]]), [0, 1.45, -6], kf(lt, [0, 33], [.6, 39, 'out'], [1.9, 37]), { t, ap: .010, f: Math.max(.9, Math.abs(z + 1.6)), sh: shake(t, .04, .05, 4), roll: kf(lt, [.1, 0], [.6, -.06, 'out'], [1.9, -.02]) });
  }, { ad: 'hook', lines: lt => .5 * ss(.1, .3, lt) * (1 - ss(1.3, 1.7, lt)) });

  // 2) One move back over the crowd to a man who does not care.
  add(T2, [0, 0, -1, 8], (t, lt) => {
    reset(); mood('gece'); const z = kf(lt, [0, -4.9], [1.0, 2.6, 'io'], [1.45, 5.15, 'out']); setLights([...deskL(1.1), ...wallL(.6)]); L.doors(1); sconces();
    mob(t, .55, { skip: (x, y, z_) => (z_ > .2 && Math.abs(x) < .75 && y < 1.4) || (y > .75 && Math.abs(x - (.35 + .95 * ss(-4.5, .5, z_))) < 1.0) }); sip(t); face(FACE.bored, FACE.bored, 0, { lid: .54 });
    return view([kf(lt, [0, .2], [.6, .9], [1.05, 1.15], [1.45, .02, 'out']), kf(lt, [0, 2.0], [.5, 3.1, 'io'], [1.42, 1.62, 'io']), z], [0, kf(lt, [0, 1.6], [1.4, 1.42]), z - 6], kf(lt, [0, 60], [1.0, 52], [1.45, 38, 'out']), { t, roll: .09 * S(lt * 3) * (1 - ss(.9, 1.4, lt)), ap: .010 * ss(1.1, 1.4, lt), f: 3.2 });
  }, { ad: 'fly-back', lines: lt => .8 * (1 - ss(.8, 1.2, lt)) });

  // 3) Closed elevator. Someone is looking out.
  add(TY, [0, 0, -7, 5], (t, lt) => {
    reset(); mood('tehlike'); setLights([{ p: [0, 3.0, -5.2], r: 5, c: '#ffe0b0', k: .8 }, ...liftL(.35, -7.9)]); show(); L.doors(.10 + .015 * Math.max(0, S(t * 24))); L.needle.rotation.z = -1.32 + .07 * S(t * 31);
    [[.0, 1.55], [.02, .72], [-.01, .05]].forEach((q, i) => G(i, t, [q[0], q[1], -7.98], { var: 0, sc: .95, look: [S(t * 3.2 + i) * .8, .1], blink: blink(lt, .45 + i * .12), roll: .1 * (i - 1) })); K.flush(); mist(t, [0, 0, -7.4], .7, 9, .5); dust(t, [0, 1.8, -5], 50, [5, 4, 4], [.7, 1, .9]);
    return view([.22, 1.45, -3.1 - lt * .35], [0, 1.72, -7.5], 40, { t });
  }, { ad: '100 ghosts' });

  // 4) Norm. Yawn lands on "zero urgency".
  add(TB, [0, 0, 1.9, 4], (t, lt) => {
    reset(); mood('sicak'); setLights([...deskL(1.15), ...wallL(.55)]); sconces(.3); const e = Q.zero.a - TB, y = kf(lt, [e - .05, 0], [e + .28, 1], [e + .95, 1], [e + 1.25, 0]);
    face(lidB(FACE.bored, Math.max(blink(lt, .3), y * .95)), { ...FACE.closed, browL: [.8, -.4], browR: [.8, -.4], mouth: { w: 78, o: 1.05, c: 0, s: 0 } }, y);
    pose(t, { hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, { p: kf(y, [0, [.34, .82, .60]], [1, [.20, 1.17, .44]]), e: kf(y, [0, [PI / 2, 0, 0]], [1, [.2, -.5, .6]]), l: .27 }], head: [-.12 * y, .05 * S(t * 1.1), .05], sq: .012 * S(t * 2.4) + .03 * y }); hold(); steam(t, [cup.position.x, cup.position.y + .19, cup.position.z], [1, .92, .8], .13, 7, .28); dust(t, [0, 1.6, 1.4], 40, [4, 3, 4]);
    return view([.14 - lt * .04, 1.42, 4.85 - lt * .16], [0, 1.30, 1.95], 34, { t, ap: .016, f: 2.85 });
  }, { ad: 'one clerk' });

  // 5) The rule and the forbidden thing share a frame.
  add(TK, [.6, 0, 2.8, 2.2], (t, lt) => {
    reset(); mood('sicak'); setLights([{ p: [.2, 1.8, 3.9], r: 3, c: '#ffe0b0', k: .95 }, ...wallL(.4)]); const m = ss(TBL - TK - .22, TBL - TK + .16, lt); L.sign.rotation.z = (1 - spring(lt, .02, 15, 6)) * .30; star.add([BELL[0] - .03, .885, 3.06], .30 * imp(t, TBL + .10, 3), [1, .95, .7], imp(t, TBL + .10, 2.5) * .9, .3);
    pose(t); face(FACE.bored, FACE.bored, 0); hold(); const r = L.sign.rotation.z; const v = view(mixv([.82, 1.10, 3.95 - lt * .05], [.24, 1.24, 4.22 - lt * .04], m), mixv([.86, .99, 2.80], [.66, .93, 2.88], m), lerp(28, 32, m), { t, ap: .010, f: lerp(1.15, 1.25, m) }); L.sign.rotation.z = r; return v;
  }, { ad: 'one rule' });

  // 6) Norm would never.
  add(TN, [0, 0, 2.0, 3], (t, lt) => {
    reset(); mood('sicak'); setLights([...deskL(1.15), ...wallL(.55)]); sconces(.3); const u = sip(t, {}); face(lidB(FACE.bored, blink(lt, .3)), FACE.smug, 0, { lid: .5 + .05 * u, look: [.05, .2] });
    const p = kf(lt, [.75, [-1.2, 1.95, 2.5]], [1.55, [-.30, 1.70, 2.45], 'lin']); if (lt > .75) L.flyAt([p[0] + .03 * S(t * 23), p[1] + .05 * S(t * 11), p[2]], t, 1.2, 1.5);
    return view([-.10, 1.42, 4.55 - lt * .12], [0, 1.34, 1.95], 34, { t, ap: .012, f: 2.4 });
  }, { ad: 'never' });

  // 7) But there's a fly: lands on the one thing it should not.
  const LAND = TFY + .98;
  add(TFY, [.3, 0, 2.6, 2.4], (t, lt) => {
    reset(); mood('sicak'); setLights([...deskL(1.1), { p: [.7, 1.5, 3.6], r: 2, c: '#fff0c8', k: .5 }, ...wallL(.45)]);
    const fp = t < LAND ? kf(t, [TFY, [-.28, 1.52, 2.62]], [TFY + .45, [.10, 1.72, 2.72], 'lin'], [TFY + .75, [.52, 1.25, 2.92], 'lin'], [LAND, FT, 'out']) : FT, w = t < LAND ? 1 : 0; L.flyAt([fp[0] + w * .02 * S(t * 41), fp[1] + w * .02 * S(t * 37), fp[2]], t, t < LAND ? 1.4 : -.5 + .25 * S(t * 2), 1.45, 1 - w);
    const lx = cl((fp[0] + .02) * 1.7, -.8, .75), ly = cl(-(fp[1] - 1.45) * 1.6, -.5, .7); face({ ...FACE.bored, lid: lerp(.50, .36, ss(LAND, LAND + .2, t)), look: [lx, ly] }, FACE.bored, 0); pose(t, { head: [.10 * ss(LAND - .3, LAND, t), .25 * lx, .03] }); hold();
    return view([.62 - lt * .02, 1.30, 4.28 - lt * .10], [.14, 1.24, 2.1], 36, { t, ap: .010, f: kf(t, [LAND - .2, 2.2], [LAND + .15, 1.36]) });
  }, { ad: 'a fly' });

  // 8) DING. Same framing is reused for the second one.
  const ding = (t, tac, wide = 0) => {
    const lift = ss(tac - .62, tac - .22, t), hit = ss(tac - .075, tac, t), aft = ss(tac + .28, tac + .55, t), hp = mixv(mixv([.36, .86, .60], [.42, 1.42, .72], lift), [BELL[0] + .0, 1.015, 1.005], hit);
    norm.root.visible = true; norm.pose({ pos: POS, hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, { p: [hp[0], hp[1] + .05 * aft, hp[2] - .02 * aft], e: [lerp(PI / 2, 2.2, lift * (1 - hit)), 0, 0], l: .37 }], head: [.14 * hit, .24, .03], lean: .05 + .13 * hit, sq: -.05 * imp(t, tac, 9) }); hold(); L.press(hit * (1 - aft));
    if (t < tac) L.flyAt(FT, t, -.5, 1.45, 1); else L.flyAt(kf(t, [tac, FT], [tac + .25, [.80, 1.32, 3.05], 'out'], [tac + .7, [.30, 1.75, 2.8]]), t, -1, 1.45);
    const sq = t > tac ? .05 * Math.exp(-(t - tac) * 7) * S((t - tac) * 70) : 0; L.bell.scale.set(1 + sq, 1 - sq, 1 + sq); star.add([BELL[0], .96, 3.12], .85 * imp(t, tac, 6), [1, .95, .7], imp(t, tac, 5), .3); halka(t, tac, [BELL[0], .93, 2.98], .1, .45, 12, .12, [1, .95, .75]);
    for (let i = 0; i < 4; i++) { const u = (t - tac - i * .09) / .55; if (u > 0 && u < 1) ring.add([BELL[0], .90, 3.06], .2 + u * 1.5, [1, .85, .4], .9 * (1 - u)); }
  };
  add(TAC - .66, [.3, 0, 2.6, 2.6], (t, lt) => {
    reset(); mood('sicak', 'tehlike', ss(TAC + .02, TAC + .30, t)); setLights([...deskL(1.1), { p: [.7, 1.5, 3.7], r: 2.2, c: '#fff0c8', k: .55 }, ...wallL(.45), { p: [0, 1.8, .2], r: 3, c: '#6ff0c8', k: .8 * ss(TAC + .05, TAC + .35, t) }]); ding(t, TAC); face(FACE.bored, FACE.bored, 0, { lid: .46, look: [.62, .55] });
    return view([.68, 1.42, 4.62 - lt * .05], [.20, 1.20, 2.2], 36, { t, ap: .006, f: 1.9, sh: shake(t, TAC, .03, 9) });
  }, { ad: 'DING' });

  // 9) Needle drops to 13. Doors open. Eyes.
  add(TL, [0, 0, -6.4, 5], (t, lt) => {
    reset(); mood('tehlike'); const ac = ss(.42, 1.05, lt); setLights([...liftL(.3 + .55 * ac, -6.3), { p: [0, 3.4, -5.6], r: 3.6, c: '#ffd9a0', k: .75 }]); L.doors(ac + .008 * S(t * 60) * (1 - ac)); L.needle.rotation.z = kf(lt, [0, 1.2], [.40, -1.32, 'back']); show();
    const P9 = [[-.42, .15], [.40, .22], [0, .85], [-.48, 1.35], [.46, 1.42], [.02, 1.92]]; for (let i = 0; i < 18; i++) { const q = P9[i % 6], d = Math.floor(i / 6); G(i, t, [q[0] * (1 - d * .1), q[1] + d * .12, -8.02 - d * .22 + .5 * ss(.8, 1.35, lt)], { sc: .86, blink: lt < .72 + rnd(i) * .2 ? 1 : 0, look: [-q[0] * .5, -.1], open: .2 + .8 * ss(1.0, 1.3, lt), eye: 1.1, spread: .2, bag: d === 0 && i % 2 === 0 }); } K.flush();
    for (let i = 0; i < 4; i++) soft.add([0, .5 + i * .6, -7.2], 1.6, [.35, 1, .75], .22 * ac); mist(t, [0, 0, -7.4], 1.8 * ac);
    return view(kf(lt, [0, [.0, 2.05, -3.4]], [1.35, [.0, 1.45, -2.9]]), kf(lt, [0, [0, 2.45, -7.5]], [.45, [0, 2.2, -7.5]], [1.2, [0, 1.62, -7.5]]), 40, { t, sh: shake(t, TL + .42, .02, 8) });
  }, { ad: 'doors' });

  // 10) Panic on the radio, horde behind, Norm unmoved.
  add(TP, [0, 0, .8, 5], (t, lt) => {
    reset(); mood('kovalamaca'); setLights([...deskL(1.2), { p: [0, 2.6, -.6], r: 5, c: '#7ff0d0', k: .7 }, ...wallL(.4)]); L.doors(1);
    mob(t, kf(lt, [0, -4.6], [3.0, .50, 'lin']), { skip: (x, y, z) => z > .1 && Math.abs(x) < .72 && y < 1.5 }); sip(t); radioOn(t, Q.boss); face(lidB(FACE.bored, Math.max(blink(lt, .7), blink(t, Q.norun.a + .1))), FACE.bored, 0, { lid: .5 });
    return view([-.40 + lt * .06, 1.26, 4.95 - lt * .16], [-.04, 1.40, 1.9], 38, { t, ap: .012, f: kf(lt, [.1, 1.9], [.6, 2.5], [1.4, 2.95]) });
  }, { ad: 'radio' });

  // 11) Norm has a chair. No music. It creaks.
  add(TC, [0, 0, 1.4, 3.2], (t, lt) => {
    reset(); mood('kovalamaca'); setLights([...deskL(1.25), { p: [0, 2.6, .5], r: 3.5, c: '#7ff0d0', k: .6 }]); const k = ss(Q.chair.b - TC - .28, Q.chair.b - TC + .20, lt); show();
    [[-.72, .55, 1.25, .5], [.74, .62, 1.2, -.5], [-.98, 1.52, .9, .5], [.95, 1.62, .85, -.5], [-.35, 2.05, .75, .2], [.42, 2.15, .7, -.2]].forEach((q, i) => G(i, t, [q[0], q[1] - .35, q[2]], { yaw: q[3], spread: .9 + .4 * S(t * 11 + i), arms: [-1.3, -1.3], open: 1 + .7 * S(t * 8 + i), look: [-Math.sign(q[0]) * .6, -.3], eye: 1.1, sc: 1.0, bag: i === 1 })); K.flush();
    pose(t, { lean: -.20 * k, hipZ: -.02 * k, head: [.10 * k, 0, .04], hand: [{ p: [EL[0], EL[1] + .02 * k, EL[2] - .10 * k], g: 'grip', e: [0, -1, 0], l: .25 }, { p: mixv([.34, .82, .60], [.33, .84, .34], k), e: [PI / 2, 0, 0], l: .25 }] }); hold([EL[0], EL[1] + .02 * k, EL[2] - .10 * k]); L.chair.position.set(0, -.02 * k, 1.60 - .06 * k); L.chair.rotation.x = -.20 * k; face(lidB(FACE.bored, blink(lt, .15)), FACE.smug, k);
    return view([.02, 1.40, 4.42 - lt * .10], [0, 1.36, 1.9], 37, { t, ap: .008, f: 2.45 });
  }, { ad: 'chair' });

  // 12) His problem is smaller: the coffee is too hot.
  const HOTW = wd('hot', 'hot');
  add(THO, [0, 0, 2.2, 2.6], (t, lt) => {
    reset(); mood('kovalamaca', 'sicak', .5); setLights([...deskL(.90), { p: [0, 2.4, .8], r: 3, c: '#7ff0d0', k: .5 }]); show(); [[-.62, .85, 1.45, .45], [.64, .95, 1.45, -.45], [-.75, 1.75, 1.1, .4], [.70, 1.85, 1.1, -.4]].forEach((q, i) => G(i + 7, t, [q[0], q[1] - .4, q[2]], { var: i === 1 ? 1 : 0, yaw: q[3], spread: 1 + .4 * S(t * 12 + i), arms: [-1.4, -1.4], open: 1.2 + .7 * S(t * 9 + i), look: [-Math.sign(q[0]) * .7, -.3], sc: 1.0 })); K.flush();
    const s = kf(t, [THO, 0], [THO + .55, 1], [HOTW - .02, 1], [HOTW + .10, 0, 'out']), h = mixv([-.10, .99, .44], [-.045, 1.165, .405], s), oh = imp(t, HOTW, 2.2); pose(t, { hand: [{ p: h, g: 'grip', e: [-.25 * s, -.95 + .2 * s, 0], l: .26 }, REST], head: [.05 - .08 * s - .12 * oh, 0, .04], sq: .05 * oh }); hold(h, -.42 * s);
    face({ ...FACE.bored, look: [-.10, .5] }, { ...FACE.sad, look: [-.12, .6], mouth: { w: 34, c: 0, o: .22, s: 0 } }, ss(HOTW, HOTW + .08, t)); steam(t, [cup.position.x, cup.position.y + .18, cup.position.z], [1, .93, .85], .15, 12, .50);
    return view([.10, 1.42, 4.02 - lt * .10], [0, 1.28, 1.95], 36, { t, ap: .010, f: 1.95 });
  }, { ad: 'too hot' });

  // 13) Cause: the hand pulls the chain. The fan wakes up over a room full of ghosts.
  const fanA = t => t < PUL ? 0 : 1.2 * (t - PUL) ** 2 + (t > PUL + 1.6 ? 7 * (t - PUL - 1.6) : 0), CH = [.42, 1.60, 2.18]; // chain grip in world space
  add(TFN, [0, 0, 1.2, 4], (t, lt) => {
    reset(); mood('kovalamaca', 'gece', ss(PUL, PUL + .3, t)); setLights([...deskL(1.15), { p: [0, 3.0, 2.2], r: 3.4, c: '#ffe6b0', k: .8 }, { p: [0, 2.2, -.4], r: 4, c: '#7ff0d0', k: .6 }]); show(); const w = ss(PUL + .15, PUL + .8, t), a = fanA(t); L.spin(a);
    for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s * (.85 + rnd(i) * 1.6), y = .1 + rnd(i * 3) * 1.9, z = 1.5 - rnd(i * 5) * 2.6; G(i, t, [x * (1 - .15 * w), y + .45 * w * w, z], { yaw: -s * .35 + w * .8, spread: .9 + .4 * S(t * 11 + i), arms: [-1.3 * (1 - w), -1.3 * (1 - w)], open: 1 + .6 * S(t * 8 + i), look: w > .3 ? [0, .9] : [-s * .6, 0], lean: -.35 * w, roll: s * .3 * w, eye: 1 + .2 * w, bag: bagOf(i) }); } K.flush();
    const r = ss(TFN + .10, PUL - .30, t), pd = kf(t, [PUL - .16, 0], [PUL, .13, 'in'], [PUL + .12, .13], [PUL + .4, 0]), g = [CH[0], CH[1] - pd, CH[2]], hp = mixv([.34, .82, .60], [g[0] - POS[0], g[1], g[2] - POS[2]], r * (1 - ss(PUL + .18, PUL + .6, t)));
    put(L.pull, [CH[0], CH[1] - .02 - pd, CH[2]], 0, 0, .03 * S(t * 5)); pose(t, { hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, { p: hp, g: r > .5 && t < PUL + .3 ? 'fist' : 'open', e: r > .5 && t < PUL + .3 ? [0, 0, 0] : [PI / 2 * (1 - r), 0, 0], l: .36 }], head: [-.02, .10 * r, .04] }); hold(); face(lidB(FACE.bored, blink(t, PUL + .25)), FACE.bored, 0, { look: [.35 * r, -.25 * r] }); star.add([CH[0], CH[1] - .04 - pd, CH[2] + .12], .45 * imp(t, PUL, 7), [1, .95, .7], imp(t, PUL, 6), .2);
    return view([-.12, 1.05, kf(t, [TFN, 5.6], [PUL, 5.25], [TV, 5.9])], [.0, kf(t, [TFN, 1.62], [PUL, 1.72], [TV, 1.95]), 1.7], kf(t, [PUL, 38], [TV, 43]), { t, ap: .004, f: 3.4 });
  }, { ad: 'fan pull' });

  // 14) Tornado of ghosts; Norm is the calm eye.
  add(TV, [0, 0, 1.4, 4.5], (t, lt) => {
    reset(); mood('gece'); setLights([...deskL(1.2), { p: [0, 3.1, 2.4], r: 3.6, c: '#ffe6b0', k: .85 }, { p: [0, 2.0, -.8], r: 4.5, c: '#7ff0d0', k: .75 }]); show(); L.spin(fanA(t)); GL.uShadowOn.value = 0; L.plaque.visible = false;
    for (let i = 0; i < 66; i++) { const u = (i / 66 + rnd(i) * .02 + lt * .10) % 1, h = .05 + 3.3 * u, R = 1.25 + .8 * Math.abs(u - .3) + rnd(i * 3) * .75, a = i * 2.399963 + lt * (4.6 - R * .9) + ss(0, .4, lt) * .3, x = C(a) * R, z = 1.35 - S(a) * R * .85; if ((z > 1.1 && Math.abs(x) < 1.12 && h < 1.75) || z > 3.4) { gone(i); continue; } G(i, t, [x, h, z], { yaw: 1.0 * S(a + .6), roll: .55 * S(t * 4 + i * 1.7), lean: .12 * S(t * 4 + i * 2) + .15, sc: .84, spread: 1.3 + .3 * S(t * 14 + i), open: 1.6, eye: 1.2, pup: .75, blink: 0, look: [S(t * 9 + i), C(t * 9 + i)], bag: bagOf(i) }); } K.flush();
    for (let i = 0; i < 14; i++) { const a = lt * 6 + i * .9, R = 1.2 + rnd(i) * 1.2; soft.add([C(a) * R, .4 + rnd(i * 3) * 3, 1.3 - S(a) * R * .8], .9, [.6, .9, 1], .10); }
    sip(t, { head: [-.02, 0, .03 + .02 * S(t * 9)] }); face(lidB(FACE.bored, blink(lt, .9)), FACE.bored, 0, { lid: .52 });
    return view([.10 * S(lt * 1.5), .98, 6.15 - lt * .22], [0, 1.78, 1.6], 42, { t, ap: .003, f: 4, roll: .03 * S(lt * 2) });
  }, { ad: 'tornado', lines: lt => .35 * ss(0, .3, lt) });

  // 15) Result: sixty of them stream back into the elevator; the late one meets the door.
  const enter = i => TSU + .22 + i / 59 * 1.22, inN = t => { let n = 0; for (let i = 0; i < 60; i++) if (t > enter(i)) n++; return n; };
  add(TSU, [0, 0, -5.2, 5.5], (t, lt) => {
    reset(); mood('gece'); setLights([...liftL(1.1), { p: [-1.5, 2.8, -3.4], r: 4.5, c: '#ffe0b0', k: .8 }, ...wallL(.45).slice(2)]); sconces(.25); show(); L.doors(1 - ss(TKA - .16, TKA, t)); L.needle.rotation.z = -1.32 + (t > TKA ? .05 * S(t * 30) * imp(t, TKA, 3) : 0);
    for (let i = 0; i < 60; i++) { const u = 1 - (enter(i) - t) / .78; if (u < 0 || u > 1.03) { gone(i); continue; } const a = rnd(i) * 6.283 + u * 5, R = Math.pow(1 - u, 1.3) * (1.9 + rnd(i * 3) * .9), z = lerp(-2.7, -8.0, u * u * .5 + u * .5), y = lerp(1.75, .72, ss(.1, .9, u)); G(i, t, [C(a) * R + .45 * (1 - u), y + S(a) * R * .75, z], { yaw: 0, sc: .80, lean: .62, head: [-.45, 0, 0], roll: S(a) * .7, spread: 1.5 + .3 * S(t * 20 + i), arms: [-2.4, -2.4], open: 1.8, eye: 1.2, pup: .75, blink: 0, bag: bagOf(i), h: 1 + .25 * u, w: 1 - .2 * u }); }
    { const z = kf(t, [TKA - .55, -3.0], [SPL, -7.36, 'in']), f = t < SPL ? 0 : 1, k = f * (1 - .15 * S((t - SPL) * 26) * Math.exp(-(t - SPL) * 6)), sl = 1.25 * ss(SPL + .35, SPL + 1.3, t); if (t > TKA - .55) G(61, t, [kf(t, [TKA - .55, -1.5], [SPL, .12, 'out']), 1.30 - sl, z - .02], { still: f, var: 1, yaw: PI, lean: f ? 0 : -.9, w: f ? 1.35 * k : .85, h: f ? 1.05 : 1.2, spread: f ? 1.9 : 1.4, arms: f ? [0, 0] : [-2.2, -2.2], roll: f ? .12 : .3, blink: 0, sc: 1 }); } K.flush();
    boom(t, TKA, [0, .05, -7.2], 6, .8, .24); halka(t, SPL, [.12, 1.9, -7.2], .3, .9, 12, .2, [.8, 1, .95]); for (let i = 0; i < 12; i++) { const u = (lt * 1.6 + i / 12) % 1; if (t < TKA) soft.add([(rnd(i) - .5) * 2 * (1 - u), .6 + rnd(i * 3) * 1.6, lerp(-1, -7.4, u)], .8, [.6, 1, .9], .14 * S(u * PI)); }
    return view(kf(t, [TSU, [.55, 2.55, -1.2]], [TKA, [.35, 1.95, -2.1]], [TPF, [.22, 1.55, -3.6]]), kf(t, [TSU, [0, 1.45, -7.5]], [TKA, [0, 1.60, -7.5]], [TPF, [.06, 1.45, -7.5]]), 41, { t, sh: [shake(t, TKA, .025, 9), shake(t, SPL, .02, 9)].reduce((a, b) => a.map((v, i) => v + b[i])) });
  }, { ad: 'suction', lines: lt => .5 * (1 - ss(1.2, 1.6, lt)) });

  // 16) Coffee: perfect.
  const PRF = wd('perfect', 'perfect');
  add(TPF, [0, 0, 1.9, 3.2], (t, lt) => {
    reset(); mood('sicak'); setLights([...deskL(1.2), ...wallL(.5)]); sconces(.3); L.spin(fanA(t)); const s = kf(t, [TPF, 1], [PRF - .10, 1], [PRF + .16, 0]), h = mixv([-.12, .98, .43], [-.045, 1.165, .405], s); pose(t, { hand: [{ p: h, g: 'grip', e: [-.25 * s, -.95 + .2 * s, 0], l: .26 }, REST], head: [.02 - .05 * s, 0, .05], sq: .012 * S(t * 2.4) + .03 * imp(t, PRF, 4) }); hold(h, -.42 * s); face({ ...FACE.bored, lid: .8 }, { ...FACE.smug, lid: .58 }, ss(PRF - .05, PRF + .15, t));
    for (let i = 0; i < 9; i++) { const u = ((t * .42 + rnd(i)) % 1); Y.chips.add([(rnd(i * 3) - .5) * 1.9 + .15 * S(t * 3 + i), 2.7 - 2.3 * u, 1.0 + rnd(i * 7) * .55], [t * 2 + i, t * 1.3 + i, i], [.12, .004, .09]); } dust(t, [0, 1.6, 1.4], 40, [4, 3, 4]); steam(t, [cup.position.x, cup.position.y + .18, cup.position.z], [1, .93, .85], .10, 5, .22);
    return view([.10, 1.42, 4.35 - lt * .14], [0, 1.32, 1.95], 34, { t, ap: .012, f: 2.3 });
  }, { ad: 'perfect' });

  // 17-20) The Colonel. index 99, three times the size.
  const colonel = (t, o = {}) => G(99, t, o.p ?? [0, 0, .2], { var: 3, sc: 2.7, still: 1, blink: blink(t % 2.3, 1.2), spread: .5, arms: [-1.0, -1.0], look: [0, -.8], ...o });
  const crowdBack = (t, calm) => { for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, x = s * (.95 + rnd(i) * 1.5), y = .1 + (i % 4) * .72 + rnd(i * 3) * .3, z = -.4 - rnd(i * 5) * 2.4; G(i, t, [x, y, z], { yaw: -s * .3, spread: lerp(.8 + .4 * S(t * 10 + i), .1, calm), arms: calm > .5 ? [0, 0] : [-1.2, -1.2], open: lerp(1.2, 0, calm), look: [-s * .6, -.2], roll: .06 * S(t * 2 + i) + calm * s * .16, bag: bagOf(i) }); } };
  add(TCO, [0, 0, 1.0, 4.5], (t, lt) => {
    reset(); mood('sicak', 'tehlike', ss(.1, .8, lt)); setLights([...deskL(1.1 - .3 * ss(.2, .9, lt)), { p: [0, 3.4, 2.0], r: 4, c: '#7ff0c0', k: .8 * ss(.2, .9, lt) }]); show(); crowdBack(t, 0); L.fan.visible = false; const u = E.out(cl((lt - .15) / 1.7)); colonel(t, { p: [0, lerp(-3.2, .42, u), .30], lean: .10, open: .2, spread: .5 + .8 * u, blink: 0 }); K.flush();
    pose(t); hold(); radioOn(t, Q.boss2); face(lidB(FACE.smug, blink(lt, .5)), FACE.bored, ss(.7, 1.0, lt)); mist(t, [0, 0, -.2], 1.2 * u);
    return view([-.30 + lt * .05, 1.10, kf(lt, [0, 4.75], [2.2, 5.35])], [0, kf(lt, [0, 1.36], [2.0, 1.98]), 1.4], kf(lt, [0, 36], [2.2, 41]), { t, ap: .006, f: 3.1 });
  }, { ad: 'colonel' });

  add(TLK, [0, 0, 1.2, 4], (t, lt) => {
    reset(); mood('tehlike'); setLights([...deskL(1.0), { p: [0, 3.2, 2.3], r: 3.8, c: '#8ff0c8', k: .85 }]); show(); crowdBack(t, 0); L.fan.visible = false; const r = kf(t, [ROAR - .22, 0], [ROAR, 1, 'out'], [ROAR + .95, 1], [ROAR + 1.2, .25]), v = r * S(t * 70);
    colonel(t, { p: [.02 * v, .42 + .46 * r, .42 + .14 * r], lean: .22 + .04 * r, open: 0, spread: 1.0 + .5 * r, eye: 1 + .12 * r, pup: 1 - .3 * r, blink: 0, head: [.05 + .02 * v, 0, .03 * v] }); K.flush(); if (r > .02) { put(maw, [.03 * v, .88 * r + .42 * (1 - r) + 1.36, 1.72], 0, .12); maw.scale.set(.75 + .25 * r + .02 * v, Math.max(.02, r) * (1 + .05 * v), 1); }
    const wd_ = r * (.5 + .5 * S(t * 40)); pose(t, { head: [.10 * r, 0, .04 + .03 * v], hand: [{ p: [EL[0] + .004 * v, EL[1], EL[2]], g: 'grip', e: [0, -1, 0], l: .25 }, REST], lean: .06 * r, sq: .02 * v }); hold(); norm.cap.position.y = .575 + .06 * r + .03 * wd_; face(lidB(FACE.bored, blink(t, ROAR + .5)), FACE.bored, 0, { lid: .5 + .12 * r });
    for (let i = 0; i < 16; i++) { const u = (t * 2.4 + i / 16) % 1; smoke.add([(rnd(i) - .5) * 1.8 * (1 + u), 1.75 + (rnd(i * 3) - .5) * .8 - .4 * u, 1.9 + u * 2.2], .25 + u * .4, [.75, 1, .92], .28 * r * S(u * PI)); }
    return view([.04, 1.50, 4.95 - lt * .10], [0, 1.98 + .22 * r, 1.6], 38 + 2 * r, { t, ap: .005, f: 3.0, sh: [.012 * v, .010 * r * C(t * 61), 0] });
  }, { ad: 'roar', lines: lt => .5 * ss(ROAR - TLK - .1, ROAR - TLK + .1, lt) * (1 - ss(ROAR - TLK + .9, ROAR - TLK + 1.1, lt)) });

  // 19) No eye contact: the guest book goes up over the shoulder. "Name, please."
  const book = (t, up) => { const b = [lerp(.40, .47, up), lerp(.92, 1.42, up), lerp(.62, .28, up)]; norm.root.updateMatrixWorld(true); put(L.bookO, [b[0] + .10, b[1] + .20, b[2] + POS[2] + .03], .10 + PI * 0, -.12, -.06 + .02 * S(t * 3)); return { p: b, g: 'fist', e: [0, 0, 0], l: .33 }; };
  add(TBK, [0, 0, 1.2, 4], (t, lt) => {
    reset(); mood('tehlike', 'sicak', .8 * ss(TNM - .2, TNM + .4, t)); setLights([...deskL(1.15), { p: [0, 3.2, 2.4], r: 3.8, c: '#b8f0d8', k: .8 }]); show(); L.bookC.visible = L.fan.visible = false; const up = E.back(cl((t - (UP - .42)) / .42)), calm = ss(TNM + .1, TNM + .8, t); crowdBack(t, calm);
    colonel(t, { p: [.02, .42, .42], lean: .16 + .04 * calm, open: lerp(2.0, .1, ss(UP, UP + .35, t)), spread: lerp(1.2, .1, calm), arms: calm > .5 ? [-.4, -.4] : [-1, -1], look: mixv([0, -.7], [.62, -.75], ss(UP, UP + .2, t)), blink: Math.max(blink(t, UP + .45), blink(t, UP + .75)), head: [.06, .12 * calm, .06 * calm] }); K.flush();
    const on = t > Q.name.a && t < Q.name.b ? Math.abs(S(t * 17)) : 0; pose(t, { hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, book(t, up)], head: [.03 - .03 * on, -.03, .04] }); hold(); face(lidB(FACE.bored, blink(lt, .4)), { ...FACE.bored, mouth: { w: 50, o: .42, c: 0, s: 0 } }, on);
    return view([-.04, 1.46, 4.85 - lt * .10], [.08, 1.95, 1.6], 38, { t, ap: .005, f: 2.9 });
  }, { ad: 'guest book' });

  // 20) Silence. He reads.
  add(TSI, [0, 0, .8, 3.5], (t, lt) => {
    reset(); mood('tehlike', 'sicak', .8); setLights([{ p: [.3, 2.4, 3.2], r: 3.6, c: '#ffe6c0', k: .9 }, { p: [-1.2, 2.6, 1.8], r: 3, c: '#8ff0c8', k: .5 }]); show(); crowdBack(t, 1); L.fan.visible = false; const sh = ss(.75, 1.05, lt);
    colonel(t, { p: [.02, .42, .42], lean: .16, open: .05, spread: 0, arms: [-.4, -.4], look: mixv([.55 + .35 * S(lt * 7) * (1 - sh), -.8], [0, -.1], sh), blink: Math.max(blink(lt, .30), blink(lt, .95), blink(lt, 1.18)), eye: 1 + .1 * sh, head: [.05 - .06 * sh, .10 * (1 - sh), .12 * (1 - sh)] }); K.flush();
    pose(t, { hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, book(t, 1)] }); hold(); face(FACE.bored, FACE.bored, 0);
    return view([.12, 2.05, 4.15 - lt * .10], [.12, 2.22, 1.2], 33, { t, ap: .008, f: 2.45 });
  }, { ad: 'he reads' });

  // 21) Reveal: a perfectly polite line, with luggage. It was there from the first shot.
  add(TTU, [0, 0, -1.6, 6], (t, lt) => {
    reset(); mood('sicak'); setLights([...wallL(.8), { p: [0, 3.0, 1.4], r: 4.5, c: '#ffe0b0', k: .8 }]); sconces(.35); L.doors(1); show();
    for (let i = 0; i < 40; i++) { const r = Math.floor(i / 2), s = i % 2 ? 1 : -1, z = 1.2 - r * .62, x = 1.35 + s * .36 + .55 * S(r * .55) * 0 - r * .055; G(i, t, [x, .02, z], { yaw: -.15 + .3 * S(t * .8 + i) * (rnd(i) > .7 ? 1 : 0), still: 1, spread: 0, arms: [0, 0], open: 0, bag: s > 0 || i % 4 === 0, look: [-.5 + .4 * S(t * 1.2 + i), .1], roll: .03 * S(t * 2 + i) }); } colonel(t, { p: [-1.15, 0, -1.6], sc: 2.5, yaw: .25, spread: 0, arms: [-.2, -.2], open: 0, look: [.1, -.5] }); K.flush();
    pose(t); L.desk.visible = true; hold(); face(FACE.bored, FACE.bored, 0);
    return view(kf(lt, [0, [2.05, 1.05, 3.9]], [2.4, [1.2, 1.75, 4.9]]), kf(lt, [0, [1.25, .85, .2]], [2.4, [.30, 1.15, -.6]]), kf(lt, [0, 38], [2.4, 44]), { t, ap: .006, f: 3.4 });
  }, { ad: 'polite line' });

  // 22) Close on three guests. One waves.
  add(TWA, [.2, 0, .4, 2.6], (t, lt) => {
    reset(); mood('sicak'); setLights([{ p: [-.6, 1.9, 2.4], r: 3.2, c: '#ffe0b0', k: .95 }, ...wallL(.6)]); sconces(.35); show();
    G(3, t, [-.50, .02, .35], { var: 1, still: 1, yaw: .2, spread: 0, open: 0, look: [.2, .1], bag: true, blink: blink(lt, .35) }); G(8, t, [.46, .02, .55], { var: 2, still: 1, yaw: -.10, arms: [.3, -2.95], roll: .02, spread: .55 + .45 * S(t * 13), open: .35 * ss(.3, .5, lt), look: [0, .05], eye: 1.06, blink: blink(lt, .8) }); G(5, t, [0, .02, -.45], { var: 0, still: 1, open: 0, spread: 0, look: [.6 * S(lt * 3), 0], bag: true }); for (let i = 10; i < 20; i++) G(i, t, [(i % 2 ? .55 : -.55) + (rnd(i) - .5) * .3, .02, -1.3 - Math.floor((i - 10) / 2) * .8], { still: 1, spread: 0, open: 0, bag: bagOf(i) }); K.flush(); L.desk.visible = false; L.chair.visible = false;
    return view([.05, .98, 3.65 - lt * .15], [0, .66, 0], 33, { t, ap: .012, f: 2.5 });
  }, { ad: 'check in' });

  // 23) 1893.
  add(TSN, [0, 0, .8, 2], (t, lt) => {
    reset(); mood('sicak'); setLights([{ p: [-.5, 1.7, 2.6], r: 3, c: '#ffe0b0', k: 1.0 }, ...wallL(.5)]); sconces(.3); show(); L.desk.visible = L.chair.visible = false; const u = E.back(cl(lt / .3)); G(5, t, [0, .02, .3], { var: 0, still: 1, spread: 0, arms: [-1.75, -1.75], open: 0, look: [.05, .1 - .5 * ss(.2, .4, lt) * (1 - ss(.8, 1.0, lt))], blink: blink(lt, .95), eye: 1.05, head: [.04, 0, .06] }); for (let i = 10; i < 16; i++) G(i, t, [(i % 2 ? .6 : -.6), .02, -.9 - (i >> 1) * .0 - Math.floor((i - 10) / 2) * .8], { still: 1, spread: 0, open: 0 }); K.flush();
    put(L.card, [0, .50 - .25 * (1 - u), .72], .03 * S(t * 2), -.10, .04); dust(t, [0, .7, .9], 40, [1.2, 1, .8], [1, .9, .7], .7);
    return view([.04, .86, 2.45 - lt * .16], [0, .46, .4], 31, { t, ap: .010, f: 1.6 });
  }, { ad: '1893' });

  // 24) One ghost, one key: Norm hands them out without looking.
  const KEYT = [wd('keys', 'one'), Q.keys.a + (Q.keys.b - Q.keys.a) * .42, wd('keys', 'small')];
  add(TKE, [.2, 0, 2.2, 3], (t, lt) => {
    reset(); mood('sicak'); setLights([...deskL(1.2), ...wallL(.55)]); sconces(.3); show(); L.sign.visible = false; let give = 0;
    KEYT.forEach((k, j) => { const c = k + .22, a = kf(t, [k - .50, [2.1, .62, 2.35]], [k - .02, [.98, .52, 2.30], 'out'], [c + .12, [.98, .52, 2.30]], [c + .62, [1.35, 2.3, .4], 'in']); if (t > k - .5 && t < c + .62) G([3, 6, 8][j], t, a, { var: [1, 0, 2][j], yaw: lerp(-1.05, .6, ss(c + .15, c + .4, t)), still: 1, spread: 0, arms: [-1.35, 0], open: j === 2 && t < c ? 1.2 + S(t * 40) * .6 : t > c ? .5 : 0, eye: t > c ? 1.12 : 1, look: [-.3, -.2], blink: blink(t, c + .06), key: t > c, sc: 1.0 }); give = Math.max(give, ss(c - .22, c - .04, t) * (1 - ss(c + .03, c + .18, t))); if (t < c && t > c - .24) { const kp = mixv([.42, .98, 2.60], [.64, 1.04, 2.52], ss(c - .22, c - .02, t)); gh.kb.add(kp, [0, .3, .1], 1.15); gh.kt.add([kp[0], kp[1] + .135, kp[2] + .005], [0, .3, .1], 1); } star.add([.66, 1.06, 2.62], .5 * imp(t, c, 7), [1, .95, .7], imp(t, c, 6), .2); }); K.flush();
    pose(t, { hand: [{ p: EL, g: 'grip', e: [0, -1, 0], l: .25 }, { p: mixv([.36, .92, .60], [.55, 1.06, .56], give), g: 'fist', e: [0, 1.2, 0], l: .30 }], head: [0, .04, .04] }); hold(); face(lidB(FACE.bored, Math.max(blink(lt, .5), blink(lt, 1.9))), FACE.bored, 0, { look: [-.05, .1] });
    return view([.22, 1.38, 5.05 - lt * .10], [.26, 1.24, 2.0], 36, { t, ap: .006, f: 3 });
  }, { ad: 'one key' });

  // 25) The whole hotel checks in; the Colonel ducks. Counter follows each guest through the door.
  const cnt = t => 37 * E.io(cl((t - TQ - .1) / (TSA - TQ - .62))), kin = t => t < TKE ? 0 : t < TQ ? KEYT.filter(k => t > k + .3).length : Math.min(40, 3 + Math.floor(cnt(t) + 1e-6)), CIN = TSA - .40;
  add(TQ, [0, 0, -3.5, 7], (t, lt) => {
    reset(); mood('sicak'); setLights([...liftL(.8), ...wallL(.75), { p: [0, 3, .5], r: 4, c: '#ffe0b0', k: .6 }]); sconces(.35); show(); L.doors(1 - ss(CIN + .12, CIN + .22, t)); L.needle.rotation.z = -1.32 + .8 * ss(CIN + .22, CIN + .4, t); const g = cnt(t);
    const way = s => [1.25 * ss(1.5, 5.5, s) + .35 * S(s * .8) * ss(2, 4, s), -7.9 + s]; for (let i = 0; i < 37; i++) { const s = (i - g) * .36 + .25; if (s < 0) { gone(i); continue; } const a = way(s), b = way(Math.max(0, s - .15)), y = Math.atan2(b[0] - a[0], b[1] - a[1]); G(i, t, [a[0] + (i % 2 ? .28 : -.28), .06, a[1]], { yaw: y, still: 1, spread: 0, open: 0, lean: .14, key: i < 60, bag: bagOf(i), sc: .95 }); }
    colonel(t, { p: kf(t, [TQ, [1.05, 0, 3.0]], [CIN - .55, [.35, 0, -4.0], 'lin'], [CIN, [0, .02, -8.35]]), yaw: PI, sc: kf(t, [CIN - .55, 2.2], [CIN - .1, 1.5]), w: 1 - .25 * ss(CIN - .5, CIN - .15, t), spread: 0, arms: [0, 0], lean: .10, open: 0 }); if (t > CIN + .2) gone(99); K.flush();
    boom(t, CIN + .22, [0, .05, -7.2], 5, .7, .2); return view(kf(lt, [0, [-1.15, 2.9, .9]], [1.9, [-.55, 2.35, -1.3]]), kf(lt, [0, [.25, .85, -5.0]], [1.9, [.05, 1.35, -7.3]]), 44, { t, sh: shake(t, CIN + .22, .02, 9) });
  }, { ad: 'all check in' });

  // 26) Six A.M.
  add(TSA, [0, 0, 1.6, 4.5], (t, lt) => {
    reset(); L.plaque.visible = false; mood('dawn'); setLights([{ p: [-1.6, 2.4, 3.8], r: 5, c: '#ffd9a8', k: .55 }, ...wallL(.25)]); sip(t); face(lidB(FACE.bored, Math.max(blink(lt, .5), .0)), FACE.bored, 0, { lid: .56 }); dust(t, [0, 1.7, .5], 90, [5, 3.4, 7], [1, .85, .55], .8);
    return view([kf(lt, [0, .35], [2, .05]), 1.55, kf(lt, [0, 6.0], [2, 5.35])], [0, 1.48, 1.2], 38, { t, ap: .006, f: 3.6 });
  }, { ad: 'six am' });

  // 27) Biggest eyes in the film: not for the Colonel, for the fly.
  const LAND2 = TBA + .62;
  add(TBA, [.2, 0, 2.3, 2.6], (t, lt) => {
    reset(); mood('dawn'); setLights([{ p: [-1.4, 2.0, 3.8], r: 4.5, c: '#ffd9a8', k: .55 }, { p: [.8, 1.6, 3.8], r: 2.2, c: '#fff0c8', k: .4 }]); const k = ss(WID, WID + .07, t), k2 = ss(WID + .75, WID + 1.0, t), w = t < LAND2 ? 1 : 0, fp = w ? kf(t, [TBA, [-.75, 1.75, 2.75]], [TBA + .35, [.05, 1.62, 2.80], 'lin'], [LAND2, FT, 'out']) : FT;
    L.flyAt([fp[0] + w * .02 * S(t * 41), fp[1] + w * .02 * S(t * 37), fp[2]], t, w ? 1.4 : -.4 + .3 * S(t * 2.4), 1.45, 1 - w); const lx = cl((fp[0] + .02) * 1.7, -.8, .75);
    face(mixFace({ ...FACE.bored, look: [lx, .3] }, { ...FACE.wide, look: [.55, .5] }, k), { ...FACE.sly, lid: .52, look: [.62, .5], mouth: { w: 80, c: -.7, s: 0, o: 0 } }, k2); pose(t, { pos: [S(t * 58) * .005 * k * (1 - k2), 0, 1.93], head: [kf(t, [WID, .08], [WID + .14, -.02, 'back']), .20 * k, .03 + .05 * k2], sq: .05 * k * (1 - k2) - .03 * k2 }); hold();
    return view([.50, 1.36, kf(t, [TBA, 4.25], [WID, 4.12], [WID + .12, 3.78, 'out'], [TE, 3.70])], [.12, 1.26, 2.1], 36, { t, ap: .007, f: 2.0 });
  }, { ad: 'fly is back' });

  // 28) Same mistake, same frame.
  add(TE, [.3, 0, 2.6, 2.6], (t, lt) => {
    reset(); mood('dawn', 'tehlike', ss(TAC2 + .02, TAC2 + .30, t)); setLights([...deskL(.8), { p: [.7, 1.5, 3.7], r: 2.2, c: '#fff0c8', k: .5 }, { p: [0, 1.8, .2], r: 3, c: '#6ff0c8', k: .8 * ss(TAC2 + .05, TAC2 + .35, t) }]); ding(t, TAC2); face({ ...FACE.bored, look: [.62, .55], lid: .42 }, FACE.bored, 0, { look: [.62, .55] });
    return view([.68, 1.42, 4.62 - lt * .05], [.20, 1.20, 2.2], 36, { t, ap: .006, f: 1.9, sh: shake(t, TAC2, .03, 9) });
  }, { ad: 'DING 2' });

  // 29) The elevator again; everyone, with bags.
  add(TF, [0, 0, -5.6, 5], (t, lt) => {
    reset(); mood('tehlike', 'dawn', .35); setLights([...liftL(1.2), { p: [1.5, 2.4, -3.6], r: 5, c: '#ffd2a0', k: .85 }]); L.doors(spring(lt, .10, 13, 7)); show();
    for (let i = 0; i < 44; i++) { const u = cl((lt - .12) / 1.9), a = (rnd(i) - .5) * 2, d = .4 + rnd(i * 5) * .7; G(i, t, [a * (.45 + 1.7 * u * d), lerp(.1 + rnd(i * 3) * 1.6, .1 + rnd(i * 3) * 2.3, u), -8.2 - (i >> 3) * .10 + 4.8 * u * d], { var: i % 3, yaw: a * .3, spread: .5 + .3 * S(t * 9 + i), arms: [0, -2.3 + .4 * S(t * 12 + i)], open: .8 + .4 * S(t * 9 + i), look: [-a * .4, 0], bag: true, eye: 1.08 }); } colonel(t, { p: kf(lt, [.5, [0, 0, -8.4]], [2.1, [0, .15, -5.2]]), sc: kf(lt, [.5, 1.2], [1.6, 2.5]), open: .8 + .5 * S(t * 9), spread: .8, arms: [-.3, -2.2 + .4 * S(t * 11)], look: [0, -.2] }); K.flush();
    boom(t, TF + .12, [0, .1, -7.0], 9, 1.5, .45); mist(t, [0, 0, -7.4], 1.3); return view(kf(lt, [0, [-.3, 1.25, -2.0]], [2, [-.1, 1.45, -1.3]]), [0, 1.62, -6], 45, { t, sh: shake(t, TF + .12, .04, 5), ap: .004, f: 4.5 });
  }, { ad: 'check out', lines: lt => .3 * (1 - ss(.5, 1.0, lt)) });

  // 30) Back to the opening frame: Norm drinks. Iris on the mug.
  add(TF2, [0, 0, 1.2, 5], (t, lt) => {
    reset(); mood('dawn'); setLights([...deskL(.9), { p: [0, 2.6, -.4], r: 5, c: '#8ff0d0', k: .6 }]); L.doors(1); K.visible(true);
    mob(t, kf(lt, [0, -1.6], [1.4, .55]), { skip: (x, y, z) => z > .1 && Math.abs(x) < .72 && y < 1.5, o: i => ({ arms: [0, -2.3 + .4 * S(t * 12 + i)], spread: .3, bag: true, var: i % 3 }) }); L.flyAt(flyPath(t, [.05, 1.98, 2.35], .28), t, t * 5, 1.4); const s = E.io(cl((lt - .5) / .35)), h = mixv(EL, [-.045, 1.165, .405], s); pose(t, { hand: [{ p: h, g: 'grip', e: [-.25 * s, -1 + .25 * s, 0], l: .27 }, REST], head: [-.03 * s, 0, .03] }); hold(h, -.42 * s); face(lidB(FACE.bored, blink(lt, .3)), FACE.bored, 0, { lid: lerp(.5, .58, s) });
    return view([.02, 1.50, 5.0 - lt * .10], [0, 1.44, 1.9], 38, { t, ap: .008, f: 3.05 });
  }, { ad: 'final' });

  // ================= HUD =================
  const hud = t => {
    if (t < Q.hundred.a) return null; let n = 100, col = 'g', label = 'ASLEEP', clock = '00:00', pop = 0, sh = 0; const LO = TL + .85;
    if (t >= LO) { label = 'LOOSE'; col = 'o'; pop = imp(t, LO, 5); sh = imp(t, LO, 3); clock = '00:13'; }
    if (t >= TFN) clock = '00:20'; if (t >= TSU) { const k = inN(t); n = 100 - k; pop = k > 0 && k < 60 ? .6 : k === 60 ? .9 * imp(t, enter(59), 4) : 0; }
    if (t >= TCO) clock = '01:13'; if (t >= Q.wait.b - .15) { label = 'WAITING'; col = 'g'; pop = imp(t, Q.wait.b - .15, 5); } if (t >= TKE) { const k = t >= CIN ? 40 : Math.min(39, kin(t)); n = 40 - k; clock = '01:30'; pop = k > 0 && k < 39 ? .58 : k === 40 ? .9 * imp(t, CIN, 5) : 0; }
    if (t >= TSA) clock = '06:00'; if (t >= TF) { clock = '06:01'; n = Math.round(100 * E.io(cl((t - TF - .25) / .7))); col = 'o'; label = 'CHECKING OUT'; pop = t < TF + .95 ? .7 : .9 * imp(t, TF + .95, 6); sh = imp(t, TF + .2, 3); }
    const j = [LO, TFN, TCO, TKE, TSA, TF].some(q => t >= q && t < q + .45); return { clock, clockC: j ? COL.YEL : null, n, label, col, pop, shake: sh, in: cl((t - Q.hundred.a) / .28) };
  };
  Y.basla({ hud, etiket: t => t >= TB && t < TK ? { s: 'LAZIEST NIGHT CLERK', in: cl((t - TB) / .25) } : null, flas: [[TAC, .35, 20], [TAC2, .35, 20]], iris: { x: .47, y: .52, sure: .40 } });
}
