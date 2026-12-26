# Final videoda gözle kaçan iki kusuru arar: python araclar/titreme.py <film> [t0 t1]
#  TİTREME : blok yalnız tek karede değişip geri döner (üst üste binen yüzeylerin çakışması, tek karelik parlama)
#  BELİRME : blok tek kare geçişinde çok değişir, öncesi ve sonrası sakindir (kalabalıkta ışınlanma, döngünün kadraj içinde sıfırlanması)
# Hızlı gerçek hareket (pervane, girdap, kamera dibinden geçen) ve kasıtlı ani hareketler (damga, darbe, göz kırpma) de listelenir: karelere GÖZLE bak.
import json, os, subprocess, sys
import numpy as np
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ad = sys.argv[1]; V = os.path.join(KOK, 'out', ad, ad + '.mp4'); O = json.load(open(os.path.join(KOK, 'out', ad, 'planlar.json'), encoding='utf8'))['planlar']
a, b = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (0, O[-1]['b']); w, h, bl = 480, 270, 10; K = [s['a'] for s in O]; FPS = eval(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout.strip())
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', V, '-an', '-vf', f'scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
B = lambda x: np.abs(x).reshape(h // bl, bl, w // bl, bl).mean((1, 3)); plan = lambda t: next((s['ad'] for s in O if s['a'] <= t < s['b']), '?'); q, i, T, G = [], 0, {}, []
while len(r := p.stdout.read(w * h)) == w * h:
    q.append(np.frombuffer(r, np.uint8).reshape(h, w).astype(np.int16)); i += 1
    if len(q) < 4: continue
    d0, d1, d2 = B(q[1] - q[0]), B(q[2] - q[1]), B(q[3] - q[2]); t = a + (i - 3) / FPS; d = np.minimum(d0, d1); m = (d > 7) & (B(q[2] - q[0]) < .4 * d)
    if m.any(): e = T.setdefault(plan(t), [0, np.zeros(m.shape), t]); e[0] += int(m.sum()); e[1] += m
    n = (d1 > 22) & (d0 < 9) & (d2 < 9); t += 1 / FPS
    if n.sum() >= 14 and min(abs(t - k) for k in K) > .03: y, x = np.argwhere(n).mean(0); G.append((t, int(n.sum()), int(x * bl), int(y * bl), plan(t)))
    q.pop(0)
print('TİTREME (aynı blokta tekrar >= 10 ise şüpheli)')
for k, e in sorted(T.items(), key=lambda u: -u[1][1].max())[:25]: y, x = np.unravel_index(e[1].argmax(), e[1].shape); print(f'  {int(e[1].max()):3d} tekrar  ({x * bl},{y * bl})/480x270  {e[2]:7.2f} sn  {k}')
print('BELİRME'); [print(f'  {t:7.2f} sn  {n:4d} blok  ({x},{y})/480x270  {k}') for t, n, x, y, k in G]
