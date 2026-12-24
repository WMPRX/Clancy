# DÖRT KELEPÇE sesleri. Önce: node araclar/olaylar.mjs dort-kelepce (temas anları) ve render.mjs planlar (çekim listesi). Sonra: python filmler/dort-kelepce/ses.py
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *
a = lambda i: Q[i]['a']; b = lambda i: Q[i]['b']; w = wd
OL = json.load(open(os.path.join(FILM, 'olaylar.json'))); PL = json.load(open(os.path.join(KOK, 'out', 'dort-kelepce', 'planlar.json')))['planlar']
from functools import lru_cache
# Paralel üretim: betik kendini 4 parça olarak çalıştırır (ortam, efekt, iki yarım müzik), sonra katmanları toplayıp miksler.
KAT = os.environ.get('KATMAN')
if not KAT:
    td = os.path.join(FILM, 'ses', '.katman'); os.makedirs(td, exist_ok=True)
    yalniz = os.environ.get('MIKS') == '1' and all(os.path.exists(os.path.join(td, k + '.npz')) for k in ('amb', 'sfx', 'mus0', 'mus1'))  # MIKS=1: katmanları yeniden üretmeden yalnız miksle
    pr = [(k, None) for k in ('amb', 'sfx', 'mus0', 'mus1')] if yalniz else [(k, subprocess.Popen([sys.executable, os.path.abspath(__file__)], env={**os.environ, 'KATMAN': k, 'OMP_NUM_THREADS': '1'})) for k in ('amb', 'sfx', 'mus0', 'mus1')]
    if any([p.wait() for _, p in pr if p]): raise SystemExit('ses katmanı üretilemedi')
    for k, _ in pr:
        z = np.load(os.path.join(td, k + '.npz')); B = {'a': amb, 's': sfx, 'm': mus}[k[0]]; B.x += z['x']; B.send += z['send']; k[0] == 'm' and stops.extend(map(tuple, z['stops'])); z.close()
    stops = sorted(set(stops)); sys.modules['sesmotoru'].stops[:] = stops
    bj = os.path.join(FILM, 'ses', 'bogulan.json'); BG = list(json.load(open(bj)).values()) if os.path.exists(bj) else []  # bkz. bogulan.py
    bitir(soz_guc=[(a, b, g) for a, b, g, _ in BG], kis=[(a, b, k) for a, b, _, k in BG], muzik_db=float(os.environ.get('MUZ', 3.4)), efekt_db=float(os.environ.get('EFK', 1.0))); sys.exit(0)
S = sfx.add if KAT == 'sfx' else (lambda *x, **k: None); bed = bed if KAT == 'amb' else (lambda *x, **k: None)
rng = np.random.default_rng({'amb': 11, 'sfx': 12, 'mus0': 13, 'mus1': 14}[KAT])
def kaydet(): B = {'a': amb, 's': sfx, 'm': mus}[KAT[0]]; np.savez(os.path.join(FILM, 'ses', '.katman', KAT + '.npz'), x=B.x.astype(np.float32), send=B.send.astype(np.float32), stops=np.array(stops or [(0, 0)])[: len(stops)].reshape(-1, 2)); sys.exit(0)
sira = [0]
def parca(f, dur_=None):  # müzik cümlelerini iki sürece paylaştırır; susma anları her ikisinde de bilinir
    def g(*x, **k):
        sira[0] += 1
        if KAT == f'mus{sira[0] % 2}': return f(*x, **k)
    return g

# ================= ÇALGILAR =================
@lru_cache(None)
def pad(m, d, parlak=900):  # yumuşak yaylı yatağı: hafif akortsuz testere dalgaları, yavaş giriş
    t = tt(d); f = m2f(m); x = sum(sg.sawtooth(2 * PI * f * r * t + p + .25 * np.sin(2 * PI * v * t + p)) for r, p, v in ((1, 0, 4.7), (1.0045, 1.3, 5.2), (.9958, 2.6, 4.3), (1.0021, 4.1, 5.6))); x = lp(x, min(parlak, f * 7), 2); g = min(.9, d * .35); return nrm(x) * np.interp(t, [0, g, d - g * .8, d], [0, 1, .9, 0])
@lru_cache(None)
def koro(m, d):  # "aaa" yatağı
    t = tt(d); f = m2f(m); x = sum(sg.sawtooth(2 * PI * f * r * t + .5 * np.sin(2 * PI * 5.1 * t + p) + p) for r, p in ((1, 0), (1.006, 2), (.994, 4))); x = bp(x, 520, 900) + .6 * bp(x, 1000, 1500) + .15 * bp(x, 2400, 3200); return nrm(x) * np.interp(t, [0, d * .3, d * .8, d], [0, 1, .9, 0])
AK = {'Dm': (38, (50, 57, 62, 65)), 'Bb': (34, (50, 58, 62, 65)), 'F': (41, (53, 57, 60, 65)), 'C': (36, (52, 55, 60, 64)), 'Gm': (43, (50, 55, 58, 62)), 'A': (33, (49, 52, 57, 61)), 'Eb': (39, (51, 55, 58, 63)), 'D': (38, (50, 57, 62, 66)), 'G': (43, (50, 55, 59, 62)), 'Am': (33, (52, 57, 60, 64))}
UZGUN = ['Dm', 'Bb', 'F', 'C', 'Gm', 'Dm', 'Bb', 'A']; SICAK = ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C']; KAHR = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A']; TEHDIT = ['Dm', 'Dm', 'Eb', 'Dm', 'Dm', 'Gm', 'Eb', 'A']; ZAFER = ['Bb', 'C', 'Dm', 'Dm', 'Bb', 'C', 'D', 'D']
EZGI = {'usta': [(0, 74, 1.5), (1.5, 72, .5), (2, 69, 2), (4, 70, 1.5), (5.5, 69, .5), (6, 65, 2), (8, 69, 1), (9, 72, 1), (10, 77, 2), (12, 76, 1.5), (13.5, 74, .5), (14, 72, 2), (16, 70, 1.5), (17.5, 74, .5), (18, 77, 2), (20, 74, 2), (22, 69, 2), (24, 70, 1), (25, 72, 1), (26, 74, 2), (28, 73, 1), (29, 76, 1), (30, 73, 2)],
        'kahraman': [(0, 62, 1), (1, 69, 1.5), (2.5, 67, .5), (3, 65, 1), (4, 65, 1), (5, 70, 1.5), (6.5, 69, .5), (7, 65, 1), (8, 69, 1), (9, 72, 2), (11, 70, 1), (12, 67, 3), (16, 62, 1), (17, 69, 1.5), (18.5, 70, .5), (19, 74, 1), (20, 74, 2), (22, 70, 2), (24, 70, 1), (25, 69, 1), (26, 67, 2), (28, 69, 2), (30, 73, 2)]}
def muzik(t0, t1, bpm, prog, kat, g=0, g1=None, vur=4, kes=True, ton=0):
    """kat: pad koro arp ezgi:<ad>:<çalgı> bas ost davul epik nabiz trem bras. g -> g1 dB arası yükselir. kes: t1'de sert susar, yoksa söner."""
    q = 60 / bpm; bar = q * vur; n = int(np.ceil((t1 - t0) / bar - .05)); g1 = g if g1 is None else g1
    G = lambda t: g + (g1 - g) * np.clip((t - t0) / (t1 - t0), 0, 1); ok = lambda t: t < t1 - .06
    for i in range(n):
        tb = t0 + i * bar; r, ch = AK[prog[i % len(prog)]]; r += ton; ch = [c + ton for c in ch]; d = round(min(bar * 1.12, max(.7, t1 - tb + (0 if kes else 1.2))), 2)
        if 'pad' in kat: [M(tb - .05, pad(c, d), -21 + G(tb), p, .25) for c, p in zip(ch, (-.4, .4, -.15, .2))]; M(tb - .05, pad(r, d, 500), -17 + G(tb), 0, .1)
        if 'koro' in kat: [M(tb - .05, koro(c + 12, d), -24 + G(tb), p, .4) for c, p in zip(ch[1:], (-.5, .5, 0))]
        if 'trem' in kat: [M(tb + k * bar / 2, strs(c, round(min(bar / 2 + .1, 2.2), 2), 1), -21 + G(tb), p, .25) for c, p in zip(ch, (-.4, .4, 0, .2)) for k in (0, 1) if ok(tb + k * bar / 2)]
        for k in range(vur * 2):
            t = tb + k * q / 2
            if not ok(t): break
            v = G(t)
            if 'arp' in kat: c = ch[(0, 1, 2, 3, 2, 1, 2, 1)[k % 8]] + (12 if k % 8 == 3 else 0); M(t + rng.random() * .008, harp(c + 12, 1.5), -15.5 + v + (1 if k % 4 == 0 else 0), -.25 + .07 * k, .3)
            if 'bas' in kat and k % 4 == 0: M(t, bass(r, .9), -10.5 + v, 0, .06)
            if 'nabiz' in kat and k % 2 == 0: M(t, thud(48, .28, 13, .1), -11 + v, 0, .1); M(t + q * .28, thud(44, .22, 16, .1), -15 + v, 0, .1)
            if 'ost' in kat:
                for s in (0, 1):
                    if ok(t + s * q / 4): M(t + s * q / 4, pizz((ch[(k + s) % 3] if s else ch[0]) + (12 if (k % 4 == 3 and s) else 0), .22), (-13.5 if k % 2 == 0 and not s else -17) + v, -.3 if s else .25, .14)
            if 'davul' in kat:
                if k % 4 == 0: M(t, kick(), -9 + v, 0, .08)
                if k % 4 == 2: M(t, snare(), -17 + v, .1, .15)
                M(t, hat(), -29 + v, -.3, .05)
            if 'epik' in kat:
                if k in (0, 3, 6): M(t, timp(38, .8), (-9 if k == 0 else -13) + v, -.1, .25); M(t, raw('Tumba-HitN_v3_rr1_Sum', .5, .62), -13 + v, .25, .25)
                if k in (2, 5, 7): M(t, raw('Tumba-HitN_v3_rr2_Sum', .4, .8), -16 + v, -.3, .25)
                if k == 0 and i % 4 == 0: M(t, cym(1.4), -22 + v, .2, .3)
        if 'bras' in kat: [M(tb + s * q, brass(c, .38), -15.5 + G(tb), p, .25) for c, p in zip([r + 12] + ch[:3], (0, -.2, .2, 0)) for s in ((0, 1.5, 3) if vur == 4 else (0,)) if ok(tb + s * q)]
    for k in kat:
        if k.startswith('ezgi'):
            _, ad, cal = k.split(':'); f = {'cel': lambda m, l: cel(m + 12, 1.6), 'harp': lambda m, l: harp(m, 1.8), 'fagot': lambda m, l: smp('bsn_v', m - 12, min(l, 2.1), .12, .01), 'boru': lambda m, l: smp('tpt', m - (12 if m > 70 else 0), min(l, 1.1), .12), 'yay': lambda m, l: pad(m, round(l * 1.25 + .3, 2), 2600), 'koro': lambda m, l: koro(m, round(l * 1.2 + .3, 2))}[cal]; dg = {'cel': -17, 'harp': -14, 'fagot': -15, 'boru': -15.5, 'yay': -18, 'koro': -18}[cal]; L = 32 * q; j = 0
            while t0 + j * L < t1:
                for p, m, l in EZGI[ad]:
                    t = t0 + j * L + p * q
                    if ok(t): M(t - (.08 if cal in ('yay', 'koro') else 0), f(m + ton, l * q), dg + G(t), .1, .32)
                j += 1
    if kes: stops.append((t1 - .02, t1 + .10))
def yuksel(t0, t1, g=0):  # gerilim yükselişi, t1'de vuruşa bağlanır
    d = round(t1 - t0, 2); t = tt(d); M(t0, whoosh(d, 180, 4200, .9, .96), -15 + g, 0, .2); [M(t0, pad(m, d, 1800) * (t[:len(pad(m, d, 1800))] / d) ** 1.5, -17 + g, p, .2) for m, p in ((50, -.3), (51, .3), (62, 0), (63, .1))]
    n = int(d / .11); [M(t0 + d * (1 - (1 - i / n) ** 1.0), snare(.1), -30 + 14 * i / n + g, .1, .15) for i in range(n)]
def darbe(t, g=0): M(t, timp(38, 1.6), -5 + g, 0, .35); M(t, raw('BDrumNewhit_v7_rr1_Sum', .9, .8), -5 + g, 0, .3); [M(t, brass(c, .45), -12 + g, p, .35) for c, p in ((26, 0), (38, -.2), (45, .2), (50, 0))]; M(t, cym(1.8), -16 + g, .1, .35)

m_vah = parca(m_vah); m_tembel = parca(m_tembel); m_sinsi = parca(m_sinsi); m_zafer = parca(m_zafer); muzik = parca(muzik); yuksel = parca(yuksel); darbe = parca(darbe)

# ================= EFEKT DAĞARCIĞI =================
orn_v = lambda n, d=None, r=1.0: raw(n, d, r, rel=.12)
def demir(t, g=0, p=0, r=.62, kuy=.25): S(t, orn_v('Anvil_Hit1_v2_Sum', 1.6, r), -6 + g, p, kuy); S(t, thud(62, .4, 11), -6 + g, p, .15); S(t, orn_v('metal_hit5', .7, .7), -13 + g, p, .2)
def kilit(t, g=0, p=0): S(t - .05, click_(.7, 0), -9 + g, p, .1); S(t, orn_v('ratchet1', .16, 1.1), -13 + g, p, .1); S(t + .02, orn_v('metal_hit9', .5, .9), -8 + g, p, .2); S(t + .02, thud(150, .12, 34, .7), -10 + g, p, .1)
def tabanca(t, g=0, p=0, kuy=.45): S(t, orn_v('slapstick1', .3, .8), -3 + g, p, kuy); S(t, burst(.6), -5 + g, p, kuy); S(t, thud(58, .4, 12, .6), -5 + g, p, .3); S(t + .03, fade(lp(noise(1.3), 1400) * np.exp(-tt(1.3) * 4.5), .002, .3) * .35, -9 + g, -p, .5)
def patla(t, g=0, p=0, d=1.4): S(t, burst(d), -4 + g, p, .4); S(t, thud(36, 1.1, 5, .5), -2 + g, p, .3); S(t, orn_v('BDrumNewhit_v7_rr1_Sum', 1.0, .62), -3 + g, p, .35); S(t + .02, orn_v('brick_scrape2', .8, .7), -10 + g, p, .35); S(t + .05, fade(lp(noise(2.4), 260) * np.exp(-tt(2.4) * 1.9), .01, .5), -6 + g, 0, .3)
def kaya(t, n, g=0, p=0): [S(t + .12 + rng.random() * 1.1, thud(90 + 160 * rng.random(), .16, 26, 1.0), -17 + g - 8 * rng.random(), np.clip(p + rng.random() - .5, -1, 1), .3) for _ in range(int(n))]
def yumruk(t, g=0, p=0): S(t - .13, whoosh(.15, 500, 1900, 1.1, .8), -18 + g, p, .1); S(t, thud(84, .24, 18, 1.0), -7 + g, p, .25); S(t, orn_v('Anvil_Hit1_v2_Sum', .5, .55), -17 + g, p, .25); S(t, woodhit(.8, .2), -13 + g, p, .2)
def cinlama(t, g=0, p=0, r=1.0): S(t, orn_v('Anvil_Hit1_v2_Sum', 2.6, r), -8 + g, p, .5); S(t, orn_v('agogoBell_mf1', 1.6, .5 * r), -16 + g, p, .5)
def cekirdek(t, g=0, p=0): S(t, orn_v('claves_mf', .12, 1.25), -7 + g, p, .18); S(t, tick(1700), -12 + g, p, .1)
def kir(t, g=0, p=0): S(t, woodhit(1.3, .3), -5 + g, p, .35); S(t + .012, rip(.18), -10 + g, p, .3); S(t + .03, orn_v('slapstick2', .2, .9), -8 + g, p, .4); S(t + .05, crash(.5), -13 + g, p, .3)
def fisilti(t, f0=400, f1=2400, d=.35, g=-16, p=0): S(t, whoosh(d, f0, f1, 1.0, .6), g, p, .2)
def gicir(t, d=.6, g=-16, p=0, f=300): S(t, nrm(sweepf(sg.sawtooth(2 * PI * np.cumsum(np.interp(tt(d), [0, d * .5, d], [f, f * 1.25, f * .9])) / SR) * (.5 + .5 * lp(noise(d), 40) * 6), np.geomspace(700, 1500, int(SR * d)), 3)) * np.sin(PI * tt(d) / d), g, p, .25)
def kahkaha(d, n=10, tiz=1.0):  # kalabalık kahkahası
    t = tt(d); x = np.zeros(len(t))
    for i in range(n):
        f0 = (110 + 190 * rng.random()) * tiz; hz = 4.3 + 1.6 * rng.random(); ph = rng.random() * 6; e = np.clip(np.sin(2 * PI * hz * t + ph), 0, 1) ** .7 * (.55 + .45 * np.sin(2 * PI * .5 * t + ph)); f = f0 * (1 + .12 * np.sin(2 * PI * hz * t + ph + .6)) * (1 + .05 * np.sin(2 * PI * .4 * t + i)); y = sg.sawtooth(2 * PI * np.cumsum(f) / SR) * e + .3 * noise(d + .01)[:len(t)] * e; F = 650 + 350 * rng.random(); x += bp(y, F * .8, F * 1.25) + .5 * bp(y, F * 1.7, F * 2.2)
    return nrm(x)
def kalabalik(d, yog=1.0, tiz=1.0):  # tribün uğultusu: çok sayıda bağımsız titreşen bant
    x = np.zeros(int(SR * d)); t = tt(d)
    for i in range(9): F = (260 + 170 * i) * tiz; x += bp(noise(d), F * .82, F * 1.2) * (.6 + .4 * np.interp(t, np.linspace(0, d, max(3, int(d * 3.2))), rng.random(max(3, int(d * 3.2))) * 2)) * (1.0 / (1 + i * .22))
    return nrm(x)
def tezahurat(t, d, g=-9): x = kalabalik(d, 1, 1.35) * np.interp(tt(d), [0, .25, d * .6, d], [0, 1, .8, 0]); S(t, x, g, -.3, .35); S(t + .05, kalabalik(d, 1, 1.6) * np.interp(tt(d), [0, .3, d * .5, d], [0, 1, .7, 0]), g - 2, .4, .35); [S(t + .1 + rng.random() * d * .7, squeak(1500, 2300 + 500 * rng.random(), .3), g - 17, rng.random() * 1.6 - .8, .5) for _ in range(int(d * 1.2))]
def alkis(t, d, g=-14): n = int(d * 60); [S(t + rng.random() * d, fade(bp(noise(.03), 900, 3600) * np.exp(-tt(.03) * 150), .001, .008), g - 6 * rng.random(), rng.random() * 1.8 - .9, .3) for _ in range(n)]
def ciglik(t, d, g=-12): [S(t + rng.random() * d, nrm(bp(sg.sawtooth(2 * PI * np.cumsum(np.interp(tt(e), [0, .15, e], [f * .8, f, f * .75]) * (1 + .02 * np.sin(2 * PI * 7 * tt(e)))) / SR), 900, 3200)) * np.sin(PI * tt(e) / e) ** .6, g - 8 * rng.random(), rng.random() * 1.8 - .9, .5) for f, e in ((420 + 480 * rng.random(), .4 + .5 * rng.random()) for _ in range(int(d * 5)))]
def ates_y(d): t = tt(d); x = lp(noise(d), 420) * (.7 + .3 * lp(noise(d), 6) * 12) + .25 * bp(noise(d), 700, 2600); k = np.zeros(len(t)); [k.__setitem__(slice(i, i + 700), k[i:i + 700] + (rng.standard_normal(700) * np.exp(-np.arange(700) / 90) * (.4 + 2.2 * rng.random()))[:len(k[i:i + 700])]) for i in (rng.random(int(d * 16)) * (len(t) - 800)).astype(int)]; return nrm(nrm(x) + .9 * nrm(hp(k, 900)))
def cirik(d): t = tt(d); return nrm(sum(np.sin(2 * PI * f * t) * np.clip(np.sin(2 * PI * hz * t + p), 0, 1) ** 3 * (np.sin(2 * PI * .7 * t + p * 2) > -.3) for f, hz, p in ((4300, 21, 0), (4720, 17, 2), (3950, 24, 4))))
def ruzgar(d): return wind(d) if d < 3 else nrm(sweepf(noise(d), 330 + 170 * np.interp(tt(d), np.linspace(0, d, int(d / 1.3) + 2), rng.random(int(d / 1.3) + 2) * 2 - 1), 1.6) + .5 * lp(noise(d), 180))
def ray(d, v0=.8, v1=1.5): t = tt(d); v = np.linspace(v0, v1, len(t)); return nrm(lp(noise(d), 240) * 1.2 + .5 * bp(noise(d), 380, 900) * (.5 + .5 * np.sin(2 * PI * np.cumsum(v * 3) / SR)))
kalp = lambda t, g=0: (S(t, thud(50, .3, 14, .1), -5 + g, 0, .1), S(t + .19, thud(44, .26, 16, .1), -8 + g, 0, .1))

if KAT == 'amb':
    # ================= ORTAM: her çekimin mekânına göre =================
    def orta(set_, a0, b0, ad):
        d = b0 - a0; T = (a0 + b0) / 2
        if set_ == 'stadyum': bos = T > w('h11', 'tribünler') + 1.6; bed(a0, b0, kalabalik(d + .1), -40 if bos else -35 if a('h1') < T else -29.5, .08, .08); bos and bed(a0, b0, ruzgar(d + .1), -33, .1, .1)
        elif set_ == 'dag': bed(a0, b0, ruzgar(d + .1), -34, .1, .1)
        elif set_ in ('salon', 'koridor'): t = tt(d + .1); bed(a0, b0, nrm(lp(noise(d + .1), 300) + .05 * np.sin(2 * PI * 100 * t)), -41, .08, .08)
        elif set_ == 'bilim': t = tt(d + .1); bed(a0, b0, nrm(np.sin(2 * PI * 110 * t) + .6 * np.sin(2 * PI * 165.3 * t) + .3 * bp(noise(d + .1), 2000, 5000)), -40, .08, .08)
        elif set_ == 'ic': bed(a0, b0, ates_y(d + .1), -33, .1, .1)
        elif set_ == 'oda': bed(a0, b0, cirik(d + .1), -46, .1, .1)
    i = 0
    while i < len(PL):
        s_ = PL[i]['ad'].split()[1]; j = i
        while j + 1 < len(PL) and PL[j + 1]['ad'].split()[1] == s_ and PL[j + 1]['b'] - PL[i]['a'] < 26: j += 1
        orta(s_, PL[i]['a'], PL[j]['b'], PL[i]['ad'])
        if s_ == 'bilim': fisilti(PL[i]['a'] - .12, 300, 3200, .34, -17); S(PL[i]['a'], cel(86, 1.0), -21, .3, .4)
        i = j + 1
    for p, q, g in ((a('n1') - .4, a('n5'), -41), (a('t22'), a('n1') - .4, -43)): bed(p, q, cirik(q - p), g, .5, .5)
    yn = [(w('n4', 'yanan'), a('n6') - .05, -25), (a('n9'), a('n24'), -21), (a('n25') - .1, b('n25') + .06, -24), (a('s9'), a('s10') - .02, -25), (w('h2', 'dumandan'), w('h2', 'sonra'), -24), (a('c9'), a('c10') - .15, -29)]
    for p, q, g in yn: bed(p, q, ates_y(q - p + .05), g, .25, .06)


if KAT in ('sfx', 'amb'):
    # ================= OLAYLAR: sahnedeki temas anları =================
    def cn(e):
        k = e['ad'].split()[0]; q = k.split('+')[0].split('-')[0].split('>')[0]; s, _, pre = q.partition(':'); return s, pre
    KIL = {'u3', 't16', 'h17', 'h21', 'h23', 't11'}; son_adim = {}
    SET_ = lambda t: next(p['ad'].split()[1] for p in PL if p['a'] - .001 <= t < p['b'] + .001)
    for e in (OL if KAT == 'sfx' else []):
        t, p = e['t'], np.clip(e['pan'] * .6, -.7, .7); uz = -np.clip((e['u'] - 3) * 1.1, 0, 14)
        if e['tip'] == 'adim':
            if e['z'] > 1 or t - son_adim.get(e['r'], -9) < .08: continue
            son_adim[e['r']] = t; agir = e['r'] in ('sen', 'genc') and t < a('h30') and SET_(t) != 'bilim'; kos_ = e['m'] == 'kos'; g = -19 + uz + (2 if kos_ else 0) + (3 if e['r'] == 'dev' else 0); st_ = SET_(t)
            if agir and t < w('h17', 'ilk'): S(t, thud(66, .2, 20, .5), g + 4, p, .15); S(t + .015, orn_v('chain_grind', .16, 1.1 + .2 * rng.random()), g - 5, p, .12); S(t, orn_v('metal_hit3', .18, .8 + .1 * rng.random()), g - 8, p, .15)
            elif st_ in ('koridor', 'salon', 'ic', 'oda'): S(t, click_(.55 + .15 * rng.random(), 4), g + 1, p, .3); S(t, thud(120, .1, 40, .8), g, p, .2)
            else: S(t, thud(105 + 30 * rng.random(), .11, 38, 1.4), g + 1, p, .12); S(t + .01, bp(noise(.07), 900, 3800) * np.exp(-tt(.07) * 50) * .5, g - 4, p, .1)
            continue
        s, pre = cn(e); g = e['g']
        if e['tip'] == 'boom':
            if s == 'g4': S(t, orn_v('BDrumNewhit_v5_rr1_Sum', .5, .8), -9, p, .25); S(t, orn_v('chain_grind', .22, .9), -17, p, .15); continue
            S(t, thud(74 - 9 * min(g, 3), .3 + .2 * min(g, 3), 15 - 3 * min(g, 3), .5), -15 + 3.4 * min(g, 3) + uz * .5, p, .25); continue
        if e['tip'] == 'debris': kaya(t, min(26, 5 + 3 * g), 0 if g > 3 else -5, p); continue
        if s == 'k3': demir(t, -1, p, .7)
        elif s in ('d3', 'f4', 'n24'): tabanca(t, -1 if s != 'n24' else 1, p)
        elif s == 'y9': S(t, orn_v('Anvil_Hit1_v2_Sum', 3.4, .92), 1, p, .6); S(t, thud(70, .5, 9), -4, p, .3); S(t + .9, orn_v('Anvil_Hit1_v2_Sum', 2.4, .92), -17, .4, .8)
        elif s in KIL and not (s == 't11' and pre): kilit(t, 0 if s != 'u3' else -4, p)
        elif s in ('u5', 'u6', 'u7', 'u8') or (s == 'c7' and pre): cekirdek(t, 0 if s in ('u8', 'c7') else -3, p); (s in ('u6', 'u7')) and cinlama(t, -11, p, 1.4)
        elif s == 't5': yumruk(t, 5, p); S(t + .02, orn_v('Anvil_Hit1_v2_Sum', .9, .45), -10, p, .4)
        elif s == 't11': patla(t, 1, p, 1.6); cinlama(t, -5, p, .5)
        elif s == 'n12': S(t, orn_v('slapstick1', .25, 1.15), -2, p, .3); patla(t, -6, p, .8); fisilti(t + .04, 2600, 420, .8, -11, .3); S(t + .85, orn_v('crash_hit_ff_tight', .6, .8), -16, .4, .3)
        elif s == 'n23': kir(t, 2, p); patla(t + .06, -8, p, 1.0)
        elif s in ('s7', 'f17'): S(t, cel(93, 1.2), -13, p, .4); S(t + .07, cel(98, 1.0), -17, p, .4)
        elif s == 's8': demir(t, 0, p, .8)
        elif s == 's13': S(t, orn_v('wood_click3_loud', .2, 1.3), -3, p, .5); S(t, orn_v('metal_hit9', .5, 1.3), -11, p, .5)
        elif s in ('s19', 's22'): yumruk(t, 1, p)
        elif s == 's20': demir(t, 0, 0, .75); demir(t + .2, -4, 0, .9)
        elif s == 's23': S(t, pop(420), -5, p, .1); S(t + .03, orn_v('Fing_Cymb', 1.2), -9, p, .4)
        elif s == 'a1': S(t, squeak(900, 1500, .16), -14, p, .2); S(t + .2, squeak(1500, 850, .16), -14, p, .2)
        elif s in ('a6', 'a8'): S(t, orn_v('claves_mf', .16, 1.05), -2, p, .4); S(t, orn_v('slapstick2', .14, 1.6), -9, p, .3); S(t + .02, whoosh(.25, 1500, 5200, 1, .2), -14, p, .2); cinlama(t, -14, p, 1.2)
        elif s == 'a10': yumruk(t, 4, p); [cinlama(t + k * .5, -1 - 7 * k, p, .75) for k in range(3)]
        elif s in ('a11', 'a12'): yumruk(t, 5, p); kir(t + .03, -2, p); S(t + .1, orn_v('brick_scrape', 1.0, .8), -9, p, .3)
        elif s == 'a15': patla(t, 6, 0, 2.2); demir(t, 3, 0, .5); [kir(t + .05 + k * .09, -4 - k, (-1) ** k * .4) for k in range(5)]; kaya(t, 40, 5)
        elif s == 'a16': patla(t, -4, p)
        elif s == 'f10': S(t, orn_v(('metal_hit1', 'metal_hit5', 'metal_hit7')[int(t * 7.5) % 3], .4, .62), -8, p, .3); S(t, thud(70, .2, 22, .6), -9, p, .2)
        elif s == 'h6': demir(t, 5, p, .5); S(t, orn_v('brake_mf_1', 2.0, .6), -4, p, .5); patla(t, -7, p, .9)
        elif s in ('h9', 'h10'): kir(t, -1, p); demir(t, 1, p, 1.1); S(t, orn_v('metal_hit7', .8, 1.2), -5, p, .4)
        elif s == 'h11': demir(t, 4, p, .6); patla(t, -2, p, 1.2); S(t + .1, orn_v('Anvil_Hit1_v2_Sum', 2.0, .5), -8, -.4, .6)
        elif s == 'h18': yumruk(t, 6, p); patla(t, -7, p, .8); fisilti(t + .05, 600, 3200, .9, -10)
        elif s == 'h24': yumruk(t, 4, p); patla(t, -6, p, .8); fisilti(t + .03, 3000, 500, 1.5, -9, .3)
        elif s == 'h29': patla(t, 5, 0, 2.0); [kir(t + .24 + k * .08, -3 - k, .3) for k in range(4)]; S(t + .24, slam(.7, .5, .8), -3, .3, .5)
        elif s == 'h30': demir(t, 7, 0, .5); patla(t, 3, 0, 2.0); S(t, orn_v('Anvil_Hit1_v2_Sum', 3.6, .6), 0, 0, .7)
        elif s == 'c5': tabanca(t, -5, p, .6)
        elif s == 'c7': S(t, orn_v('metal_hit9', .3, 1.7), -7, p, .3); S(t, orn_v('claves_mf', .1, 1.4), -11, p, .2); S(t - .16, whoosh(.16, 5200, 1800, 2, .8), -15, -p, .2)
        elif s == 'c11': S(t, orn_v('Fing_Cymb', .5, 1.5), -11, p, .5); S(t + .13, orn_v('Fing_Cymb', .4, 1.7), -18, p, .5); S(t + .21, orn_v('Fing_Cymb', .3, 1.8), -23, p, .5)
        else: S(t, orn_v('metal_hit3', .4, .9), -12, p, .25); print('eşlenmemiş', s, pre, t)

    # ================= ÖZEL EFEKTLER =================
    S(.02, whoosh(.6, 200, 900, .8, .6), -8, -.4, .2); S(w('k1', 'boynun') - .35, whoosh(.55, 260, 1600, .9, .7), -7, .3, .2); kalp(a('k5') - 1.0); kalp(a('k5') - .3)
    S(a('g1') - .1, whoosh(.5, 2800, 300, 1, .3), -12, 0, .3); S(a('g1') + .05, kahkaha(2.9, 22), -13.5, -.25, .4); S(a('g1') + .1, kahkaha(2.8, 18, 1.3), -15, .4, .4); S(w('g2', 'senin') + .3, kahkaha(1.8, 14), -20, .3, .4)
    gicir(w('g5', 'demir') - .1, .9, -12, 0, 240)
    S(w('d5', 'en') - .4, whoosh(.9, 700, 3200, 1.2, .3), -11, .3, .2); S(70.8, orn_v('LogDrumHi_MedM_v3_rr1_Sum', .4, .8), -9, .5, .2); [S(a('d7') + .15 + k * .12, cel(m, 1.0), -18, .2, .4) for k, m in enumerate((86, 90, 93, 98))]
    gicir(w('y5', 'geriye') + .2, 1.5, -14, .2, 420); [S(w('y10', 'çığlık') - .1 + k * .08, squeak(700, 1200 - 90 * k, .16), -18, .2, .3) for k in range(2)]
    for k in range(7): S(a('y12') + .15 + k * .28, click(.012), -13, rng.random() - .5, .1); S(a('y12') + .17 + k * .28, orn_v('wood_click_mp', .08, 1.8), -16, rng.random() - .5, .1)
    S(w('y11', 'gidiyorsun') + .1, slam(.8, .3, .6), -9, -.5, .4)
    for q, p in ((w('u4', 'fır') - .1, -.3), (w('u8', 'yaka') - .5, -.3), (w('a6', 'fırlat') + .27, .2)): fisilti(q, 1200, 3600, .3, -15, p)
    S(w('u8', 'bırakıyorsun') + .1, orn_v('Fing_Cymb', .6, .8), -13, .2, .3); S(w('u8', 'bırakıyorsun') + .14, tick(2400), -10, .2, .2)
    fisilti(w('t4', 'yumruğunu') - .2, 250, 900, 1.0, -13); S(a('t5') + 1.2, gasp(.3), -17, .1, .15); S(a('t24') + .2, lp(noise(3.2), 160) * np.interp(tt(3.2), [0, .3, 1.2, 3.2], [0, 1, .5, 0]), 0, .3, .5); S(w('t24', 'gök') - .1, lp(noise(2.6), 220) * np.interp(tt(2.6), [0, .08, .6, 2.6], [0, 1, .5, 0]), 3, -.3, .5)
    S(a('t16') + .1, orn_v('brick_scrape2', 1.3, .7), -12, 0, .2); S(a('t16') + 1.3, orn_v('chain_grind', 1.0, .7), -15, 0, .2); S(a('n4') + 1.0, orn_v('guiro_short', .2, 1.5), -14, 0, .2); S(a('n4') + 1.05, whoosh(.7, 300, 1400, .9, .2), -9, 0, .2)
    S(w('n5', 'rüzgâr') - .1, ruzgar(3.0) * np.interp(tt(3.0), [0, .6, 2.4, 3], [0, 1, .8, 0]), -7, .3, .3); S(w('n5', 'oradan'), whoosh(1.0, 200, 1500, .8, .4), -5, 0, .3); S(w('n9', 'evinden') - 1.0, squeak(320, 240, .5), -20, -.2, .3)
    [gicir(a('n11') + .9 + k * .9, .7, -17, .2, 170) for k in range(3)]; S(a('n13') + .3, thud(80, .3, 14), -9, 0, .2); S(w('n14', 'dolduru') - .1, orn_v('bubbles2', .8, 1.0), -9, -.3, .2); S(w('n14', 'çatı') + 1.1, bp(noise(1.3), 900, 6000) * np.interp(tt(1.3), [0, .06, .4, 1.3], [0, 1, .6, 0]), -9, -.1, .3); S(w('n14', 'adamı') + .5, whoosh(.8, 500, 2200, 1, .5), -9, .2, .2); [S(w('n14', 'adamı') + 1.3 + k * .06, orn_v('LogDrumHi_MedM_v2_rr1_Sum', .3, .9 + .2 * rng.random()), -12 - k, .5, .3) for k in range(6)]
    for q in (a('n18') + .25, a('n18') + .8, w('n18', 'dumanın') + .7, w('n18', 'dumanın') + 1.6, w('a5', 'şimdi') + .2): S(q, squeak(620, 420, .16), -17, .1, .25); S(q + .18, squeak(560, 380, .14), -20, .1, .25)
    [kalp(q, 1) for q in np.arange(a('n21') + .2, a('n23') - .2, .92)]; kalp(a('n25')); kalp(a('n25') + .8, 2); S(b('n25') + .06, lp(noise(2.0), 900) * np.exp(-tt(2.0) * 3.5), -9, .1, .9); S(b('n25') + .06, thud(52, .7, 6, .5), -8, .1, .7)
    S(a('s1') + 5.5, orn_v('chain_grind', .3, 1), -22, 0, .2); S(w('a3', 'sert') + .45, slam(1.05, .5, .5), -3, -.2, .5); S(w('a3', 'sert') + .46, orn_v('metal_hit1', .6, .6), -8, -.2, .4); S(a('a3') + .1, kahkaha(2.2, 3, 1.1), -13, -.1, .3); S(a('a2') + 2.6, kahkaha(1.2, 5, 1.1), -18, .2, .3)
    S(a('a14') + .2, whoosh(2.0, 160, 700, .8, .8), -13, 0, .2); S(b('a15') - .1, whoosh(.52, 400, 3600, .9, .92), -6, .1, .2); S(w('a15', 'bunun') + .15, whoosh(.5, 200, 800, .9, .5), -9, 0, .2)
    tezahurat(a('f1') - .1, 3.4, -13); tezahurat(a('f3') + .4, 1.8, -16); tezahurat(a('f4') + .7, 2.2, -15); fisilti(a('f3') + .35, 700, 3000, .9, -10, .2); gicir(a('f2') + .3, 1.2, -20, 0, 300)
    S(w('f1', 'otuz'), pop(700), -17, .4, .1); bed(a('f7'), w('f7', 'dörd'), ray(w('f7', 'dörd') - a('f7')), -19, .2, .1); gicir(w('f7', 'dörd') + .2, 1.9, -11, -.2, 190); S(w('f7', 'dörd'), orn_v('metal_hit5', .8, .5), -9, -.3, .4)
    S(w('f9', 'gülüyor') - .9, kahkaha(1.5, 2, 1.1), -13, .3, .4); gicir(a('f11') + .4, 1.4, -15, 0, 150); d_ = a('f13') - a('f12') + .2; bed(a('f12') - .2, a('f13'), ray(d_, .5, 1.8), -14, .5, .1); [gicir(a('f12') + k * .5, .5, -17, -.4, 210 + 40 * k) for k in range(3)]; tezahurat(w('f12', 'rekorun') - .1, 4.0, -9); alkis(w('f12', 'rekorun') + .5, 3.4, -17)
    bed(w('f13', 'elli'), w('f14', 'burayı'), ray(w('f14', 'burayı') - w('f13', 'elli')), -24, .3, .2); S(w('f19', 'tek') + .2, thud(50, .6, 7), -8, 0, .3); [S(w('f19', 'yumruk') + k * .05, orn_v('ratchet2', .05, .7), -17, .1, .1) for k in range(4)]; S(w('f20', 'saniye'), orn_v('vibraslap1', 1.0, .8), -12, 0, .3); S(w('f20', 'saniye'), thud(52, .6, 7), -7, 0, .3)
    S(a('h3') + .15, gasp(.5), -9, .3, .3); gicir(a('h4') + .6, .5, -18, 0, 170); S(w('h4', 'bir') - .1, whoosh(.9, 180, 900, .9, .5), -7, -.3, .2); S(a('h5') + .1, whoosh(1.1, 220, 1000, .9, .5), -9, -.2, .2); S(a('h5') + .8, kalabalik(1.6, 1, 1.5) * np.interp(tt(1.6), [0, .2, 1.6], [0, 1, 0]), -13, 0, .4); S(b('h6') - .28, whoosh(.52, 280, 3400, .8, .94), -3, .3, .2)
    S(w('h7', 'tekini') + 1.0, orn_v('metal_hit3', .4, .7), -19, .3, .4); gicir(w('h8', 'baş') + .7, 2.2, -9, .1, 120); gicir(a('h9') + 1.0, 2.0, -9, 0, 95); S(a('h10') + .2, whoosh(.5, 500, 1400, 1, .5), -10, -.3, .2); S(a('h10') + .8, whoosh(.5, 500, 1400, 1, .5), -10, .3, .2); S(w('h11', 'tribünler') - .15, whoosh(.45, 900, 4200, 1, .4), -4, -.2, .2)
    ciglik(w('h11', 'tribünler') + .2, 4.0, -13); S(w('h11', 'tribünler'), kalabalik(5.5, 1, 1.5) * np.interp(tt(5.5), [0, .4, 3, 5.5], [0, 1, .7, 0]), -8, 0, .4); bed(w('h11', 'tribünler') + .4, a('h13'), nrm(lp(noise(a('h13') - w('h11', 'tribünler')), 200) * (.6 + .4 * np.sin(2 * PI * 9 * tt(a('h13') - w('h11', 'tribünler'))[:int(SR * (a('h13') - w('h11', 'tribünler')))]))), -17, .4, 1.0)
    S(a('h13') + .42, thud(76, .35, 12), -6, 0, .2); S(a('h13') + .45, gasp(.35), -11, 0, .15)
    q = w('h14', 'eğitimli')
    while q < a('h16') + .6: kalp(q, 1.5); q += .80
    bed(w('h14', 'eğitimli'), a('h16') + .4, nrm(np.sin(2 * PI * 3150 * tt(a('h16') + .4 - w('h14', 'eğitimli')))), -44, 1.5, .4); S(a('h16') + .5, whoosh(1.4, 160, 600, .8, .6), -9, 0, .2); gicir(a('h16') + .6, 1.2, -16, 0, 140)
    S(w('h19', 'podyum'), whoosh(.5, 400, 1500), -12, .3, .2); S(a('h20') + .05, whoosh(.6, 500, 1900), -10, .3, .2); S(a('h24') + .45, thud(110, .2, 24, 1.0), -8, .1, .2); fisilti(w('h24', 'kendi'), 900, 2600, 2.0, -12, .2)
    S(w('h27', 'yere') + .1, whoosh(1.6, 900, 260, 1, .5), -15, 0, .4); TK = a('h28') + .35; patla(TK, -3, -.2, 1.0); S(TK, whoosh(2.0, 300, 5200, .7, .15), -3, .2, .3); bed(TK, a('h29'), nrm(sweepf(noise(a('h29') - TK), np.geomspace(500, 2600, int(SR * (a('h29') - TK))), .9)), -11, .2, .02); fisilti(w('h28', 'fırlat') + .7, 3000, 700, .7, -7, -.3)
    S(a('h30') + .9, kaya(a('h30') + 1.0, 14, -4) or pop(60, .01), -60); [S(a('c1') + .4 + k * .98, bp(noise(.6), 300, 1900) * np.sin(PI * tt(.6) / .6), -17, -.1, .35) for k in range(7)]; [S(a('c1') + .9 + k * 1.3, breath(.5, 700, 1300, k % 2 == 0), -17, -.1, .3) for k in range(6)]; gicir(w('c2', 'kendi') + .8, .6, -17, -.3, 380)
    S(w('c3', 'aynı') - .1, orn_v('ratchet1', .2, 1.2), -9, -.1, .4)
    [S(wd('c5', 'gelene') + .28 + k * .22, orn_v('wood_click3_loud', .1, 1.6), -5, -.1, .5) for k in range(3)]; S(w('c6', 'saniyede'), whoosh(1.4, 700, 5200, 1.2, .3), -11, 0, .2); S(w('c6', 'kendi') - .4, orn_v('crash_hit_mp_loose', 1.2, .8), -15, 0, .3)
    S(b('c13') + .35, ruzgar(3.2) * np.interp(tt(3.2), [0, 1, 2.6, 3.2], [0, 1, .8, 0]), -17, 0, .3)
    for p, q in ((a('a1'), .1), (a('a10'), .4), (a('a11'), .4), (a('a12'), .4)): S(p + q, orn_v('wood_click_f', .1, 1.1), -14, -.5, .15)

    kaydet()

# ================= MÜZİK =================
TP = b('a15') + .42; T5 = a('t5'); T11 = w('t11', 'vuruyor') + .28; T6 = b('h6') + .22
M(0, timp(38, 1.4), -7, 0, .3); [M(0, brass(c, .4), -13, 0, .3) for c in (26, 38, 45, 51)]
muzik(.1, w('k1', 'boynun') + .1, 96, TEHDIT, ['nabiz', 'trem', 'ost'], -1, 2); muzik(a('k2') - .1, a('k5') - 1.0, 96, KAHR, ['pad', 'nabiz', 'ost', 'epik'], -3, 1.5); yuksel(a('k5') - 3.2, a('k5') - 1.0, -4)
m_tembel(a('g1') + .1, a('g3') - .05, g=-1); m_sinsi(a('g3'), a('g4'), bpm=132); m_tembel(a('g4'), b('g6') + .02, g=-1)
muzik(a('d1') - .1, a('d3') - .1, 104, TEHDIT, ['bas', 'ost', 'bras', 'davul'], -1); muzik(a('d3'), a('d5') - .1, 112, TEHDIT, ['bas', 'ost', 'davul'], -2); muzik(a('d5'), a('d7') - .05, 112, KAHR, ['bas', 'ost', 'davul', 'bras'], -3); muzik(a('d7'), a('y1') - .15, 92, TEHDIT, ['bas', 'bras', 'epik'], -1)
muzik(a('y1'), a('y5') - .05, 84, UZGUN, ['pad', 'nabiz'], -3); m_sinsi(w('y5', 'fakat'), a('y8') - .1, bpm=118); muzik(a('y8') - .05, a('y9') - .35, 100, TEHDIT, ['trem', 'nabiz'], 0, 3)
muzik(a('y11') - .1, b('y12') + .6, 80, KAHR, ['pad', 'ost', 'bas'], -4, -1, kes=False)
muzik(a('u1') - .3, a('t1') - .5, 76, SICAK, ['pad', 'arp', 'bas', 'ezgi:usta:cel', 'ezgi:usta:fagot'], -2, 0, kes=False)
muzik(a('t1') - .2, a('t4') - .1, 72, UZGUN, ['pad', 'arp'], -4); muzik(a('t4'), T5 - .45, 92, KAHR, ['pad', 'nabiz', 'ost', 'epik'], -3, 2); yuksel(T5 - 3.4, T5 - .45, -3)
muzik(a('t7') - .1, a('t10') - .1, 66, UZGUN, ['pad', 'ezgi:usta:harp'], -3); muzik(a('t10'), T11 - .5, 88, TEHDIT, ['trem', 'nabiz', 'ost'], -2, 2.5); yuksel(T11 - 3.6, T11 - .5, -2); darbe(T11, -1)
m_sinsi(a('t12') - .1, a('t14') - .15, bpm=126); muzik(a('t14') - .05, a('t20') - .1, 66, UZGUN, ['pad', 'nabiz'], -4); muzik(a('t20'), a('t22') - .2, 63, UZGUN, ['pad', 'ezgi:usta:harp'], -3, kes=False)
muzik(a('t22') - .1, a('t26') - .15, 84, TEHDIT, ['pad', 'bas', 'ost'], -3, 0); darbe(a('t27') - .15, -8); muzik(a('t27') - .1, a('n1') - .45, 84, TEHDIT, ['trem', 'nabiz'], -2, kes=False)
muzik(a('n1') - .3, a('n5') - .1, 80, TEHDIT, ['bas', 'ost', 'pad'], -4, -2); muzik(a('n5'), a('n6') - .1, 108, TEHDIT, ['trem', 'nabiz', 'epik'], -1, 2); muzik(a('n6') + .1, a('n9') - .1, 60, SICAK, ['pad', 'arp'], -6, -5)
muzik(a('n9'), a('n11') - .05, 76, SICAK, ['pad', 'arp', 'bas', 'ezgi:usta:fagot'], -3); m_sinsi(a('n11'), a('n12') - .05, bpm=120); TF = w('n12', 'fiske') + .32; muzik(a('n13') - .05, a('n17') - .1, 126, KAHR, ['bas', 'ost', 'davul', 'bras', 'ezgi:kahraman:fagot'], -2); m_zafer(b('n16') - .6) if a('n17') - b('n16') > 1.6 else None
muzik(w('n17', 'ama') - .1, a('n19') - .05, 96, TEHDIT, ['trem', 'nabiz'], -2, 1); muzik(a('n19'), a('n21') - .1, 70, SICAK, ['pad', 'koro', 'bas', 'ezgi:usta:yay'], -3, 0); muzik(a('n21'), a('n23') - .1, 78, TEHDIT, ['trem', 'pad'], -4, 2)
muzik(a('s1') + .3, a('s4') - .5, 60, UZGUN, ['pad', 'arp', 'ezgi:usta:harp'], -5, -3, kes=False); muzik(a('s4') + .2, a('s8') - .15, 60, UZGUN, ['pad', 'ezgi:usta:yay', 'arp'], -3, -1); muzik(a('s8'), a('s11') - .1, 76, TEHDIT, ['trem', 'nabiz', 'bas'], -3, 1.5); muzik(a('s11'), a('s13') - .1, 92, KAHR, ['nabiz', 'ost', 'trem'], -2, 2.5)
muzik(a('s14') - .3, a('s18') - .2, 60, UZGUN, ['pad', 'arp', 'ezgi:usta:cel'], -4, -3, kes=False); muzik(a('s18'), a('s20') - .1, 96, KAHR, ['pad', 'ost', 'epik', 'bas'], -4, 0); m_sinsi(a('s20'), a('s22') - .1, bpm=126); muzik(a('s22'), b('s23') + .1, 96, KAHR, ['ost', 'epik', 'bas', 'bras'], -3)
m_tembel(a('a1') - .05, w('a3', 'sert') + .35, g=-1); muzik(a('a4') - .2, a('a6') - .2, 63, UZGUN, ['pad', 'arp'], -4); muzik(a('a6'), a('a7') - .1, 80, SICAK, ['pad', 'arp', 'ezgi:usta:cel'], -3, kes=False); muzik(a('a7'), a('a8') - .15, 72, UZGUN, ['pad', 'nabiz'], -4); m_sinsi(a('a8'), a('a9') - .1, bpm=126)
muzik(a('a9'), a('a13') - .1, 104, KAHR, ['pad', 'ost', 'bas', 'epik', 'ezgi:kahraman:fagot'], -3, 1.5); muzik(a('a13'), a('a15') - .1, 72, SICAK, ['pad', 'arp', 'nabiz'], -4, -1); yuksel(a('a15') + .1, TP - .5, 0); darbe(TP, 2)
muzik(TP + .3, a('a18') - .3, 92, ZAFER, ['pad', 'koro', 'epik', 'bas', 'bras', 'ezgi:kahraman:boru'], -1, 0, kes=False); darbe(b('a19') + .12, -5)
muzik(a('f1') - .15, a('f5') - .1, 120, ZAFER, ['bas', 'ost', 'davul', 'bras', 'ezgi:kahraman:boru'], -3); muzik(a('f5'), a('f7') - .05, 100, TEHDIT, ['bas', 'ost', 'davul'], -3); muzik(a('f7'), w('f7', 'dörd'), 100, KAHR, ['epik', 'ost', 'bras'], -2); muzik(a('f8') - .1, a('f9') - .15, 80, KAHR, ['pad', 'koro', 'bas'], -4)
muzik(a('f9'), a('f11') - .1, 92, KAHR, ['pad', 'ost', 'nabiz', 'bas'], -4, 0); yuksel(a('f11') + 2.5, a('f12') - .45, -3); darbe(a('f12') - .15, 1); muzik(a('f12') + .3, a('f13') - .15, 104, ZAFER, ['pad', 'koro', 'epik', 'bras', 'bas', 'ezgi:kahraman:boru'], -1, 1)
muzik(a('f13'), a('f17') - .2, 72, SICAK, ['pad', 'arp', 'bas', 'ezgi:usta:yay', 'ezgi:usta:cel'], -3, 0, kes=False); muzik(a('f17'), a('f18') - .2, 66, UZGUN, ['pad', 'nabiz'], -4); muzik(a('f19') - .1, w('f19', 'hepsi') - .1, 84, TEHDIT, ['trem', 'nabiz'], -4, 2); m_sinsi(a('f20'), a('f21') - .1, bpm=120)
muzik(a('h1') - .1, a('h4') - .1, 66, UZGUN, ['pad', 'nabiz'], -4, 0); muzik(a('h4'), T6 - .75, 112, TEHDIT, ['trem', 'ost', 'epik', 'bras'], -3, 2); darbe(T6, 0)
muzik(a('h8') - .1, a('h9') - .1, 84, TEHDIT, ['pad', 'nabiz'], -4); m_sinsi(a('h9'), a('h10') - .25, bpm=120); muzik(a('h10') + .4, w('h11', 'tribünler') - .15, 104, KAHR, ['ost', 'epik', 'trem'], -3, 1.5); darbe(w('h11', 'tribünler') + .24, 0); muzik(w('h11', 'tribünler') + .9, a('h13') - .1, 132, KAHR, ['bas', 'ost', 'davul', 'bras'], -2)
muzik(a('h13') + .5, a('h16') - .1, 72, TEHDIT, ['pad', 'trem'], -4, 1); muzik(a('h16') + .1, a('h18') - .15, 88, KAHR, ['pad', 'nabiz', 'ost'], -4, 2); darbe(a('h18') + 0, -2); muzik(w('h18', 'sol') - .1, a('h19') - .15, 66, SICAK, ['pad', 'arp', 'koro', 'ezgi:usta:cel'], -3)
muzik(a('h19'), a('h22') - .15, 132, KAHR, ['bas', 'ost', 'davul', 'bras', 'epik'], -3, 0); muzik(a('h23') - .1, w('h24', 'kendi') - .45, 132, KAHR, ['bas', 'ost', 'davul', 'epik', 'bras'], -2, 1); darbe(w('h24', 'kendi') - .4, -2); muzik(w('h24', 'kendi') + .2, a('h26') - .1, 132, ZAFER, ['bas', 'ost', 'davul', 'pad'], -3); m_sinsi(a('h26'), a('h27') - .15, bpm=132)
muzik(a('h27'), a('h28') + .2, 60, UZGUN, ['pad', 'koro'], -5, 0); muzik(a('h28') + .35, a('h29') - .08, 152, ZAFER, ['bas', 'ost', 'davul', 'epik', 'bras', 'koro', 'ezgi:kahraman:boru'], 0, 2); darbe(a('h29') + .02, 1); darbe(a('h30') - .05, 2); muzik(w('h30', 'taşı') - .1, a('c1') - .1, 72, KAHR, ['pad', 'koro'], -4, kes=False)
muzik(a('c1') + .1, a('c4') - .1, 63, TEHDIT, ['pad', 'nabiz'], -5, -2); muzik(a('c4'), a('c5') - .1, 63, TEHDIT, ['trem', 'nabiz'], -3, 1); m_sinsi(a('c6'), a('c7') - .1, bpm=116); muzik(w('c7', 'her'), a('c8') - .1, 72, SICAK, ['pad', 'arp', 'ezgi:usta:cel'], -3, kes=False); muzik(a('c8') + .1, a('c10') - .3, 60, UZGUN, ['pad', 'ezgi:usta:yay'], -4, -2, kes=False)
muzik(a('c10') + .1, a('c12') - .3, 60, UZGUN, ['pad'], -6); muzik(b('c13') + .30, DUR + .5, 66, ['F', 'C', 'F', 'F'], ['pad', 'arp', 'koro', 'ezgi:usta:cel'], 0, 2, kes=False)
m_vah(b('g6') + .05)
kaydet()
