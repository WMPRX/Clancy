# Uzun film miksi: sahne sahne, 4 işlemle.  python filmler/butun-diller/ses.py            (tümü)   |  ... ses.py parca 3   (tek sahne)
import os, sys, glob, json, subprocess, zlib; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from concurrent.futures import ProcessPoolExecutor
import sesmotoru as sm; from sesmotoru import *
SES = os.path.join(FILM, 'ses'); GEC = os.path.join(SES, 'gecici'); os.makedirs(GEC, exist_ok=True)
A = lambda l: Q[l]['a']; B = lambda l: Q[l]['b']
def w(l, s, n=0):
    i = ids.index(l); r = [x['a'] for x in D['words'] if x['l'] == i and x['w'].replace('I', 'ı').replace('İ', 'i').lower().startswith(s)]
    if not r: print('EKSİK', l, s); return A(l)
    return r[min(n, len(r) - 1)]
KES = [0, A('t1'), A('d1'), A('o1'), A('k1'), A('c1'), A('g1'), A('m1'), A('s1'), A('y1'), A('b1'), A('f1'), A('z1'), A('i1'), A('r1'), A('v1'), A('n1'), A('p1'), A('j1'), A('e1'), DUR]
KES = [0] + [k - .06 for k in KES[1:-1]] + [DUR]; AD = 'u t d o k c g m s y b f z i r v n p j e'.split(); ORT = dict(zip(AD, ['a_ucak', 'a_araba', 'a_sinif', 'a_koridor', None, 'a_lokanta', 'a_oda', 'a_pazar', 'a_stad', 'a_metro', None, None, None, 'a_avm', 'a_muze', 'a_oda', 'a_koridor', None, 'a_studyo', 'a_ucak']))
_fx = {}
def fx(n, d=None, r=1.0, rel=.08):
    if n not in _fx:
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SES, 'fx', n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(float); e = np.abs(x); i = 0 if n.startswith('a_') else max(0, int(np.argmax(e > .06 * e.max())) - 240); x = x[i:]; _fx[n] = x / (np.percentile(np.abs(x), 99.7) + 1e-9)
    y = _fx[n]; y = pitch(y, r) if r != 1 else y; y = y[:int(d * SR)] if d else y; return fade(np.clip(y, -1.3, 1.3), .002, min(rel, len(y) / SR / 2))
class Yol:  # yalnız bu sahnenin tamponu; zamanlar filmin mutlak zamanı
    def __init__(s, a, b): s.a = a; s.n = int((b - a + 4) * SR); s.x = np.zeros((s.n, 2)); s.send = np.zeros((s.n, 2))
    def add(s, t, y, g=0.0, pan=0.0, rev=.15):
        i = int(round((t - s.a) * SR))
        if i < 0 or i >= s.n: return
        y = y[:s.n - i]; p = (pan + 1) * PI / 4; st = np.stack([y * np.cos(p), y * np.sin(p)], 1) * db(g) * 1.2; s.x[i:i + len(y)] += st; s.send[i:i + len(y)] += st * rev
    def out(s, ir): return s.x + np.stack([sg.fftconvolve(s.send[:, c], ir[:, c])[:s.n] for c in (0, 1)], 1)
# ---- filme özel müzik
def kare(m, d): return fade(lp(np.sign(np.sin(2 * PI * m2f(m) * tt(d))) * .5, 3800), .002, .03)
def tema(t0, t1, bpm, ak, ez, ins, ton=0, g=0, davul=1, uz=8, sw=.5, bas_=bass):
    b = 60 / bpm; i = 0
    while t0 + i * b < t1 - .08:
        n, ch = ak[(i // 2) % len(ak)]; tb = t0 + i * b; M(tb, bas_(nt(n) + ton + (7 if i % 2 else 0), min(.5, b)), -9 + g, 0, .06)
        for j, c in enumerate(ch): M(tb + sw * b + j * .006, pizz(nt(c) + ton, .26), -15.5 + g, .25 + .1 * j, .14)
        if davul: M(tb, kick() if i % 2 == 0 else snare(), (-13 if i % 2 == 0 else -21) + g, 0, .06); M(tb + sw * b, shaker(), -21 + g, -.4, .08)
        i += 1
    for k in range(int((t1 - t0) / b / uz) + 1):
        for p, n, l in ez:
            q = t0 + (p + k * uz) * b
            if q < t1 - .1: M(q, ins(nt(n) + ton, round(l * b, 3)), -14 + g, -.15, .18)
    stops.append((t1 - .03, t1 + .04))
MJ = [('C2', ('E4', 'G4', 'C5')), ('A1', ('E4', 'A4', 'C5')), ('F2', ('F4', 'A4', 'C5')), ('G2', ('F4', 'G4', 'B4'))]
EZ1 = [(0, 'E5', .5), (.5, 'G5', .5), (1, 'C6', .9), (2, 'B5', .5), (2.5, 'A5', .5), (3, 'E5', .9), (4, 'F5', .5), (4.5, 'A5', .5), (5, 'C6', .5), (5.5, 'A5', .5), (6, 'G5', .5), (6.5, 'F5', .5), (7, 'D5', .9)]
EZ2 = [(0, 'G4', .9), (1, 'E4', .4), (1.5, 'G4', .4), (2, 'A4', .9), (3, 'C5', .9), (4, 'A4', .5), (4.5, 'F4', .4), (5, 'A4', .9), (6, 'B4', .5), (6.5, 'A4', .4), (7, 'G4', .9)]
def m_gunes(a, b, ton=0, bpm=126, g=0): tema(a, b, bpm, MJ, EZ1, xylo, ton, g - 1)
def m_yuru(a, b, ton=0, bpm=108, g=0): tema(a, b, bpm, MJ, EZ2, lambda m, d: bassoon(m - 12, d), ton, g, sw=.6)
CN = [('D2', ('F#4', 'A4', 'D5')), ('B1', ('F#4', 'B4', 'D5')), ('G2', ('G4', 'B4', 'D5')), ('A1', ('E4', 'A4', 'B4'))]; EC = [(0, 'D6', .5), (.5, 'B5', .5), (1, 'A5', .5), (1.5, 'F#5', .5), (2, 'E5', .5), (2.5, 'F#5', .5), (3, 'A5', .9), (4, 'B5', .5), (4.5, 'A5', .5), (5, 'F#5', .5), (5.5, 'E5', .5), (6, 'D5', .5), (6.5, 'E5', .5), (7, 'A5', .9)]
def m_cin(a, b, bpm=132): tema(a, b, bpm, CN, EC, lambda m, d: pizz(m, d) if m % 2 else xylo(m, d), 0, -.5)
def m_oyun(a, b, bpm=150): tema(a, b, bpm, [('D2', ('D4', 'F4', 'A4')), ('D2', ('D4', 'F4', 'A4')), ('Bb1', ('D4', 'F4', 'Bb4')), ('C2', ('E4', 'G4', 'C5'))], [(i * .5, n, .45) for i, n in enumerate('D5 A4 F5 A4 D5 E5 F5 G5 Bb4 D5 F5 D5 C5 E5 G5 E5'.split())], lambda m, d: kare(m, d) * .5, 0, 0)
def m_sov(a, b, bpm=138):
    tema(a, b, bpm, [('F2', ('F4', 'A4', 'C5')), ('D2', ('F4', 'A4', 'D5')), ('Bb1', ('F4', 'Bb4', 'D5')), ('C2', ('E4', 'G4', 'C5'))], EZ1, xylo, 5, 0); q = 60 / bpm; i = 0
    while a + i * q < b - .2: [M(a + i * q, brass(nt(c), .16), -18, .2, .2) for c in ('F3', 'A3', 'C4')] if i % 8 in (0, 3) else None; i += 1
def m_vals(a, b, ton=0, bpm=138, g=0):  # yumuşak arp valsi: Anna
    q = 60 / bpm; i = 0; ch = [('C3', 'E4', 'G4'), ('A2', 'E4', 'A4'), ('F2', 'F4', 'A4'), ('G2', 'F4', 'B4')]; ez = ['E5', 'G5', 'C6', 'B5', 'C6', 'A5', 'F5', 'D5']
    while a + i * q < b - .1:
        c = ch[(i // 3) % 4]; k = i % 3; M(a + i * q, harp(nt(c[k]) + ton, .9), -12 + g - 2 * (k > 0), -.2 + .2 * k, .3)
        if k == 0: M(a + i * q, cel(nt(ez[(i // 3) % 8]) + ton, 1.0), -17 + g, .2, .4)
        i += 1
    stops.append((b - .03, b + .04))
def m_gece(a, b, ton=0, bpm=80, g=0): m_vals(a, b, ton - 3, bpm * 1.3, g - 1)
def m_vur(t): [M(t, brass(nt(n), .22), -13, 0, .2) for n in ('D3', 'A3', 'D4')]; M(t, timp(38, .5), -9, 0, .15)
def muzik(ad):
    s, y, t, g = m_sinsi, m_yuru, m_tembel, m_gunes
    if ad == 'u': m_kanca(.05, B('u2') + .2); s(A('u3'), A('u4') - .1); t(A('u5'), A('u7') - .1, bpm=96); m_vah(B('u7') + .1); y(A('u8') + 1.6, A('u10')); s(A('u10'), A('u12') + .6); m_vah(B('u15') + .02); g(A('u16'), A('u17') + .2); m_bekleyis(A('u17') + 2.5, A('u18') - .2); s(A('u18'), A('u20')); y(A('u20'), A('u23') - .1, 2); m_vah(B('u23') + .05)
    if ad == 't': g(A('t1'), A('t3') - .1, 2, 134); s(A('t3') + .4, A('t4') + .5); y(A('t5'), w('t7', 'yine') - .1, 0, 118); m_vah(B('t7') - .7); s(A('t8'), A('t9') - .1); m_kovalama(A('t10'), B('t10') + .1); g(A('t11'), A('t13') - .1, 0, 120); m_vah(B('t13') + .05)
    if ad == 'd': y(A('d1'), A('d3') + .3, 3); g(A('d3') + .4, A('d5') - .1, 3, 132); m_zafer(w('d7', 'tam') - .1); s(A('d8'), A('d9')); m_vah(B('d10') + .05)
    if ad == 'o': m_vur(A('o1')); s(A('o1') + .7, A('o3') - .05); y(A('o4') + .6, A('o8') - .1, 0, 116); m_vah(B('o10')); t(A('o11'), A('o13') - .1, 2, 100); g(A('o14'), A('o15') - .05, 2, 130); m_vals(A('o15'), B('o17') + .2, 0, 150)
    if ad == 'k': g(A('k1'), w('k1', 'oyun') - .1, 4, 126); m_vur(w('k1', 'oyun') + .1); m_vals(A('k2'), A('k3') - .1, 2); s(A('k4'), A('k5') - .05); m_vah(B('k7') - .3); y(A('k8'), A('k9') - .05, 2, 118); s(A('k10'), A('k11') - .1); m_vals(A('k12'), A('k13'), 4); m_bekleyis(A('k13'), w('k13', 'yaslayıp') - .1); m_vur(w('k13', 'yaslayıp')); t(A('k14'), A('k15') - .05, 3, 100); m_vals(A('k16'), w('k17', 'ama') - .05, 4, 156); m_vah(B('k18') + .1)
    if ad == 'c': m_cin(A('c1'), A('c3') + .2); m_bekleyis(A('c3') + .3, w('c3', 'üç') - .05); m_vur(w('c3', 'üç')); s(A('c4'), A('c5') - .1); m_cin(A('c7'), A('c8') - .05, 150); s(A('c8'), A('c9') - .1); m_bekleyis(B('c9') + .05, A('c10') + 1.0); m_patlama(A('c11') - .4)
    if ad == 'g': m_oyun(A('g1'), w('g3', 'koca') - .1); m_oyun(A('g4'), A('g7'), 140); m_oyun(A('g10'), w('g10', 'maçı') - .05, 172); m_zafer(w('g10', 'maçı')); s(A('g11'), A('g14') - .1); m_patlama(A('g15') - .05, 0, .3); t(w('g16', 'dizi') - .2, B('g16') + .1, 2, 110)
    if ad == 'm': g(A('m1'), A('m3') + 1.8, 5, 134); s(w('m3', 'satıcı'), A('m4') - .05); y(A('m5'), A('m7') - .1, 5, 116); g(A('m8') + .3, w('m9', 'ama') - .1, 5, 140); m_bekleyis(w('m9', 'ama'), A('m11') - .05); m_vur(A('m11') + .1)
    if ad == 's': t(A('s1'), w('s2', 'ragbi'), 0, 104); m_kovalama(w('s2', 'takımı') - .3, A('s4') - .05); m_zafer(w('s5', 'arka')); s(A('s6'), w('s6', 'vuruyor') - .1); m_vah(A('s7')); m_bekleyis(A('s9'), A('s12') - .05); m_kovalama(A('s13') - .03, w('s13', 'stat') - .05, 0, 176); m_zafer(w('s13', 'stat')); t(A('s14'), A('s15') - .1, 0, 92); m_vah(B('s15') + .05)
    if ad == 'y': g(A('y1'), A('y2') - .1, 3, 128); y(A('y3'), w('y4', 'profilini') - .1, 3, 118); m_zafer(w('y4', 'profilini')); g(A('y6') + .4, w('y7', 'değil') - .05, 3, 138); m_vah(w('y7', 'değil') + .1); t(A('y8'), B('y8') + .1, 3, 110)
    if ad == 'b': y(A('b1'), A('b4') - .1, 5, 104); s(A('b5'), A('b6') - .1); m_kovalama(A('b7'), w('b7', 'jules') - .05, 3); t(A('b8'), w('b8', 'fark') - .05, 3, 120); s(w('b8', 'fark'), A('b10') - .05); s(A('b11'), A('b12') - .05); m_vah(B('b14') + .02)
    if ad == 'f': y(A('f1'), A('f2') - .1, 0, 112); s(A('f2'), A('f3') - .1); m_bekleyis(A('f3'), A('f4') - .1); m_patlama(A('f3') + .1); g(A('f5') + .4, A('f7') - .1, 0, 132); m_bekleyis(A('f8'), A('f9') - .1); m_zafer(A('f10'))
    if ad == 'z': m_bekleyis(A('z1'), A('z2')); m_patlama(A('z2') + .1); m_bekleyis(A('z2') + 1.6, w('z3', 'senin') - .1); y(A('z5'), A('z6') - .1, 1, 120); m_patlama(A('z6') + .1); m_vah(B('z8') - .2)
    if ad == 'i': t(A('i1'), A('i2') - .1, 5, 104); m_vals(A('i2'), w('i3', 'pembe') - .1, 0, 132); m_vah(A('i4') + .2); y(A('i7'), A('i8') + .2, 0, 120); m_kovalama(A('i8') + .3, w('i8', 'şapkasına') - .1, 2); m_vals(w('i8', 'kız') - .1, w('i10', 'yine') - .05, 0, 144); m_vals(w('i10', 'yine'), w('i11', 'jeton') - .05, 2, 156); m_zafer(w('i11', 'jeton'))
    if ad == 'r': y(A('r1'), A('r2') - .05, -2, 108); m_vals(A('r2'), w('r2', 'lahde') - .05, 0, 150); t(A('r3'), A('r5'), 0, 92); s(A('r5'), A('r7') - .1); t(A('r8') + .2, A('r9') - .05, 0, 110); s(A('r9'), A('r11') - .1); m_bekleyis(A('r13'), A('r14') - .1); g(A('r15') + .3, A('r16') + 3.4, 0, 142); m_kovalama(w('r16', 'sana'), A('r17') - .1, 0, 170)
    if ad == 'v': g(A('v1'), A('v2') - .1, 1, 140); s(A('v3'), B('v4') + .1); m_oyun(A('v5'), A('v6') - .1, 132); y(A('v7') + .2, A('v8') - .1, 1, 118); g(A('v8'), A('v10') - .05, 1, 144); t(A('v11'), A('v12') - .05, 1, 112); y(A('v12'), w('v12', 'kütük') - .05, 3, 120); y(A('v13'), w('v13', 'kancaların') - .1, 3, 104); g(A('v14'), A('v15') - .1, 3, 138); m_vah(B('v16') - .2); m_vals(A('v17') + .2, A('v18'), 0, 150); s(A('v18'), B('v18'))
    if ad == 'n': g(A('n1'), A('n2') - .05, 0, 118, -1); s(A('n2'), A('n3') - .1); s(A('n4'), w('n5', 'sesi') - .05); m_gece(A('n8') + .2, A('n9') - .1, 0, 74); y(A('n9'), w('n9', 'taklit') - .1, 3, 116); t(A('n10'), w('n10', 'öyle') - .1, 0, 96); m_gece(A('n11'), A('n13') - .1, 2); m_gece(A('n14'), A('n17'), 2); m_gece(A('n17') + .3, A('n20') - .1, 0, 70)
    if ad == 'p': m_vals(A('p1'), A('p3') + 1.0, 0, 132); m_vals(A('p5'), A('p8') - .1, 2, 144); m_vals(B('p8') + .1, w('p10', 'ah') - .1, 4, 156); m_zafer(w('p11', 'evet')); m_vals(A('p12'), B('p12') + .4, 4, 150)
    if ad == 'j': m_kanca(A('j1'), A('j2'), 2); m_sov(A('j2') + 1.6, A('j4') - .1); m_sov(A('j4') + .5, A('j5') - .1, 150); m_bekleyis(A('j6'), w('j7', 'içinde') - .05); g(A('j8'), B('j8') + .1, 2, 134); s(A('j9'), A('j11')); m_bekleyis(A('j11'), A('j12') - .1); s(A('j13'), A('j14') - .05); m_vur(A('j16') + .5); m_bekleyis(A('j18') - .1, A('j19') - .8); m_zafer(A('j20') + 2.0); g(A('j21') + .3, A('j22'), 4, 150); m_vah(A('j22') + .2); t(w('j22', 'içlerinden') - .2, w('j22', 'mikrofonunu') - .05, 2, 118)
    if ad == 'e': g(A('e1'), A('e3') - .05, 0, 122); y(A('e3'), A('e4') - .1, 0, 116); m_gece(A('e4'), A('e6') - .1, 0, 72); s(A('e7'), A('e8') - .1); m_bekleyis(A('e10'), B('e10') + .1); m_patlama(B('e10') + .05, 0, .28); s(A('e12') + 1.6, A('e14') - .15); t(A('e16') + 2.5, A('e18'), 2, 104); m_bekleyis(A('e18'), A('e19') - .1); s(A('e20'), A('e21') - .1); y(A('e22') + .1, DUR - 1.7, 0, 124); m_son(DUR - 1.55)
# ---- görünür olayların elle konmuş sesleri: (an, ses, dB, pan, süre)
def E_():
    J = A('j19') - .75; L = [(2.75, 'anons', -14, .2), (w('u6', 'hostes'), 'tabak', -20, -.2), (A('u9') + .4, 'dok', -11, .1, 2.4), (A('u10') + .1, 'dok', -9, .1, 2.8), (A('u16') + 2.2, 'kahkaha2', -22, 0, 2), (A('u22') + .4, 'kumas', -13, .1),
      (A('t1') + .2, 'korna', -14, .3), (w('t7', 'takılmış'), 'terlik', -15, 0), (A('t10') + 1.0, 'telefon', -22, 0, .5), (w('t10', 'kestirme') - .5, 'fren', -13, .3), (B('t10') - .1, 'fren', -16, -.2), (w('d6', 'bütün'), 'kahkaha2', -12, 0), (w('d6', 'bütün') + .2, 'kahkaha', -15, 0, 3.4), (w('d8', 'hata'), 'saskin', -20, 0), (A('o1') - .2, 'zil', -20, 0), (A('o1') + .5, 'adimlar', -17, .2), (w('o14', '2'), 'dogru', -24, .2, .5),
      (w('k1', 'küçük'), 'tren', -17, 0), (w('k1', 'oyun') + .1, 'adim', -12, 0), (w('k8', 'telefonu'), 'telefon', -12, .2, 1.8), (w('k8', 'arkasına'), 'adimlar', -19, -.3, .9), (w('k13', 'yaslayıp') + .02, 'ez', -7, .2), (A('c1') + .2, 'kapi', -18, 0), (A('c7'), 'kos', -16, .1, 1.3), (w('c7', 'sevinçten'), 'kahkaha_adam', -17, 0), (w('c7', 'altı') - .1, 'tabak', -8, 0), (w('c8', 'kocaman'), 'kasik', -11, .2), (A('c10'), 'kasik', -9, .2), (B('c9') + .3, 'horlama', -60, 0), (w('c11', 'çok') - .05, 'ates', -13, .2), (B('c11') + .28, 'sut', -7, .1),
      (w('g3', 'kaçırıyorsun') - .35, 'silah1', -9, 0), (w('g3', 'ikincisini') + .1, 'silah1', -9, 0), (w('g3', 'koca'), 'silah', -7, 0), (A('g4') + .3, 'kahkaha_adam', -12, -.2), (w('g10', 'maçı'), 'dogru', -13, 0), (A('g15') + .35, 'sandalye', -6, 0)] + [(w('g15', 'üç') + i * .28, 'terlik', -8, .1 + i * .3) for i in range(3)] + [(w('g15', 'nikita') + .1, 'buzz', -14, 0), (w('g16', 'annenin'), 'kahkaha_kadin', -11, -.6), (w('g16', 'dizi') - .05, 'kahkaha_kadin', -14, 0),
      (A('m8'), 'kahkaha_adam', -9, .1), (w('m3', 'denerken'), 'kumas', -15, 0), (w('m5', '10'), 'kumas', -20, 0), (A('s1') + .1, 'islik', -17, .2), (A('s3') + .8, 'tekme', -9, .4), (w('s5', 'arka') - .1, 'yakala', -7, .2), (w('s6', 'vuruyor') - .1, 'tekme', -6, 0), (w('s6', 'göğsünde') - .12, 'yakala', -6, 0), (w('s9', 'penaltı') - .1, 'islik', -9, 0), (A('s13') - .03, 'tekme', -6, 0), (A('s13') + 1.38, 'yakala', -5, .3), (w('s13', 'stat') - .15, 'tezahurat', -7, 0), (A('s7'), 'islik', -19, -.4),
      (A('y1') + .3, 'kikir', -14, .3), (A('y3') + .3, 'kikir', -19, .3), (A('y5'), 'kikir', -7, .3), (A('y5') + .1, 'kahkaha2', -13, .2), (A('y8'), 'kahkaha_adam', -12, -.3), (w('y8', 'durağı') - .2, 'metro_fren', -12, .3), (w('b1', 'ikisinin'), 'gulus_bebek', -12, 0), (w('b2', 'koltuğa') + .2, 'yakala', -15, 0), (A('b7'), 'emekle', -9, .3), (w('b7', 'jules'), 'agla', -9, 0), (A('b8'), 'agla', -12, 0), (A('b8') + 2.6, 'agla', -17, 0, 2), (w('b8', 'kardeşinin'), 'emekle', -12, .4), (A('b9') + .2, 'kapi', -12, .5), (A('b11'), 'agla', -14, 0, 2.4), (A('b13') - 1.4, 'agla', -13, 0, w('b13', 'şak') - A('b13') + 1.4), (w('b13', 'kapatıyor'), 'kapi_kapat', -7, .4),
      (w('f1', 'jules'), 'agla', -9, 0, 2.6), (w('f2', 'yavaşlatıyor'), 'yavas', -10, 0), (w('f2', 'filmi') - .1, 'projektor', -17, -.3, 6)] + [(w('f2', 'filmi') + i * .32, 'bip', -14, 0) for i in range(3)] + [(A('f3') + .2, 'adim', -8, 0), (A('f3') + .9, 'adim', -8, 0), (A('f4') - .35, 'kukre', -7, 0), (w('f5', 'bütün') - .1, 'alkis', -9, 0), (w('f6', 'avucuna'), 'kumas', -14, .1),
      (A('z1') + .4, 'gemi', -7, 0), (A('z2') + .2, 'adim', -8, 0), (A('z2') + .85, 'adim', -8, 0), (w('z2', 'yeri'), 'uzayli', -7, 0), (w('z3', 'senin') - .6, 'uzayli', -14, 0, 1.6), (A('z4') - .1, 'uzayli', -17, 0, 2.6), (A('z7'), 'kahkaha2', -13, 0, .8), (A('i1'), 'agla', -25, 0, 2.5), (A('i7') + .5, 'anons', -14, 0), (A('i8') + .2, 'kos', -11, .1), (A('i9'), 'adimlar', -20, 0), (w('i11', 'jeton'), 'dogru', -11, 0),
      (w('r2', 'lahde'), 'parmak', -4, .3), (w('r13', 'çeviriyor') - .3, 'doner_tas', -7, 0), (w('r15', 'ilk'), 'kahkaha_adam', -8, -.2), (w('r15', 'ilk') + .4, 'kahkaha2', -14, .2), (w('r16', 'sana') + .1, 'yagmur', -12, 0, 2.6), (w('v3', 'terliklerinin'), 'kumas', -16, .2), (w('v4', 'usulca'), 'terlik', -14, .1), (w('v4', 'usulca') + .3, 'terlik', -17, .2), (A('v5') + .3, 'boru', -13, 0), (A('v8') + .3, 'yagmur', -13, 0), (A('v9'), 'makas', -13, .2), (w('v12', 'kütük') + .2, 'kemik', -8, .1), (A('v13') + .2, 'matkap', -13, 0), (w('v13', 'sonunda'), 'dogru', -20, 0), (A('v17') + .1, 'bildirim', -9, 0), (A('v18') + .1, 'klavye', -13, 0), (A('v18') + 1.0, 'klavye', -13, 0),
      (A('n1') + .4, 'bildirim', -14, .1), (w('n9', 'diğeri'), 'kahkaha2', -13, .2), (w('n16', 'siliyorsun'), 'yavas', -19, 0, .5), (A('n17') + .3, 'adimlar', -21, -.3, 1), (A('p5') + .1, 'kapi', -11, .1), (A('p6'), 'projektor', -20, 0), (w('p7', 'pankart') - .1, 'kumas', -10, .2), (w('p11', 'evet'), 'alkis', -21, 0, 2), (A('j2') + .1, 'sov', -9, 0), (A('j2') + .4, 'alkis', -15, 0), (w('j2', '1'), 'oo', -13, 0), (w('j7', 'açıyorsun'), 'kutu', -9, 0), (w('j7', 'içinde'), 'dogru', -10, 0), (B('j7') + .05, 'alkis', -13, 0, 3), (B('j8') - .5, 'kahkaha2', -13, 0), (w('j10', 'yanılırsan') - .1, 'saskin', -13, 0), (B('j12') + .1, 'oo', -13, 0), (A('j18') + .2, 'adimlar', -60, 0), (J - .02, 'yirt', -1, .2), (J + .75, 'saskin', -9, 0), (w('j20', 'aynı'), 'dogru', -11, 0), (B('j20') - .3, 'kahkaha', -8, 0), (A('j21') + 2.2, 'kahkaha', -12, .1), (A('j21') + .2, 'alkis', -12, 0), (w('j22', 'içlerinden'), 'kahkaha_adam', -10, -.4, w('j22', 'mikrofonunu') - w('j22', 'içlerinden')), (w('j22', 'mikrofonunu') - .02, 'buzz', -8, 0),
      (A('e1') + .1, 'anons', -14, .2), (A('e4') + .4, 'horlama', -14, .3), (A('e12') + .2, 'dok', -13, 0, 3), (A('e13'), 'dok', -11, 0, w('e13', 'bitiriyor') - A('e13')), (B('e21') + .22, 'puskurt', -1, .1), (B('e22') - .6, 'kahkaha_kadin', -22, 0, 1.6)]; return L
def olaylar():
    O = {}
    for f in glob.glob(os.path.join(KOK, 'out', 'butun-diller', 'olay-*.json')): O.update(json.load(open(f)))
    r = sorted((float(k.split('|')[1]), k.split('|')[0], str(v)) for k, v in O.items()); son = {}; c = []
    for t, k, v in r:
        if t < 2.2 or t - son.get(k, -9) < (.09 if k != 'balon' else .14) or (690 > 1e9): continue
        son[k] = t; c.append((t, k, v))
    return c
def efekt(a, b, el):
    dolu = [e[0] for e in el]; yakin = lambda t, d=.12: any(abs(t - q) < d for q in dolu)
    for t, k, v in olaylar():
        if not (a <= t < b): continue
        h = zlib.crc32(f'{t}{k}'.encode()) / 2 ** 32; p = h * .8 - .4
        if k == 'balon': S(t, pop(560 + 260 * h), -13, p, .12)
        elif k == 'etiket': S(t, click_(.9 + .5 * h, int(h * 6)), -14, p, .14); S(t, pop(380 + 120 * h), -14, p, .1); '!' in v and S(t, thud(75, .3), -11, 0, .15)
        elif k == 'titre' and not yakin(t): S(t, thud(62, .35), -7, 0, .15); S(t, woodhit(.9), -12, p, .15)
        elif k == 'boom' and not yakin(t): S(t, thud(90 + 40 * h, .25, 18), -12, p, .12); S(t, whoosh(.22, 1500, 420, .9, .15), -18, p, .1)
        elif k == 'yildiz': [S(t + dt, x, -16 + g, p, .35) for dt, x, g in spark(['D6', 'A6', 'D7'])]
        elif k == 'parca' and not yakin(t): S(t, crash(.35), -20, p, .12)
    for e in el:
        if a <= e[0] < b and e[2] > -50: S(e[0], fx(e[1], e[4] if len(e) > 4 else None), e[2], e[3], .10)
TEL = {'g5', 'n3'}
def rolses(ad, r0, r1):
    x = np.zeros(int((r1 - r0) * SR + .5)); i = int(round(r0 * SR)); y = np.load(os.path.join(SES, 'rol', ad + '.npy'), mmap_mode='r')[max(0, i):i + len(x)].astype(float); x[:len(y)] = y; return x
def zincir(x):
    x = hp(x, 75)
    for f, g, q in ((180, 1.5, .8), (380, -1.5, 1.0), (3300, 2.5, .8), (7200, -1.5, 2.5)): x = peakq(x, f, g, q)
    return comp(x, -20, 2.6)
def rolkazanc(ad):
    L = [l for l in D['lines'] if l['rol'] == ad][:40]; x = zincir(np.concatenate([rolses(ad, max(0, l['a'] - .05), l['b'] + .1) for l in L])); return ad, float(-17.0 - rmsdb(x, act(x)))
def parca(k):
    a, b = KES[k], KES[k + 1]; ad = AD[k]; global S, M; mu, sf, am = Yol(a, b), Yol(a, b), Yol(a, b); sm.S = S = sf.add; sm.M = M = mu.add; stops.clear(); sm.rng = np.random.default_rng(100 + k); n = mu.n; t = a + np.arange(n) / SR; G = json.load(open(os.path.join(GEC, 'rol.json')))
    muzik(ad); efekt(a, b, E_())
    def yatak(n_, x0, x1, g):
        y = fx(n_, None); m = int((x1 - x0) * SR); X = int(.6 * SR); o = np.zeros(m + len(y)); i = 0; e = np.ones(len(y)); e[:X] = np.sin(np.linspace(0, PI / 2, X)); e[-X:] = np.cos(np.linspace(0, PI / 2, X))
        while i < m: o[i:i + len(y)] += y * e; i += len(y) - X
        o = o[:m]; o = o / (np.sqrt(np.mean(o ** 2)) + 1e-9) * .1; am.add(x0, fade(o, .25, .25), g, 0, .1)
    if ORT[ad]: yatak(ORT[ad], a, b, {'a_stad': -16, 'a_pazar': -18, 'a_metro': -17, 'a_avm': -18, 'a_ucak': -19}.get(ORT[ad], -22))
    if ad == 'n': yatak('a_otobus', A('n9'), A('n11'), -16)
    v = np.zeros(n)
    for r in sorted({l['rol'] for l in D['lines'] if l['a'] < b and l['b'] > a}):
        x = rolses(r, a, a + n / SR); x[int(round((b - a) * SR)):] = 0
        if np.abs(x).max() < 1e-4: continue
        x = zincir(x) * db(G[r])
        for l in D['lines']:
            if l['id'] in TEL and l['rol'] == r and a <= l['a'] < b: i, j = int((l['a'] - .05 - a) * SR), int((l['b'] + .1 - a) * SR); x[i:j] = np.tanh(bp(x[i:j], 420, 3300, 3) * 2.2) * .75
        v += x
    ir = mkir(); mm, ss_, aa = mu.out(ir), sf.out(ir), am.out(ir); gate = np.ones(n)
    for p, q in stops: q = max(q, p + .021); gate *= np.interp(t, [p - .02, p + .02, q, q + .004], [1, .03, .03, 1])
    du = np.clip(env(v, .02, .16) / db(-20), 0, 1); mm *= (gate * (1 - .46 * du))[:, None] * db(-3.5); ss_ *= db(-2.5) * (1 - .42 * du)[:, None]
    np.savez(os.path.join(GEC, f'{k:02d}.npz'), v=v.astype(np.float32), m=mm.astype(np.float32), s=ss_.astype(np.float32), a=aa.astype(np.float32)); return k
KW = []
def kenerji(y):
    f0, G_, Q_ = 1681.974, 3.99984, .7071752; K = np.tan(PI * f0 / SR); Vh = 10 ** (G_ / 20); Vb = Vh ** .4996667; a0 = 1 + K / Q_ + K * K; y = sg.lfilter([(Vh + Vb * K / Q_ + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q_ + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q_ + K * K) / a0], y, axis=0); f0, Q_ = 38.13547, .5003270; K = np.tan(PI * f0 / SR); a0 = 1 + K / Q_ + K * K; return sg.lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q_ + K * K) / a0], y, axis=0)
def usta(arg):
    i0, i1, g = arg; x = np.load(os.path.join(GEC, 'mix.npy'), mmap_mode='r'); P = SR // 2; a = max(0, i0 - P); y = limit(x[a:min(len(x), i1 + P)].astype(float) * db(g), db(-1.6)); y = y[i0 - a:i0 - a + i1 - i0]; H = SR // 10; e = (kenerji(y) ** 2).sum(1); e = e[:len(e) // H * H].reshape(-1, H).mean(1); return e, float(os4(y).max()), y.astype(np.float32)
def lu(e): b = np.convolve(e, np.ones(4) / 4, 'valid'); l = -.691 + 10 * np.log10(b + 1e-12); r = -.691 + 10 * np.log10(b[l > -70].mean()) - 10; return -.691 + 10 * np.log10(b[(l > -70) & (l > r)].mean())
if __name__ == '__main__':
    if len(sys.argv) < 2 or not os.path.exists(os.path.join(GEC, 'rol.json')):
        with ProcessPoolExecutor(4) as ex: json.dump(dict(ex.map(rolkazanc, sorted({l['rol'] for l in D['lines']}))), open(os.path.join(GEC, 'rol.json'), 'w'))
    P = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else range(20)
    with ProcessPoolExecutor(4) as ex: print('sahneler', [k for k in ex.map(parca, P)])
    mix = np.zeros((N + SR * 5, 2), np.float32); ist = np.zeros(8)
    for k in range(20):
        z = np.load(os.path.join(GEC, f'{k:02d}.npz')); i = int(round(KES[k] * SR)); v, m, s, a = (z[c] for c in 'vmsa'); m = m * 1.30; s = s * 1.45; a = a * 1.15; mix[i:i + len(v)] += v[:, None] + m + s + a; va = act(v.astype(float)); f = lambda x, q: (float((x.astype(float).mean(1)[q] ** 2).sum()), q.sum()); ko = float((v[va].astype(float) ** 2).sum()); m1, n1 = f(m, va); s1, _ = f(s, va); r = lambda e, n_: 10 * np.log10(e / max(1, n_) + 1e-12); print(f'{AD[k]}: konuşma {r(ko, n1):.1f}  müzik altta {r(m1, n1):.1f} (fark {r(ko, n1) - r(m1, n1):.1f})  efekt altta {r(s1, n1):.1f}  boşlukta müzik {r(*f(m, ~va)):.1f} efekt {r(*f(s, ~va)):.1f}')
    mix = mix[:N]; mix[-600:] *= np.linspace(1, 0, 600)[:, None].astype(np.float32); np.save(os.path.join(GEC, 'mix.npy'), mix); del mix; C_ = SR * 60; seg = [(i, min(N, i + C_)) for i in range(0, N, C_)]; g = 3.0
    for tur in range(4):
        with ProcessPoolExecutor(4) as ex: R = list(ex.map(usta, [(i, j, g) for i, j in seg]))
        L = lu(np.concatenate([r[0] for r in R])); print(f'kazanç {g:.2f} -> {L:.2f} LUFS, tepe {20 * np.log10(max(r[1] for r in R)):.2f} dBTP')
        if abs(L + 14) < .08: break
        g += -14 - L
    y = np.concatenate([r[2] for r in R]); wavfile.write(os.path.join(SES, 'mix.wav'), SR, (np.clip(y, -1, 1) * 32767).astype(np.int16)); print('mix.wav', len(y) / SR)
