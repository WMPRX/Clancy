// KALABALIK: aynı yaratıktan yüzlercesi (parça başına tek InstancedMesh). Yaratığı "tanım" ile verirsin, hareket sözlüğü hazırdır.
// tanim = { kafaY: .96, yuru: 1, bakis: .036, parcalar: { ad: { geo, mat, rol, p: [x,y,z], e: [rx,ry,rz], var } } }
// rol: govde | kafa | goz | bebek | agiz | kolL | kolR | bacakL | bacakR | kuyruk     (kafa, goz, bebek, agiz: kafa pivotuna bağlı)
// var: yalnızca set(i,{var:k}) ile seçilen türde görünür (ör. 0 = normal, 1 = atkılı). Boşsa hep görünür.
import * as THREE from 'three';
import { toon, V3 } from './gfx.js';
import { ell, mesh } from './sdf.js';
import { TRS, INK, ZERO } from './kit.js';
const O = [0, 0, 0], KAFA = new Set(['kafa', 'goz', 'bebek', 'agiz']);
export class Kalabalik {
  constructor(scene, n, tanim) {
    this.n = n; this.t = { kafaY: .96, yuru: 1, bakis: .036, bacakAc: .5, ...tanim }; this.k = Object.entries(this.t.parcalar).map(([ad, p]) => { const o = new THREE.InstancedMesh(p.geo, p.mat, n); o.frustumCulled = false; o.name = ad; if (p.renk) { const c = new THREE.Color(); for (let i = 0; i < n; i++) o.setColorAt(i, c.set(p.renk(i))); } scene.add(o); return { ad, p: O, e: O, rol: 'govde', ...p, o }; });
    this.R = new THREE.Matrix4(); this.K = new THREE.Matrix4(); this.A = new THREE.Matrix4(); this.m = new THREE.Matrix4(); this.hide();
  }
  visible(v) { for (const q of this.k) q.o.visible = v; }
  hide(from = 0) { for (const q of this.k) for (let i = from; i < this.n; i++) q.o.setMatrixAt(i, ZERO); }
  // s: p konum, yaw, ph yürüyüş fazı, walk 0..1, lean/roll/spin, reach 0..1 (kollar öne), spread (kollar yana), arms:[l,r],
  //    head:[x,y,z], look:[-1..1,-1..1], blink 0..1, eye/pup ölçek, open 0..1 ağız, jump, sc ölçek, w/h ez-uzat, var
  set(i, s) {
    const T = this.t, w = (s.walk ?? 0) * T.yuru, ph = s.ph ?? 0, sc = s.sc ?? 1, hw = s.w ?? 1, sw = Math.sin(ph) * .09 * w, hd = s.head ?? O, op = s.open ?? 0, rc = s.reach ?? 0, as = Math.sin(ph) * .35 * w, a0 = s.arms ?? [0, 0], sp = s.spread ?? 0, lk = s.look ?? [0, 0], bl = Math.max(.04, 1 - (s.blink ?? 0)), ew = s.eye ?? 1, pp = s.pup ?? 1;
    TRS(this.R, [s.p[0], s.p[1] + Math.abs(Math.sin(ph)) * .05 * w + (s.jump ?? 0), s.p[2]], [s.lean ?? 0, (s.yaw ?? 0) + (s.spin ?? 0), sw * (T.salin ?? 1) + (s.roll ?? 0)], [sc * hw, sc * (s.h ?? 1), sc * hw]); TRS(this.A, [0, T.kafaY, 0], [hd[0], hd[1], hd[2] - sw * 1.2]); this.K.multiplyMatrices(this.R, this.A);
    for (const q of this.k) {
      if ((q.var !== undefined && q.var !== (s.var ?? 0)) || (q.goster && !q.goster(s))) { q.o.setMatrixAt(i, ZERO); continue; } let p = q.p, e = q.e, k = 1;
      switch (q.rol) {
        case 'goz': k = [ew, ew * bl, 1]; break;
        case 'bebek': p = [p[0] + lk[0] * T.bakis, p[1] + lk[1] * T.bakis, p[2]]; k = [ew * pp, ew * pp * bl, 1]; break;
        case 'agiz': k = [1 + op * .2, 1 + op * 1.6, 1]; e = [e[0] + op * (T.agizAci ?? 0), e[1], e[2]]; break;
        case 'kolL': e = [e[0] - rc * 1.45 + as * (1 - rc * .6) + a0[0], e[1] + rc * .10, e[2] - sp]; break;
        case 'kolR': e = [e[0] - rc * 1.45 - as * (1 - rc * .6) + a0[1], e[1] - rc * .10, e[2] + sp]; break;
        case 'bacakL': e = [e[0] + Math.sin(ph) * T.bacakAc * w, e[1], e[2]]; break;
        case 'bacakR': e = [e[0] - Math.sin(ph) * T.bacakAc * w, e[1], e[2]]; break;
        case 'kuyruk': e = [e[0], e[1] + Math.sin(ph * .5) * .3, e[2]]; break;
      }
      TRS(this.A, p, e, k); this.m.multiplyMatrices(KAFA.has(q.rol) ? this.K : this.R, this.A); q.o.setMatrixAt(i, this.m);
    }
  }
  flush() { for (const q of this.k) q.o.instanceMatrix.needsUpdate = true; }
}
// Hazır göz çifti: gozler(yarıAralık, y, z, r) -> parcalar içine ...yay
export function gozler(ax, y, z, r = .078, { ak = '#fff6cf', isi = '#ffd75a', isiK = .10, bebek = .27 } = {}) {
  const gm = mesh(ell(0, 0, 0, r, r, r * .5), [-r * 1.2, -r * 1.2, -r * .7, r * 1.2, r * 1.2, r * .7], 30), pm = mesh(ell(0, 0, 0, r * bebek, r * bebek * 1.2, r * .18), [-r * .4, -r * .45, -r * .3, r * .4, r * .45, r * .3], 16), em = () => toon({ color: ak, emi: isi, emiK: isiK, paint: .03, rim: .2, crease: false }), bm = () => toon({ color: INK, flat: 1, rim: 0 });
  return { gozL: { geo: gm, mat: em(), rol: 'goz', p: [-ax, y, z] }, gozR: { geo: gm, mat: em(), rol: 'goz', p: [ax, y, z] }, bebekL: { geo: pm, mat: bm(), rol: 'bebek', p: [-ax, y, z + r * .46] }, bebekR: { geo: pm, mat: bm(), rol: 'bebek', p: [ax, y, z + r * .46] } };
}
// Yürüyen ordu: en öndeki sıra z=zf'de, +z yönüne yürür. poz(i,{x,z,ph}) ek alanlar döndürebilir.
export function ordu(K, t, zf, { say = K.n, cols = 8, dx = .8, dz = 1.0, sp = 6.5, atla = null, poz = null } = {}) {
  const r = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < K.n; i++) {
    const row = Math.floor(i / cols), k = i % cols, x = (k - (cols - 1) / 2) * dx + (r(i) - .5) * dx * .42 + (row % 2) * dx * .37, z = zf - row * dz - r(i * 3) * dz * .5, ph = t * sp + r(i * 7) * 6.283;
    if (i >= say || atla?.(x, z, i)) { K.set(i, { p: [0, -50, 0] }); continue; }
    K.set(i, { p: [x, 0, z], yaw: -x * .05 + (r(i * 11) - .5) * .25, ph, walk: 1, head: [.05 * Math.sin(ph), .12 * Math.sin(t * 1.3 + i), .10 * Math.sin(ph * .5 + i)], look: [Math.max(-.7, Math.min(.7, -x * .25)), .1], sc: .94 + .14 * r(i * 13), ...(poz?.(i, { x, z, ph, r: r(i * 5) }) ?? {}) });
  }
  K.flush();
}
