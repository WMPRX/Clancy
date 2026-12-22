// Hız ölçümü: node araclar/hiz.mjs <film> "1,5" [n]   -> kare başına ms (ısınmış)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright-core';
const root = path.resolve(import.meta.dirname, '..'), [film, ts, n = '4'] = process.argv.slice(2), A = JSON.parse(fs.readFileSync(path.join(root, 'filmler', film, 'film.json')));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.stack));
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?film=${film}&w=${A.en}&h=${A.boy}`); await p.waitForFunction('window.READY||window.FAIL', null, { timeout: 120000 }); console.log(await p.evaluate('window.FAIL||window.GPU'));
for (const t of ts.split(',').map(Number)) console.log(t, await p.evaluate(([t, n]) => { window.renderFrame(t, 1); const o = {}; for (const k of [1, n]) { const a = performance.now(); window.renderFrame(t + .03, k); o['n' + k] = Math.round(performance.now() - a); } return JSON.stringify(o); }, [t, +n]));
await b.close(); process.exit(0);
