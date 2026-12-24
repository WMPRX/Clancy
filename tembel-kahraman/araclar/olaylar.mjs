// Sahnedeki temas olaylarını (adım, darbe, toz, kırıntı) çizim yapmadan çıkarır: filmler/<film>/olaylar.json. ses.py bunlarla eşzamanlı efekt basar.
//   node araclar/olaylar.mjs <film>
import fs from 'node:fs'; import path from 'node:path'; import { fork } from 'node:child_process';
const film = process.argv[2], root = path.resolve(import.meta.dirname, '..'), fd = path.join(root, 'filmler', film), A = JSON.parse(fs.readFileSync(path.join(fd, 'film.json'), 'utf8')), IS = 4, FP = 60;
if (process.env.OLAY_I) {
  const { ortam } = await import('../src/ortam.mjs'); ortam(film, A.en, A.boy); let L = [], son = new Map(), T = 0, C0 = null;
  globalThis.OLAY = (tip, t, t0, p, g, k, m) => { if (tip === 'adim') { L.push({ tip, ph: t0, p: [...p], k, m }); } else if (T >= t0 - 1e-6 && T < t0 + .25) L.push({ tip, t0, p: [...p], g }); };
  await (await import(path.join(fd, 'film.js'))).default(); const SH = window.CEKIM, son_ = [], ad = new Map();
  for (let i = +process.env.OLAY_I; i < SH.length; i += IS) {
    const s = SH[i], b = SH[i + 1]?.a ?? A.sure, gor = new Set(), faz = new Map();
    for (let t = s.a; t < b - 1e-4; t += 1 / FP) {
      T = t; L = []; const v = s.fn(t, t - s.a), c = v.cam; c.aspect = A.en / A.boy; c.updateProjectionMatrix(); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
      const yer = p => { const q = c.position.clone().set(...p), u = q.distanceTo(c.position); q.project(c); return { pan: +Math.max(-1, Math.min(1, u < .01 ? 0 : q.x)).toFixed(2), u: +u.toFixed(2), z: +q.z.toFixed(2) }; };
      for (const e of L) {
        if (e.tip === 'adim') { const f = Math.floor(e.ph / Math.PI), o = faz.get(e.k); if (o !== undefined && f !== o && Math.abs(f - o) < 3) son_.push({ tip: 'adim', t: +t.toFixed(3), m: e.m, r: e.k.adi ?? '', c: i, ...yer(e.p) }); faz.set(e.k, f); }
        else { const h = e.tip + e.t0.toFixed(2) + e.p.map(x => x.toFixed(0)).join(); if (gor.has(h)) continue; gor.add(h); son_.push({ tip: e.tip, t: +e.t0.toFixed(3), g: +e.g.toFixed(2), c: i, ad: s.ad, ...yer(e.p) }); }
      }
    }
  }
  process.send(son_, () => process.exit(0));
} else {
  const r = (await Promise.all(Array.from({ length: IS }, (_, i) => new Promise((ok, no) => { const p = fork(process.argv[1], [film], { env: { ...process.env, OLAY_I: String(i) } }); let d = null; p.on('message', m => { d = m; }); p.on('exit', k => d ? ok(d) : no(new Error('işçi ' + i + ' düştü: ' + k))); })))).flat().sort((a, b) => a.t - b.t);
  fs.writeFileSync(path.join(fd, 'olaylar.json'), '[\n' + r.map(e => JSON.stringify(e)).join(',\n') + '\n]\n'); const n = {}; r.forEach(e => { n[e.tip] = (n[e.tip] ?? 0) + 1; }); console.log(r.length + ' olay', n);
}
