// EKRAN YAZILARI: HUD (saat + sayaç), isim etiketi, 1-2 kelimelik patlayan altyazılar. Ölçüler referans karelerden (1920x1080).
// Yatay ve dikey (9:16) yerleşim otomatik seçilir. Renk vurguları film.json > vurgu: { "KELİME": "sari|turuncu|yesil|pembe|turkuaz" }
import * as THREE from 'three';
import { W, H } from './gfx.js';
const DK = H > W, KK = DK ? W / 1080 : H / 1080, YER = DK ? { hud: [48 * KK, 170 * KK], hk: 1.12 * KK, tag: [48 * KK, 398 * KK], cap: [W / 2, H * .735], ck: 1.22 * KK } : { hud: [66 * KK, 58 * KK], hk: KK, tag: [66 * KK, 795 * KK], cap: [W / 2, 962 * KK], ck: KK };
const INK = '#1b1628', CREAM = '#fff8ea', GREEN = '#7cdc69', ORANGE = '#fb8859', YEL = '#fcd64c', RED = '#ff7a4d';
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const back = u => { u = Math.min(1, Math.max(0, u)); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const RENK = { sari: YEL, turuncu: ORANGE, yesil: GREEN, turkuaz: '#6fe3d6', pembe: '#fd98cc', beyaz: '#ffffff' };
export class Overlay {
  constructor(data, ayar) {
    const dil = ayar.dil ?? 'en', UP = s => s.toLocaleUpperCase(dil), hi = Object.fromEntries(Object.entries(ayar.vurgu ?? {}).map(([k, v]) => [UP(k), RENK[v] ?? v]));
    const c = this.c = document.createElement('canvas'); c.width = W; c.height = H; this.x = c.getContext('2d'); this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.NoColorSpace; this.t.premultiplyAlpha = true; this.t.generateMipmaps = false; this.t.minFilter = THREE.LinearFilter;
    // kelimeleri 1-2'li (kısa) gruplara böl
    const L = {}; for (const w of data.words) (L[w.l] ??= []).push(w); this.g = [];
    for (const l of Object.values(L)) { let i = 0; const txt = data.lines[l[0].l].text.split(/\s+/); const ws = l.map((w, k) => ({ ...w, br: /[,:;.?!]$/.test(txt[k] ?? '') && !/^\d{1,2}\.$/.test(txt[k] ?? ''), w: (txt.length === l.length ? txt[k] : w.w).replace(/[,;]/g, '').replace(/:(?!\d)/g, '').replace('A.M.', 'AM.') })); while (i < ws.length) { const a = ws[i], b = ws[i + 1]; const sayi = /^\d/, join = b && !a.br && !sayi.test(b.w) && (a.w.length + b.w.length) <= (sayi.test(a.w) ? 14 : 11) && (b.b - a.a) < (sayi.test(a.w) ? .95 : .75); const it = join ? [a, b] : [a]; i += it.length; const s = UP(it.map(o => o.w).join(' ').replace(/(?<![.])[.]$/, '')); this.g.push({ s, l: a.l, a: it[0].a, b: it[it.length - 1].b, c: hi[s] ?? it.map(o => (hi[UP(o.w)] ?? hi[UP(o.w.replace(/[.?!]/g, ''))])).find(Boolean) ?? null }); } }
    const son = () => this.g.forEach((g, i) => { const n = this.g[i + 1]; g.e = n ? Math.min(n.a, g.b + .32) : g.b + .4; }); son();
    // çok kısa kalan grup ("O", "ve") okunmaz: aynı satırdaki sonraki grupla birleştir
    for (let i = 0; i < this.g.length - 1; i++) { const g = this.g[i], n = this.g[i + 1]; if (g.e - g.a < .12 && g.l === n.l && g.s.length + n.s.length <= 18) this.g.splice(i, 2, { ...g, s: g.s + ' ' + n.s, b: n.b, c: hi[g.s + ' ' + n.s] ?? g.c ?? n.c }); } son();
  }
  text(s, x, y, px, col, sw, al = 'left', ls = 0) { const c = this.x; c.font = `${px}px Anton`; c.letterSpacing = ls + 'px'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.lineJoin = 'miter'; c.miterLimit = 3; if (sw) { c.strokeStyle = INK; c.lineWidth = sw; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); const w = c.measureText(s).width; c.letterSpacing = '0px'; return w; }
  // b: {ust, alt, in(0..1), y(0..1), renk}: ekran ortasında iri film adı
  baslik(b) { const c = this.x, k = back(b.in); c.save(); c.translate(W / 2, H * (b.y ?? .5)); c.scale(k * KK, k * KK); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; for (const [s, y, px, col] of [[b.ust, -30, 270, CREAM], [b.alt, 150, 150, b.renk ?? ORANGE]]) { if (!s) continue; c.font = px + 'px Anton'; c.letterSpacing = '4px'; c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = px * .17; c.strokeText(s, 0, y + 12); c.strokeText(s, 0, y); c.fillStyle = col; c.fillText(s, 0, y); } c.letterSpacing = '0px'; c.restore(); }
  // h: {clock,n,label,col,pop(0..1 vuruş),in(0..1),shake}
  draw(t, h, tag, bas) {
    const c = this.x; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    if (h && h.in > 0) {
      c.save(); const k = back(h.in), p = h.pop ?? 0; c.translate(...YER.hud); c.scale(k * (1 + p * .10) * YER.hk, k * (1 + p * .10) * YER.hk); c.translate((Math.sin(t * 90) * 5) * (h.shake ?? 0), (Math.cos(t * 77) * 4) * (h.shake ?? 0));
      c.font = '88px Anton'; const nw = c.measureText(String(h.n)).width; c.font = '42px Anton'; c.letterSpacing = '1.5px'; const lw = c.measureText(h.label).width, cw = c.measureText(h.clock).width; c.letterSpacing = '0px'; const w = Math.max(40 + nw + 16 + lw + 42, 40 + cw + 42);
      c.fillStyle = INK; rr(c, 0, 10, w, 174, 24); c.fill(); c.fillStyle = CREAM; rr(c, 0, 0, w, 174, 24); c.fill(); c.fillStyle = INK; rr(c, 6, 6, w - 12, 162, 18); c.fill();
      this.text(h.clock, 39, 59, 42, h.clockC ?? CREAM, 0, 'left', 1.5); const cy = 149; c.save(); c.translate(39 + nw / 2, cy - 38); c.scale(1 + p * .28, 1 + p * .28); this.text(String(h.n), -nw / 2, 38, 88, p > .55 ? '#ffffff' : h.col === 'g' ? GREEN : ORANGE, 0); c.restore(); this.text(h.label, 39 + nw + 16, cy, 42, CREAM, 0, 'left', 1.5); c.restore();
    }
    if (tag && tag.in > 0) { c.save(); const k = back(tag.in); c.translate(...YER.tag); c.scale(k * YER.hk, k * YER.hk); c.font = '46px Anton'; const w = c.measureText(tag.s).width + 70; c.fillStyle = INK; rr(c, 0, 2, w, 92, 16); c.fill(); c.fillStyle = CREAM; rr(c, 6, 4, w - 12, 72, 11); c.fill(); this.text(tag.s, 35, 58, 46, INK, 0); c.restore(); }
    if (bas && bas.in > 0) this.baslik(bas);
    const g = this.g.find(g => t >= g.a - .02 && t < g.e - .02); if (g) { const u = (t - g.a + .02) / .14, k = .74 + .28 * back(u); c.save(); c.translate(...YER.cap); c.font = '90px Anton'; const sig = Math.min(1, W * .88 / (c.measureText(g.s).width * YER.ck + 1)); c.scale(k * YER.ck * sig, k * YER.ck * sig); const col = g.c ?? '#ffffff'; c.globalAlpha = Math.min(1, u * 3 + .35); c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 17; c.lineJoin = 'miter'; c.miterLimit = 2.5; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.letterSpacing = '1px'; c.strokeText(g.s, 0, 43); c.strokeText(g.s, 0, 36); c.fillStyle = col; c.fillText(g.s, 0, 36); c.letterSpacing = '0px'; c.restore(); }
    this.t.needsUpdate = true;
  }
}
export const COL = { YEL, ORANGE, GREEN, TEAL: '#6fe3d6', PINK: '#fd98cc' };
