# SES MOTORU: gerçek enstrüman örnekleri (VSCO 2 CE, CC0), koddan foley, işlenmiş vokaller, hazır müzik kalıpları ve son miks.
# filmler/<film>/ses.py şöyle başlar:   import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar')); from sesmotoru import *
# Zaman çapaları görüntüyle aynıdır: Q['satir']['a'|'b'] ve wd('satir','önek'). S(t, ses, dB, pan -1..1, yankı) efekt, M(...) müzik ekler. En sonda bitir().
import json, os, subprocess, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy import signal as sg
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d
[a.reconfigure(encoding='utf-8', errors='replace') for a in (sys.stdout, sys.stderr)]
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FILM = os.path.dirname(os.path.abspath(sys.modules['__main__'].__file__))
AYAR = json.load(open(os.path.join(FILM, 'film.json'), encoding='utf8')); D = json.load(open(os.path.join(FILM, 'words.json'), encoding='utf8'))
SR = 48000; DUR = float(AYAR['sure']); N = int(SR * DUR); rng = np.random.default_rng(7); PI = np.pi
ids = [l['id'] for l in D['lines']]; Q = {l['id']: l for l in D['lines']}
def wd(l, s):
    r = [w['a'] for w in D['words'] if w['l'] == ids.index(l) and w['w'].replace('I', 'ı' if AYAR.get('dil') == 'tr' else 'i').replace('İ', 'i').lower().startswith(s)]
    if not r: raise SystemExit(f'"{l}" satırında "{s}" ile başlayan kelime yok')
    return r[0]

# ---------------- araçlar
def tt(d): return np.arange(int(SR * d)) / SR
def db(x): return 10 ** (x / 20)
def nrm(x): return x / (np.max(np.abs(x)) + 1e-9)
def bp(x, lo, hi, o=2): return sg.sosfilt(sg.butter(o, [lo, min(hi, SR * .49)], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'highpass', fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(SR * d))
def fade(x, a=.004, b=.02):
    n = len(x); e = np.ones(n); i = min(n, int(a * SR)); j = min(n, int(b * SR))
    if i: e[:i] *= np.linspace(0, 1, i)
    if j: e[-j:] *= np.linspace(1, 0, j)
    return x * e
def pts(d, *k): t = tt(d); return np.interp(t, [p[0] * d for p in k], [p[1] for p in k])
def osc(f, d=None, shape='sin'):
    f = np.full(int(SR * d), float(f)) if np.isscalar(f) else f; ph = 2 * PI * np.cumsum(f) / SR
    if shape == 'sin': return np.sin(ph)
    x = np.zeros(len(f)); m = float(np.max(f)); H = int(min(40, SR * .45 / m))
    for h in range(1, H + 1): x += np.sin(h * ph) / h * (1 if shape == 'saw' else (h % 2) * 1.3)
    return x * .6
def sweepf(x, f, q=2.0):  # zamanla değişen bant geçiren (durum değişkenli, blok blok)
    y = np.zeros_like(x); z = np.zeros((1, 2)); B = 128
    for i in range(0, len(x), B):
        c = float(f[min(i, len(f) - 1)]); w = 2 * PI * min(c, SR * .45) / SR; al = np.sin(w) / (2 * q); s = np.array([[al, 0, -al, 1 + al, -2 * np.cos(w), 1 - al]]); s /= s[0, 3]; y[i:i + B], z = sg.sosfilt(s, x[i:i + B], zi=z)
    return y
class Bus:
    def __init__(s): s.x = np.zeros((N + SR * 3, 2)); s.send = np.zeros((N + SR * 3, 2))
    def add(s, t, y, g=0.0, pan=0.0, rev=.15):
        i = int(round(t * SR))
        if i < 0: y = y[-i:]; i = 0
        if i >= N: return
        y = y[:len(s.x) - i]; a = (pan + 1) * PI / 4; st = np.stack([y * np.cos(a), y * np.sin(a)], 1) * db(g) * 1.2; s.x[i:i + len(y)] += st; s.send[i:i + len(y)] += st * rev
    def out(s, ir): r = np.stack([sg.oaconvolve(s.send[:, c], ir[:, c])[:len(s.x)] for c in (0, 1)], 1); return s.x + r
def mkir(d=1.3, bright=5200, pre=.018):
    n = int(SR * d); t = np.arange(n) / SR; e = np.exp(-t * 6.9 / d); r = rng.standard_normal((n, 2)) * e[:, None]; r = np.stack([hp(lp(r[:, c], bright), 160) for c in (0, 1)], 1); r /= np.sqrt((r ** 2).sum(0)) + 1e-9; return np.vstack([np.zeros((int(pre * SR), 2)), r])

# ---------------- çalgılar
def m2f(m): return 440 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
def nt(s): return NM[s[:-1]] + 12 * (int(s[-1]) + 1)
def hat(d=.05): return nrm(hp(noise(d), 6500) * np.exp(-tt(d) * 75))
def block(f=820, d=.10): t = tt(d); return nrm(np.sin(2 * PI * f * t) * np.exp(-t * 60) + .4 * np.sin(2 * PI * f * 2.42 * t) * np.exp(-t * 95))
def timp(m=38, d=1.0): f = m2f(m); t = tt(d); g = 2 ** (np.exp(-t * 20) * .9 / 12); x = sum(a * np.sin(2 * PI * f * r * np.cumsum(g) / SR) * np.exp(-t * k) for r, a, k in ((1, 1, 4.5), (1.5, .5, 6), (1.99, .35, 8), (2.44, .2, 10))); k = lp(noise(.03), 900) * np.exp(-tt(.03) * 130); x[:len(k)] += k * .5; return fade(nrm(x), .001, .1)
# ---------------- efektler
def env(x, a, r):
    e = np.abs(x); H = 48; m = e[:len(e) // H * H].reshape(-1, H).max(1); o = np.zeros(len(m)); v = 0; ca, cr = np.exp(-H / SR / a), np.exp(-H / SR / r)
    for i, q in enumerate(m): c = ca if q > v else cr; v = c * v + (1 - c) * q; o[i] = v
    return np.interp(np.arange(len(x)), np.arange(len(m)) * H + H / 2, o)
def whoosh(d, f0, f1, q=1.2, peak=.55): x = sweepf(noise(d), np.geomspace(f0, f1, int(SR * d)), q); return nrm(x * pts(d, (0, 0), (peak, 1), (1, 0)) ** 1.6)
def thud(f=70, d=.35, k=14, n=.4): t = tt(d); x = np.sin(2 * PI * (f * t + f * .9 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * k); return fade(nrm(x + n * lp(noise(d), 900) * np.exp(-t * 40)), .001, .05)
def crash(d=.6): t = tt(d); return nrm(bp(noise(d), 180, 2400) * np.exp(-t * 11) + .5 * hp(noise(d), 2500) * np.exp(-t * 22))
def woodhit(p=1.0, d=.34): t = tt(d); x = sum(a * np.sin(2 * PI * f * p * t + f) * np.exp(-t * k) for f, a, k in ((118, 1, 16), (187, .8, 20), (286, .55, 27), (433, .4, 36), (705, .25, 55))); return fade(nrm(x + .7 * bp(noise(d), 250, 3000) * np.exp(-t * 46)), .0008, .05)
def burst(d=.9): t = tt(d); x = woodhit(.8, d) + .8 * bp(noise(d), 140, 2600) * np.exp(-t * 9) + .5 * thud(48, d, 8); return nrm(np.tanh(1.4 * nrm(x)))
def boing(f=150, d=.62, dep=.55): t = tt(d); f_ = f * (1 + dep * np.sin(2 * PI * 10.5 * t) * np.exp(-t * 4.2)) * (1 + .8 * np.exp(-t * 9)); x = osc(f_, shape='saw'); return fade(nrm(lp(x, 2600) * np.exp(-t * 5.2)), .002, .08)
def clunk(d=1.2):  # altın skarabe + kapak: tok vuruş, kısa madeni çınlama
    t = tt(d); m = sum(a * np.sin(2 * PI * f * t + i) * np.exp(-t * k) for i, (f, a, k) in enumerate(((620, .55, 9), (1175, .42, 7), (1843, .34, 8), (2790, .22, 11), (4110, .12, 16)))); return fade(nrm(1.15 * thud(82, d, 17, .8) + .55 * m + .5 * block(430, d)), .0006, .2)
def pop(f=520, d=.075): t = tt(d); return fade(np.sin(2 * PI * f * (t + .9 * t * t / d)) * np.exp(-t * 34), .001, .015)
def tick(f=2100, d=.03): t = tt(d); return fade(np.sin(2 * PI * f * t) * np.exp(-t * 170) + .3 * nrm(hp(noise(d), 3000)) * np.exp(-t * 300), .0005, .006)
def groan(f0, d, v=(620, 1050), rough=.35, curve=((0, .85), (.25, 1.1), (1, .72))):
    t = tt(d); f = f0 * pts(d, *curve) * (1 + .03 * np.sin(2 * PI * 6.1 * t) + .012 * lp(noise(d), 40) * 6); x = osc(f, shape='saw'); x *= 1 - rough * (.5 + .5 * np.sin(2 * PI * np.cumsum(f * .5) / SR)); x += .22 * noise(d); a, b = v; y = sweepf(x, np.interp(t, [0, d * .35, d], [a * .6, a, a * .65]), 4.5) + .6 * sweepf(x, np.interp(t, [0, d * .35, d], [b * .8, b, b * .75]), 6) + .10 * bp(x, 2200, 3400); return nrm(y) * np.interp(t, [0, .09, d * .6, d], [0, 1, .8, 0])
def zipp(d, f0=350, f1=2600): t = tt(d); r = np.geomspace(45, 150, len(t)); g = np.clip(sg.sawtooth(2 * PI * np.cumsum(r) / SR), 0, 1) ** 2; return nrm(sweepf(noise(d) * (.25 + g), np.geomspace(f0, f1, len(t)), 2.2) * np.interp(t, [0, .02, d * .9, d], [0, 1, 1, 0]))
def whirr(d, r0, r1, f0, f1): t = tt(d); r = np.geomspace(r0, r1, len(t)); a = .5 + .5 * np.sin(2 * PI * np.cumsum(r) / SR); return nrm(sweepf(noise(d) * (.15 + a ** 2), np.geomspace(f0, f1, len(t)), 2.6) + .25 * osc(np.geomspace(f0 * .5, f1 * .5, len(t))) * a) * np.interp(t, [0, .05, d * .8, d], [0, 1, 1, 0])
def motor(d, r=46): t = tt(d); f = r * (1 + .02 * np.sin(2 * PI * 3.1 * t)); ph = 2 * PI * np.cumsum(f * np.ones(len(t))) / SR; x = np.sign(np.sin(ph)) * .4 + np.sin(ph) + .5 * np.sin(2 * ph + 1) + .35 * np.sin(5 * ph) + .3 * np.sin(7.1 * ph); x = lp(np.tanh(x * 1.4), 1500) + .16 * bp(noise(d), 700, 3200) * (.6 + .4 * np.sin(2 * PI * 11 * t)); return nrm(x)
def spark(ns, gap=.045, g=0): return [(i * gap, cel(nt(n), .9), g) for i, n in enumerate(ns)]
def click(d=.012): return nrm(hp(noise(d), 1200) * np.exp(-tt(d) * 350))
def squelch(d=.16): t = tt(d); return nrm(bp(noise(d), 500, 3400)) * np.interp(t, [0, .004, d * .7, d], [0, 1, .7, 0])
def wind(d, f0=280, f1=620): t = tt(d); return nrm(sweepf(noise(d), f0 + (f1 - f0) * (.5 + .5 * np.sin(2 * PI * .7 * t + 1)), 2.4) + .3 * lp(noise(d), 200)) * np.interp(t, [0, .25 * d, .7 * d, d], [0, 1, .8, 0])
def squeak(f0, f1, d=.14): t = tt(d); f = np.geomspace(f0, f1, len(t)); return nrm(np.sin(2 * PI * np.cumsum(f) / SR) + .3 * np.sin(4 * PI * np.cumsum(f) / SR)) * np.sin(PI * t / d) ** .7
def gasp(d=.32): t = tt(d); x = noise(d); return nrm(sweepf(x, np.interp(t, [0, d], [900, 1700]), 3) + .5 * sweepf(x, np.interp(t, [0, d], [2300, 3100]), 4)) * np.interp(t, [0, d * .7, d], [.1, 1, 0])
def chirp(f=3400, d=.09): t = tt(d); return np.sin(2 * PI * np.cumsum(f * (1 + .22 * np.sin(2 * PI * 17 * t))) / SR) * np.sin(PI * t / d)

# ================= GERÇEK ÖRNEKLER =================
PK = json.load(open(os.path.join(KOK, 'ornekler', 'vsco-paket.json'))); PCN = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}; _rr = {}; _vox = {}
_ham = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(KOK, 'ornekler', 'vsco-paket.flac'), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.int16)
def orn(k): p = PK[k]; return _ham[p['o']:p['o'] + p['n']].astype(float) / 32768
def ornekler(ara=''): return sorted(k[4:] for k in PK if k.startswith('fx__') and ara.lower() in k.lower())  # efekt örneklerinin adları
def pitch(x, r):  # r>1: tizleşir ve kısalır
    y = sg.resample_poly(x, 2, 1); return np.interp(np.arange(0, len(y) - 1, 2 * r), np.arange(len(y)), y)
def raw(n, d=None, r=1.0, st=0.0, rel=.04): x = orn('fx__' + n); i = max(0, int((PK['fx__' + n]['on'] - .002 + st) * SR)); x = x[i:]; x = x[:int((d * r + .05) * SR)] if d else x; y = pitch(x, r) if r != 1 else x; y = y[:int(d * SR)] if d else y; return fade(nrm(y), .001, rel)
ZN = {}
for k_ in PK:
    g_, n_ = k_.split('__')
    if g_ in ('fx', 'timp'): continue
    m_ = 12 * (int(n_[-1]) + (1 if g_ == 'harp' else 2)) + PCN[n_[:-1]]; dv = PK[k_]['m'] - m_; dv -= 12 * round(dv / 12); ZN.setdefault(g_, []).append((m_, m_ + float(np.clip(dv, -.4, .4)), k_))
def smp(g, m, d, rel=.06, st=0.0):
    c = min(ZN[g], key=lambda z: abs(z[0] - m)); x = orn(c[2]); i = max(0, int((PK[c[2]]['on'] - .004 + st) * SR)); i = max(i, int(np.argmax(np.abs(x) > .30 * np.abs(x).max())) - int(.007 * SR)) if g[0] == 'v' else i; r = 2 ** ((m - c[1]) / 12); y = pitch(x[i:i + int((d + rel) * r * SR) + 2000], r)[:int((d + rel) * SR)]; return fade(nrm(y), .0015, rel)
def alt(*g): k = g[0]; _rr[k] = _rr.get(k, -1) + 1; return g[_rr[k] % len(g)]
def pizz(m, d=.55, br=1.0): return smp(alt('vp', 'vp2') if m >= 62 else alt('vla', 'vla2'), m, min(d, .5), .10)
def bass(m, d=.60): x = smp(alt('cb', 'cb2'), m, d, .08); s = np.sin(2 * PI * m2f(m) * tt(len(x) / SR)[:len(x)]) * np.exp(-tt(len(x) / SR)[:len(x)] * 7); return nrm(x[:len(s)] + .30 * s)
def bassoon(m, d, bend=0.0): return smp(alt('bsn_s', 'bsn_s2'), m, min(d * .92, .45), .05) if d < .42 else smp('bsn_v', m, d * .94, .06, .01)
def brass(m, d, br=1.0): return smp('tuba', m, d, .05) if m < 40 else smp('tbn', m, d, .05, .004) if m < 62 else smp('tpt', m, d, .05)
def xylo(m, d=.40): return smp('xyl', m, d, .08)
def cel(m, d=1.1): return smp('glk', m, d, .25)
def harp(m, d=1.2): return smp('harp', m, d, .3)
def mute(m, d, wah=1): x = smp('hmn', m + 0, d, .05, .02); n = len(x); return nrm(.35 * x + sweepf(x, np.interp(np.arange(n) / n, [0, .35, .7, 1], [650, 2300, 1300, 600]), 1.3))
def strs(m, d, trem=0): x = smp('trem', m, d, .05, .10)[:int(SR * d)]; return np.pad(x, (0, int(SR * d) - len(x)))
def kick(d=.30): return raw('BDrumNewhit_v5_rr1_Sum', d, 1.15, rel=.12)
def snare(d=.14, r=1): return raw(alt('snare3_f_1', 'snare3_f_2') if r < 1.2 else alt('snare3_p_1', 'snare3_p_2'), max(d, .16), 1.05, rel=.08)
def shaker(d=.07): return raw(alt('maraca1', 'maraca2'), .12, 1.1, rel=.05)
def cym(d=1.2, k=3.4): return raw('crash_hit_ff_tight' if d < .9 else 'crash_hit_ff_loose', d, 1.0, .02, rel=d * .6)
def click_(r=1.0, i=None): return raw(['wood_click_f', 'wood_click_f2', 'wood_click_ff_2', 'wood_click3_loud', 'wood_click_mp', 'claves_mf'][int(rng.random() * 6) if i is None else i], .16, r, rel=.08)
# --- zaman esnetme (WSOLA) ve "yaratık" sesi
def stretch(x, k, G=.046):
    g = int(G * SR); h = g // 2; w = np.hanning(g); n = int(len(x) * k); y = np.zeros(n + g); o = np.zeros(n + g); x = np.pad(x, (0, g * 2)); prev = None; R = int(.009 * SR)
    for i in range(0, n, h):
        a = int(i / k)
        if prev is not None and prev + h + g < len(x): t_ = x[prev + h:prev + h + g]; lo = max(0, a - R); cs = np.correlate(x[lo:a + R + g], t_, 'valid'); a = lo + int(np.argmax(cs)) if len(cs) else a
        if a + g > len(x): break
        y[i:i + g] += x[a:a + g] * w; o[i:i + g] += w; prev = a
    return (y / np.maximum(o, .3))[:n]
def vx(n):
    if n not in _vox:
        p = os.path.join(KOK, 'ornekler', 'vokal', n + '.wav'); _vox[n] = wavfile.read(p)[1].astype(float) if os.path.exists(p) else groan(150, .7)
    x = _vox[n]; e = np.abs(x); q = np.where(e > e.max() * .05)[0]; return nrm(x[max(0, q[0] - 200):q[-1] + 400])
def beast(n, d, r=.8, drive=2.2, low=.35, grit=.25, bright=4200):  # insan sesi -> kaba mumya: formantları indir, esnet, hırıltı ve nefes kat
    x = pitch(vx(n), r); x = stretch(x, d / (len(x) / SR)); L_ = len(x); lo = pitch(stretch(vx(n), 2.0 * d * r * .5 / (len(vx(n)) / SR)), r * .5)[:L_]; lo = np.pad(lo, (0, L_ - len(lo))); e = env(x, .008, .05); br = bp(noise(L_ / SR + .01)[:L_], 500, 3200) * e * grit * (.6 + .4 * np.abs(lp(noise(L_ / SR + .01)[:L_], 55)) * 12).clip(0, 1.6)
    y = np.tanh(drive * (x + low * lo)) + br; return fade(nrm(lp(hp(y, 90), bright)), .012, .07)
def slurp(d=.32, k=1.0):  # ıslak höpürtü: düzensiz titreşimli emiş + kabarcıklar + dudak şapırtısı
    n = int(SR * d); t = tt(d); wob = np.interp(t, np.linspace(0, d, 12), 850 + 900 * rng.random(12) * np.linspace(.6, 1.2, 12)) * k; x = sweepf(rng.standard_normal(n), wob, 1.5) + .5 * bp(rng.standard_normal(n), 350, 900); fl = np.zeros(n); p = 0.0
    while p < d: i = int(p * SR); q = int((.012 + .016 * rng.random()) * SR); s = np.hanning(q) * (.5 + .7 * rng.random()); fl[i:i + q] += s[:max(0, min(q, n - i))]; p += .018 + .022 * rng.random()
    y = nrm(x * (.22 + fl)); 
    for _ in range(int(d * 60)):
        q = .010 + .016 * rng.random(); i = int(rng.random() * (d - q) * SR); f = (480 + 1000 * rng.random()) * k; z = np.sin(2 * PI * (f * tt(q) + f * .7 * tt(q) ** 2 / q / 2)) * np.exp(-tt(q) * 120); y[i:i + len(z)] += z * (.15 + .35 * rng.random())
    y = nrm(y) * np.interp(t, [0, .03, d * .8, d], [0, .7, 1, .1]); s = nrm(bp(noise(.018), 900, 4200) * np.exp(-tt(.018) * 190)); return np.concatenate([y, np.zeros(int(.012 * SR)), s * .7, np.zeros(int(.018 * SR)), s * .35])
def snore(d=.85): t = tt(d); r = 27 + 5 * np.sin(2 * PI * 1.3 * t); p = np.clip(sg.sawtooth(-2 * PI * np.cumsum(r) / SR), 0, 1) ** 2.2; x = noise(d); y = (sweepf(x, np.interp(t, [0, d], [330, 520]), 2.4) + .5 * bp(x, 900, 1700)) * (.12 + p); return nrm(y) * np.interp(t, [0, d * .35, d * .8, d], [0, .8, 1, 0])
def breath(d, f0, f1, up=True): t = tt(d); x = noise(d); y = sweepf(x, np.interp(t, [0, d], [f0, f1]), 1.4) + .35 * bp(x, 2500, 5500); return nrm(y) * (np.interp(t, [0, d * .75, d], [0, 1, 0]) if up else np.interp(t, [0, d * .12, d], [0, 1, 0]) ** 1.4)
def rip(d=.34):  # kumaş yırtılması: gitgide sıklaşan lif kopmaları
    n = int(SR * d); y = np.zeros(n + 2000); p = 0.0
    while p < d: q = .003 + .006 * rng.random(); z = noise(q) * np.exp(-tt(q) * 420); i = int(p * SR); y[i:i + len(z)] += z * (.4 + rng.random()); p += .0022 + .006 * rng.random() * (1 - .5 * p / d)
    return nrm(sweepf(y[:n], np.geomspace(1300, 3600, n), .9) * np.interp(tt(d), [0, .02, d * .8, d], [0, 1, .9, 0]))
def flap(d, r0, r1):  # dönen kumaş: pervane gibi vuran hava
    t = tt(d); ph = np.cumsum(np.geomspace(r0, r1, len(t))) / SR; a = np.clip(np.cos(2 * PI * ph), 0, 1) ** 3 + .5 * np.clip(np.cos(2 * PI * ph * 1.5 + 1), 0, 1) ** 5; return nrm(sweepf(noise(d), np.geomspace(520, 1700, len(t)), .9) * (.10 + a)) * np.interp(t, [0, .08, d * .85, d], [0, 1, 1, 0])
def twang(m0, m1, d=.30): x = smp('vp', m0, d + .2, .1); n = int(d * SR); r = 2 ** (np.interp(np.arange(n) / n, [0, .5, 1], [0, 1, .9]) * (m1 - m0) / 12); return fade(nrm(np.interp(np.cumsum(r), np.arange(len(x)), x)), .001, .1)
def slam(p=1.0, w=0.0, d=.34):  # tahta-taş kapak
    a = raw(alt('LogDrumLo_MedM_v3_rr2_Sum', 'LogDrumLo_MedM_v3_rr1_Sum'), d, .62 * p, rel=.12); b_ = woodhit(p, d); c = raw(alt('wood_click_ff_2', 'wood_click3_loud'), .12, .7 * p, rel=.06); n = int(d * SR); y = np.zeros(n)
    for z, g in ((a, .75), (b_, .8), (c, .5), (raw('BDrumNewhit_v5_rr1_Sum', d, 1.2, rel=.15), w)): y[:min(n, len(z))] += z[:n] * g
    return nrm(np.tanh(1.3 * nrm(y)))

# ================= YOLLAR VE HAZIR KALIPLAR =================
mus, sfx, amb = Bus(), Bus(), Bus(); S = sfx.add; M = mus.add
stops = []  # müziğin SERT kesildiği aralıklar [(a, b)]: anahtar anında, çarpmada, espride. Bu tarzın en önemli ses kuralı.
def bed(a, b, y, g, fa=.15, fb=.10): y = nrm(y[:int((b - a) * SR)]); amb.add(a, fade(y, fa, fb), g, 0, .2)  # ortam yatağı
Dm, Eb_, Gm = ('F#4', 'A4', 'D5'), ('G4', 'Bb4', 'Eb5'), ('G4', 'Bb4', 'D5')  # Re hicaz havası: D(maj) <-> Eb
def oom(t0, bt, seq, g=-9, gc=-15, sw=.60, ton=0):  # bas + zayıf zamanda akor (topal yürüyüş)
    for i, (b, ch) in enumerate(seq):
        if b: M(t0 + i * bt, bass(nt(b) + ton), g, -.05, .06); M(t0 + i * bt, block(300, .07), gc - 7, .2, .1)
        for j, c in enumerate(ch): M(t0 + (i + sw) * bt + j * .006, pizz(nt(c) + ton, .32), gc, .25 + .12 * j, .14)
        M(t0 + (i + sw) * bt, shaker(), gc - 5, -.4, .08); M(t0 + i * bt, shaker(.05), gc - 9, -.4, .08)
def line(t0, bt, notes, ins=None, g=-12, pan=.15, rev=.14, ton=0):  # [(vuruş, nota, uzunluk)]
    for (p, n, l) in notes: M(t0 + p * bt, (ins or bassoon)(nt(n) + ton, round(l * bt, 3)), g, pan, rev)
def m_kanca(t0, t1, ton=0, bpm=172):  # dörtnala açılış; t1'de sert kesilir
    b = 60 / bpm; [M(t0, brass(nt(n) + ton, .34), g, -.1, .25) for n, g in (('D2', -11), ('D3', -14), ('A3', -15), ('Eb4', -17))]; M(t0, kick(), -9, 0, .2); M(t0, cym(1.2), -19, .1, .2)
    run = ['D5', 'Eb5', 'F#5', 'G5', 'A5', 'Bb5', 'A5', 'G5', 'F#5', 'Eb5', 'D5', 'C5', 'D5', 'F#5', 'A5', 'D6']; i = 1
    while t0 + i * b < t1 - .1:
        tb = t0 + i * b; k = (i - 1) % 8; M(tb, bass(nt(['D2', 'A2', 'D2', 'A2', 'Eb2', 'Bb2', 'D2', 'A2'][k]) + ton, .3), -7.5, 0, .06); M(tb, kick(), -10, 0, .05); [M(tb + b / 2, pizz(nt(c) + ton, .2), -15, .3, .12) for c in (Eb_ if k in (4, 5) else Dm)]; M(tb + b / 2, snare(), -19, .1, .12); [M(tb + b * q, hat(), -27, -.3, .05) for q in (0, .25, .5, .75)]
        for q in (0, 1): n = nt(run[((i - 1) * 2 + q) % 16]) + ton; M(tb + q * b / 2, pizz(n, .22), -11.5, -.3, .15); M(tb + q * b / 2, xylo(n, .2), -20, -.35, .2)
        i += 1
    stops.append((t1 - .02, t1 + .02))
def m_tembel(t0, t1, ton=0, bpm=86, g=0):  # tembel adam teması: pes pizzicato + fagot cevap; t1'de sert kesilir
    b = 60 / bpm; bs = [('D2', Dm), ('A1', Dm), ('D2', Dm), ('A1', Dm), ('Eb2', Eb_), ('Bb1', Eb_), ('D2', Dm), ('A1', Dm)]; ez = [(0, 'D3', .55), (.6, 'F#3', .32), (1, 'G3', .5), (1.6, 'A3', .9), (2.6, 'Bb3', .32), (3, 'A3', .4), (3.6, 'G3', .3), (4, 'F#3', .5), (4.6, 'Eb3', .3), (5, 'D3', .85), (6, 'D3', .4), (6.6, 'F#3', .3), (7, 'A3', .4), (7.6, 'G3', .28)]; n = int((t1 - t0) / b) + 1
    oom(t0, b, [bs[i % 8] for i in range(n)], -8.5 + g, -15 + g, ton=ton); line(t0, b, [(p + 8 * k, m, l) for k in range(n // 8 + 1) for p, m, l in ez if p + 8 * k < n - .3], g=-13.5 + g, ton=ton); stops.append((t1 - .05, t1 + .12))
def m_bekleyis(t0, t1, ton=0):  # titrek yaylılar yükselir
    d = round(t1 - t0, 3); [M(t0, strs(nt(n) + ton, d, 15) * pts(d, (0, .1), (.5, .35), (1, 1))[:len(strs(nt(n) + ton, d, 15))] ** 1.3, g, 0, .2) for n, g in (('D3', -20), ('Eb3', -22), ('A3', -23), ('D4', -25))]
def m_patlama(t0, ton=0, b=.349):  # felaket: üç darbe (yarım ton gerilim)
    for i, ch in ((0, ('D2', 'D3', 'A3', 'D4')), (2, ('Eb2', 'Eb3', 'Bb3', 'Eb4')), (3, ('D2', 'D3', 'A3', 'F#4'))): [M(t0 + i * b, brass(nt(n) + ton, .28), -10.5, -.1, .25) for n in ch]; M(t0 + i * b, timp((39 if i == 2 else 38) + ton, .7), -7, 0, .2); M(t0 + i * b, cym(.6), -22, .2, .2)
    [M(t0 + q * b / 2, snare(.1, 1.4), -21, .15, .15) for q in range(6)]
def m_sinsi(t0, t1, ton=0, bpm=172):  # parmak ucunda: kromatik bas + zayıf zamanda pizzicato
    b = 60 / bpm; i = 0
    while t0 + i * b < t1 - .12: M(t0 + i * b, bass(nt(['D2', 'Eb2', 'E2', 'Eb2'][i % 4]) + ton, .3), -10, 0, .08); M(t0 + (i + .5) * b, pizz(nt(['A3', 'Bb3', 'B3', 'Bb3'][i % 4]) + ton, .22), -15, .3, .15); M(t0 + (i + .5) * b, shaker(), -22, -.4, .1); i += 1
    stops.append((t1 - .03, t1 + .02))
def m_kovalama(t0, t1, ton=0, bpm=160):  # çift zamanlı kovalamaca; vuruş t1'e tam oturacak biçimde esner, sert kesilir
    n = max(2, round((t1 - t0) * bpm / 60)); b = (t1 - t0) / n; mel = ['D5', 'D5', 'F#5', 'A5', 'Bb5', 'A5', 'G5', 'F#5', 'Eb5', 'G5', 'F#5', 'Eb5', 'D5', 'F#5', 'A5', 'C6', 'D6', 'C6', 'Bb5', 'A5', 'Bb5', 'C6', 'Db6', 'D6']
    for i in range(n):
        tb = t0 + i * b; e = i % 6 in (2, 3); M(tb, bass(nt('Eb2' if e else 'D2') + ton, .22), -7, 0, .05); M(tb + b / 2, bass(nt('Bb2' if e else 'A2') + ton, .2), -9, 0, .05); M(tb, kick(), -8, 0, .05); [M(tb + q * b, pizz(nt(c) + ton, .16), -15, .3, .1) for q in (.25, .75) for c in (Eb_ if e else Dm)]; M(tb + b / 2, snare(), -15, .1, .12); M(tb + b * .75, snare(.07, 1.6), -22, .1, .1); [M(tb + b * q / 4, hat(), -25, -.3, .05) for q in range(4)]
        for q in range(4): m = nt(mel[(i * 4 + q) % 24]) + ton; M(tb + q * b / 4, xylo(m, .18), -16.5, -.3, .15); M(tb + q * b / 4, pizz(m, .16), -14, -.2, .1)
        if i % 2 == 0: [M(tb, brass(nt(c) + ton, .20), -13.5, .15, .18) for c in (('Eb3', 'Bb3', 'G4') if e else ('D3', 'A3', 'F#4'))]
    stops.append((t1 - .015, t1 + .02))
def m_zafer(t0, ton=0, b=.30):  # küçücük, hak edilmemiş zafer fanfarı
    for p, ch, l in ((0, ('D3', 'A3', 'D4', 'F#4'), .10), (.5, ('D3', 'A3', 'D4', 'F#4'), .10), (1, ('G3', 'B3', 'D4', 'G4'), .24), (2, ('D3', 'A3', 'F#4', 'A4'), .60)): [(M(t0 + p * b - .015, brass(nt(c) + ton, l), -16, -.1, .22), M(t0 + p * b, pizz(nt(c) + 12 + ton, .4), -18, .3, .2)) for c in ch]; M(t0 + p * b, timp((43 if p == 1 else 38) + ton, .5), -11, 0, .15)
    M(t0 + 2 * b, cym(1.0), -22, .2, .2); [M(t0 + 2 * b + i * .05, cel(nt(n) + ton, .9), -18, -.2 + i * .15, .35) for i, n in enumerate(['D6', 'F#6', 'A6', 'D7'])]
def m_vah(t0, ton=0): [M(t0 + i * .18, mute(nt(n) + ton, l), -12.5, .1, .18) for i, (n, l) in enumerate((('Bb3', .16), ('A3', .30)))]  # "vah vah"
def m_son(t1, ton=0): [M(t1, brass(nt(c) + ton, .20), -12.5, 0, .10) for c in ('D2', 'A2', 'D3', 'F#3')]; M(t1, timp(38 + ton, .3), -8, 0, .05); M(t1, kick(), -9, 0, .05)  # iris kapanırken tek vuruş
def e_tak(t, g=0): S(t - .16, whoosh(.17, 2600, 700, 1.1, .8), -13 + g, 0, .1); S(t, clunk(), 1.5 + g, 0, .30); S(t + .02, whoosh(.3, 1600, 500, .8, .1), -18 + g, 0, .2)  # kuralı bozan temas
def e_telsiz(a, b): S(a, click(), -10, -.35, .02); S(a + .01, squelch(.15), -18, -.35, .05); S(b + .03, squelch(.10), -17, -.35, .05); S(b + .14, click(), -13, -.35, .02)  # telsiz açılır/kapanır

# ================= MİKS =================
def peakq(x, f, g, q=1.0): A = 10 ** (g / 40); w = 2 * PI * f / SR; al = np.sin(w) / (2 * q); b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A]); return sg.lfilter(b / a[0], a / a[0], x)
def comp(x, th, ra, a=.004, r=.09): e = 20 * np.log10(env(x, a, r) + 1e-6); return x * db(-np.maximum(0, e - th) * (1 - 1 / ra))
act = lambda x: np.abs(sg.oaconvolve(x ** 2, np.ones(2400) / 2400, 'same')) > 1e-4
def rmsdb(x, m): return 10 * np.log10(np.mean(x[m] ** 2) + 1e-12)
def os4(x):
    B = SR * 20; K = 480
    if len(x) <= 2 * B: return os4_(x)
    def par(i): a = max(0, i - K); return os4_(x[a:min(len(x), i + B + K)])[i - a:i - a + min(B, len(x) - i)]
    with ThreadPoolExecutor(3) as ex: return np.concatenate(list(ex.map(par, range(0, len(x), B))))
def os4_(x): return np.max(np.abs(sg.resample_poly(x, 4, 1, axis=0)), axis=1)[:len(x) * 4].reshape(-1, 4).max(1)
def limit(x, ceil, p=None):  # p: önceden ölçülmüş gerçek tepe zarfı (uzun filmde her turda yeniden hesaplanmasın)
    p = os4(x) if p is None else p; g = np.minimum(1, ceil / (p + 1e-9)); L = int(.004 * SR); g = minimum_filter1d(g, 2 * L + 1); w = np.hanning(2 * L + 1); w /= w.sum(); g = np.minimum(1, sg.oaconvolve(np.pad(g, L, 'edge'), w, 'valid'))
    r = np.copy(g); k = np.exp(-1 / (SR * .06)); H = 24; m = r[:len(r) // H * H].reshape(-1, H).min(1); o = m.copy()
    for i in range(1, len(o)): o[i] = min(m[i], 1 - (1 - o[i - 1]) * k ** H)
    o = np.interp(np.arange(len(x)), np.arange(len(o)) * H + H / 2, o); return x * np.minimum(g, o)[:, None]
def lufs(x):
    y = x.copy(); f0, G_, Q_ = 1681.974, 3.99984, .7071752; K = np.tan(PI * f0 / SR); Vh = 10 ** (G_ / 20); Vb = Vh ** .4996667; a0 = 1 + K / Q_ + K * K; y = sg.lfilter([(Vh + Vb * K / Q_ + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q_ + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q_ + K * K) / a0], y, axis=0); f0, Q_ = 38.13547, .5003270; K = np.tan(PI * f0 / SR); a0 = 1 + K / Q_ + K * K; y = sg.lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q_ + K * K) / a0], y, axis=0)
    H = int(.1 * SR); e = (y ** 2).sum(1)[:len(y) // H * H].reshape(-1, H).mean(1); b = np.convolve(e, np.ones(4) / 4, 'valid'); l = -.691 + 10 * np.log10(b + 1e-12); g = b[l > -70]; r = -.691 + 10 * np.log10(g.mean()) - 10; return -.691 + 10 * np.log10(b[(l > -70) & (l > r)].mean())
def bitir(soz_guc=(), kis=(), muzik_db=1.5, efekt_db=0.5, ortam_db=0.0, lufs_hedef=None, tavan=-1.6):
    """Miksi yapar, ses/mix.wav ve ses/muzik_efekt.wav yazar. soz_guc: [(t0, t1, dB)] boğulan son kelimeyi yükseltmek için."""
    def rd(p): x = wavfile.read(p)[1].astype(float); return np.pad(x, (0, max(0, N - len(x))))[:N]
    global mus, sfx, amb; t = np.arange(N) / SR; v = np.zeros(N); vst = np.zeros((N, 2))
    def rol(ar):
        ad, r = ar; p = os.path.join(FILM, 'ses', f'vo_{ad}.wav')
        if not os.path.exists(p): print(f'UYARI: ses/vo_{ad}.wav yok, bu ses mikste olmayacak. Önce: python araclar/tts.py <film>'); return None
        x = rd(p)
        if not np.abs(x).max() > 1e-4: return None
        if r.get('telsiz'):  # dar bant + kırpma + hışırtı
            x = bp(x, 420, 3300, 3); x = np.tanh(x / np.abs(x).max() * 3.2); x = bp(x, 380, 3600, 2); h = np.zeros(N)
            for l in D['lines']:
                if l.get('rol') == ad: h = np.maximum(h, np.interp(t, [l['a'] - .17, l['a'] - .14, l['b'] + .05, l['b'] + .08], [0, 1, 1, 0]))
            x = x * db(-18.0 - rmsdb(x, act(x))) + bp(noise(DUR + .1)[:N], 700, 3300) * h * db(-41); pan = .05
        else:
            x = hp(x, 75) + 1e-9 * np.random.default_rng(3).standard_normal(N)  # -180 dB taban: uzun sessizlikte denormal sayılar süzgeci kat kat yavaşlatıyordu
            for f, g, q in ((180, 1.5, .8), (380, -1.5, 1.0), (3300, 2.5, .8), (7200, -1.5, 2.5)): x = peakq(x, f, g, q)
            x = comp(x, -20, 2.6); x *= db(-17.0 - rmsdb(x, act(x))); pan = 0
        for a, b, g in soz_guc: d_ = slice(max(0, int((a - .05) * SR)), min(N, int((b + .07) * SR))); x[d_] *= db(np.interp(t[d_], [a - .04, a, b, b + .06], [0, g, g, 0]))
        return x, pan
    with ThreadPoolExecutor(3) as ex:
        for c_ in ex.map(rol, AYAR['roller'].items()):
            if c_: x, pan = c_; v += x; vst[:, 0] += x * (1 + pan); vst[:, 1] += x * (1 - pan)
    ir = mkir()
    def bosalt(b): o = b.out(ir)[:N].astype(np.float32); b.x = b.send = None; return o  # uzun filmde bellek: katman biter bitmez bırakılır
    mm, ss_, aa = map(bosalt, (mus, sfx, amb))
    gate = np.ones(N)
    kg = np.ones(N)  # kis: [(t0, t1, dB)] o aralıkta müzik+efekt kısılır (boğulan kelime)
    for a, b_, g_ in kis: d_ = slice(max(0, int((a - .15) * SR)), min(N, int((b_ + .25) * SR))); kg[d_] = np.minimum(kg[d_], db(np.interp(t[d_], [a - .12, a, b_, b_ + .2], [0, g_, g_, 0])))
    for a, b_ in stops: e_ = max(b_, a + .021); d_ = slice(max(0, int((a - .03) * SR)), min(N, int((e_ + .02) * SR))); gate[d_] *= np.interp(t[d_], [a - .02, a + .02, e_, e_ + .004], [1, .03, .03, 1])
    du = np.clip(env(v, .02, .16) / db(-20), 0, 1); mm *= (gate * (1 - .46 * du))[:, None] * db(-5.0 + muzik_db); ss_ = ss_ * db(-3.0 + efekt_db) * (1 - .42 * du)[:, None]; aa = aa * db(ortam_db)
    mm *= kg[:, None]; ss_ = ss_ * kg[:, None]
    mix = vst + mm + ss_ + aa; del vst, gate, kg; k = int(.012 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None]; hedef = lufs_hedef if lufs_hedef is not None else AYAR.get('lufs', -14.0); g = 0.0
    tp = os4(mix)
    for _ in range(5):
        out = limit(mix * db(g), db(tavan), tp * db(g)); fk = hedef - lufs(out)
        if abs(fk) < .03: break
        g += fk
    out = limit(mix * db(g), db(tavan), tp * db(g)); yaz = lambda f, x: wavfile.write(os.path.join(FILM, 'ses', f), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)); yaz('mix.wav', out); yaz('muzik_efekt.wav', limit((mm + ss_ + aa) * db(g), .8))
    va = act(v); print('LUFS %.2f | tepe %.2f dBTP | kazanç %.1f dB' % (lufs(out), 20 * np.log10(os4(out).max()), g)); y = lambda x, m: rmsdb(x * db(g), m) if m.any() else float('nan'); a_, b_ = y(v, va), y(mm.mean(1), va)
    print('konuşma RMS %.1f | altında müzik %.1f (fark %.1f, hedef 9-13) efekt %.1f | boşlukta müzik %.1f efekt %.1f' % (a_, b_, a_ - b_, y(ss_.mean(1), va), y(mm.mean(1), ~va), y(ss_.mean(1), ~va)))
    np.save(os.path.join(FILM, 'ses', 'katmanlar.npy'), np.stack([v, mm.mean(1), ss_.mean(1), aa.mean(1)]).astype(np.float32))
