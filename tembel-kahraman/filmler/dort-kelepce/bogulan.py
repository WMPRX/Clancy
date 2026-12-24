# Boğulan kelimeleri ölçer (ses/katmanlar.npy), ses/bogulan.json'daki kazançlara ekler. Sonra: MIKS=1 python3 ses.py
import json, os, numpy as np
F = os.path.dirname(os.path.abspath(__file__)); js = os.path.join(F, 'ses', 'bogulan.json')
W = json.load(open(os.path.join(F, 'words.json'))); K = np.load(os.path.join(F, 'ses', 'katmanlar.npy'), mmap_mode='r'); SR = 48000
r = lambda x: float(10 * np.log10(np.mean(np.asarray(x) ** 2) + 1e-12)); G = json.load(open(js)) if os.path.exists(js) else {}; n = 0
for i, w in enumerate(W['words']):
    p, z = w['a'], max(w['b'], w['a'] + .1); a, b = int(p * SR), int(z * SR); u = r(K[0][a:b]) - r(K[1][a:b] + K[2][a:b])
    if u < 3: n += 1; print(f"{w['w']} @{p:.2f} {u:+.1f} dB")
    if u < 3.3:
        e = G.get(str(i), [p, z, 0, 0]); ek = 4.8 - u; g = min(max(0, 3.5 - e[2]), ek * .6) if r(K[0][a:b]) < -20 else 0; G[str(i)] = [p, z, round(e[2] + g, 1), round(e[3] - (ek - g), 1)]
json.dump(G, open(js, 'w')); print(n, 'kelime boğuluyor')
