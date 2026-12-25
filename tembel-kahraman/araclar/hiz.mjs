// hız ölçümü: node araclar/hiz.mjs <film> <t> [n] ; CHROME_ARGS ile ANGLE seçimi
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const root = path.resolve(import.meta.dirname, '..'), [film, t, n = '1'] = process.argv.slice(2), mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(root, new URL(q.url, 'http://x').pathname); if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', mime[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r));
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: (process.env.CHROME_ARGS ?? '--use-angle=swiftshader').split(' ').concat('--no-sandbox', '--ignore-gpu-blocklist', '--enable-gpu') });
const p = await b.newPage(); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 400)));
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?film=${film}&w=1920&h=1080`); await p.waitForFunction('window.READY||window.FAIL', null, { timeout: 120000 }); console.log(await p.evaluate('window.FAIL||window.GPU'));
console.log(await p.evaluate(([t, n]) => { const r = []; for (let i = 0; i < 4; i++) { const a = performance.now(); window.renderFrame(t + i / 60, n); r.push(Math.round(performance.now() - a)); } return 'ms/kare ' + r.join(' '); }, [+t, +n])); await b.close(); srv.close();
