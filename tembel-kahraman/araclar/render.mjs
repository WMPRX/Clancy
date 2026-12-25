// Kullanım (proje kökünde):
//   node araclar/render.mjs <film> kare "0.5,1.2,3" [--out x.jpg] [--sutun 4] [--en 480] [--n 10]   seçili anlar
//   node araclar/render.mjs <film> sira                                       sıra denetimi: ileri ve geri sırayla gelinen aynı an aynı sahneyi veriyor mu (çizmeden)
//   node araclar/render.mjs <film> planlar                                    her çekimin başı, ortası, sonu + çekim listesi
//   node araclar/render.mjs <film> serit 4.2 5.0 [--adet 16]                   bir hareketi kare kare incele
//   node araclar/render.mjs <film> taslak [t0 t1] [--fps 30] [--n 3]           hızlı video (varsa sesle)
//   node araclar/render.mjs <film> final [--n 20] [--is 2] [--degisen "12-14.5"]  1080p60, parça parça, kaldığı yerden devam eder
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process'; import { once } from 'node:events';
const root = path.resolve(import.meta.dirname, '..'), arg = process.argv.slice(2), opt = {}, poz = []; for (let i = 0; i < arg.length; i++) arg[i].startsWith('--') ? opt[arg[i].slice(2)] = arg[++i] : poz.push(arg[i]);
const [film, mod, ...a] = poz, dur = m => { console.error('HATA: ' + m); process.exit(1); }; const MODLAR = ['kare', 'planlar', 'serit', 'taslak', 'final', 'sira'];
if (!film || !MODLAR.includes(mod)) dur('kullanım: node araclar/render.mjs <film> ' + MODLAR.join('|') + ' ...'); const fd = path.join(root, 'filmler', film); if (!fs.existsSync(path.join(fd, 'film.json'))) dur(`filmler/${film}/film.json yok`); if (!fs.existsSync(path.join(fd, 'words.json'))) dur(`önce seslendir: python araclar/tts.py ${film}`);
const A = JSON.parse(fs.readFileSync(path.join(fd, 'film.json'), 'utf8')), W = A.en ?? 1920, H = A.boy ?? 1080, FPS = +(opt.fps ?? (mod === 'taslak' ? 30 : A.fps ?? 60)), DUR = A.sure; if (W % 4 || H % 4) dur('en ve boy 4 ile bölünmeli');
const od = path.join(root, 'out', film); fs.mkdirSync(od, { recursive: true }); const out = f => path.resolve(opt.out ?? path.join(od, f)), ses = path.join(fd, 'ses', 'mix.wav');
if (spawnSync('ffmpeg', ['-version']).status !== 0) dur('ffmpeg PATH üzerinde bulunamadı');

// ---- tarayıcı: CHROME değişkeni > playwright'ın indirdiği > kurulu Chrome/Edge
function tarayici() {
  if (process.env.CHROME) return process.env.CHROME; const ev = os.homedir(), kok = process.env.PLAYWRIGHT_BROWSERS_PATH || { win32: path.join(process.env.LOCALAPPDATA ?? ev, 'ms-playwright'), darwin: path.join(ev, 'Library/Caches/ms-playwright') }[process.platform] || path.join(ev, '.cache/ms-playwright'), no = d => +d.split('-').pop();
  const dene = l => l.find(f => f && fs.existsSync(f)); if (fs.existsSync(kok)) for (const on of ['chromium_headless_shell-', 'chromium-']) for (const d of fs.readdirSync(kok).filter(d => d.startsWith(on)).sort((x, y) => no(y) - no(x))) { const b = path.join(kok, d); for (const alt of fs.readdirSync(b)) { const f = dene(['chrome-headless-shell.exe', 'chrome-headless-shell', 'headless_shell', 'chrome.exe', 'chrome', 'Chromium.app/Contents/MacOS/Chromium', 'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'].map(n => path.join(b, alt, n))); if (f && fs.statSync(f).isFile()) return f; } }
  const pf = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean); return dene([...pf.map(p => path.join(p, 'Google/Chrome/Application/chrome.exe')), ...pf.map(p => path.join(p, 'Microsoft/Edge/Application/msedge.exe')), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']);
}
let chromium; try { ({ chromium } = await import('playwright-core')); } catch { dur('bağımlılıklar kurulu değil: python araclar/kur.py'); } const exe = tarayici(); if (!exe) dur('Chrome/Chromium bulunamadı: npx playwright-core install chromium-headless-shell');

// ---- yerel sunucu: dosyaları verir, ham kareleri alır (yalnızca 127.0.0.1)
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' }, lavabo = {};
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x'); if (q.method === 'POST') { const c = []; q.on('data', d => c.push(d)); q.on('end', async () => { try { await lavabo[u.searchParams.get('k')](Buffer.concat(c)); s.end('ok'); } catch (e) { s.statusCode = 500; s.end(String(e)); } }); return; }
  const f = path.join(root, decodeURIComponent(u.pathname)); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(s);
}); srv.listen(0, '127.0.0.1'); await once(srv, 'listening');

// Kare Blob olarak yollanır: düz dizi gönderilirse Playwright 8 MB'lık gövdeyi ağ günlüğüne de kopyalar ve her kare ~0,5 sn uzar.
// Blob'lar kendiliğinden geç silinir (~280 karede ERR_BLOB_OUT_OF_MEMORY); bu yüzden 16 karede bir gc() çağrılır.
async function isci(k) {
  const gpu = { win32: ['--use-angle=d3d11'], darwin: ['--use-angle=metal'] }[process.platform] ?? ['--use-angle=gl-egl'];
  const b = await chromium.launch({ headless: true, executablePath: exe, args: ['--js-flags=--expose-gc', ...(process.env.CHROME_ARGS?.split(' ') ?? gpu), '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu'] }), p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on('console', m => { const t = m.text(); if (k === 0 && (m.type() === 'error' || t.startsWith('#')) && !/404/.test(t)) console.log(t.slice(0, 1500)); }); p.on('pageerror', e => console.log('SAYFA HATASI', e.stack));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?film=${encodeURIComponent(film)}&w=${W}&h=${H}`); await p.waitForFunction('window.READY||window.FAIL', null, { timeout: 300000 }); const hata = await p.evaluate('window.FAIL'); if (hata) { await b.close(); dur(hata); }
  if (k === 0) { const g = await p.evaluate('window.GPU'); console.log('GPU:', g); if (/swiftshader|llvmpipe|software/i.test(g)) console.log('UYARI: yazılımsal çizim, çok yavaş olur. Ekran kartı sürücüsünü ya da CHROME_ARGS değerini kontrol et.'); }
  return { b, p, shot: (t, n) => p.evaluate(async ([t, n, k]) => { const r = await fetch('/f?k=' + k, { method: 'POST', body: new Blob([window.renderFrame(t, n)]) }); if (!r.ok) throw new Error(await r.text()); await r.arrayBuffer(); window.KARE = (window.KARE ?? 0) + 1; if (window.KARE % 16 === 0) window.gc?.(); }, [t, n, k]), enc: (...x) => { const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, ...x], { stdio: ['pipe', 'inherit', 'inherit'] }); lavabo[k] = async d => { if (!ff.stdin.write(d)) await once(ff.stdin, 'drain'); }; return { bitir: async () => { ff.stdin.end(); const [c] = await once(ff, 'close'); if (c) throw new Error('ffmpeg çıkış kodu ' + c); } }; } };
}
const VF = 'vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', X = (crf, pre) => ['-vf', VF, '-c:v', 'libx264', '-preset', pre, '-crf', String(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-video_track_timescale', '60000'];
const kosan = (...x) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...x], { stdio: 'inherit' }); if (r.status) dur('ffmpeg başarısız'); }, kareSay = f => +spawnSync('ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).stdout.toString().replace(/\D/g, '');
const T0 = Date.now();
async function tablo(w, ts, f, cols, tw, n) { const e = w.enc('-r', '1', '-i', '-', '-vf', `vflip,scale=${tw}:-2:flags=area,tile=${cols}x${Math.ceil(ts.length / cols)}`, '-frames:v', '1', '-q:v', '2', '-update', '1', f); for (const t of ts) await w.shot(t, n); await e.bitir(); console.log(`${f}  (${((Date.now() - T0) / ts.length).toFixed(0)} ms/kare)`); }

if (mod === 'final') {
  // Parça klasörü, kaynakların özetiyle adlandırılır: kod değişince eski parçalar yanlışlıkla kullanılmaz.
  const n = +(opt.n ?? 20), is = +(opt.is ?? 2), P = 120, N = Math.round(DUR * FPS), h = crypto.createHash('sha1'); for (const d of [path.join(root, 'src'), fd]) for (const f of fs.readdirSync(d).sort()) if (/\.(js|json|png|jpg)$/.test(f)) h.update(f).update(fs.readFileSync(path.join(d, f))); h.update(`${n},${FPS},${W},${H}`);
  const kok = path.join(od, 'parcalar'), pd = path.join(kok, h.digest('hex').slice(0, 10)), son = path.join(kok, 'son.txt'), eski = fs.existsSync(son) ? fs.readFileSync(son, 'utf8') : null; fs.mkdirSync(pd, { recursive: true }); const pf = (d, i) => path.join(d, String(i).padStart(4, '0') + '.mp4'), kuyruk = [], bek = i => Math.min(P, N - i * P), sayi = Math.ceil(N / P);
  const deg = opt.degisen?.split(',').map(s => s.split('-').map(Number)); if (deg && !eski) dur('--degisen için önce tam bir final gerekir');
  for (let i = 0; i < sayi; i++) { const f = pf(pd, i), t0 = i * P / FPS, t1 = (i * P + bek(i)) / FPS; if (fs.existsSync(f) && kareSay(f) === bek(i)) continue; if (deg && !deg.some(([x, y]) => x < t1 && y > t0) && fs.existsSync(pf(eski, i)) && kareSay(pf(eski, i)) === bek(i)) { fs.copyFileSync(pf(eski, i), f); continue; } kuyruk.push(i); }
  console.log(`${sayi} parçadan ${kuyruk.length} tanesi üretilecek (N=${n}, ${FPS} fps, ${is} işçi)`); let bit = 0; const top = kuyruk.length;
  await Promise.all(Array.from({ length: Math.min(is, top) }, async (_, k) => { const w = await isci(k); while (kuyruk.length) { const i = kuyruk.shift(), g = pf(pd, i) + '.yarim.mp4', e = w.enc('-r', String(FPS), '-i', '-', ...X(+(opt.crf ?? 14), opt.hiz ?? 'slow'), g); for (let j = 0; j < bek(i); j++) await w.shot((i * P + j) / FPS, n); await e.bitir(); fs.renameSync(g, pf(pd, i)); bit++; const s = (Date.now() - T0) / 1000; console.log(`${bit}/${top} parça, ${s.toFixed(0)} sn geçti, yaklaşık ${(s / bit * (top - bit)).toFixed(0)} sn kaldı`); } await w.b.close(); }));
  const l = path.join(pd, 'liste.txt'), cik = out(`${film}.mp4`); fs.writeFileSync(l, Array.from({ length: sayi }, (_, i) => `file '${pf(pd, i).replaceAll('\\', '/').replaceAll("'", "'\\''")}'`).join('\n')); const v = fs.existsSync(ses); if (!v) console.log('UYARI: ses/mix.wav yok, sessiz çıktı'); kosan('-f', 'concat', '-safe', '0', '-i', l, ...(v ? ['-i', ses, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '320k'] : []), '-c:v', 'copy', '-t', String(DUR), '-movflags', '+faststart', cik); const s = kareSay(cik); if (s !== N) dur(`kare sayısı ${s}, beklenen ${N}`); fs.writeFileSync(son, pd); console.log('bitti', cik, s + ' kare');
} else {
  const w = await isci(0), sh = await w.p.evaluate('window.SHOTS');
  if (mod === 'kare') await tablo(w, a[0].split(',').map(Number), out('kare.jpg'), +(opt.sutun ?? 4), +(opt.en ?? 480), +(opt.n ?? 10));
  if (mod === 'serit') { const m = +(opt.adet ?? 16), [t0, t1] = a.map(Number); await tablo(w, Array.from({ length: m }, (_, i) => t0 + (t1 - t0) * i / (m - 1)), out('serit.jpg'), +(opt.sutun ?? 4), +(opt.en ?? 480), +(opt.n ?? 4)); }
  if (mod === 'sira') {
    const v = await isci(1), ts = sh.flatMap((s, i) => [.0, .35, .9].map(u => [i, s.a + .004 + (s.b - s.a - .02) * u])), al = (q, l) => q.p.evaluate(l => l.map(([i, t]) => [i, t, window.sahneIzi(t)]), l); let kotu = 0;
    const [x, y] = await Promise.all([al(w, ts), al(v, [...ts].reverse())]); y.reverse();
    x.forEach(([i, t, p], j) => { const q = y[j][2], say = l => l.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map()), P = say(p), R = say(q), f1 = p.filter(k => (R.get(k) ?? 0) < P.get(k)), f2 = q.filter(k => (P.get(k) ?? 0) < R.get(k)); if (f1.length || f2.length) { kotu++; console.log(`FARK ${sh[i].ad} @${t.toFixed(2)}: ileri ${p.length} parça, geri ${q.length}; yalnız ileride ${f1.length}, yalnız geride ${f2.length}`); if (opt.ayrinti) console.log('   ', f1.slice(0, +opt.ayrinti), f2.slice(0, +opt.ayrinti)); } });
    console.log(`${ts.length} anın ${kotu} tanesi sıraya bağlı`); await v.b.close();
  }
  if (mod === 'planlar') { sh.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}  ${s.a.toFixed(2)}-${s.b.toFixed(2)}  ${(s.b - s.a).toFixed(2)} sn  ${s.ad}`)); const d = sh.map(s => s.b - s.a).sort((x, y) => x - y); console.log(`${sh.length} çekim, medyan ${d[d.length >> 1].toFixed(2)} sn`); fs.writeFileSync(path.join(od, 'planlar.json'), JSON.stringify({ planlar: sh, altyazi: await w.p.evaluate('window.CAPS') })); await tablo(w, sh.flatMap(s => { const q = Math.min(.05, (s.b - s.a) / 4); return [s.a + q, (s.a + s.b) / 2, s.b - q]; }), out('planlar.jpg'), +(opt.sutun ?? 6), +(opt.en ?? 400), +(opt.n ?? 5)); }
  if (mod === 'taslak') { const t0 = +(a[0] ?? 0), t1 = Math.min(DUR, +(a[1] ?? DUR)), n = +(opt.n ?? 3), N = Math.round((t1 - t0) * FPS), f = out('taslak.mp4'), g = f + '.sessiz.mp4', e = w.enc('-r', String(FPS), '-i', '-', ...X(18, 'fast'), g); for (let i = 0; i < N; i++) { await w.shot(t0 + i / FPS, n); if (i % 90 === 89) console.log(`${i + 1}/${N}  ${((Date.now() - T0) / (i + 1)).toFixed(0)} ms/kare`); } await e.bitir(); if (fs.existsSync(ses)) { kosan('-i', g, '-ss', String(t0), '-t', String(t1 - t0), '-i', ses, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', f); fs.unlinkSync(g); } else fs.renameSync(g, f); console.log('bitti', f); }
  await w.b.close();
}
srv.close(); process.exit(0);
