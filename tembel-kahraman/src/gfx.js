// Çizim hattı (yerel sürüm): WebGL yerine yerel/ciz.node (ISPC, AVX-512) kullanır. Arayüz özgün gfx.js ile aynıdır:
// toon renk + mürekkep konturu + FX kartları + AO + alan derinliği + parlama + son işlem. Kare YUV420 olarak döner.
import * as THREE from 'three';
import { createRequire } from 'node:module';
const ciz = createRequire(import.meta.url)('../yerel/ciz.node');
THREE.ColorManagement.enabled = false;
const _q = new URLSearchParams(location.search);
export const W = +(_q.get('w') || 1920), H = +(_q.get('h') || 1080);
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const hex = h => new THREE.Color(h);
const NL = 8, S_ = Math.sin;
export const G = {
  uKeyDir: { value: V3(-.5, .9, .4).normalize() }, uKey: { value: hex('#b9c6ff') }, uAmb: { value: hex('#6a66a8') }, uRim: { value: hex('#7f9cff') }, uRimK: { value: .35 }, uFog: { value: hex('#232a5c') }, uFogD: { value: .018 },
  uPL: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) }, uPC: { value: Array.from({ length: NL }, () => V3()) }, uShadowOn: { value: 1 }, uTime: { value: 0 }, uAO: { value: .62 }, uInk: { value: hex('#1b1428') }, uInkR: { value: 1.6 },
};
export function setLights(list) { for (let i = 0; i < NL; i++) { const l = list[i]; if (l) { G.uPL.value[i].set(l.p[0], l.p[1], l.p[2], l.r); const c = hex(l.c), k = l.k ?? 1; G.uPC.value[i].set(c.r * k, c.g * k, c.b * k); } else { G.uPC.value[i].set(0, 0, 0); G.uPL.value[i].set(0, -999, 0, 1); } } }
export const DESEN = { ahsap: 1, kaya: 2, kumas: 3, metal: 4, zemin: 5, siva: 6, ahsapX: 7, ahsapZ: 8, gok: 9 };
let idc = 1;
const U4 = a => new THREE.Vector4(...a);
export function toon(o = {}) {
  const m = new THREE.Material(); m.side = o.side ?? THREE.FrontSide; m.tur = 'toon'; m.vc = o.vc ? 1 : 0;
  m.uniforms = { uIdBase: { value: idc++ }, uIdMode: { value: o.idm ?? 0 }, uColor: { value: hex(o.color ?? '#ffffff') }, uShade: { value: o.lift ? V3(...o.lift) : o.shade ? (c => V3(c.r, c.g, c.b))(hex(o.shade)) : V3(1, 1, 1) }, uEmi: { value: hex(o.emi ?? '#000000') }, uEmiK: { value: o.emiK ?? (o.emi ? 1 : 0) },
    uPaint: { value: o.paint ?? .22 }, uPaintS: { value: o.ps ?? 5 }, uRimM: { value: o.rim ?? 1 }, uCrease: { value: o.crease === false ? 0 : 1 }, uGloss: { value: o.gloss ?? 0 }, uFlat: { value: o.flat ?? 0 },
    uMap: { value: o.map ?? null }, uMapMode: { value: o.map ? (o.mode ?? 1) : 0 }, uDecal: { value: U4(o.decal ?? [0, 0, 1, 1]) }, uUvT: { value: U4(o.uvt ?? [1, 1, 0, 0]) },
    uPat: { value: typeof o.desen === 'string' ? DESEN[o.desen] : o.desen ?? 0 }, uPatS: { value: o.ds ?? 1 }, uPatK: { value: o.dk ?? .8 }, uBump: { value: o.kabart ?? .35 } };
  return m;
}
export const FXG = { uNear: { value: .05 }, uFar: { value: 200 } };
export const KIND = { glow: 0, map: 1, shaft: 2, disc: 3, star: 4, soft: 5, ring: 6 };
export function fx(o = {}) { const m = new THREE.Material(); m.tur = 'fx'; m.uniforms = { uMap: { value: o.map ?? null }, uColor: { value: hex(o.color ?? '#ffffff') }, uOp: { value: o.op ?? 1 }, uAdd: { value: o.add === false ? 0 : 1 }, uKind: { value: KIND[o.kind ?? 'glow'] }, uSoft: { value: o.soft ?? .15 } }; return m; }

const geoId = new WeakMap(), texId = new WeakMap(); let gN = 0, tN = 0;
const ham = a => a ? (a.isInterleavedBufferAttribute ? a.clone().array : a.array) : null, F32 = a => a ? (a instanceof Float32Array ? a : Float32Array.from(a)) : null;
function geo(g) {
  let r = geoId.get(g); const p = g.attributes.position, v = p.version + (g.attributes.normal?.version ?? 0); if (r && r.v === v) return r.id;
  const ilk = !r; if (ilk) { r = { id: gN++ }; geoId.set(g, r); if (!g.attributes.normal) g.computeVertexNormals(); } r.v = v; const ix = g.index ? ham(g.index) : null;
  ciz.mesh(r.id, F32(ham(p)), F32(ham(g.attributes.normal)), ilk ? F32(ham(g.attributes.uv)) : null, ilk && ix ? (ix instanceof Uint32Array ? ix : Uint32Array.from(ix)) : null, ilk ? F32(ham(g.attributes.color)) : null); return r.id;
}
function tex(t, mip = 1) { if (!t) return -1; let r = texId.get(t); if (r && r.v === t.version) return r.id; if (!r) { r = { id: tN++ }; texId.set(t, r); } r.v = t.version; const c = t.image; ciz.tex(r.id, c.width, c.height, c.data(), mip); return r.id; }

const D_ = 80, clipQ = new Float32Array(12);
export class Pipeline {
  constructor() {
    ciz.init(W, H); this.h = new Float32Array(40 + 73 + 32); this.dr = new Float32Array(D_ * 1024); this.in = new Float32Array(20 * 4096); this.fx = new Float32Array(21 * 1024); this.out = Buffer.alloc(W * H * 3 / 2); this.sc = new THREE.OrthographicCamera(-10, 10, 10, -10, .1, 80); this.k = 0;
    this.mFin = { uniforms: { tO: { value: null }, uVig: { value: .38 }, uBloom: { value: .42 }, uFlash: { value: 0 }, uFlashC: { value: V3(1, 1, 1) }, uLines: { value: 0 }, uLT: { value: 0 }, uLC: { value: new THREE.Vector2(.5, .5) }, uSat: { value: 1.06 }, uTint: { value: V3(1, 1, 1) }, uBlack: { value: 0 }, uIris: { value: 9 } } };
    this._m = new THREE.Matrix4(); this._v = new THREE.Vector4();
  }
  golge(c, e) { const d = G.uKeyDir.value, s = this.sc; s.left = -e; s.right = e; s.top = e; s.bottom = -e; s.near = .1; s.far = 80; s.position.copy(c).addScaledVector(d, 38); s.up.set(0, 1, 0); if (Math.abs(d.y) > .98) s.up.set(0, 0, 1); s.lookAt(c); s.updateProjectionMatrix(); s.updateMatrixWorld(true); this._m.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse).toArray(this.h, 16); }
  topla(scene) {
    let n = 0, io = 0; const gez = o => { if (!o.visible) return; if (o.isMesh && o.material.tur === 'toon') {
      if ((n + 1) * D_ > this.dr.length) { const q = new Float32Array(this.dr.length * 2); q.set(this.dr); this.dr = q; } const D = this.dr, b = n * D_, m = o.material, u = m.uniforms; let ni = -1, off = 0;
      if (o.isInstancedMesh) { ni = 0; off = io; const A = o.instanceMatrix.array, C = o.instanceColor?.array, N = o.count; if ((io + N) * 20 > this.in.length) { const q = new Float32Array(Math.max(this.in.length * 2, (io + N) * 20)); q.set(this.in); this.in = q; } const I = this.in; for (let i = 0; i < N; i++) { const a = i * 16; if (A[a] === 0 && A[a + 5] === 0 && A[a + 10] === 0 && A[a + 1] === 0) { const z = (io + i) * 20; I[z] = I[z + 1] = I[z + 2] = I[z + 5] = 0; } else { const z = (io + i) * 20; for (let k = 0; k < 16; k++) I[z + k] = A[a + k]; if (C) { I[z + 16] = C[i * 3]; I[z + 17] = C[i * 3 + 1]; I[z + 18] = C[i * 3 + 2]; } else I[z + 16] = I[z + 17] = I[z + 18] = 1; } } ni = N; io += N; }
      D[b] = geo(o.geometry); D[b + 1] = off; D[b + 2] = ni; D[b + 3] = (o.layers.mask & 1) && o.golge !== false ? 1 : 0; D[b + 4] = m.side === THREE.DoubleSide ? 2 : m.side === THREE.BackSide ? 1 : 0; D[b + 5] = u.uIdBase.value; D[b + 6] = u.uIdMode.value; D[b + 7] = u.uCrease.value; D[b + 8] = u.uMapMode.value ? tex(u.uMap.value) : -1; o.matrixWorld.toArray(D, b + 10);
      const c = u.uColor.value, s = u.uShade.value, e = u.uEmi.value; let q = b + 28; D[q++] = c.r; D[q++] = c.g; D[q++] = c.b; D[q++] = s.x; D[q++] = s.y; D[q++] = s.z; D[q++] = e.r; D[q++] = e.g; D[q++] = e.b; D[q++] = u.uPaint.value; D[q++] = u.uPaintS.value; D[q++] = u.uEmiK.value; D[q++] = u.uRimM.value; D[q++] = u.uCrease.value; D[q++] = u.uGloss.value; D[q++] = u.uFlat.value; D[q++] = u.uMapMode.value; u.uDecal.value.toArray(D, q); q += 4; u.uUvT.value.toArray(D, q); q += 4; D[q++] = u.uPat.value; D[q++] = u.uPatS.value; D[q++] = u.uPatK.value; D[q++] = u.uBump.value; D[q++] = m.vc; D[q++] = ni >= 0 ? 1 : 0; n++; }
      for (const c of o.children) gez(c); }; gez(scene); return n;
  }
  kartlar(scene, vp) {
    let n = 0; const v = this._v, m = new THREE.Matrix4(), mm = new THREE.Matrix4();
    const koy = (u, mw, w, h, r, g, b, a, t) => { if (a < .002) return; if ((n + 1) * 21 > this.fx.length) { const q = new Float32Array(this.fx.length * 2); q.set(this.fx); this.fx = q; } const F = this.fx, o = n * 21; mm.multiplyMatrices(vp, mw); for (let k = 0; k < 4; k++) { v.set((k & 1 ? .5 : -.5) * w, (k < 2 ? .5 : -.5) * h, 0, 1).applyMatrix4(mm); F[o + k * 3] = v.x; F[o + k * 3 + 1] = v.y; F[o + k * 3 + 2] = v.w; } const c = u.uColor.value; F[o + 12] = r * c.r; F[o + 13] = g * c.g; F[o + 14] = b * c.b; F[o + 15] = a * u.uOp.value; F[o + 16] = u.uKind.value; F[o + 17] = u.uAdd.value; F[o + 18] = u.uSoft.value; F[o + 19] = t; n++; };
    const gez = o => { if (!o.visible) return; if (o.isMesh) { const u = o.material.uniforms, P = o.geometry.parameters ?? {}, w = P.width ?? 1, h = P.height ?? 1, t = tex(u.uMap.value); if (o.isInstancedMesh) { const A = o.geometry.attributes.aFx.array; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); if (m.elements[0] === 0 && m.elements[5] === 0 && m.elements[1] === 0) continue; m.premultiply(o.matrixWorld); koy(u, m, w, h, A[i * 4], A[i * 4 + 1], A[i * 4 + 2], A[i * 4 + 3], t); } } else koy(u, o.matrixWorld, w, h, 1, 1, 1, 1, t); } for (const c of o.children) gez(c); }; gez(scene); return n;
  }
  frame({ scene, fxScene, step, shadowC, shadowE }) {
    const s = step(0, 1, .5), cam = s.cam, h = this.h, F = this.mFin.uniforms; scene.updateMatrixWorld(); fxScene.updateMatrixWorld(); s.golge ? this.golge(V3(s.golge[0], s.golge[1], s.golge[2]), s.golge[3]) : this.golge(shadowC, shadowE);
    cam.near = .05; cam.far = 200; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); const vp = this._m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).clone(); vp.toArray(h, 0); cam.position.toArray(h, 32);
    const nD = this.topla(scene), nF = this.kartlar(fxScene, vp); let q = 35; const put = (...a) => { for (const x of a) h[q++] = x; }, col = c => put(c.r, c.g, c.b), vec = c => put(c.x, c.y, c.z);
    put(nD, nF, G.uShadowOn.value, this.k++, F.tO.value && !F.tO.value.bos ? tex(F.tO.value, 0) : -1); vec(G.uKeyDir.value); col(G.uKey.value); col(G.uAmb.value); col(G.uRim.value); put(G.uRimK.value); col(G.uFog.value); put(G.uFogD.value); for (const l of G.uPL.value) put(l.x, l.y, l.z, l.w); for (const c of G.uPC.value) vec(c);
    const foc = cam.projectionMatrix.elements[5] * H / 2; q = 40 + 73; vec(F.uTint.value); put(F.uVig.value, F.uBloom.value, 0); vec(F.uFlashC.value); put(0, 0, .5, .5, F.uSat.value, F.uBlack.value, 9, foc, (globalThis.NODOF ? 0 : s.ap ?? 0), 1 / s.focus, G.uInkR.value * (s.murekkep ?? 1), G.uAO.value, 1 / foc); col(G.uInk.value); this.nD = nD; this.nF = nF;
  }
  bitir() { const h = this.h, F = this.mFin.uniforms, b = 40 + 73; h[b + 5] = F.uFlash.value; h[b + 9] = F.uLines.value; h[b + 10] = F.uLT.value; h[b + 11] = F.uLC.value.x; h[b + 12] = F.uLC.value.y; h[b + 14] = F.uBlack.value; h[b + 15] = F.uIris.value; h[39] = F.tO.value && !F.tO.value.bos ? tex(F.tO.value, 0) : -1; ciz.render(h, this.dr, this.in, this.fx, this.out); return this.out; }
}
export const olc = () => ciz.olc();
