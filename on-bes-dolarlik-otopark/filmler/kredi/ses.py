# ON BEŞ DOLARLIK OTOPARK sesleri. Çalıştır: python filmler/kredi/ses.py -> ses/mix.wav
# Kural: her sesin ekranda bir sebebi var. Müzik üç yerde bilerek susar: camdaki ağızlar, KLANK sonrası, jetonun düştüğü an.
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *

# --- zaman çapaları: film.js ile AYNI
A = lambda k: Q[k]['a']
A1 = wd('kanca', 'new') - .06; A2 = wd('kanca', 'büyük') - .06; A3 = wd('kanca', 've') - .06; A4 = wd('kanca', 'beş') - .06; A5 = wd('kanca', 'kredi') - .06; T1 = A('tatil') - .06; T2 = wd('tatil', 've') - .06; GERI = wd('tatil', 'geri')
M1 = A('teminat') - .10; M2 = wd('teminat', 'adam') - .06; M3 = wd('teminat', 'anahtarları') - .06; R1 = A('araba') - .10; R2 = wd('araba', 'parlayan') - .06; R2b = wd('araba', 'lüks') - .06; R3 = wd('araba', 'gösterdi') - .06
H1 = A('kahkaha') - .06; H2 = wd('kahkaha', 'adam') - .06; KAH = wd('kahkaha', 'kahkahayla'); H3 = wd('kahkaha', 'güldü') - .06
B1 = A('hicbir') - .06; DUS = wd('hicbir', 'arabanın') + .14; B2 = wd('hicbir', 'beş') - .06; HIC = wd('hicbir', 'hiçbir'); B3 = wd('hicbir', 'adamın') - .06; B4 = wd('hicbir', 'gizlice') - .34; B5 = wd('hicbir', 'düşündüler') - .06
G1 = A('garaj') - .06; G2 = wd('garaj', 'korunan') - .06; G3 = wd('garaj', 'arabayı') - .06; G4 = wd('garaj', 'parayı') - .06; PAT = wd('garaj', 'hemen'); G5 = Q['garaj']['b'] + .10; KLA = G5 + .46
D1 = A('donus') - .06; D2 = wd('donus', 'adam') - .06; GEL = wd('donus', 'çıkageldi'); F1 = A('faiz') - .06; BIN = wd('faiz', 'bin'); F2 = wd('faiz', 've') - .06; ON = wd('faiz', 'on'); BES = wd('faiz', 'dolarlık') - .12; F3 = wd('faiz', 'faizi') - .06; F4 = wd('faiz', 'anahtarlarını') - .06; AL = wd('faiz', 'aldı')
K1 = A('merak') - .06; K2 = wd('merak', 've') - .06; S1 = A('soru') - .06; S2 = wd('soru', 'çok') - .06; S3 = wd('soru', 'neden') - .06; S4 = wd('soru', 'ihtiyaç') - .06; W1 = A('gulum') - .06
C1 = A('cevap') - .06; C2 = wd('cevap', 'new') - .06; C3 = wd('cevap', 'lüks') - .06; C4 = wd('cevap', 'nöbetçili') - .06; C5 = wd('cevap', 'on') - .06; DOL = wd('cevap', 'dolara'); C6 = wd('cevap', 'başka') - .06; EK = wd('cevap', 'park'); C7 = Q['cevap']['b'] + .05
L1 = A('ders') - .06; L2 = wd('ders', 'kuralları') - .06; DEG = wd('ders', 'değil'); L3 = wd('ders', 'onları') - .06; EGM = wd('ders', 'eğmektir'); L4 = Q['ders']['b'] + .12; KOR = L4 + 1.62; L5 = L4 + 1.25; L6 = L5 + 1.0

# --- bu filme özgü sesler
def lastik(d, f0=1150, f1=820): t = tt(d); f = np.geomspace(f0, f1, len(t)) * (1 + .03 * lp(rng.standard_normal(len(t)), 60) * 8); return nrm(np.tanh(2 * np.sin(2 * PI * np.cumsum(f) / SR)) * .6 + .4 * bp(noise(d), 900, 3200)) * pts(d, (0, 0), (.15, 1), (.8, .8), (1, 0))  # fren çığlığı
def gaz(d, r0, r1): t = tt(d); r = np.interp(t, [0, d], [r0, r1]); x = sum(a * np.sin(2 * PI * k * np.cumsum(r) / SR + k) for k, a in ((1, 1), (2, .7), (3, .5), (4.5, .35), (6, .25))); return nrm(np.tanh(1.8 * x) + .15 * bp(noise(d), 200, 1800)) * pts(d, (0, 0), (.08, 1), (.75, .9), (1, 0))  # spor motor
def korna(f=370, d=.22, r=1.26): t = tt(d); x = sum(a * np.sign(np.sin(2 * PI * f * m * t)) for m, a in ((1, 1), (r, .8))); return fade(nrm(lp(bp(x, 280, 3400), 3000)), .006, .03)
def anahtarS(n=5, g=0, t=0, pan=.2): [S(t + i * .055 + .02 * rng.random(), raw(('metal_hit3', 'metal_hit5')[i % 2], .16, 2.2 + .5 * rng.random(), rel=.10), -23 + g - i, pan, .15) for i in range(n)]
def parilti(t, n='E7', g=0): S(t, cel(nt('E6') if n == 'E7' else nt(n), .7), -21 + g, .1, .4)
def para(d=.10): return nrm(bp(noise(d), 900, 5200) * np.exp(-tt(d) * 32) + .5 * bp(noise(d), 200, 600) * np.exp(-tt(d) * 40))  # kâğıt şaklaması
def kahkaha(t0, t1, f, hz, g, pan):  # ağızdan çıkan "ha ha": kısa soluklu, pürüzlü heceler
    i = 0
    while t0 + i / hz < t1: S(t0 + i / hz, groan(f * (1.12 - .06 * (i % 5)) * (1 + .03 * rng.random()), .13, v=(760, 1250), rough=.25, curve=((0, 1.15), (.3, 1.0), (1, .82))), g - .5 * (i % 5), pan, .12); i += 1
adim = lambda t, g=0, pan=0: S(t, thud(135, .10, 40, .8), -21 + g, pan, .12)
def yuruyus(a, b, g=0, pan=0):
    k = np.ceil(a * 8.5 / PI)
    while k * PI / 8.5 < b: adim(k * PI / 8.5, g, pan); k += 1

# ================= EFEKTLER =================
# 1 araba kayarak gelir, tabela, banka kapısı
S(0, gaz(.62, 150, 95), -13, .5, .05); S(.30, lastik(.62), -13, .25, .15); S(.95, thud(90, .2, 24, .6), -13, 0, .1); parilti(1.0, 'B6')
S(A1 + .10, squeak(420, 520, .10), -20, -.3, .1); S(A1 + .22, tick(1500), -20, -.2, .1); [S(A1 + .05 + i * .22, squeak(900 - 60 * i, 860 - 60 * i, .08), -27 - 2 * i, -.4, .1) for i in range(3)]
yuruyus(A2, A3, 1); S(A2 + .52, squeak(210, 330, .30), -19, 0, .3); S(A2 + .55, whoosh(.35, 300, 900, .8, .6), -18, 0, .2)
yuruyus(A3, A3 + .4, 0, -.2); S(A4 + .02, whoosh(.16, 700, 1700), -16, -.2, .1); S(A4 + .16, pop(520), -16, -.2, .1); S(A5 + .34, squeak(300, 470, .14), -19, .2, .1)
# 2 Avrupa: fincan tıkırtısı; takvim yaprakları filmdeki hızla döner
S(T1 + .32, raw('metal_hit5', .12, 2.6, rel=.1), -24, .1, .2); S(T1 + .80, slurp(.30), -17, 0, .1); S(T1 + 1.45, raw('metal_hit5', .12, 2.4, rel=.1), -23, .1, .2); S(T1 + 1.0, chirp(3300), -28, .5, .4)
for i in range(13): S(T2 + .20 + (GERI - .02 - T2 - .20) * i / 13, para(.07), -15, .05, .08)
S(T2 + .30, thud(110, .18, 26, .8), -14, -.3, .1); S(GERI + .16, thud(95, .24, 20, .8), -10, .3, .1); S(GERI + .16, para(.14), -14, .3, .1); S(GERI + .20, raw('cash', .5) if 'cash' in ornekler() else cel(nt('G6'), .8), -20, .3, .3)
# 3 teminat, cep, anahtar, dışarısı
S(wd('teminat', 'teminat') - .10, whoosh(.2, 500, 1300), -18, .1, .1); [S(M2 + .12 + i * .12, bp(noise(.09), 700, 2600) * pts(.09, (0, 0), (.4, 1), (1, 0)) / 3.2, -17, .15, .05) for i in range(4)]
S(M3 + .02, whoosh(.18, 600, 2000), -15, .2, .1); anahtarS(7, 4, M3 + .16); anahtarS(4, -1, M3 + .62); anahtarS(3, -4, M3 + 1.1); parilti(M3 + .32, 'C7', 1)
S(R1 + .10, whoosh(.18, 600, 1500), -18, .3, .1); parilti(R1 + .40, 'B6')
for i, (d, n) in enumerate(((.10, 'E6'), (.45, 'G6'), (.80, 'B6'), (1.10, 'E6'))): parilti(R2 + d, n, 2)
S(R2 + .02, whoosh(R2b - R2, 250, 700, .7, .5), -20, 0, .2); [S(R2b + q, korna(620, .07), -19, .1, .2) for q in (.55, .80)]
for i in range(3): S(R3 + .14 + i * .05, thud(150 - 20 * i, .14, 34, .9), -11, -.2 + .2 * i, .1)
S(R3 + .42, gasp(.30), -15, -.2, .1); S(R3 + .95, squeak(1500, 1150, .20), -21, 0, .1)   # camda kayan avuç: müziksiz
# 4 kibar baş selamı, dönüş, patlayan kahkaha
S(H1 + .34, whoosh(.16, 700, 400), -21, 0, .1); S(H1 + .46, tick(1100), -22, 0, .1); yuruyus(H2 + .1, H2 + .75, -1, .1); S(H2 + .85, squeak(500, 900, .30), -23, -.2, .1)
kahkaha(KAH + .02, B1 - .08, 128, 5.5, -17, -.25); kahkaha(KAH + .08, B1 - .10, 235, 6.2, -20, .1); kahkaha(KAH + .14, B1 - .12, 165, 5.1, -19, .35)
k = np.ceil(H3 * 9 / PI)
while k * PI / 9 < B1: S(k * PI / 9 + .17, woodhit(1.1, .2), -14, -.1, .1); k += 1
# 5 terazi, küçülen para, huni, fıçı, deli işareti
S(DUS - .42, whoosh(.44, 1500, 300, .9, .9), -12, .3, .1); S(DUS, crash(.5), -9, .3, .2); S(DUS, thud(60, .4, 12, .6), -5, .3, .15); S(DUS + .02, raw('metal_hit3', .7, .8, rel=.4), -14, .2, .3); S(DUS + .04, whoosh(.24, 500, 1900), -15, -.3, .1); S(DUS + .47, para(.12), -13, -.3, .1); [S(DUS + .25 + i * .21, squeak(330 - 20 * i, 280 - 20 * i, .14), -20 - 2 * i, 0, .1) for i in range(3)]
S(B2 + .1, chirp(2400, .5), -33, -.1, .1); S(HIC, squeak(900, 260, .20), -13, 0, .1); S(HIC + .17, pop(760), -14, 0, .1)
S(B3 + .02, boing(210), -13, 0, .1); S(B3 + .62, boing(170), -15, 0, .1); [S(B3 + .1 + i * .26, cel(nt(('A6', 'F6', 'G6', 'Eb6', 'F6')[i]), .4), -24, .2 * (-1) ** i, .3) for i in range(5)]; S(B3 + .05, squeak(1100, 1900, .5), -25, .1, .2)
bed(B4, B5, wind(B5 - B4 + .1, 380, 700), -22, .05, .04); S(B4 + .55, twang(50, 45, .3), -18, 0, .15); S(B4 + .20, woodhit(1.4, .2), -19, 0, .1)
[S(B5 + .12 + i * .285, whoosh(.16, 700, 1300, 1.4), -21, .15, .1) for i in range(3)]
# 6 kasa: çark, tıslama, lazer, park, para, KLANK
[S(G1 + .04 + i * .065, tick(900 + 60 * i), -17, 0, .3) for i in range(8)]; S(G1 + .50, clunk(), -6, 0, .4); S(G1 + .52, whoosh(.8, 2600, 500, .7, .15), -14, 0, .3); S(G1 + .60, lp(squeak(95, 150, G2 - G1 - .7), 900), -14, -.2, .35)
[S(G2 + .32 + i * .035, squeak(2100 - 150 * i, 1500 - 150 * i, .06), -22, .3 - .1 * i, .15) for i in range(7)]; S(G2 + .05, gaz(G3 - G2, 70, 58), -20, 0, .25); [S(G2 + .08 + i * .06, thud(150, .1, 40, .8), -16, .4 * (-1) ** i, .25) for i in range(2)]
S(G3 + .02, whirr(.56, 24, 9, 400, 900), -18, 0, .15); S(G3 + .58, clunk(), -10, .1, .25); parilti(G3 + .64, 'E6', 3); S(G3 + .70, korna(620, .06), -21, .1, .2)
S(PAT - .22, whoosh(.24, 500, 1600), -14, 0, .1); S(PAT, para(.16), -7, -.1, .1); S(PAT, thud(120, .2, 26, .7), -9, -.1, .1); [S(PAT + .18 + i * .13, para(.05), -20 - i, -.2 + .1 * i, .15) for i in range(6)]
S(G5, whoosh(.46, 200, 900, .8, .92), -10, 0, .2); S(KLA, slam(.7, .2, .5), -3, 0, .4); S(KLA, thud(38, 1.0, 5, .5), -2, 0, .35); S(KLA + .01, raw('metal_hit3', 1.0, .45, rel=.5), -9, 0, .5); [S(KLA + .10 + i * .05, tick(800 - 40 * i), -18 - i, 0, .4) for i in range(6)]
# 7 on dört gün, dönüş, beş bin + 10 + 5, anahtar
[S(D1 + .05 + (D2 - .20 - D1 - .05) * i / 13, tick(1300 + 50 * i), -17, -.2, .1) for i in range(14)]; S(D1 + .1, nrm(bp(noise(D2 - D1 - .1), 1800, 5000) * (.5 + .5 * np.sin(2 * PI * 7.6 * tt(D2 - D1 - .1)))), -25, -.2, .1); S(D2 - .20, cel(nt('G6'), .9), -17, 0, .3)
S(GEL - .10, whoosh(.18, 400, 1600), -11, 0, .1); S(GEL + .02, slam(1.1, .2, .3), -7, 0, .3); S(GEL + .06, crash(.4), -15, 0, .2); parilti(GEL + .48, 'B6', 2); yuruyus(GEL + .2, F1, 0)
S(BIN - .22, whoosh(.23, 1300, 400, .9, .9), -12, 0, .1); S(BIN, thud(75, .32, 15, .7), -4, 0, .15); S(BIN, woodhit(.9, .3), -8, 0, .15); S(BIN + .02, para(.16), -11, 0, .1)
S(ON + .0, para(.11), -10, -.1, .08); S(ON + .02, thud(160, .1, 40, .7), -14, -.1, .08); S(BES, para(.12), -9, .1, .08); S(BES + .02, thud(150, .1, 40, .7), -13, .1, .08); S(BES + .08, cel(nt('E6'), .5), -19, .1, .3)
[S(wd('faiz', 'saydı') + q, woodhit(1.7, .12), -17, -.1, .08) for q in (.09, .26)]; S(F4 + .05, whoosh(.3, 400, 1000), -19, .2, .1); parilti(F4 + .32, 'E6', 2); anahtarS(7, 4, AL - .01, 0); parilti(AL + .28, 'B6', 2)
# 8 merak, dosya, servet, dönüş, yürüyüş
[S(K1 + .35 + i * .16, tick(1500 + 90 * i), -22, .2 * (-1) ** i, .05) for i in range(6)]; S(K1 + .4, squeak(300, 640, .7), -23, 0, .1); S(K2 + .04, whoosh(.18, 500, 1900), -11, 0, .1); S(K2 + .17, woodhit(.9, .3), -6, 0, .15); S(K2 + .17, crash(.3), -14, 0, .1)
S(S1 + .02, whoosh(.24, 500, 1500), -15, 0, .1); S(S1 + .22, para(.18), -11, .1, .1); S(S2 + .01, whoosh(.14, 900, 2600), -12, 0, .1); S(S2 + .10, cym(.7), -23, 0, .3); [S(S2 + .28 + i * .07, cel(nt(n), .8), -18, -.2 + .15 * i, .4) for i, n in enumerate(('C6', 'E6', 'G6', 'C7'))]
S(Q['soru']['b'] - .02, squeak(260, 340, .16), -18, 0, .1); S(Q['soru']['b'] + .22, tick(1700), -19, 0, .1); yuruyus(W1, C1, 3); S(wd('gulum', 'yürüdü') + .06, pop(430), -19, .2, .1)
# 9 cevap
S(C2, whoosh(C3 - C2, 1100, 260, .6, .4), -13, 0, .2); [S(C2 + .35 + i * .33, korna(330 + 60 * i, .13), -30, .5 * (-1) ** i, .5) for i in range(3)]
S(C3 + .05, nrm(bp(noise(C4 - C3 - .1), 1800, 5200) * (.5 + .5 * np.sin(2 * PI * 3.8 * tt(C4 - C3 - .1)))), -24, 0, .1); [parilti(C3 + .20 + i * .36, ('E6', 'G6', 'B6', 'G6', 'E6')[i]) for i in range(5)]; [S(C3 + q, korna(620, .06), -22, 0, .2) for q in (1.0, 1.28)]
S(C4 + .02, thud(140, .12, 36, .9), -11, -.3, .2); S(C4 + .06, thud(150, .12, 36, .9), -11, .3, .2); S(C4 + .1, osc(118 * np.ones(int(SR * (C5 - C4 - .15))), shape='saw') * .5 * pts(C5 - C4 - .15, (0, 0), (.1, 1), (.9, 1), (1, 0)), -31, 0, .1)
S(C5 + .06, para(.10), -11, .2, .1); S(DOL, cel(nt('E6'), .5), -13, 0, .3); S(DOL + .10, cel(nt('B6'), 1.1), -11, 0, .4); S(DOL, clunk(), -11, 0, .25)  # FAİZ -> OTOPARK: çevrilen etiket
S(C6 + .04, whoosh(.18, 600, 1700), -16, -.3, .1); S(EK + .14, clunk(), -5, -.3, .2); S(EK + .14, thud(120, .2, 26, .8), -8, -.3, .1); [S(EK + .28 + i * .16, squeak(820 - 50 * i, 780 - 50 * i, .09), -24 - 2 * i, -.4, .1) for i in range(3)]
[S(C7 + .20 + q, pop(f), -13 - i, p, .1) for i, (q, f, p) in enumerate(((0, 300, 0), (.16, 420, -.4), (.24, 520, .4)))]; S(C7 + .62, tick(1700), -23, 0, .1)   # jeton: müziksiz
# 10 ders: anahtar havada, tabela, gıcırtı, kaçış
yuruyus(L1, L2 - .4, 0, -.2); S(L1 + .33, whoosh(.2, 700, 1700), -19, .1, .1); anahtarS(4, 0, L1 + .40, .1); anahtarS(6, 5, L1 + 1.10, .1); parilti(L1 + .66, 'B6')
yuruyus(L2, L2 + .42, 1, -.2); S(L2 + .05, twang(57, 54, .25), -20, .2, .1); S(L2 + .50, whoosh(.22, 400, 900), -20, 0, .1); [S(DEG + q, tick(900), -17, 0, .1) for q in (.05, .31)]
S(L3 + .30, tick(1300), -16, .1, .1); S(L3 + .52, lp(squeak(150, 330, max(.5, EGM - L3 - .1)), 2200), -12, .2, .2); S(EGM + .20, squeak(330, 420, .22), -14, .3, .2); parilti(EGM + .30, 'E6', 3)
S(L4, boing(120, 1.0, .7), -5, .3, .2); S(L4 + .02, gaz(1.05, 80, 260), -9, -.2, .1); S(L4 + .04, lastik(.50, 900, 1300), -14, 0, .15); S(L4 + .30, whoosh(.7, 1700, 300, .8, .2), -10, -.5, .2)
[S(KOR + q, korna(f, d), g, p, .15) for q, f, d, g, p in ((0, 392, .16, -9, -.5), (.24, 392, .30, -8, -.5))]; S(KOR + .1, squeak(300, 460, .12), -20, 0, .1)
for i in range(13): S(L6 + .04 + i * .085, korna((330, 440, 277, 523, 370, 494)[i % 6] * (1 + .02 * rng.random()), .10 + .08 * rng.random()), -14 - .15 * i, -.6 + .12 * i % 1.0, .25)
[S(L6 + .60 + i * .06, tick(1200 + 40 * i), -21, -.3, .1) for i in range(15)]; S(L6 + 1.5, cel(nt('G6'), .8), -16, -.2, .3)

# ================= ORTAM =================
sokak = lambda d: nrm(lp(noise(d), 260) + .25 * bp(noise(d), 400, 1100)); ic = lambda d: nrm(lp(noise(d), 150) + .06 * bp(noise(d), 700, 1500)); mah = lambda d: nrm(np.sin(2 * PI * 55 * tt(d)) + .5 * np.sin(2 * PI * 110 * tt(d) + 1) + .7 * lp(noise(d), 120))
for a, b in ((0, A3), (R2, R3), (C2, C3), (C6, C7), (L1, DUR)): bed(a, b, sokak(b - a + .1), -29, .04, .04)
for a, b in ((A3, T1), (M1, R2), (R3, B1), (B5, G1), (G4, G5), (D2, C2), (C5, C6), (C7, L1)): bed(a, b, ic(b - a + .1), -37, .04, .04)
for a, b in ((G1, G4), (G5, D2), (C3, C5)): bed(a, b, mah(b - a + .1), -32, .04, .04)

# ================= MÜZİK: her kalıp t1'de SERT kesilir =================
m_kanca(.30, A3, bpm=172); m_tembel(A3 + .05, A5 + .02, g=-1); m_vah(A5 + .45)
m_tembel(T1 + .05, T2, g=-1); m_sinsi(T2, GERI, bpm=190); m_zafer(GERI + .22, b=.20)
m_sinsi(M1, M3); m_bekleyis(M3 + .1, R1); m_tembel(R1, R2 - .02, g=-2); m_kanca(R2, R3 - .02, bpm=160)          # camda sessizlik
m_tembel(H1 + .05, H2, g=-2); m_bekleyis(H2 + .1, KAH - .02); m_kovalama(KAH + .1, B1, bpm=176)
m_bekleyis(B1, DUS); m_vah(HIC + .22); m_sinsi(B3, B4, bpm=196); m_vah(B4 + .25); m_sinsi(B5, G1)
m_bekleyis(G1 + .55, G2); m_kanca(G2, G4, bpm=150); m_zafer(PAT + .06, b=.20)                                    # KLANK'tan sonra müzik yok
m_kovalama(D1, D2 - .18, bpm=150); m_patlama(GEL + .02, b=.22); m_sinsi(F1, BES - .02); m_vah(BES + .15); m_tembel(F3 + .05, K1, g=-1)
m_bekleyis(K1 + .1, K2); m_sinsi(S1, S2); m_zafer(S2 + .26, b=.24); m_sinsi(S3, Q['soru']['b']); m_tembel(W1, C1 - .02, g=1)
m_tembel(C1 + .05, C2, g=-3); m_kanca(C2, C5, bpm=150); m_bekleyis(C6, EK + .12)                                  # jeton düşerken müzik yok
m_tembel(L1 + .05, L3, g=-1); m_bekleyis(L3 + .3, EGM + .26); m_kanca(L4 + .30, L5, bpm=176); m_sinsi(L6 + .05, DUR - .55, bpm=196); m_son(DUR - .34)

bitir()
