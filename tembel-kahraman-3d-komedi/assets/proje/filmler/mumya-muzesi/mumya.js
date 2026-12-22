// 100 mumya + içlerindeki utangaç iskelet: parça başına InstancedMesh, sargı "aCut" ile spiral çözülür
import * as THREE from 'three';
import { toon, V3 } from '../../src/gfx.js';
import { sph, ell, box, cap, tor, U, sub, isect, rotd, mirX, mesh } from '../../src/sdf.js';
import { cl, lerp, INK, canvasTex, TRS } from '../../src/kit.js';
const im = (g, m, n, scene, cut) => { g = g.clone(); const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; if (cut) { o.cut = new THREE.InstancedBufferAttribute(new Float32Array(n).fill(99), 1); g.setAttribute('aCut', o.cut); } scene.add(o); return o; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V3(), _s = V3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), HM = new THREE.Matrix4();
const WRAP = ['head', 'dark', 'mouth', 'torso', 'armL', 'armR', 'legL', 'legR', 'st1', 'st2', 'st3'], BONE = ['skull', 'sock', 'teeth', 'ribs', 'boxer', 'sArmL', 'sArmR', 'cArmL', 'cArmR', 'sLegL', 'sLegR', 'blush'];
export class Mummies {
  constructor(scene, n) {
    this.n = n; const ban = (band, o = {}) => toon({ color: '#ead9b4', paint: .20, ps: 6, band, bandC: '#7d6147', shade: '#f3dcff', cut: true, side: THREE.DoubleSide, ...o }); const B = this.p = {};
    B.torso = im(mesh(U(.12, ell(0, .62, 0, .215, .26, .17), ell(0, .86, 0, .225, .13, .15), ell(0, .42, 0, .18, .13, .155)), [-.28, .25, -.22, .28, 1.04, .22], 56), ban([11, .45, 3, 0]), n, scene, true);
    const hb = U(.08, ell(0, .27, 0, .262, .265, .235), ell(0, .13, .01, .215, .15, .205)), slot = rotd(ell(0, .285, .24, .225, .092, .17), 'z', -.10, [0, .28, 0]);
    B.head = im(mesh(sub(hb, slot, .012), [-.3, -.04, -.27, .3, .57, .27], 72), ban([12, .55, 3.2, 0]), n, scene, true);
    B.dark = im(mesh(isect(ell(0, .27, 0, .236, .24, .208), box(0, .285, .1, .3, .13, .3)), [-.26, .1, -.2, .26, .45, .24], 44), toon({ color: '#33213f', paint: .15, rim: .4, cut: true }), n, scene, true);
    B.mouth = im(mesh(ell(0, .105, .188, .070, .040, .035), [-.09, .05, .14, .09, .16, .24], 30), toon({ color: '#3a1530', paint: .05, rim: 0, cut: true }), n, scene, true);
    const eyeG = mesh(ell(0, 0, 0, .078, .078, .04), [-.09, -.09, -.05, .09, .09, .05], 34), pupG = mesh(ell(0, 0, 0, .020, .024, .014), [-.03, -.03, -.02, .03, .03, .02], 16), eyeM = () => toon({ color: '#fff6cf', emi: '#ffd75a', emiK: .10, paint: .03, rim: .2, crease: false }), pupM = () => toon({ color: INK, flat: 1, rim: 0 });
    B.eyeL = im(eyeG, eyeM(), n, scene); B.eyeR = im(eyeG, eyeM(), n, scene); B.pupL = im(pupG, pupM(), n, scene); B.pupR = im(pupG, pupM(), n, scene);
    const hnd = s => U(.022, sph(0, -.44, 0, .060), cap([-.03, -.47, 0], [-.045, -.555, .02], .020), cap([0, -.475, 0], [0, -.575, .025], .021), cap([.03, -.47, 0], [.045, -.555, .02], .020), cap([s * .045, -.44, .02], [s * .085, -.485, .05], .019));
    for (const [k, s] of [['armL', 1], ['armR', -1]]) B[k] = im(mesh(U(.03, cap([0, 0, 0], [0, -.22, -.012], .074, .064), cap([0, -.22, -.012], [0, -.42, .01], .064, .055), hnd(s)), [-.12, -.62, -.1, .12, .09, .1], 60), ban([13, .4, 4, 0]), n, scene, true);
    const lg = mesh(U(.04, cap([0, 0, 0], [0, -.32, 0], .105, .080), ell(0, -.365, .045, .082, .05, .125)), [-.13, -.43, -.13, .13, .12, .19], 50); B.legL = im(lg, ban([12, .4, 4, 0]), n, scene, true); B.legR = im(lg, ban([12, .4, 4, 0]), n, scene, true);
    const st = new THREE.PlaneGeometry(.055, .34, 1, 8); st.translate(0, -.17, 0); { const p = st.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 14) * .022); st.computeVertexNormals(); } const sm = () => toon({ color: '#dcc79d', paint: .2, ps: 12, side: THREE.DoubleSide, crease: false }); for (const k of ['st1', 'st2', 'st3']) B[k] = im(st, sm(), n, scene);
    // --- iskelet ---
    const bone = () => toon({ color: '#f7f0dc', paint: .12, ps: 7, lift: [1.40, 1.30, 1.40] });
    B.skull = im(mesh(sub(sub(U(.05, ell(0, .30, -.01, .215, .205, .195), box(0, .135, .05, .115, .075, .115, .04)), mirX(ell(.088, .285, .17, .075, .082, .09)), .012), ell(0, .195, .19, .022, .030, .05), .008), [-.24, .03, -.23, .24, .53, .23], 68), bone(), n, scene);
    B.sock = im(mesh(ell(0, .29, 0, .185, .12, .165), [-.2, .15, -.18, .2, .42, .18], 30), toon({ color: '#3b2747', paint: .1, rim: 0 }), n, scene);
    const te = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.strokeStyle = INK; x.lineWidth = 5; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(i * w / 5, 0); x.lineTo(i * w / 5, h); x.stroke(); } x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); });
    B.teeth = im(mesh(box(0, .112, .10, .078, .036, .072, .012), [-.1, .06, 0, .1, .16, .19], 36), toon({ color: '#fffaf0', map: te, mode: 2, decal: [0, .112, .16, .074], paint: .04 }), n, scene);
    const ribs = [cap([0, .36, -.03], [0, 1.02, -.035], .030)]; for (let i = 0; i < 4; i++) { const y = .90 - i * .088, r = .150 - (i > 2 ? .02 : 0) - (i < 1 ? .012 : 0), t = tor(0, y, 0, r, .0205); ribs.push(rotd((a, b, c) => t(a, b, c / .78) * .8, 'x', .16, [0, y, 0])); } ribs.push(cap([0, .90, .125], [0, .66, .128], .024), cap([-.18, .955, 0], [.18, .955, 0], .027));
    B.ribs = im(mesh(U(.012, ...ribs), [-.22, .3, -.19, .22, 1.06, .19], 84), bone(), n, scene);
    const ht = canvasTex(256, 256, x => { const hrt = (cx, cy, s) => { x.fillStyle = '#ef3f5e'; x.beginPath(); x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * 1.6, cy - s * .2, cx - s * .8, cy - s * 1.3, cx, cy - s * .45); x.bezierCurveTo(cx + s * .8, cy - s * 1.3, cx + s * 1.6, cy - s * .2, cx, cy + s); x.fill(); }; for (const [a, b] of [[45, 60], [128, 40], [210, 64], [86, 120], [170, 118], [40, 186], [128, 190], [214, 184]]) hrt(a, b, 18); });
    B.boxer = im(mesh(U(.03, ell(0, .40, 0, .170, .085, .135), cap([-.082, .36, 0], [-.105, .245, 0], .082, .092), cap([.082, .36, 0], [.105, .245, 0], .082, .092)), [-.23, .12, -.17, .23, .52, .17], 56), toon({ color: '#fdf3f4', paint: .12, map: ht, mode: 2, decal: [0, .32, .42, .38] }), n, scene);
    const ab = mesh(U(.010, cap([0, 0, 0], [0, -.20, 0], .022), sph(0, 0, 0, .034), sph(0, -.21, 0, .032), cap([0, -.21, 0], [0, -.43, 0], .019), sph(0, -.45, 0, .036), cap([-.02, -.47, 0], [-.034, -.55, .012], .014), cap([0, -.47, 0], [0, -.565, .014], .014), cap([.02, -.47, 0], [.034, -.55, .012], .014)), [-.07, -.6, -.06, .07, .06, .06], 60); B.sArmL = im(ab, bone(), n, scene); B.sArmR = im(ab, bone(), n, scene);
    const cov = (s, e, h) => { const q = [cap([0, 0, 0], e, .023), sph(0, 0, 0, .034), sph(...e, .033), cap(e, h, .020), sph(...h, .040)], dx = -s * .11; for (let k = -1; k <= 1; k++) q.push(cap([h[0] + dx * .2, h[1] + k * .022, h[2]], [h[0] + dx, h[1] + k * .030, h[2] + .004], .0145)); return U(.009, ...q); };
    B.cArmL = im(mesh(cov(-1, [-.10, -.19, .06], [.17, -.14, .185]), [-.18, -.28, -.06, .34, .06, .26], 70), bone(), n, scene); B.cArmR = im(mesh(cov(1, [.09, -.24, .02], [-.17, -.50, .185]), [-.34, -.60, -.06, .18, .06, .26], 70), bone(), n, scene);
    const lb = mesh(U(.012, cap([0, 0, 0], [0, -.30, 0], .026), sph(0, -.15, .004, .034), ell(0, -.368, .045, .045, .034, .10)), [-.07, -.42, -.09, .07, .05, .17], 50); B.sLegL = im(lb, bone(), n, scene); B.sLegR = im(lb, bone(), n, scene);
    B.blush = im(mesh(mirX(ell(.135, .195, .140, .036, .022, .018)), [-.19, .16, .1, .19, .23, .18], 44), toon({ color: '#ff8f9c', flat: .4, rim: 0, crease: false }), n, scene);
    this.keys = Object.keys(B); this.R = new THREE.Matrix4(); this.A = new THREE.Matrix4(); this.hide();
  }
  visible(v) { for (const k of this.keys) this.p[k].visible = v; }
  hide(from = 0) { for (const k of this.keys) { const o = this.p[k]; for (let i = from; i < this.n; i++) o.setMatrixAt(i, ZERO); } }
  // s: {p,yaw,ph(yürüyüş fazı),walk,reach,lean,roll,spin,un(0..1 çözülme),shy,look,open,head,blink,eye,pup,sc,w,h,jump,spread,fly,arms}
  set(i, s) {
    const B = this.p, R = this.R, A = this.A, w = s.walk ?? 0, ph = s.ph ?? 0, un = s.un ?? 0, sc = s.sc ?? 1, hw = s.w ?? 1, sway = Math.sin(ph) * .09 * w, hd = s.head ?? [0, 0, 0], op = s.open ?? 0, rc = s.reach ?? 0, as = Math.sin(ph) * .35 * w, a0 = s.arms ?? [0, 0], sp = s.spread ?? 0;
    TRS(R, [s.p[0], s.p[1] + Math.abs(Math.sin(ph)) * .05 * w + (s.jump ?? 0), s.p[2]], [s.lean ?? 0, (s.yaw ?? 0) + (s.spin ?? 0), sway + (s.roll ?? 0)], [sc * hw, sc * (s.h ?? 1), sc * hw]);
    TRS(A, [0, .96, 0], [hd[0], hd[1], hd[2] - sway * 1.2]); HM.multiplyMatrices(R, A);
    const put = (base, k, p, e, sca = 1) => { TRS(A, p, e, sca); _m.multiplyMatrices(base, A); B[k].setMatrixAt(i, _m); }, P = (...a) => put(R, ...a), PH = (...a) => put(HM, ...a), Z = k => B[k].setMatrixAt(i, ZERO), O = [0, 0, 0];
    if (un < 1) {
      PH('head', O, O); PH('dark', O, O); PH('mouth', [0, .105 * (1 - (1 + op * 1.6)), 0], O, [1 + op * .2, 1 + op * 1.6, 1]); P('torso', O, O);
      P('armL', [-.235, .90, 0], [-(rc * 1.45) + as * (1 - rc * .6) - .05 + a0[0], rc * .10, -.16 * (1 - rc) - sp]); P('armR', [.235, .90, 0], [-(rc * 1.45) - as * (1 - rc * .6) - .05 + a0[1], -rc * .10, .16 * (1 - rc) + sp]); P('legL', [-.105, .42, 0], [Math.sin(ph) * .5 * w, 0, 0]); P('legR', [.105, .42, 0], [-Math.sin(ph) * .5 * w, 0, 0]);
      const sw = Math.sin(ph + i) * .3 * w + (s.fly ?? 0); if (un > .05) { Z('st1'); Z('st2'); Z('st3'); } else { P('st1', [.17, .60, .10], [-.2 - sw, .6, .1]); P('st2', [-.12, .45, -.15], [.35 + sw, .2, 0]); PH('st3', [.19, .35, -.12], [.3 + sw, -1.9, .1], .8); }
      const g = (a, b) => cl((un - a) / (b - a)), cut = (k, a, b, v) => { B[k].cut.array[i] = un <= 0 ? 99 : lerp(a, b, v); }, h = g(0, .3), ar = g(.2, .6), l = g(.7, 1); cut('head', .60, -.08, h); cut('dark', .60, .05, h); cut('mouth', .60, 0, h); cut('armL', .12, -.65, ar); cut('armR', .12, -.65, ar); cut('torso', 1.08, .2, g(.25, .75)); cut('legL', .15, -.5, l); cut('legR', .15, -.5, l);
    } else for (const k of WRAP) Z(k);
    const lk = s.look ?? [0, 0], bl = 1 - (s.blink ?? 0), sk = un >= .3, eL = sk ? [-.088, .285, .150] : [-.094, .300, .196], eR = sk ? [.088, .285, .150] : [.092, .282, .200], ew = s.eye ?? 1, k0 = (sk ? .86 : 1.10) * ew, k1 = (sk ? .86 : .86) * ew, pp = s.pup ?? 1;
    PH('eyeL', eL, [0, -.22, 0], [k0, k0 * bl, 1]); PH('eyeR', eR, [0, .22, 0], [k1, k1 * bl, 1]); PH('pupL', [eL[0] + lk[0] * .036 - .004, eL[1] + lk[1] * .036, eL[2] + .036], [0, -.2, 0], [k0 * pp, k0 * bl * pp, 1]); PH('pupR', [eR[0] + lk[0] * .036 + .004, eR[1] + lk[1] * .036, eR[2] + .036], [0, .2, 0], [k1 * pp, k1 * bl * pp, 1]);
    if (un > 0) {
      PH('skull', O, O); PH('sock', O, O); PH('teeth', [0, -op * .03, 0], O); P('ribs', O, O); P('boxer', O, O); const sh = s.shy ?? 0, kn = sh * .12; P('sLegL', [-.095, .40, 0], [Math.sin(ph) * .6 * w, 0, kn]); P('sLegR', [.095, .40, 0], [-Math.sin(ph) * .6 * w, 0, -kn]);
      if (sh > .5) { P('cArmL', [-.19, .93, 0], O); P('cArmR', [.19, .93, 0], O); Z('sArmL'); Z('sArmR'); } else { P('sArmL', [-.19, .94, 0], [-rc * 1.3 + as, 0, -.12 - sp]); P('sArmR', [.19, .94, 0], [-rc * 1.3 - as, 0, .12 + sp]); Z('cArmL'); Z('cArmR'); } sh > .2 ? PH('blush', O, O) : Z('blush');
    } else for (const k of BONE) Z(k);
  }
  flush() { for (const k of this.keys) { const o = this.p[k]; o.instanceMatrix.needsUpdate = true; if (o.cut) o.cut.needsUpdate = true; } }
}
