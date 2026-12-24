# ham v4 kayıtlarını satırlara böler, boşluklarla dizer -> ses/vo.wav (rol başına ayrı işlenebilir) + words.json
import json, os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile
import seslendir as T
F, H, SR = T.F, T.H, 48000
def coz(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
K = {}; eksik = []
for g in T.G:
    txt = '\n\n'.join(l[3] for l in g['l']); v, st = T.SES[g['rol']]; txt = '[dramatically] ' + txt if g['rol'] == 'A' else txt
    import hashlib; p = os.path.join(H, hashlib.sha1((v + str(st) + txt).encode()).hexdigest()[:12])
    if not os.path.exists(p + '.json'): eksik += [l[0] for l in g['l']]; continue
    al = json.load(open(p + '.json', encoding='utf8'))['al']; ch, ca, cb = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']; s = ''.join(ch); assert s == txt, (len(s), len(txt)); x = coz(p + '.mp3')
    x = x * .11 / np.sqrt((x[np.abs(x) > .01] ** 2).mean()); q = 0; R = []
    for l in g['l']:
        i = s.index(l[3], q); q = i + len(l[3]); ws = []; c = None; et = False
        for k in range(i, q):
            if ch[k] == '[': et = True
            if not et:
                if ch[k].isspace(): c = None
                elif c is None: c = [ch[k], ca[k], cb[k]]; ws.append(c)
                else: c[0] += ch[k]; c[2] = cb[k]
            if ch[k] == ']': et = False
        R.append((l, [w for w in ws if re.search(r'\w', w[0])]))
    for n, (l, ws) in enumerate(R):
        lo = R[n - 1][1][-1][2] if n else 0; hi = R[n + 1][1][0][1] if n + 1 < len(R) else len(x) / SR; a = max(lo, ws[0][1] - .10); b = min(hi, ws[-1][2] + .30) if hi - ws[-1][2] > .05 else hi; K[l[0]] = (x[int(a * SR):int(b * SR)].copy(), [[w[0], w[1] - a, w[2] - a] for w in ws])
t = .25; W = []; S = []; parca = {}; 
for i, l in enumerate(T.L):
    id, rol, bos, met = l; bos = float(bos); temiz = re.sub(r'\[.*?\]\s*', '', met)
    if id in K:
        y, ws = K[id]; e = np.convolve(np.abs(y), np.ones(960) / 960, 'same'); on = np.where(e > .006)[0]; a = max(0, on[0] - 600); b = min(len(y), on[-1] + 2400); y = y[a:b]; ws = [[w, p - a / SR, q - a / SR] for w, p, q in ws]
        sus = np.convolve(np.abs(y), np.ones(960) / 960, 'same') < .005; keep = np.ones(len(y), bool); j = 0; UST = .42 # cümle içi susuş üst sınırı
        while j < len(y):
            if sus[j]:
                q = j
                while q < len(y) and sus[q]: q += 1
                if q - j > UST * SR and q < len(y) - 2400: keep[j + int(UST / 2 * SR):q - int(UST / 2 * SR)] = False
                j = q
            else: j += 1
        cm = np.cumsum(keep) / SR; y = y[keep]; mp = lambda v: float(cm[int(np.clip(v * SR, 0, len(cm) - 1))]); ws = [[w, mp(p), mp(q)] for w, p, q in ws]; n = min(len(y), 1200); y[-n:] *= np.linspace(1, 0, n); y[:200] *= np.linspace(0, 1, 200)
    else:
        d = len(temiz) / 14.6 + .28 * len(re.findall(r'[.…:;?!]\s', temiz)); y = np.zeros(int(d * SR), np.float32); wl = temiz.split(); n = np.array([len(w) + 1 for w in wl], float); c = np.concatenate([[0], np.cumsum(n)]) / n.sum() * d; ws = [[w, c[k], c[k + 1]] for k, w in enumerate(wl)]
    parca.setdefault(rol, []).append((int(t * SR), y)); W += [{'w': re.sub(r'[,:;.?!…“”]', '', w), 'a': round(t + p, 3), 'b': round(t + q, 3), 'l': i} for w, p, q in ws]; S.append({'a': round(t, 3), 'b': round(t + len(y) / SR, 3), 'text': temiz, 'id': id, 'rol': rol, **({'tahmini': 1} if id not in K else {})}); t += len(y) / SR + bos
DUR = round(t + 1.5, 1); A = json.load(open(os.path.join(F, 'film.json'), encoding='utf8')); A['sure'] = DUR; json.dump(A, open(os.path.join(F, 'film.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
for r, ps in parca.items():
    z = np.zeros(int(DUR * SR), np.float32)
    for k, y in ps: z[k:k + len(y)] += y
    wavfile.write(os.path.join(F, 'ses', f'vo_{r}.wav'), SR, z)
json.dump({'words': W, 'lines': S}, open(os.path.join(F, 'words.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False)
if '-v' in sys.argv:
    for s in S: print(f"{s['a']:7.2f} {s['b'] - s['a']:5.2f} {s['id']:>4} {'?' if 'tahmini' in s else ' '} {s['text'][:70]}")
print('süre', DUR, 'sn =', f'{DUR // 60:.0f}:{DUR % 60:04.1f}', '| eksik satır', len(eksik), eksik[:1], eksik[-1:])
