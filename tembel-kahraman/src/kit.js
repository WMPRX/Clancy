// Araç kutusu: sayısal yardımcılar, canvas dokuları, esnek uzuv, şerit, parçacık kartları, örneklenmiş nesneler
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { fx, V3 } from './gfx.js';
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const INK = '#1b1428';
export function M(g, m, p, parent) { const o = new THREE.Mesh(g, m); if (p) o.position.set(...p); if (parent) parent.add(o); return o; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.premultiplyAlpha = true; return t; }

// Esnek uzuv: eğri boyunca tüp, her alt karede yeniden hesaplanır
export class Tube {
  constructor(mat, parent, seg = 18, rad = 14) {
    this.s = seg; this.r = rad; const g = new THREE.BufferGeometry(), n = (seg + 1) * (rad + 1); this.g = g; this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); const uv = new Float32Array(n * 2), T = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; uv[k * 2] = j / rad; uv[k * 2 + 1] = i / seg; if (i < seg && j < rad) { const b = k + 1, c = k + rad + 1, d = c + 1; T.push(k, b, c, b, d, c); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(T); this.m = M(g, mat, null, parent); this.m.frustumCulled = false;
  }
  set(pts, rf) {
    const cur = pts.length === 3 ? new THREE.QuadraticBezierCurve3(pts[0], V3().copy(pts[1]).multiplyScalar(2).addScaledVector(pts[0], -.5).addScaledVector(pts[2], -.5).lerp(pts[1], .35), pts[2]) : new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const len = Math.max(.01, cur.getLength()); let X = V3(0, 0, 1); const t0 = cur.getTangent(0); if (Math.abs(t0.z) > .9) X.set(1, 0, 0); X.addScaledVector(t0, -X.dot(t0)).normalize(); const Y = V3();
    for (let i = 0; i <= this.s; i++) {
      const u = i / this.s, p = cur.getPoint(u), t = cur.getTangent(u); X.addScaledVector(t, -X.dot(t)).normalize(); Y.crossVectors(t, X); const r = rf(u), dr = (rf(Math.min(1, u + .01)) - rf(Math.max(0, u - .01))) / .02 / len;
      for (let j = 0; j <= this.r; j++) { const a = j / this.r * 6.28318, c = Math.cos(a), s = Math.sin(a), k = (i * (this.r + 1) + j) * 3, nx = X.x * c + Y.x * s, ny = X.y * c + Y.y * s, nz = X.z * c + Y.z * s; this.P[k] = p.x + nx * r; this.P[k + 1] = p.y + ny * r; this.P[k + 2] = p.z + nz * r; this.N[k] = nx - t.x * dr; this.N[k + 1] = ny - t.y * dr; this.N[k + 2] = nz - t.z * dr; }
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.normal.needsUpdate = true;
  }
}
export function ik(a, b, l1, l2, pole) { const d = V3().subVectors(b, a); const L = Math.min(d.length(), (l1 + l2) * .999); d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = V3().copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); return V3().copy(a).addScaledVector(d, x).addScaledVector(p, h); }

// ---- küçük geometri/doku yardımcıları
export const rb = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 3, r); // yuvarlatılmış kutu
export const lathe = (pts, seg = 40) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); g.computeVertexNormals(); return g; };
export const group = (parent, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };
export const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
export const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const speck = (x, w, h, n, c, a, r0, r1) => { for (let i = 0; i < n; i++) { x.globalAlpha = a * (.4 + .6 * rnd(i * 3 + n)); x.fillStyle = c; x.beginPath(); x.ellipse(rnd(i + n) * w, rnd(i * 7 + n) * h, lerp(r0, r1, rnd(i * 5)), lerp(r0, r1, rnd(i * 9)) * .5, rnd(i) * 3, 0, 7); x.fill(); } x.globalAlpha = 1; };
// tabela dokusu: signTex('ÜST YAZI', 'alt yazı' | null, {h,bg,bd,c1,c2,sk,s1,s2,y})
export const signTex = (l1, l2, o = {}) => canvasTex(1024, o.h ?? 512, (x, w, h) => { x.fillStyle = o.bg ?? '#d5303a'; x.fillRect(0, 0, w, h); speck(x, w, h, 30, '#7a1024', .25, 20, 90); x.strokeStyle = o.bd ?? '#ffd24a'; x.lineWidth = 22; x.strokeRect(24, 24, w - 48, h - 48); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const T = (s, y, px, c) => { x.font = px + 'px Anton'; const m = x.measureText(s).width; if (m > w - 120) { px *= (w - 120) / m; x.font = px + 'px Anton'; } x.strokeStyle = o.sk ?? '#3b0d1c'; x.lineWidth = px * .12; x.strokeText(s, w / 2, y); x.fillStyle = c; x.fillText(s, w / 2, y); }; T(l1, h * (o.y ?? (l2 ? .40 : .53)), o.s1 ?? h * .46, o.c1 ?? '#fff6e2'); if (l2) T(l2, h * .77, o.s2 ?? h * .19, o.c2 ?? '#ffd24a'); });
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = V3(), _s = V3();
export const TRS = (m, p, e, s = 1, o = 'YXZ') => { _e.set(e[0], e[1], e[2], o); _q.setFromEuler(_e); _p.set(p[0], p[1], p[2]); Array.isArray(s) ? _s.set(s[0], s[1], s[2]) : _s.set(s, s, s); return m.compose(_p, _q, _s); };

// ---- şerit (sargı bandı)
export class Ribbon {
  constructor(scene, mat, seg = 60) { this.s = seg; const n = (seg + 1) * 2; this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); const T = []; for (let i = 0; i < seg; i++) { const a = i * 2; T.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(T); this.m = M(g, mat, null, scene); this.m.frustumCulled = false; }
  set(f, w, up = V3(0, 1, 0)) { const a = V3(), b = V3(), t = V3(), sd = V3(), n = V3(); for (let i = 0; i <= this.s; i++) { const u = i / this.s; f(u, a); f(Math.min(1, u + .004), b); f(Math.max(0, u - .004), t); t.subVectors(b, t).normalize(); const U2 = typeof up === 'function' ? up(u) : up; sd.copy(U2).addScaledVector(t, -U2.dot(t)).normalize(); n.crossVectors(t, sd); const hw = (typeof w === 'function' ? w(u) : w) * .5; for (let k = 0; k < 2; k++) { const j = (i * 2 + k) * 3, q = k ? hw : -hw; this.P[j] = a.x + sd.x * q; this.P[j + 1] = a.y + sd.y * q; this.P[j + 2] = a.z + sd.z * q; this.N[j] = n.x; this.N[j + 1] = n.y; this.N[j + 2] = n.z; } } this.g.attributes.position.needsUpdate = true; this.g.attributes.normal.needsUpdate = true; }
}
// ---- ışık/duman kartları ve toon toz bulutları
export class Sprites { constructor(scene, n, o) { this.n = n; const g = new THREE.PlaneGeometry(1, 1); this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aFx', this.a); this.o = new THREE.InstancedMesh(g, fx(o), n); this.o.frustumCulled = false; scene.add(this.o); this.q = new THREE.Quaternion(); this.c = 0; } begin(cam) { this.q.copy(cam.quaternion); this.c = 0; } add(p, s, c = [1, 1, 1], al = 1, rot = 0) { if (this.c >= this.n) return; const i = this.c++; _q2.copy(this.q); if (rot) _q2.multiply(_q3.setFromAxisAngle(_z, rot)); _m2.compose(_v2.set(p[0], p[1], p[2]), _q2, _v3.set(Array.isArray(s) ? s[0] : s, Array.isArray(s) ? s[1] : s, 1)); this.o.setMatrixAt(i, _m2); this.a.array.set([c[0], c[1], c[2], al], i * 4); } end() { for (let i = this.c; i < this.n; i++) this.o.setMatrixAt(i, ZERO); this.o.instanceMatrix.needsUpdate = true; this.a.needsUpdate = true; } }
const _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _z = V3(0, 0, 1), _m2 = new THREE.Matrix4(), _v2 = V3(), _v3 = V3();
export class Inst { constructor(scene, geo, mat, n) { this.n = n; this.o = new THREE.InstancedMesh(geo, mat, n); this.o.frustumCulled = false; scene.add(this.o); this.c = 0; this.m = new THREE.Matrix4(); } begin() { this.c = 0; } add(p, e, s) { if (this.c < this.n) this.o.setMatrixAt(this.c++, TRS(this.m, p, e, s)); } end() { for (let i = this.c; i < this.n; i++) this.o.setMatrixAt(i, ZERO); this.o.instanceMatrix.needsUpdate = true; } }
