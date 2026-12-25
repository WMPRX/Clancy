# ARTHUR: 5 DAKİKA GEÇ sesleri. Çalıştır: python filmler/arthur/ses.py  -> ses/mix.wav
# Kural: her sesin ekranda görünen bir sebebi olsun; müzik espride ve çarpmada SERT sussun. Gerçek doku isteyen sesler efekt/*.mp3 (efekt_uret.py).
import json, os, subprocess, sys; BU = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(BU, '..', '..', 'araclar'))
from sesmotoru import *
SH = json.load(open(os.path.join(BU, 'cekimler.json'), encoding='utf8'))['planlar']  # çekim zamanları: render.mjs planlar çıktısı
def P(a): return next(s['a'] for s in SH if s['ad'].split(' ')[0] == a)
def PE(a): return next(s['b'] for s in SH if s['ad'].split(' ')[0] == a)
_e = {}
def ham(ad):
    if ad not in _e:
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(BU, 'efekt', ad + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float); _e[ad] = hp(x, 45)
    return _e[ad]
def E(ad, d=None, r=1.0, st=None, rel=.08, a=.003):  # tek vuruşluk efekt: baştaki sessizlik kırpılır
    x = ham(ad); p = np.abs(x).max(); i = int(st * SR) if st is not None else max(0, int(np.argmax(np.abs(x) > .12 * p)) - int(.004 * SR)); x = x[i:]; x = pitch(x, r) if r != 1 else x; x = x[:int(d * SR)] if d else x; return fade(nrm(x), a, min(rel, len(x) / SR * .45))
def lup(ad, d, r=1.0, lo=0, st=.3, son=.6):  # ortam döngüsü: 0,7 sn çapraz geçişle uzatılır
    x = ham(ad); x = pitch(x, r) if r != 1 else x; x = x[int(st * SR):len(x) - int(son * SR)]; x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * .12; x = lp(x, lo) if lo else x; g = int(.7 * SR); n = int(d * SR); o = np.zeros(n + len(x)); i = 0; w = np.ones(len(x)); w[:g] = np.sin(np.linspace(0, PI / 2, g)); w[-g:] = np.cos(np.linspace(0, PI / 2, g))
    while i < n: o[i:i + len(x)] += x * w; i += len(x) - g
    return o[:n]
def O(a, b, ad, g, fa=.25, fb=.25, **k): d = b - a; y = lup(ad, d, **k); amb.add(a, fade(np.clip(y, -1, 1), min(fa, d / 3), min(fb, d / 3)), g, 0, .12)  # g: -12 dB RMS'e göre
def ad(t, g=-17, pan=0, p=1.0): S(t, raw('Conga-HitN_v3_rr1_Sum', .09, .78 * p, rel=.05), g, pan, .12); S(t + .004, click_(.8 * p, 4), g - 6, pan, .1)  # tahta zeminde ayak
def adim(a, b, bt, g=-18, pan=0, pan1=None):
    i = 0
    while a + i * bt < b: u = i * bt / max(.01, b - a); ad(a + i * bt, g, pan + ((pan1 if pan1 is not None else pan) - pan) * u, 1 + .05 * (i % 2)); i += 1
def ting(t, n='A6', g=-15, pan=0): S(t, cel(nt(n), 1.0), g, pan, .35)
def damgala(t, g=-6): S(t - .10, whoosh(.11, 600, 1600), g - 12, 0, .05); S(t, slam(1.0, .5, .3), g, 0, .15); S(t, raw('wood_click_ff_2', .12, .7), g - 4, 0, .1)
def tabela(t, g=-15, f=520): S(t, pop(f), g, 0, .1); S(t + .03, raw('wood_click_mp', .1, 1.4), g - 4, 0, .1)
def parilti(t, g=-17, k=('D6', 'F#6', 'A6', 'D7')): [S(t + i * .06, cel(nt(n), .9), g - i, -.2 + .15 * i, .35) for i, n in enumerate(k)]
def carp(t, g=-5, p=1.0): S(t, thud(70 * p, .35, 13, .5), g, 0, .2); S(t, slam(.9 * p, .5, .3), g - 2, 0, .2)
W = wd; q = lambda l: (Q[l]['a'], Q[l]['b'])

# ================= BU FİLMİN MÜZİK KALIPLARI (Re merkezli; hepsi t1'de sert kesilir) =================
def kes(t1): stops.append((t1 - .03, t1 + .10))
def vals(t0, t1, bpm=156, g=0, ton=0):  # lüks yolculuk valsi: bas-çak-çak + arp/çelesta ezgi
    b = 60 / bpm; ar = [('D2', ('F#4', 'A4')), ('A1', ('F#4', 'A4')), ('A1', ('G4', 'Db5')), ('A1', ('G4', 'Db5')), ('G2', ('G4', 'B4')), ('D2', ('F#4', 'A4')), ('A1', ('G4', 'Db5')), ('D2', ('F#4', 'A4'))]
    ez = [[(0, 'F#5', 1), (1, 'A5', 1), (2, 'D6', 1)], [(0, 'Db6', 2), (2, 'B5', 1)], [(0, 'A5', 1), (1, 'G5', 1), (2, 'E5', 1)], [(0, 'G5', 2), (2, 'F#5', 1)], [(0, 'B5', 1), (1, 'D6', 1), (2, 'B5', 1)], [(0, 'A5', 2), (2, 'F#5', 1)], [(0, 'E5', 1), (1, 'F#5', 1), (2, 'G5', 1)], [(0, 'D5', 2.6)]]; k = 0
    while t0 + 3 * k * b < t1 - .1:
        T_ = t0 + 3 * k * b; n, c = ar[k % 8]; M(T_, bass(nt(n) + ton, .6), -9.5 + g, -.05, .10)
        for j in (1, 2): [M(T_ + j * b + .005 * i, pizz(nt(x) + ton, .3), -16 + g, .25 + .1 * i, .16) for i, x in enumerate(c)]
        for (p, m, l) in ez[k % 8]: M(T_ + p * b, harp(nt(m) + ton, .9), -13 + g, -.25, .25); M(T_ + p * b, cel(nt(m) + ton, .8), -20 + g, .2, .35)
        if k % 2 == 0: M(T_, bassoon(nt(c[0]) - 12 + ton, 2.6 * b), -19 + g, .15, .2)
        k += 1
    kes(t1)
def huzun(t0, t1, g=0, ton=0, sr=2.3):  # ağıt: re minör, arp + yumuşak yaylı
    ak = [('D2', 'D3', 'A3', 'F4'), ('Bb1', 'D3', 'F3', 'Bb3'), ('G2', 'D3', 'G3', 'Bb3'), ('A1', 'E3', 'A3', 'Db4')]; ez = ['F5', 'D5', 'Bb4', 'A4']; k = 0
    while t0 + k * sr < t1 - .2:
        T_ = t0 + k * sr; d = min(sr + .35, t1 - T_); c = ak[k % 4]; M(T_, bass(nt(c[0]) + ton, 1.0), -14 + g, 0, .2)
        for n in c[1:]: y = strs(nt(n) + ton, round(d, 3)); M(T_, y * np.interp(np.arange(len(y)) / SR, [0, .5, d - .3, d], [0, 1, .8, 0]), -23 + g, .1, .35)
        for i in range(6):
            tt_ = T_ + i * sr / 6
            if tt_ < t1 - .1: M(tt_, harp(nt((c[1:] + tuple(c[1:]))[i]) + ton + (12 if i > 2 else 0), 1.2), -17 + g, -.2 + .08 * i, .35)
        M(T_, cel(nt(ez[k % 4]) + ton, 1.4), -21 + g, .2, .45); k += 1
    kes(t1)
def gerilim(t0, t1, a=.62, z=.34, g=0):  # nabız sıklaşır, yaylı tırmanır
    t = t0; k = 0
    while t < t1 - .08: u = (t - t0) / (t1 - t0); M(t, timp(38 + (1 if k % 4 == 3 else 0), .6), -13 + g + 3 * u, 0, .2); M(t, bass(nt('D2' if k % 4 != 3 else 'Eb2'), .4), -12 + g, 0, .1); M(t + .5 * (a + (z - a) * u), pizz(nt(['A3', 'Bb3', 'A3', 'C4'][k % 4]) + int(5 * u), .2), -19 + g, .3, .15); t += a + (z - a) * u; k += 1
    d = 2.0; i = 0
    while t0 + i * d < t1 - .2:
        T_ = t0 + i * d; l = round(min(d + .3, t1 - T_), 3); u = i * d / (t1 - t0)
        for n, h in (('D3', -24), ('Eb3', -26), ('A3', -27)): y = strs(nt(n) + int(4 * u), l); M(T_, y * np.interp(np.arange(len(y)) / SR, [0, .3, l - .25, l], [0, 1, 1, .1]), h + g + 4 * u, 0, .25)
        i += 1
    kes(t1)
def tik(t0, t1, bpm=120, g=0, ez=1):  # saat gibi işleyen ostinato
    b = 60 / bpm; i = 0; m = ['D5', 'A4', 'F#5', 'A4', 'Eb5', 'Bb4', 'G5', 'Bb4']
    while t0 + i * b < t1 - .06:
        M(t0 + i * b, block(980 if i % 2 == 0 else 740, .07), -18 + g, .25 * (-1) ** i, .1)
        if ez: M(t0 + i * b, pizz(nt(m[i % 8]), .3), -15 + g, -.15, .15); (i % 4 == 0) and M(t0 + i * b, bass(nt('D2' if i % 8 == 0 else 'Eb2'), .5), -12 + g, 0, .1); (i % 8 == 6) and M(t0 + i * b, cel(nt('D6'), .8), -21 + g, .3, .3)
        i += 1
    kes(t1)
def ninni(t0, t1, bpm=92, g=0, ton=0):  # müzik kutusu ninnisi
    b = 60 / bpm; ez = ['A5', None, 'F#5', 'D5', None, 'F#5', 'G5', None, 'E5', 'D5', None, None, 'B5', None, 'A5', 'F#5', None, 'D5', 'E5', None, 'F#5', 'D5', None, None]; bs = ['D3', 'A3', 'F#4', 'D3', 'A3', 'F#4', 'G3', 'B3', 'E4', 'D3', 'A3', 'F#4', 'G3', 'B3', 'G4', 'D3', 'A3', 'F#4', 'A3', 'E4', 'G4', 'D3', 'A3', 'D4']; i = 0
    while t0 + i * b < t1 - .1:
        M(t0 + i * b, harp(nt(bs[i % 24]) + ton, 1.1), -18 + g, -.15, .3)
        if ez[i % 24]: M(t0 + i * b, cel(nt(ez[i % 24]) + ton, 1.3), -15.5 + g, .15, .4)
        i += 1
    kes(t1)
def horon(t0, t1, bpm=126, g=0, ton=0):  # liman havası: canlı, neşeli
    b = 60 / bpm; ez = ['D5', 'F#5', 'A5', 'F#5', 'G5', 'B5', 'A5', 'F#5', 'E5', 'G5', 'B5', 'G5', 'A5', 'F#5', 'E5', 'D5', 'F#5', 'A5', 'D6', 'A5', 'B5', 'D6', 'B5', 'A5', 'G5', 'E5', 'G5', 'A5', 'F#5', 'E5', 'D5', 'D5']; bs = ['D2', 'A2', 'G2', 'D2', 'E2', 'A2', 'A1', 'D2']; ch = [('F#4', 'A4'), ('F#4', 'A4'), ('G4', 'B4'), ('F#4', 'A4'), ('G4', 'B4'), ('G4', 'Db5'), ('G4', 'Db5'), ('F#4', 'A4')]; i = 0
    while t0 + i * b < t1 - .1:
        T_ = t0 + i * b; M(T_, bass(nt(bs[i % 8]) + ton, .35), -9.5 + g, 0, .08); M(T_, kick(), -14 + g, 0, .05); [M(T_ + b / 2, pizz(nt(c) + ton, .22), -16 + g, .3, .12) for c in ch[i % 8]]; M(T_ + b / 2, raw('tambourine_Down', .18, 1.1), -24 + g, -.3, .12)
        for j in range(2): n = nt(ez[(i * 2 + j) % 32]) + ton; (T_ + j * b / 2 < t1 - .06) and (M(T_ + j * b / 2, pizz(n, .25), -12.5 + g, -.25, .15), M(T_ + j * b / 2, xylo(n, .22), -20 + g, -.3, .2))
        if i % 4 == 0: M(T_, bassoon(nt('D3') + ton, 1.8 * b), -18 + g, .15, .15)
        i += 1
    kes(t1)
def vakur(t0, t1, g=0, sr=1.9):  # kurtarma gemisi: geniş bakır koral
    ak = [('D2', 'D3', 'A3', 'F#4'), ('G2', 'D3', 'B3', 'G4'), ('A1', 'E3', 'A3', 'Db4'), ('D2', 'D3', 'A3', 'D4')]; k = 0
    while t0 + k * sr < t1 - .2:
        T_ = t0 + k * sr; d = round(min(sr + .1, t1 - T_), 3)
        for n in ak[k % 4]: y = brass(nt(n), d); M(T_, y * np.interp(np.arange(len(y)) / SR, [0, .12, d, d + .2], [0, 1, .7, 0]), -17.5 + g, -.1, .35)
        M(T_, timp(38 if k % 4 != 2 else 33, 1.0), -14 + g, 0, .3); [M(T_ + i * sr / 4, harp(nt(ak[k % 4][1 + i % 3]) + 12, 1.0), -19 + g, .25, .35) for i in range(4)]; k += 1
    kes(t1)

# ================= 1. PERDE: hayatı boyunca geç =================
m_kanca(.02, W('k1', 'yetiş') - .02); S(.02, whoosh(.5, 400, 1800), -17, 0, .2)
m_tembel(3.36, P('k3b') + .20, bpm=92)                    # Arthur doğunca sus
a = P('k3b'); S(a + .20, pop(320), -7, -.1, .2); S(a + .20, burst(.5), -13, 0, .2); S(a + .34, E('bebek', 1.5), -8, -.1, .2); S(W('k3', 'önlük') + .1, whoosh(.3, 900, 1800), -21, .3, .1)
O(3.3, a, 'saatci', -40)
O(P('k4'), PE('k4'), 'deniz_gunduz', -36); m_sinsi(P('k4') + .05, W('k4', 'kaç') - .02, bpm=150); S(W('k4', 'kaç') - .28, E('servis', 1.7), -14, .3, .2); m_vah(W('k4', 'kaç') + .35)
tik(P('k5a') + .05, P('k5b') + .10, 126); damgala(P('k5b') + .13, -4)
vals(P('k6a') + .05, P('k6b') + .05, 150); adim(P('k6a') + .15, P('k6b') - .1, .48, -20, -.3); S(P('k6b') + .25, raw('flexatone1', .5, 1.1, rel=.2), -19, .2, .2); m_vah(W('k6', 'bile') + .28)
O(P('k6a'), PE('k6b'), 'tabak', -42) if 0 else None
z = W('e2', 'kopar') + .16; m_tembel(P('e1') + .06, z); S(z, twang(74, 62, .3), -8, .05, .1); S(z, raw('slapstick1', .15, 1.2), -13, .05, .1)
k = W('e2', 'dolanır'); m_sinsi(P('e2c') + .1, k + .15, bpm=160); S(k + .15, E('kedi', 1.0), -10, .1, .12); adim(P('e2c') + .1, k + .2, .34, -19)
f = W('e2', 'fır') + .02; m_sinsi(P('e2d') + .1, f, bpm=176); S(f - .03, twang(68, 54, .16), -8, 0, .05); S(f, pop(900), -5, 0, .15); S(f, raw('slapstick1', .12, 1.6), -9, 0, .08); [S(f + .18 + i * .13 * (1 - .12 * i), click_(1.8 - .1 * i), -15 - 2 * i, .15 * i, .25) for i in range(5)]
h = W('e3', 'artı'); ninni(P('e3a') + .05, h - .06, 118, g=1); S(P('e3a') + .1, raw('bell_tree_scrape1', 1.4, 1.0, rel=.4), -24, 0, .4); damgala(h, -5); ting(h + .30, 'D6', -13); m_vah(Q['e3']['b'] + .12)
# Titanic: gece
O(P('n1'), PE('n2b'), 'gece2', -25); huzun(P('n1') + .1, P('n2b') + .02, g=1); S(P('n1') + .5, E('duduk', 3.0, .92), -19, .2, .5)
gerilim(P('n2b') + .05, P('n2c'), .46, .30); O(P('n1') + 7.2, PE('n2b'), 'ciglik', -25, fa=1.5); O(P('n2b'), PE('n2b'), 'panik', -16); O(P('n2c'), PE('n2c'), 'panik', -26, lo=1500); m_tembel(P('n2c') + .06, W('n3', 'edecekti') - .02, bpm=94); O(P('n3'), PE('n3'), 'saatci', -36); S(W('n3', 'gerçi') + .1, slurp(.26), -12, .05, .05)
BA = Q['n3']['b'] + .14; m_kanca(BA, Q['l1']['a'] - .14); S(BA, crash(.5), -13, 0, .2); S(BA + .32, slam(1.1, .6, .4), -6, 0, .2)
# liman
O(P('l1'), PE('l2'), 'liman', -22); O(P('l5'), PE('l11b'), 'liman', -30); horon(P('l1') + .06, PE('l2') - .05, 122); S(P('l1') + 1.6, E('duduk', 3.4), -15, .3, .4); S(P('l2') + .3, whoosh(.3, 700, 1500), -19, 0, .1); parilti(P('l2') + .85, -19)
h = W('l4', 'kötü') - .15; O(P('l3'), h, 'saatci', -20); tik(P('l3') + .06, h, 112, g=-1); S(h, E('saatler', 3.2), -9, 0, .2); m_vah(Q['l4']['b'] + .12) if 0 else None
tik(P('l5') + .05, W('l5', '11:30') - .02, 118); S(W('l5', '11:30'), raw('agogoBell_mf1', .5, .9, rel=.2), -12, .3, .3)
m_tembel(P('l6') + .05, W('l6', '11:35') - .02, bpm=88); adim(P('l6') + .1, PE('l6'), .60, -18, -.4, 0); S(P('l6') + .50, raw('ratchet1', .12, 1.4), -13, .3, .2); ting(W('l6', '11:35') + .02, 'Eb6', -14)
b = W('l8', 'bırak'); S(P('l7') + .1, raw('chain_grind', 1.3, .9, rel=.3), -17, .2, .2); m_kovalama(P('l7') + .05, P('l9a') - .02, bpm=156); adim(P('l8') + .05, PE('l8') - .1, .19, -15, .1, .3); carp(b + .42, -11, 1.4); S(b, whoosh(.3, 800, 1800), -17, .1, .1)
m_tembel(P('l9a') + .1, W('l9', 'düğüm') - .02, bpm=84); S(P('l9b') + .15, boing(210, .4), -15, 0, .1); S(W('l9', 'düğüm') + .02, raw('guiro_short', .3, .9), -14, 0, .15)
m_sinsi(P('l10a') + .1, P('l10b'), bpm=150); S(P('l10a') + .5, squeak(420, 560, .16), -20, 0, .1); S(P('l10a') + 1.0, squeak(460, 620, .14), -21, 0, .1)
m_kovalama(P('l10b') + .02, P('l11a') - .02, bpm=148); S(P('l10b') + .05, E('taban', 2.9, 1.0, st=.1), -11, -.5, .15); adim(P('l10b') + 2.6, PE('l10c') - .1, .21, -9, -.1, .2); [S(P('l10b') + .2 + i * .42, raw('wood_click3_loud', .1, .8), -14 + .35 * i, -.4 + .05 * i, .15) for i in range(13)]
c = P('l11b') + W('l11', 'çarp') - P('l11b') + .05; m_bekleyis(P('l11b') - .5, c); carp(c, 0); S(c, E('omuz', .8, 1.05), 0, 0, .15); S(c, raw('slapstick2', .2, .8), -10, 0, .15); S(c + .02, burst(.6), -10, .1, .2); [S(c + .15 + i * .09, flap(.16, 14, 9), -20, -.4 + .14 * i, .15) for i in range(6)]

# ================= 2. PERDE: yanlış kart =================
O(P('s1a'), PE('s6'), 'liman', -31); r = W('s1', 'rüz') - .1; S(r, E('ruzgar', 2.6), -7, -.2, .2); m_bekleyis(r, P('s1b')); S(P('s1b') + .05, whoosh(.5, 1500, 400), -14, 0, .1); S(P('s1b') + .55, E('sicrama', 1.4, 1.5), -3, .1, .15); m_vah(P('s1b') + .92)
m_sinsi(P('s2') + .05, PE('s2') - .05, bpm=160); adim(P('s2') + .1, PE('s2'), .22, -17, .1, .5); S(P('s2') + .5, beast('g2', .35, 1.15), -19, .2, .1); S(P('s2') + 1.0, beast('g4', .35, 1.1), -19, .25, .1)
r = W('s3', 'birbirine'); tik(P('s3') + .06, r - .05, 128); [S(P('s3') + .15 + i * .13, flap(.15, 16, 9), -19 - i * .4, -.4 + .1 * i, .15) for i in range(8)]; S(P('s3') + .10, E('kagit', 1.7), -6, 0, .15); S(r - .2, whoosh(.6, 700, 2200), -14, 0, .2); [S(r - .1 + i * .10, flap(.16, 18, 10), -13, -.3 + .12 * i, .15) for i in range(6)]; parilti(r + .25, -15)
m_kovalama(P('s4') + .05, W('s5', 'gelen') + .02, bpm=150); S(P('s4') + .10, E('duduk', 1.6, 1.12), -14, .3, .3); S(W('s5', 'gelen') + .02, raw('slapstick1', .15, 1.4), -11, 0, .1)
m_bekleyis(P('s5b'), P('s5b') + .66); S(P('s5b') + .02, whoosh(.6, 500, 1700), -12, 0, .1); carp(P('s5b') + .66, -9, 1.3); carp(P('s5b') + 1.08, -5); m_zafer(P('s6') + .05); [S(P('s6') + .6 + i * .55, breath(.3, 700, 1500, i % 2 == 0), -17, 0, .05) for i in range(4)]
O(P('s7'), PE('s7'), 'pervane', -17); m_sinsi(P('s7') + .05, PE('s7') - .05, bpm=132)
g = W('s8', '2.'); parilti(g - .1, -13, ('D5', 'F#5', 'A5', 'D6', 'F#6', 'A6')); S(g - .1, raw('windchimes_fastAsc1', 1.6, 1.0, rel=.4), -20, 0, .35); vals(g + .35, PE('s8') - .05, 160)
O(P('s8'), PE('d3a'), 'deniz_gunduz', -31); d = W('d1', 'arkasını'); m_tembel(P('d1') + .08, d + .25, bpm=88); S(d - .05, squeak(700, 520, .12), -23, 0, .1); S(P('d2') + .02, E('duduk', 3.2, .95), -8, .2, .45); O(P('d2'), PE('d2'), 'deniz_gunduz', -23)
S(P('d3a') + .15, breath(.6, 1500, 600, False), -14, 0, .05); o = W('d3', 'omuz'); S(o, boing(180, .3), -19, 0, .1)
vals(P('d3b') + .05, W('d6', 'soğ') - .45, 164); adim(P('d3b') + .1, PE('d3b'), .5, -20, 0); S(P('d3c') + .15, raw('bell_tree_scrape1', 1.2, 1.1, rel=.4), -20, 0, .35)
O(P('d4'), PE('d4'), 'deniz_gunduz', -26); S(P('d5a') + .1, E('tabak', .8), -15, .1, .15); carp(P('d5b') + .42, -12, .8); S(P('d5b') + .42, whoosh(.4, 900, 300), -14, 0, .1); S(P('d5b') + .50, boing(120, .5), -17, 0, .1)
S(P('d6a') + .95, raw('spoons_fun', .3, 1.2), -20, .2, .15); y = W('d6', 'soğ') - .30; S(y, slurp(.40), -9, 0, .05); m_vah(Q['d6']['b'] + .10)

# ================= 3. PERDE: çarpışma =================
O(P('c1'), PE('c2'), 'gece2', -26); tik(P('c1') + .06, W('c1', '23:30') - .02, 96, g=-1); S(W('c1', '23:30'), raw('agogoBell_mf1', .6, .7, rel=.3), -16, .2, .4); O(P('c2'), PE('c8b'), 'pervane', -44, lo=260)
m_tembel(P('c2') + .08, W('c3', 'porselen') - .06, bpm=84); adim(P('c2') + .2, PE('c2'), .62, -20); ting(P('c3b') + .15, 'A6', -14); ting(P('c3b') + .22, 'D7', -16)
m_sinsi(P('c4') + .05, P('c5') - .03, bpm=138); S(W('c4', 'dedi') + .25, slurp(.34), -4, 0, .05)
g = P('c5'); S(g + .05, lp(noise(2.1), 90) * pts(2.1, (0, 0), (.3, 1), (.7, .8), (1, 0)), 1, 0, .1); S(g + .05, lp(ham('inleme')[int(1.6 * SR):int(3.8 * SR)] * pts(2.2, (0, 0), (.3, 1), (.8, .8), (1, 0)), 420), -7, 0, .2); [S(g + .5 + i * .075, raw('spoons_fun', .06, 1.5 + .1 * (i % 3)), -13 - abs(i - 8) * .5, .1 * (-1) ** i, .1) for i in range(16)]
z = W('c6', 'pantol') - .10 + .0; m_bekleyis(P('c6') + .05, z); S(z, E('cay2', 1.1), 2, 0, .08); S(z, E('cay', .9), -3, 0, .1); S(z, squelch(.3), -6, 0, .1); [S(z + .5 + i * .17, raw('bubbles', .05, 1.7 + .15 * (i % 3)), -13, .1 * (-1) ** i, .08) for i in range(4)]; S(z + .35, squeak(500, 900, .18), -15, 0, .1)
O(P('c7a'), PE('c7b'), 'gece2', -23); huzun(P('c7a') + .05, PE('c7b') - .05, g=1); [S(P('c7b') + .10 + i * .0, E('canlar', 2.4), -13, .2, .4) for i in range(1)]; tabela(P('c7a') + 1.6, -17)
m_tembel(P('c8a') + .08, P('c9a') - .02, bpm=80); [S(P('c8b') + .2 + i * .36, bp(noise(.22), 900, 4200) * np.hanning(int(.22 * SR)), -21, .1 * (-1) ** i, .05) for i in range(7)]
g = P('c9a'); S(g + .10, E('gicirti', 4.8, .92), -5, -.1, .35); S(g + .15, E('celik', max(2.6, PE('c9a') - g + .5), .88, a=.25, rel=.5), -7, .1, .35); S(g + .2, lp(noise(3.0), 110) * pts(3.0, (0, 0), (.2, 1), (.7, .8), (1, 0)), -7, 0, .1); S(P('c9b') + 1.4, raw('flexatone2', .4, 1.2, rel=.2), -20, 0, .15)
# bölmeler
O(P('b1'), PE('b1'), 'panik', -33, lo=1800); m_kovalama(P('b1') + .02, PE('b2') - .02, bpm=144); [(S(P('b1') + z, E('demir_kapi', 1.8, .86 + .06 * i), -2 - 1.2 * i, -.3 + .15 * i, .3), S(P('b1') + z + .16, E('surgu', .9, .9 + .05 * i), -4 - i, -.3 + .15 * i, .25)) for i, z in enumerate((.65, 1.1, 1.55, 2.0, 2.45))]; O(P('b2'), PE('b2'), 'panik', -19)
k = W('b3', 'ağır') - .02; m_tembel(P('b3') + .06, k - 1.0, bpm=92); m_bekleyis(k - .95, k); adim(P('b3') + .1, k - .5, .52, -17); S(k, E('demir_kapi', 2.4, .8), -1, 0, .4); carp(k, -3, .8)
z = W('b4', 'yüzüne') + .18; m_tembel(P('b4') + .1, z - .05, bpm=84); S(z, E('demir_kapi', 2.4, .9), -1, 0, .4); carp(z, -3, .9); S(W('b4', 'kapısını') + .5, squeak(300, 420, .3), -21, 0, .15)
v = W('b5', 'yavaşça'); m_sinsi(P('b5a') + .08, v - .05, bpm=126); [S(v + .17 + i * .70, E('tiktik', .5, 1.0), -4, .1, .25) for i in range(2)]; O(P('b5b'), PE('b5b'), 'inleme', -33); m_vah(Q['b5']['b'] + .14)

# ================= 4. PERDE: filika =================
O(P('f1'), PE('f3'), 'gece2', -30); [S(P('f1') + d, E('fisek', 3.4, 1 + .06 * i), -11 - 2 * i, -.2 + .3 * i, .4) for i, d in enumerate((.1, 1.25, 2.3))]; gerilim(P('f1') + .06, P('f2'), .60, .44)
O(P('f2'), PE('f2'), 'panik', -22); m_kovalama(P('f2') + .05, P('f3') - .02, bpm=136); O(P('f3'), PE('f3'), 'panik', -32)
p = W('f3', 'gerçekten'); m_bekleyis(P('f3') + .4, p); S(p, timp(33, 1.2), -7, 0, .3); S(p, raw('vibraslap1', .8, 1.0, rel=.3), -13, 0, .2); S(p + .1, gasp(.34), -13, 0, .1)
m_kovalama(P('f4') + .03, W('f5', 'önce') - .22, bpm=158); S(P('f4') + .05, E('basamak', min(2.9, PE('f4') - P('f4') - .1), 1.0), -9, 0, .15); adim(P('f4') + 2.6, PE('f4') - .05, .213, -9, -.1, .1); S(W('f5', 'önce') - .20, raw('slapstick2', .16, 1.1), -12, 0, .12)
O(P('f5'), PE('f8'), 'kalabalik', -26); huzun(W('f5', 'önce') + .3, P('f6'), g=-1); b = W('f6', 'birkaç'); [ting(b + i * .22, n, -11, .3 * i) for i, n in enumerate(('A5', 'D6'))]; vals(P('f6') + .06, W('f7', 'ki') - .02, 168)
S(W('f7', 'ki'), squeak(900, 500, .16), -17, 0, .1); e = W('f7', 'cebine'); [S(e + .05 + i * .16, bp(noise(.10), 700, 3000) * np.hanning(int(.10 * SR)), -18, 0, .05) for i in range(3)]
S(P('f8') + .12, pop(300), -8, .05, .15); ninni(P('f9') + .1, P('f11') - .05, 100); O(P('f9'), PE('f9'), 'saatci', -34); S(P('f10') + .5, raw('bubbles', .3, 1.4), -22, 0, .15) if 0 else None
m_kovalama(P('f12b') + .02, P('g2') - .03, bpm=150); adim(P('f12b') + 1.6, PE('f12b'), .21, -16, 0, -.4); adim(P('g1') + .05, W('g1', 'nefes') - .1, .22, -16, -.4, 0); [S(W('g1', 'nefes') + i * .36, breath(.26, 800, 1600, i % 2 == 0), -15, 0, .05) for i in range(4)]
O(P('f12a'), PE('g1'), 'kalabalik', -31); O(P('g2'), PE('g5'), 'gece2', -23); S(P('g2') + .15, E('halat', 1.6), -17, .2, .2)
c = W('g3', 'çöktü') + .05; carp(c, -10, .8); S(c + .1, breath(.7, 1300, 500, False), -15, 0, .08); huzun(P('g4') + .1, PE('g4') - .03, g=2); m_bekleyis(P('g5') + .1, PE('g5'))
O(P('g6'), P('g8a'), 'ciglik', -15); O(P('g8a'), PE('g8a'), 'ciglik', -21); [S(P('g6') + d, E('halat', l, h), g_, -.1, .2) for d, l, h, g_ in ((.35, 1.5, .85, -9), (4.0, .9, 1.1, -13), (7.1, 1.8, .74, -11), (11.2, 1.1, .95, -14))]; O(P('g6'), PE('g8a'), 'gece2', -26); gerilim(P('g6') + .04, P('g8a'), .52, .33, g=1); S(P('g6') + .05, twang(50, 43, .5), -10, .1, .3); huzun(P('g8a') + .06, P('g8b'), g=0); tabela(P('g8a') + .45, -14)
ninni(P('g8b') + .1, P('g9a') - .05, 104); ting(P('g8b') + 1.3, 'D6', -16)
O(P('g8b'), PE('g9b'), 'kalabalik', -29); m_kovalama(P('g9a') + .02, W('m2', 'itti') + .02, bpm=146); adim(P('g9a') + .05, P('g9a') + 1.7, .20, -15, -.6, 0); adim(P('g9b') + .1, PE('g9b'), .22, -16, 0, .5)

# ================= 5. PERDE: sandviç =================
O(P('m1'), W('m2', 'itti'), 'panik', -15); O(P('m1'), W('m2', 'itti'), 'kalabalik', -17); S(W('m2', 'itti') + .02, squeak(260, 380, .4), -17, .1, .15); carp(W('m2', 'itti') + .28, -10, 1.2); O(P('m2b'), PE('t4a'), 'inleme', -34); O(P('m2b'), PE('t9'), 'pervane', -46, lo=240)
vals(P('m2b') + .5, W('m5', 'midesi') - .08, 138, g=-1); parilti(P('m4') + .5, -17); ting(W('m4', 'kaşar'), 'F#6', -15); g = W('m5', 'midesi'); S(g, E('mide', 1.5), -5, 0, .1)
m_tembel(P('m6') + .08, W('m6', 'iki') - .30, bpm=90); S(W('m6', 'iki') - .2, raw('metal_hit9', .5, 1.6, rel=.3), -15, .2, .25); m_tembel(W('m6', 'iki') + .1, PE('m6') - .05, bpm=90)
O(P('m7a'), PE('m7a'), 'gece2', -22); O(P('m7a'), PE('m7a'), 'inleme', -21); gerilim(P('m7a') + .04, W('m7', 'kötü') - .02, .5, .32); damgala(W('m7', 'kötü') + .04, -4)
S(P('m8') + .10, E('ekmek', 1.7), -9, -.05, .08); m_zafer(Q['m8']['b'] + .05)
S(P('t1a') + .15, E('ekmek', 1.7, 1.05), -11, -.05, .08); m_tembel(P('t1a') + .05, P('t1b'), bpm=94); S(P('t1b') + .02, E('inleme', 3.8, .95, st=1.6), -7, 0, .3); S(P('t1b') + .3, E('tencere_raf', 1.7), -11, .2, .2)
y = W('t1', 'yerinden'); gerilim(P('t1b') + .3, y, .5, .3); S(P('t1c') + .3, E('tencere_raf', 1.5, .9), -12, .2, .2); S(y, raw('metal_hit7', .5, .8, rel=.3), -8, .2, .3); S(y + .05, whoosh(.9, 300, 1400), -11, .2, .1)
m_bekleyis(P('t2') + .02, W('t3', 'yere') - .04); [S(P('t2') + i * .30, whoosh(.32, 380 + 40 * i, 900 + 60 * i), -12, .3 - .1 * i, .1) for i in range(6)]
S(W('t3', 'yere'), flap(.4, 12, 6), -16, 0, .1); m_sinsi(W('t3', 'yere') + .25, W('t3', 'eğildi') - .05, bpm=120); S(W('t3', 'eğildi'), squeak(620, 420, .2), -18, 0, .1); s = P('t4a'); S(s + .1, whoosh(1.5, 260, 1300, 1.0, .5), -6, 0, .15); S(s + .4, E('ruzgar', 1.2, 1.4), -16, 0, .1)
SP = W('t4', 'saplandı') - .02; m_bekleyis(P('t4b'), SP); S(SP, E('tencere', 2.4), -5, .1, .3); carp(SP, -10, .9); KS = W('t4', 'kesti') + .02; S(SP + .30, E('fiskirma', KS - SP - .30, 1.0, st=.2, rel=.12), -9, .1, .2); S(KS, pop(210, .11), -5, .1, .15); S(KS + .02, raw('bubbles2', .35, .9), -15, .1, .15)
m_tembel(P('t5') + .25, W('t6', 'ısırık') - .05, bpm=78); S(W('t5', 'omuz'), boing(180, .3), -20, 0, .1); S(W('t6', 'ısırık'), E('isirik', 1.6), -4, 0, .06)
m_sinsi(P('t7a') + .06, W('t7', 'iki') - .03, bpm=130); parilti(W('t7', 'iki') + .02, -15); horon(W('t7', 'iki') + .35, P('t8') - .05, 116, g=-1); ting(P('t7b') + .7, 'D6', -14)
O(P('t8'), PE('t8'), 'panik', -23); m_kovalama(P('t8') + .02, W('t8', 'kapıp') + .5, bpm=152); [S(P('t8') + .5 + i * .33, whoosh(.2, 900, 2000), -17, -.5 + .16 * i, .1) for i in range(7)]
k = W('t9', 'kaldı'); m_tembel(P('t9') + .08, W('t9', 'en') - .02, bpm=92); [S(k - .4 + i * .45, squelch(.12), -19, 0, .08) for i in range(3)]; damgala(W('t9', 'en') + .02, -11); m_zafer(Q['t9']['b'] + .02)

# ================= 6. PERDE: son dakikalar =================
O(P('q1'), PE('q2'), 'gece2', -22); O(P('q1'), PE('q9b'), 'inleme', -26); gerilim(P('q1') + .05, P('q4'), .62, .40); S(P('q2') + .1, E('inleme', 5, .8, st=1.4), -10, 0, .4)
O(P('q3a'), PE('q3b'), 'panik', -35, lo=1400); [S(P('q3b') + .5 + i * .87, squeak(700, 400, .18), -19, 0, .1) for i in range(3)]; [ad(P('q3b') + i * .435, -14) for i in range(7)]; adim(P('q3a') + .1, PE('q3a'), .42, -16)
m_tembel(P('q4') + .08, W('q5', 'çevirdi') - .3, bpm=72); adim(P('q4') + .1, P('q4') + 1.9, .5, -17, -.2, 0); O(P('q4'), PE('q9b'), 'ugultu', -30); S(P('q5') + .1, raw('ratchet2', .3, .9), -9, .1, .15); S(P('q5') + .44, raw('metal_hit5', .2, .9, rel=.1), -14, .1, .15)
S(P('q6') + .60, thud(90, .2), -8, 0, .15); S(P('q6') + .62, click_(.6), -12, 0, .1)
S(P('q7') + .12, E('gerilme', 1.2), -4, 0, .15); O_ = W('q7', 'omuz') - .12 + .36; T_ = W('q7', 'tekme') - .10 + .34; carp(O_, -6, .8); S(O_, E('omuz', .9, .85), 1, 0, .2); S(T_, E('tekme', .9), 2, 0, .2); S(T_, raw('wood_click3_loud', .2, .9), -3, 0, .15); S(T_, burst(.4), -10, 0, .2); m_vah(W('q8', 'sıkış') + .55)
Q9 = P('q9b'); m_kovalama(P('q9a') + .03, Q9, bpm=164); S(P('q9a') + .08, E('kapi_zorlama', Q9 - P('q9a') - .12, 1.0, rel=.04), -5, 0, .15); [S(P('q9a') + d, E('omuz', .4, .9 + .1 * i), -7, 0, .15) for i, d in enumerate((.35, .95, 1.3)) if P('q9a') + d < Q9 - .1]; S(P('q9a') + .6, E('gerilme', min(1.3, Q9 - P('q9a') - .65), 1.15, rel=.04), -8, 0, .1); S(Q9 + .72, raw('vibraslap2', .9, 1.0, rel=.3), -8, .1, .2); ting(Q9 + .72, 'Eb6', -14)
g = W('q10', 'metal'); O(P('q10'), g + .2, 'ciglik', -11, lo=1300, fb=.5); O(P('q10'), PE('q10'), 'ugultu', -18, fb=.8); S(g - .15, E('kirilma', 5.2, .9), -3, 0, .45); S(g - .1, lp(E('yirtilma', max(2.4, PE('q10') - g + .6), .9, a=.05, rel=.7), 5200), -6, 0, .4); carp(Q['q10']['b'] + .12, -1, .55); S(g, lp(noise(2.2), 80) * pts(2.2, (0, 0), (.05, 1), (.4, .5), (1, 0)), -5, 0, .2)
O(P('q11'), PE('q12'), 'gece2', -24); huzun(P('q11') + .05, PE('q12') - .03, g=2, sr=2.1); O(P('q11'), PE('q11'), 'girdap', -19, lo=1600); O(P('q12'), PE('q12') + .06, 'girdap', -7, fa=.6, fb=.05); S(P('q12') + .2, E('suya', 4.6, .9), -6, -.1, .3); O(P('q12'), PE('q12'), 'ciglik', -20, lo=2200, fb=.05)
R = P('r1'); [carp(R + h, -8, 1.0) for h in (.18, .52, .86)]; a = W('r1', 'kırabildi'); S(a - .02, E('kapi_kirildi', 2.3), -1, 0, .25); carp(a + .39, -3, .8); O(R, PE('r2b'), 'gece2', -27, fa=1.6); S(W('r1', 'attı') + .2, breath(.5, 700, 1500), -16, 0, .05)
S(P('r2a') + .4, squeak(300, 360, .5), -26, -.3, .3); ting(W('r2', '5'), 'D6', -17)
O(P('r3'), PE('r5'), 'gece2', -24); huzun(P('r3') + .05, P('r4') - .03, g=1); S(P('r3') + .2, E('inleme', 4.5, .7, st=1.4), -11, 0, .45); m_sinsi(P('r4') + .1, W('r5', 'meşe') - .06, bpm=132); w = W('r5', 'meşe'); parilti(w, -12, ('D5', 'F#5', 'A5', 'D6', 'F#6', 'A6')); S(w, raw('windchimes_fastAsc1', 1.4, 1.0, rel=.4), -20, 0, .35)
su_ = P('r6b') + .22; m_kovalama(P('r6a') + .02, su_, bpm=160); S(P('r6a') + .9, E('kizak', su_ - P('r6a') - .9, 1.0), -7, 0, .12); S(su_, E('sicrama', 1.9), -2, 0, .2); S(su_ + .02, thud(60, .3), -9, 0, .1)
SO = W('r7', 'sönüp'); O(P('r7a'), P('r7b'), 'girdap', -21, lo=1500); O(P('r7a'), PE('z1'), 'deniz_gece', -23); gerilim(P('r7a') + .04, SO - .1, .56, .44, g=-2); S(SO, raw('bubbles4', .5, 1.0, rel=.2), -8, .3, .1); S(SO + .1, pop(180, .12), -9, .3, .15); m_vah(SO + .75)
e = W('r8', 'ama'); m_tembel(P('r8') + .1, PE('r8') - .05, bpm=76); [S(P('r8') + .3 + i * .31, raw('bubbles', .06, 2.0 + .2 * (i % 3)), -22, .2 * (-1) ** i, .1) for i in range(5)]
ninni(P('r9') + .1, P('r11a') - .05, 84, g=1); [S(P('r10') + 2.2 + i * 1.35, snore(.8), -17, 0, .06) for i in range(2)]; tabela(P('r10') + .35, -17); tik(P('r11a') + .02, PE('r11d') - .05, 132, ez=0, g=3); [(ting(P('r11' + c), n, -17), S(P('r11' + c), raw('ratchet1', .10, 1.3), -7, 0, .06), S(P('r11' + c) + .02, raw('wood_click_ff_2', .06, 1.7), -5, 0, .06)) for c, n in zip('abcd', ('D5', 'F5', 'A5', 'D6'))]

# ================= 7. PERDE: Carpathia, New York =================
S(P('z1') + .35, E('duduk', 3.6, 1.1), -9, .2, .45); vakur(P('z1') + .06, P('z3') - .02); O(P('z2a'), PE('z5'), 'deniz_gece', -26); S(P('z2a') + .05, E('kurek', 1.9), -13, 0, .12); [S(P('z2b') + .12 + i * .28, raw('wood_click_mp', .06, 1.7), -15, .1, .1) for i in range(4)]
damgala(W('z3', 'bitmişti') + .01, -4); r = W('z4', 'rüz'); S(r - .3, E('ruzgar', 2.6, .9), -13, -.2, .2); ninni(P('z4') + .1, PE('z4') - .05, 96); S(P('z5') + .1, E('kurek', 2.6), -11, -.2, .12); m_tembel(P('z5') + .08, W('z5', 'ki') - .02, bpm=86)
S(W('z5', 'ses') - .1, pop(420), -10, .4, .2); m_tembel(Q['z6']['b'] + .16, PE('v1b') - .05, bpm=96); O(P('z6'), PE('z6'), 'deniz_gece', -26); O(P('v1a'), PE('v6b'), 'deniz_gunduz', -31); [S(P('v1a') + .2 + i * .21, raw('bubbles', .05, 2.2), -22, .1, .1) for i in range(6)]
S(P('v1b') + .05, whoosh(.4, 500, 1400), -13, 0, .1); adim(P('v2') + .1, W('v2', 'yanına') + .3, .42, -17, .5, .1); S(W('v2', 'omzuna') + .05, thud(110, .15), -13, 0, .08); ninni(P('v2') + .1, W('v3', 'mucize') - .05, 88, ton=-2); huzun(W('v3', 'nere') - .1, P('v4') - .03, g=0)
y = W('v4', 'yudum'); S(y - .05, slurp(.42), -6, 0, .05); S(P('v5') + .15, raw('wood_click_mp', .06, 1.9), -11, 0, .1); tik(P('v5') + .1, W('v5', 'gülümsedi') - .02, 116, ez=0, g=2); ting(W('v5', 'gülümsedi') + .1, 'A6', -15)
er = W('v6', 'erken'); ting(er, 'D6', -12); ting(er + .1, 'A6', -14); S(P('v6b') + .5, slurp(.24), -8, -.1, .05)
S(P('y1') + .5, E('duduk', 3.4), -9, -.2, .45); O(P('y1'), PE('y1'), 'deniz_gunduz', -24); horon(P('y1') + .06, P('y3') - .05, 128); O(P('y2'), PE('y2'), 'kavusma', -17); [ting(P('y2') + .7 + i * .45, n, -18, -.4 + .2 * i) for i, n in enumerate(('A5', 'B5', 'D6', 'F#6', 'A6'))]
O(P('y3'), PE('y4'), 'liman', -25, fb=1.2); m_tembel(P('y3') + .08, PE('y3') - .05, bpm=112, ton=2); h = W('y3', 'heyecanla'); [ad(h + i * .393, -16) for i in range(5)]; adim(P('y4') + .1, PE('y4'), .30, -18, .2, .6); m_sinsi(P('y4') + .1, PE('y4') - .05, bpm=116); S(P('y4') + 1.3, raw('chain_grind', .5, 1.0, rel=.2), -20, .2, .2)
O(P('y5'), PE('y6'), 'deniz_gunduz', -27); S(P('y5') + .2, E('ruzgar', 2.2, .8), -20, 0, .2); u = W('y6', 'unut'); parilti(u + .55, -14); m_bekleyis(P('y6') + .1, u)
KA, KB = P('kapanış'), SH[-1]['a']; m_tembel(KA + .05, DUR - .55, bpm=100); O(KA, DUR, 'deniz_gunduz', -27); S(KA + .72, E('duduk', 1.5, .95, rel=.5), -13, .2, .35); S(KA + .78, squeak(520, 860, .16), -16, 0, .1); S(KB + .30, raw('wood_click_mp', .06, 1.9), -6, 0, .08); [S(KB + .55 + i * .25, click_(1.7 if i % 2 else 1.35, 4), -9, 0, .05) for i in range(6)]; S(DUR - .60, breath(.4, 1400, 600, False), -15, 0, .05) if 0 else None; m_son(DUR - .42)
# "Arthur'un midesi": ilk okumada kelime bölünüyordu; Astra'nın seçtiği yeni okuma aynı yere konur (kelime zamanları değişmez)
def _yama(ad, t, a, b):
    from scipy.io import wavfile as wf; p = os.path.join(BU, 'ses', 'vo_anlatici.wav'); sr, v = wf.read(p); v = v.copy(); tip = v.dtype
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(BU, ad), '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True, check=True).stdout, np.float32)
    v[int(a * sr):int(b * sr)] = 0; i = int(t * sr); v[i:i + len(x)] = x if tip.kind == 'f' else (x * 32767).astype(tip); wf.write(p, sr, v)
_yama('duzeltme_m5.flac', 320.665, 320.5, 322.95)
# Satır sonunda sesi düşen kelimeler, üstlerine gelen efektin altında kalmasın
GUC = [(202.43, 2.0), (238.18, 2.0), (268.72, 2.0), (273.47, 2.8), (304.46, 2.0), (352.37, 5.0), (410.64, 2.8)]
def _son(t): return next(w['b'] for w in D['words'] if abs(w['a'] - t) < .02)
bitir(efekt_db=2.5, kelime_fark=4.0, soz_guc=[(t, max(_son(t), t + .10), g) for t, g in GUC])
