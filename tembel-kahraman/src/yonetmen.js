// YÖNETMEN: sahne, zamanlama, kamera, parçacıklar, çekim listesi ve kare üretimi. Film dosyası yalnızca bunu kullanır.
// Kural: her kare yalnızca t'ye bağlıdır (saat ve Math.random yok). Böylece kareler sırasız ve paralel üretilebilir.
import * as THREE from 'three';
import { Pipeline, G, V3, hex, setLights, W, H, toon, fx } from './gfx.js';
import { M, cl, lerp, ss, rnd, Sprites, Inst } from './kit.js';
import { sph, U, mesh } from './sdf.js';
import { Overlay, COL } from './overlay.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;

// ---------------- zamanlama
export const E = { io: u => u * u * (3 - 2 * u), in: u => u * u * u, out: u => 1 - Math.pow(1 - u, 3), lin: u => u, back: u => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2), expo: u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u) };
export const mixv = (a, b, u) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u);
// anahtar kareler: kf(t, [t0, değer], [t1, değer, 'out'], ...) ; değer sayı ya da dizi; eğri o anahtara VARIŞ eğrisidir
export const kf = (t, ...k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mixv(k[i - 1][1], k[i][1], E[k[i][2] ?? 'io']((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
export const imp = (t, t0, d = 6) => t < t0 ? 0 : Math.exp(-(t - t0) * d); // vuruş: anında 1, sonra söner
export const spring = (t, t0, f = 16, d = 7) => t < t0 ? 0 : 1 - Math.exp(-(t - t0) * d) * C((t - t0) * f); // 0 -> 1, taşarak
export const nz = (t, s) => S(t * 1.7 + s) * .5 + S(t * 2.9 + s * 2.3) * .3 + S(t * 5.3 + s * 4.1) * .2;
export const blink = (t, t0) => { const u = (t - t0) / .16; return u > 0 && u < 1 ? S(u * PI) : 0; };
export const lidB = (f, b) => ({ ...f, lid: lerp(f.lid, 1, b) }); // yüze göz kırpması ekler
export const shake = (t, t0, a, d = 7) => { const k = a * imp(t, t0, d); return [S(t * 83) * k, C(t * 71) * k, S(t * 57 + 1) * k * .5]; };

// ---------------- hazır ışık paletleri: [ortam, ana ışık, sis, sis yoğunluğu, ışık demeti rengi, demet opaklığı, renk çarpanı, kenar ışığı]
export const PAL = { gunduz: ['#7f86b4', '#e8c89c', '#cfc6c8', .006, '#ffcf8a', .1, [1.0, 1, 1.0], '#ffe6c0'], gece: ['#5a5796', '#7485cc', '#262b66', .015, '#8fa6ff', .085, [1, 1, 1], '#8fa4ff'], sicak: ['#6a5a92', '#8f88c4', '#2b2858', .020, '#8fa6ff', .06, [1.04, 1, .97], '#8fa4ff'], tehlike: ['#4b6590', '#6f9cc0', '#173f55', .020, '#7dffc0', .08, [.95, 1.04, 1], '#7dffc8'], kovalamaca: ['#66508f', '#8f7fd0', '#3a2360', .018, '#c08fff', .08, [1.04, .98, 1.02], '#8fa4ff'], safak: ['#7f7096', '#d99a6c', '#d99478', .014, '#ffcf8a', .12, [1.03, 1, .96], '#ffd9a0'], soguk: ['#6478a8', '#9fc4e6', '#3c5f94', .022, '#bfe6ff', .10, [.97, 1.01, 1.05], '#bfe6ff'] };

export async function yonetmen({ paletler = {}, isikYonu = [.34, .74, .66], palDegisti = () => {}, demetler = [] } = {}) {
  const film = new URLSearchParams(location.search).get('film'), al = async f => (await fetch(`./filmler/${film}/${f}`)).json();
  await document.fonts.load('40px Anton'); const ayar = await al('film.json'), data = await al('words.json'), DUR = ayar.sure, L = data.lines, Q = Object.fromEntries(L.map((l, i) => [l.id, { ...l, i }]));
  // wd('satir','önek'): o satırda önekle başlayan kelimenin başlangıç anı
  const wd = (l, s) => { if (!Q[l]) throw new Error(`script.json'da "${l}" satırı yok`); const w = data.words.find(w => w.l === Q[l].i && w.w.toLocaleLowerCase(ayar.dil).startsWith(s)); if (!w) throw new Error(`"${l}" satırında "${s}" ile başlayan kelime yok`); return w.a; };
  const pl = new Pipeline(document.getElementById('c')), gl = pl.r.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'); window.GPU = gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  const sc = new THREE.Scene(), fxs = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, W / H, .05, 200), pal = { ...PAL, ...paletler }, F = pl.mFin.uniforms, dik = H > W ? Math.max(1, (ayar.dikeyKapsam ?? .6) * (16 / 9) / (W / H)) : 1;
  cam.layers.enable(1);
  const ov = new Overlay(data, ayar); F.tO.value = ov.t;
  // ---- ışık kartları (mürekkep çizgisinden sonra) ve toon parçacıklar (çizgili)
  const lamp = new Sprites(fxs, 60, { kind: 'glow', soft: .5 }), soft = new Sprites(fxs, 80, { kind: 'soft', soft: .25 }), smoke = new Sprites(fxs, 150, { kind: 'soft', add: false, soft: .2 }), star = new Sprites(fxs, 12, { kind: 'star', soft: .02 }), mote = new Sprites(fxs, 150, { kind: 'glow', soft: .05 }), ring = new Sprites(fxs, 6, { kind: 'ring', soft: .01 }), sprites = [lamp, soft, smoke, star, mote, ring];
  const puffs = new Inst(sc, mesh(U(.05, sph(0, 0, 0, .27), sph(.26, .02, .06, .19), sph(-.25, -.02, -.05, .20), sph(.10, .22, .02, .20), sph(-.12, .18, .08, .18), sph(.06, .04, .26, .19), sph(-.05, .02, -.26, .19), sph(.20, -.14, -.12, .16)), [-.5, -.36, -.5, .5, .46, .5], 44), toon({ color: ayar.tozRengi ?? '#d9c6b4', paint: .12, ps: 3, lift: [1.35, 1.25, 1.35], crease: false, idm: 1 }), 90), chips = new Inst(sc, new THREE.BoxGeometry(1, 1, 1), toon({ color: ayar.kirintiRengi ?? '#b98a5a', paint: .2 }), 120), insts = [puffs, chips];
  // ---- renk havası: mood('gece') ya da mood('sicak','tehlike',u) ile iki palet arasında yumuşak geçiş (anahtar gibi çevirme: tek karede sıçrar)
  let mode = ''; const tc = new THREE.Color();
  const mood = (m, m2 = m, u = 0) => { const key = m + m2 + u; if (key === mode) return; mode = key; const A = pal[m], B = pal[m2]; if (!A || !B) throw new Error('palet yok: ' + m + ' / ' + m2); const cc = (o, k) => o.value.set(A[k]).lerp(tc.set(B[k]), u); cc(G.uAmb, 0); cc(G.uKey, 1); cc(G.uFog, 2); G.uFogD.value = lerp(A[3], B[3], u); for (const d of demetler) { cc(d.uniforms.uColor, 4); d.uniforms.uOp.value = lerp(A[5], B[5], u); } F.uTint.value.set(...mixv(A[6], B[6], u)); G.uKeyDir.value.set(...(typeof isikYonu === 'function' ? isikYonu(m) : isikYonu)).normalize(); cc(G.uRim, 7); palDegisti(m, m2, u); };
  // ---- parçacık yardımcıları
  const dust = (t, c, n = 90, R = [6, 4, 8], col = [1, .92, .75], a = .5) => { for (let i = 0; i < n; i++) { const p = [c[0] + (((rnd(i) + t * .012 * (1 + rnd(i * 3))) % 1) - .5) * R[0], c[1] + (((rnd(i * 5) + t * .02) % 1) - .5) * R[1], c[2] + (rnd(i * 7) - .5) * R[2]]; mote.add(p, .018 + .03 * rnd(i * 9), col, a * (.5 + .5 * S(t * 2 + i))); } };
  const steam = (t, p, col = [1, 1, 1], a = .16, n = 9, h = .34) => { for (let i = 0; i < n; i++) { const u = (t * .55 + i / n) % 1; soft.add([p[0] + S(u * 6 + i) * .035 * (1 + u), p[1] + u * h, p[2]], .07 + u * .15, col, a * S(u * PI)); } };
  const boom = (t, t0, p, n = 8, r = .8, s = .5, seed = 0) => { const u = (t - t0) / .75; if (u < 0 || u > 1) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seed, e = E.out(u), k = S(Math.min(1, u * 1.15 + .12) * PI); puffs.add([p[0] + C(a) * r * e * (.7 + .5 * rnd(i + seed)), p[1] + .10 + .30 * e * rnd(i * 3 + seed), p[2] + S(a) * r * e], [a, a * 2 + u, 0], s * Math.max(.001, k) * (.6 + .6 * rnd(i * 7 + seed))); } };
  const debris = (t, t0, p, n, v, seed = 0, s = .06) => { const u = t - t0; if (u < 0 || u > 1.3) return; for (let i = 0; i < n; i++) { const a = rnd(i + seed) * 6.283, q = v * (.4 + .8 * rnd(i * 3 + seed)); chips.add([p[0] + C(a) * q * u, Math.max(.03, p[1] + q * 1.1 * u - 4.9 * u * u), p[2] + S(a) * q * u], [u * 9 + i, u * 7, i], [s * (.5 + rnd(i)), s * .5, s * (.4 + rnd(i * 5))]); } };
  // vuruş halkası: temas anında nesnenin çevresinden açılan duman çemberi
  const halka = (t, t0, p, r0 = .09, r1 = .31, n = 12, sz = .09, col = [1, .95, .85]) => { const u = (t - t0) / .4; if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = lerp(r0, r1, E.out(u)); smoke.add([p[0] + C(a) * r, p[1] + .03 * S(i), p[2] + S(a) * r], sz * (1 - u * .4), col, .75 * (1 - u)); } };
  const put = (o, p, ry = 0, rx = 0, rz = 0, s = 1) => { o.visible = true; o.position.set(...p); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.setScalar(s); };
  // ---- kamera: view(konum, bakış, fov, {t, hh el titremesi, sh sarsıntı, roll, ap açıklık(DOF), f odak uzaklığı})
  const view = (p, l, fov = 35, o = {}) => { const t = o.t ?? 0, hh = o.hh ?? .003, sh = o.sh ?? [0, 0, 0]; cam.fov = dik > 1 ? 2 * Math.atan(Math.tan(fov * PI / 360) * dik) * 180 / PI : fov; cam.position.set(p[0] + nz(t, 1) * hh + sh[0], p[1] + nz(t, 5) * hh + sh[1], p[2] + sh[2]); cam.up.set(S(o.roll ?? 0), C(o.roll ?? 0), 0); cam.lookAt(l[0] + nz(t, 9) * hh, l[1] + nz(t, 13) * hh + sh[1] * .5, l[2]); return { cam, ap: o.ap ?? 0, focus: o.f ?? Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]) }; };
  // ---- çekim listesi: add(başlangıç, [gölgeMerkezi x,y,z, yarıçap], (t, lt) => view(...), {lines: lt => hızÇizgisi 0..1, ad})
  const SH = [], add = (a, sh, fn, o = {}) => SH.push({ a, sh, fn, ...o });
  // kahramanın elindeki eşyayı el noktasına bağlar (kök uzayında h noktası)
  const elde = (kok, o, h, dy = -.10, ry = -1.0, rx = 0) => { kok.updateMatrixWorld(true); const v = V3(h[0], h[1] + dy, h[2]).applyMatrix4(kok.matrixWorld); put(o, [v.x, v.y, v.z], kok.rotation.y + ry, rx); };

  // basla: hud(t)->{clock,clockC,n,label,col:'g'|'o',pop,shake,in}|null ; etiket(t)->{s,in}|null ; flas:[[an,güç,sönme]] ; iris:false|{x,y,sure}
  const basla = ({ hud = () => null, etiket = () => null, baslik = () => null, flas = [], iris = { x: .5, y: .5, sure: .34 }, kareBasi = () => {} } = {}) => {
    SH.sort((a, b) => a.a - b.a); if (!SH.length || SH[0].a > 0) throw new Error('İlk çekim t=0 anında başlamalı'); const T_ = SH.map(s => s.a); window.SHOTS = SH.map((s, i) => ({ a: +s.a.toFixed(3), b: +(SH[i + 1]?.a ?? DUR).toFixed(3), ad: s.ad ?? '' }));
    ov.g.forEach(g => { const c = T_.find(q => q > g.b - .03 && q < g.e); if (c) g.e = c + .015; }); window.CAPS = ov.g.map(g => [+g.a.toFixed(3), +g.e.toFixed(3), g.s]); // altyazı kesmede biter
    const buf = new Uint8Array(W * H * 4), shut = (ayar.obturator ?? .55) / 60;
    // Çekimde ilk kez yaratılan kişi/eşya, gizleme sırası gelmeden tek kare görünmesin: çekim kullanılmadan önce boşta çalıştırılır.
    const isin = (s, b) => { if (s.isindi) return; s.isindi = 1; for (let i = 0; i < 24; i++) { const t = s.a + (b - s.a) * (i + .5) / 24; insts.forEach(o => o.begin()); sprites.forEach(o => o.begin(cam)); s.fn(t, t - s.a); } };
    // Çizmeden sahnenin dökümü: aynı an, hangi sırayla gelinirse gelinsin aynı olmalı (araclar/sira.mjs)
    window.sahneIzi = T => { let si = 0; while (si < SH.length - 1 && SH[si + 1].a <= T + 1e-6) si++; const s = SH[si]; isin(s, SH[si + 1]?.a ?? DUR); insts.forEach(o => o.begin()); sprites.forEach(o => o.begin(cam)); s.fn(T, T - s.a); insts.forEach(o => o.end()); sc.updateMatrixWorld(true); const l = []; (function gez(o) { if (!o.visible) return; if (o.isMesh && o.count !== 0) { const u = o.material?.uniforms, c = u?.uColor?.value; l.push([o.geometry.attributes.position?.count, o.count ?? 1, ...o.matrixWorld.elements.map(x => Math.round(x * 500) / 500 + 0), c?.getHexString?.() ?? '', u?.uEmiK?.value ?? ''].join(',')); } o.children.forEach(gez); })(sc); return l.sort(); };
    window.renderFrame = (T, n) => {
      T = Math.min(T, DUR - 1e-4); let si = 0; while (si < SH.length - 1 && SH[si + 1].a <= T + 1e-6) si++; const s = SH[si]; isin(s, SH[si + 1]?.a ?? DUR); kareBasi(T);
      if (s.n && n < 3) n = s.n; pl.frame({ scene: sc, fxScene: fxs, n, shadowC: V3(...s.sh.slice(0, 3)), shadowE: s.sh[3], step: (i, N, f) => { const t = Math.max(s.a, T + (f - .5) * shut); insts.forEach(o => o.begin()); sprites.forEach(o => o.begin(cam)); G.uTime.value = t; const v = s.fn(t, t - s.a); if (!v?.cam) throw new Error(`"${s.ad ?? si}" çekimi view(...) döndürmedi`); cam.updateMatrixWorld(); sprites.forEach(o => { o.q.copy(cam.quaternion); o.end(); }); insts.forEach(o => o.end()); return v; } });
      F.uLines.value = s.lines ? s.lines(T - s.a) : 0; F.uLT.value = T; F.uFlash.value = flas.reduce((q, [a, k, d]) => q + (T >= a ? k * imp(T, a, d) : 0), 0);
      const si_ = iris ? iris.sure ?? .34 : 0, son = iris && T > DUR - si_; F.uIris.value = son ? 1.05 * Math.pow(Math.max(0, 1 - (T - DUR + si_) / (si_ - .02)), 1.6) : 9; F.uLC.value.set(...(iris && T > DUR - si_ - .06 ? [iris.x ?? .5, iris.y ?? .5] : [.5, .5]));
      ov.draw(T, hud(T), etiket(T), baslik(T)); pl.bitir(); pl.read(buf); return buf;
    };
  };
  return { film, ayar, data, L, Q, wd, DUR, pl, sc, fxs, cam, ov, mood, setLights, lamp, soft, smoke, star, mote, ring, puffs, chips, insts, sprites, dust, steam, boom, debris, halka, put, elde, view, add, basla };
}
export { COL };
