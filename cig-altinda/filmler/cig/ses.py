# ÇIĞ ALTINDA sesleri. Çalıştır: python filmler/cig/ses.py -> ses/mix.wav
# Kural: her sesin ekranda bir sebebi var. Kar altında dünya BOĞUK (alçak geçiren), yüzeye çıkınca AÇILIR. Müzik üç kez bilerek susar: damla, sakin rehber, plip.
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *

# --- zaman çapaları: film.js ile AYNI
A = lambda k: Q[k]['a']
K2 = wd('kanca', 'iki') - .06; K3 = wd('kanca', 'saniyeler') + .10; K4 = wd('kanca', 'metrelerce') - .05; G1 = A('karanlik') - .10; LAM = wd('karanlik', 'belliydi') - .02; G2 = A('sikisti') - .06; G3 = wd('sikisti', 'hareketsiz') - .06
R1 = A('rehber') - .06; R1b = wd('rehber', 'kazmaya') - .06; R2 = wd('rehber', 'yaşlı') - .06; R3 = wd('rehber', 'ona') - .06; R4 = wd('rehber', 'ağzından') - .08; DAM = wd('rehber', 'bıraktı') + .10; F1 = A('ofke') - .06; F2 = A('oksijen') - .06; F3 = wd('oksijen', 'sen') - .06
E1 = A('esme') - .06; E2 = wd('esme', 'deli') - .06; B1 = A('sert') - .06; B2 = wd('sert', 'parmakları') - .06; TOK = wd('sert', 'çarptı') + .10; B3 = wd('sert', 'nefes') - .10; B4 = wd('sert', 'biraz') - .06; S1 = A('sakin') - .10
C1 = A('cene') - .10; C2 = wd('cene', 'sağ') - .06; C3 = wd('cene', 'hissedince') - .06; DON = wd('cene', 'hemen'); C4 = wd('cene', 'tam') - .06; Y1 = A('yon') - .10; Y2 = wd('yon', 'baş') - .10; Y3 = wd('yon', 'yön') - .06; TAM = wd('yon', 'tamamen')
T1 = A('ters') - .06; T2 = wd('ters', 'toprağa') - .06; T3 = wd('ters', 'aşağıya') - .06; V1 = A('yercekimi') - .06; V2 = wd('yercekimi', 'yanılmaz') - .06; V3 = wd('yercekimi', 'tükürük') - .06; PLP = wd('yercekimi', 'aşağı') + .06
D1 = A('delik') - .06; D2 = wd('delik', 'hava') - .30; PAT = wd('delik', 'hava') + .04; D3 = wd('delik', 've') - .04; L1 = A('ders') - .10; L2 = wd('ders', 'daha') - .06; L3 = wd('ders', 'yerçekimini') - .06; GUM = Q['ders']['b'] + .62

# --- bu filme özgü sesler
def gurultu(d, f0, f1): t = tt(d); x = sweepf(noise(d), np.geomspace(f0, f1, len(t)), .8) + 1.6 * lp(noise(d), 90); return nrm(np.tanh(1.6 * nrm(x * (1 + .5 * nrm(lp(noise(d), 9))))))  # çığ: yuvarlanan pes gürültü
def kazis(i=0): d = .085 + .03 * rng.random(); x = bp(noise(d), 500, 2300 + 500 * rng.random()); return nrm(x * pts(d, (0, 0), (.25, 1), (1, 0)) + .35 * bp(noise(d), 2500, 5200) * pts(d, (0, 0), (.15, .8), (1, 0)))  # eldiven karı sıyırır
def kart(d=.10): return nrm(bp(noise(d), 1200, 4200) * (rng.random(int(d * SR)) > .72) * np.exp(-tt(d) * 26))  # kuru kar çıtırtısı
def kalp(): return np.concatenate([thud(52, .16, 22, .05), np.zeros(int(.07 * SR)), .7 * thud(46, .18, 22, .05)])
def nefes(t, al=True, g=0, f=1.0, pan=0): S(t, lp(breath(.34 if al else .42, 620 * f if al else 1150 * f, 1250 * f if al else 480 * f, al), 3000), -20 + g, pan, .08)
def damlaS(f=900, d=.16): t = tt(d); return fade(np.sin(2 * PI * np.cumsum(f * (1 + 1.1 * (t / d) ** 1.4)) / SR) * np.exp(-t * 22), .001, .03)  # su damlası: yükselen kabarcık
def kazi_yatak(a, b, hz, g, pan):  # film.js'deki el salınımı: sin(t*h); her tepede bir sıyırma
    k = np.ceil(a * hz / PI); 
    while k * PI / hz < b: S(k * PI / hz, kazis(), g + 2 * rng.random(), pan + .12 * (-1) ** int(k), .10); k += 1

# ================= EFEKTLER =================
# 1 çığ kopar, büyür, yutar
S(.02, thud(44, .7, 6, .6), -6, 0, .3); S(.03, raw('metal_hit3', .2, .5, rel=.15), -26, .1, .4)
S(.05, gurultu(K4 - .05, 70, 420) * np.linspace(.30, 1, int((K4 - .05) * SR)) ** 1.3, -6.5, 0, .2)
S(K2 + .28, gasp(.26), -13, .25, .1); S(K2 + .30, pop(480), -20, .25, .1)
S(K3 + .02, squeak(520, 980, .22), -19, .2, .15); S(K4 - .42, whoosh(.46, 300, 1500, .7, .92), -6, 0, .1)
S(K4, burst(1.0), -5, 0, .3); S(K4, thud(38, .9, 5, .4), -3, 0, .2); stops_ = K4
# 2 metrelerce aşağı: ses yavaş yavaş boğulur
S(K4 + .15, lp(whoosh(G1 - K4 - .05, 900, 90, .9, .2), 1200), -10, 0, .15)
for i in range(5): S(K4 + .5 + i * .28, lp(thud(60 - 5 * i, .3, 14, .4), 700 - 90 * i), -14 - i, (-1) ** i * .3, .2)
# 3 zifiri karanlık: iki göz kırpma, lamba tıkları
S(G1 + .55, tick(1500), -22, .3, .15); S(G1 + .85, tick(1700), -23, .3, .1); S(G1 + 1.08, tick(1700), -23, .3, .1); S(G1 + 1.15, tick(1100), -24, -.3, .1)
for q in (0, .17, .34, .48): S(LAM + q, click_(1.5 if q < .3 else 1.8, 0), -13 if q in (.17, .48) else -17, -.3 if q < .3 else .3, .12)
# 4 sıkışma: mont hışırtısı, kar gıcırtısı
for i in range(7): S(G2 + .25 + i * .17, kart(.12), -19, .3, .1)
S(G2 + .55, lp(squeak(210, 260, .22), 1400), -23, .3, .1); S(G3 + .70, cel(nt('A6'), .5), -27, -.2, .3)
# 5 panik soluğu
for i in range(6): nefes(R1 + .10 + i * .33, i % 2 == 0, -1, 1.25, .2)
S(R1b + .03, whoosh(.24, 500, 1700, 1.1, .6), -17, .15, .1)
nefes(R2 + .15, True, -4, .8, -.2); S(wd('rehber', 'durma') - .06, whoosh(.18, 700, 1500), -18, -.2, .1); S(wd('rehber', 'durma') + .08, tick(900), -18, .3, .1)
# 6 damla belirir: tam sessizlikte minik "blip"
S(DAM - .95, slurp(.16), -22, 0, .04); S(DAM, damlaS(620, .20), -8, 0, .30)
# 7 öfke
S(F1 + .30, lp(squeak(180, 320, .30), 1500), -21, .2, .1); [nefes(F1 + .55 + i * .30, i % 2 == 0, -2, 1.3, .2) for i in range(3)]
# 8 kazı: hız filmdeki el hızına eşit
kazi_yatak(E1 + .20, E2, 13, -15, .2); kazi_yatak(E2, B1, 21, -14, .1); kazi_yatak(B1, B2, 19, -16, .25); kazi_yatak(B2, TOK - .12, 17, -14, .1)
for i in range(16): S(E1 + .4 + i * .19, kart(), -22, rng.random() - .3, .15)
# 9 TOK: ince mizahın tok sesi
S(TOK, woodhit(1.15, .30), -3, .05, .15); S(TOK, raw('metal_hit5', .30, .75, rel=.22), -13, .05, .3); S(TOK, thud(82, .3, 15, .5), -4, .05, .15); S(TOK + .18, squeak(640, 420, .20), -19, .1, .15)
# 10 nefes daralır, kalp duyulur
n0 = B3 + .05; i = 0
while n0 < S1 - .35: nefes(n0, i % 2 == 0, 1.5, .95 - .02 * i, .15); n0 += .46; i += 1
h = B3
while h < S1 - .2: S(h, kalp(), -9, 0, .05); h += .62
# lamba titremesi
for i in range(5): S(B4 + .1 + i * .31, click_(2.0, 1), -25, .2, .1)
# 11 sakin rehber: çıplak sessizlik, tek uzun burun nefesi
nefes(S1 + .55, True, -3, .6, -.1); nefes(S1 + 1.35, False, -4, .6, -.1)
# 12 damlanın yolu: süzülürken ince cam sesi
for i, n in enumerate(('D6', 'E6', 'F#6', 'A6', 'B6')): S(C1 + .35 + i * (C3 - C1 - .3) / 5, cel(nt(n), .7), -22 + i * .6, -.1 - .06 * i, .35)
S(C3 + .14, pop(640), -14, -.1, .1); S(DON - .02, whoosh(.24, 500, 1500, 1.1, .6), -13, 0, .12); S(C4 + .10, whoosh(.26, 700, 1900, 1.1, .7), -15, .2, .1); S(C4 + .38, pop(420), -13, .3, .1)
# 13 kesit ve büyük dönüş
S(Y1 + .02, lp(whoosh(.7, 200, 900, .8, .3), 2400), -13, 0, .2); S(Y1 + .72, pop(380), -13, .2, .1); S(Y1 + .80, raw('wood_click_f', .1, .8), -16, .2, .1)
dd = min(1.75, Y3 - Y2 - .15); S(Y2 + .10, whoosh(dd, 160, 1100, .8, .6), -6, 0, .25); S(Y2 + .10, lp(gurultu(dd, 60, 140), 260) * pts(dd, (0, 0), (.6, 1), (1, .2)), -11, 0, .2); S(Y2 + dd + .06, thud(50, .55, 9, .4), -4, 0, .25)
S(TAM, whirr(.30, 8, 26, 500, 1500), -17, -.2, .1); S(TAM + .28, slam(1.2, .2, .25), -9, -.2, .15)
# 14 toprağa kazıyor; solucan
kazi_yatak(T1, T2, 19, -15, .1); kazi_yatak(T2, T3 + .55, 21, -13, .05)
for q in (.2, .8): S(T2 + q, thud(120, .16, 30, .9), -13, 0, .1)
S(T2 + .14, squeak(260, 620, .24), -14, .25, .1); S(T2 + .38, pop(560), -14, .25, .1); S(T3 + .60, pop(300), -15, 0, .1); [S(T3 + q, tick(1900), -19, .25, .1) for q in (.95, 1.18)]
# 15 yerçekimi: damla kopar, düşer, PLİP
S(V2 + .10, damlaS(760, .10), -13, -.1, .15); S(V2 + .22, lp(whoosh(max(.4, V3 - V2 - .2), 1500, 500, 1.6, .7), 3000), -19, -.1, .2)
S(V3 + .05, squeak(1500, 520, PLP - V3 - .12), -20, -.1, .15); S(PLP, damlaS(520, .22), -3, -.1, .30); S(PLP + .07, damlaS(980, .12), -12, .1, .3); S(PLP + .02, tick(1800), -20, .2, .1); S(PLP + .78, tick(1800), -18, .2, .1)
# 16 rehber yukarı kazar: ağır ve düzenli
kazi_yatak(D1 + .05, D2, 7, -14, -.2)
for i in range(6): S(D2 - .5 + i * .09, kart(), -18 + i, -.1, .1)
S(PAT - .05, whoosh(.16, 500, 2400, .9, .7), -9, 0, .1); S(PAT, burst(.7), -5, 0, .3); S(PAT + .04, hp(whoosh(1.1, 3000, 900, .7, .15), 400), -11, 0, .35)
for i, n in enumerate(('D5', 'F#5', 'A5', 'D6')): S(PAT + .10 + i * .06, cel(nt(n), 1.0), -17, -.2 + i * .13, .4)
S(D3 + .05, thud(90, .25, 16, .7), -10, -.2, .2); S(D3 + .36, thud(80, .28, 15, .7), -9, .2, .2); S(D3 + .36, kart(.2), -14, .2, .2); S(D3 + .82, gasp(.42), -11, .2, .15); nefes(D3 + 1.35, False, 5, 1.1, .2)
# 17 son şaka: dal çıtlar, kar düşer
S(L1 + .5, chirp(3300), -26, -.5, .4); S(L1 + .66, chirp(3700), -27, -.5, .4); S(GUM - .62, lp(squeak(240, 200, .26), 1500), -18, .3, .15); S(GUM - .30, raw('wood_click_ff_2', .1, .8), -12, .3, .15); S(GUM - .28, whoosh(.28, 1600, 500, 1.0, .85), -14, .25, .1)
S(GUM, thud(66, .40, 11, .7), 0, .2, .15); S(GUM, lp(crash(.45), 1500), -6, .2, .15); [S(GUM + .10 + i * .06, kart(), -18 - i, .2, .15) for i in range(5)]
S(GUM + .62, tick(1700), -17, .2, .1); S(GUM + .92, slurp(.26), -7, -.15, .04)

# ================= ORTAM: fırtına -> boğuk kar altı -> açık hava =================
bed(0, K4 + .2, wind(K4 + .4, 300, 900) + .4 * hp(noise(K4 + .4), 3000) * .3, -15, .02, .3)
bed(K4 + .1, PAT, lp(noise(PAT - K4), 130) + .25 * bp(noise(PAT - K4), 180, 320), -31, .8, .02)  # kar kütlesinin basıncı
bed(PAT, DUR, wind(DUR - PAT + .1, 380, 620), -29, .05, .1)

# ================= MÜZİK: her kalıp t1'de SERT kesilir =================
m_kanca(.06, K3, bpm=172); m_patlama(K4 + .02, b=.22)
m_bekleyis(G1 + .3, LAM - .02)
m_tembel(G2, R1 - .02, g=-2); m_sinsi(R1, R4 - .02)        # damladan önce sus
m_bekleyis(F1 + .05, F2 - .02); m_sinsi(F2, E1 - .04, bpm=190)
m_kovalama(E1 + .25, TOK, bpm=158)                          # kazı kovalamacası TOK'ta biter
m_bekleyis(B4, S1 - .04)
m_tembel(C1 + .05, C3 + .10, g=-3); m_vah(C4 + .42)
m_bekleyis(Y1 + .9, Y2 + dd + .04); m_patlama(Y2 + dd + .06, b=.24)
m_sinsi(T1, T3 + .56); m_tembel(V1 + .1, V2 + .06, g=-2)    # damla düşerken müzik yok
m_kovalama(D1 + .1, PAT, bpm=132); m_zafer(PAT + .55, b=.28)
m_tembel(L1 + .05, GUM - .34, g=-2); m_son(DUR - .30)

bitir()
