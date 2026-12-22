# 1.000.000 ROBOT sesleri. Çalıştır: python filmler/milyon-robot/ses.py  -> ses/mix.wav
# Kural: her sesin ekranda görünen bir sebebi olsun; müzik TAK, THUNK, ÇIN ve esprilerde SERT kesilir.
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *
A = lambda i: Q[i]['a']; B = lambda i: Q[i]['b']

# --- zaman çapaları: film.js ile AYNI
T2 = A('milyon') - .06; T3 = A('bekci') - .05; T4 = A('sarj') - .06; T5 = A('kural') - .08; T5b = wd('kural', 'red') - .10; T6 = A('uyku') - .06; T7 = A('ama') - .06; T8 = B('ama') + .26; TAC = B('ama') + .78; T9 = TAC + .34; TK = TAC + .72; T10 = TK + .36; T11 = A('panik') - .22
T12 = A('kosmaz') - .06; TW = wd('sandalye', 'warm'); T13 = A('hareket') - .06; TZ = B('hareket') + .10; T14 = A('uc') - .06; T15 = A('mobilya') - .30; TF = wd('mobilya', 'furn'); T16 = B('mobilya') + .38; TS = T16 + .86; T17 = A('plan') - .06; T18 = A('cay') - .06; TC = B('cay') + 2.02; T19 = TC - .50; T20 = TC + .36; TD = TC + .62
T21 = A('birakmaz') - .06; T22 = A('seker') - .06; T23 = A('santim') - .06; T24 = wd('santim', 'inch') - .32; T25 = A('pil') - .06; T0 = wd('pil', 'zero') + .30; T26 = B('pil') + .34; TU = T26 + .42; T27 = TU + .62; T27b = T27 + .86; T28 = A('meger') - .08
T30 = A('sabah') - .06; T31 = A('hala') - .06; TP = wd('hala', 'one'); T32 = A('kablo') - .06; T33 = A('sucu') - .06; T34 = A('yine') - .06; TAC2 = wd('yine', 'plug') + .14; T35 = TAC2 + .46

# --- robot sesleri
def bip(f0=900, f1=None, d=.09, k=.35):  # kare dalga bip, yumuşatılmış
    t = tt(d); f = np.geomspace(f0, f1 or f0, len(t)); ph = 2 * PI * np.cumsum(f) / SR; return fade(nrm(lp(np.sin(ph) + k * np.sign(np.sin(ph)), 4200)), .003, .025)
def servo(d=.22, f0=180, f1=420): t = tt(d); f = np.geomspace(f0, f1, len(t)); x = sg.sawtooth(2 * PI * np.cumsum(f) / SR); return nrm(bp(x, 250, 2600) + .25 * bp(noise(d), 1500, 4000)) * pts(d, (0, 0), (.15, 1), (.8, .8), (1, 0))
def adim(p=1.0): return nrm(raw('metal_hit3', .09, 1.5 * p, rel=.05)[:int(.09 * SR)] * .5 + thud(110 * p, .09, 40, .8)[:int(.09 * SR)])  # küçük metal ayak
def teneke(p=1.0, d=.28): x = raw('metal_hit5', d, p, rel=.14); y = thud(92 * p, d, 20, .6); n = min(len(x), len(y)); return nrm(x[:n] + 1.1 * y[:n])  # devrilen robot
def kalabalik(a, b, g, hiz=.075):  # yürüyen ordu: çok sayıda küçük ayak
    k = a; i = 0
    while k < b - .06: S(k, adim(.8 + .5 * rng.random()), g - 3 * rng.random(), rng.random() * 1.6 - .8, .4); k += hiz * (.7 + .6 * rng.random()); i += 1
def zap(d=.20): t = tt(d); f = np.geomspace(2600, 240, len(t)); return fade(nrm(np.sin(2 * PI * np.cumsum(f) / SR + 2.5 * np.sin(2 * PI * 95 * t)) + .3 * hp(noise(d), 3000)) * np.exp(-t * 13), .001, .03)
def sonme(d=.55): t = tt(d); f = np.geomspace(620, 58, len(t)); return nrm(lp(np.sin(2 * PI * np.cumsum(f) / SR) + .4 * sg.sawtooth(2 * PI * np.cumsum(f) / SR), 1800)) * pts(d, (0, 1), (.7, .7), (1, 0))  # güç kesiliyor
def guc(d=.9, f0=48, f1=150): t = tt(d); f = np.geomspace(f0, f1, len(t)); return nrm(lp(sg.sawtooth(2 * PI * np.cumsum(f) / SR) * (.7 + .3 * np.sin(2 * PI * 18 * t)), 900)) * pts(d, (0, 0), (.5, .6), (.9, 1), (1, 0))
def zil(d=1.1): t = tt(d); return nrm(sum(a * np.sin(2 * PI * f * t) * np.exp(-t * k) for f, a, k in ((2093, 1, 4), (3951, .55, 6), (5587, .3, 9), (1046, .25, 5))))  # kaşığın bardağa değmesi

# ================= EFEKTLER =================
# 1 kızgın robot, sonra geri uçuş, sonda esneme
S(.02, thud(46, .6, 8), -9, 0, .3); S(.03, bip(320, 210, .24, .8), -15, .05, .2); S(.30, servo(.25, 160, 380), -21, .3, .2); S(.03, raw('metal_hit3', .3, .8, rel=.2), -17, -.2, .3)
S(.58, whoosh(1.25, 380, 2800, .9, .5), -12, 0, .2); S(1.6, whoosh(.8, 2600, 380, 1.0, .3), -15, 0, .2); kalabalik(.1, 2.5, -20, .06)
for i in range(7): S(.75 + i * .17, bip(420 + 130 * ((i * 5) % 6), None, .06), -25, (-1) ** i * .7, .4)
S(2.16, fade(nrm(lp(pitch(stretch(vx('yawn'), 1.0), .85), 3600)), .05, .2), -9.5, .05, .12)
# 2 sessiz depo: uyuyan robotların yavaş bipleri
S(T2, thud(56, .7, 7, .2), -15, 0, .5)
for i in range(4): S(T2 + .25 + i * .34, bip(660 if i % 2 else 520, None, .12, .0), -26, (-1) ** i * .5, .6)
# 3-4 tek bekçi, telefon
S(T3 + .05, breath(.4, 1300, 600, False), -19, 0, .08); S(T4 + .02, whoosh(.14, 700, 1700), -20, 0, .1)
for q in (.12, .27): S(T4 + q, bip(880, 700, .10, .1), -17, .1, .1)
# 5 kural tabelası ve fiş
S(T5 + .03, raw('metal_hit5', .22, 1.3, rel=.15), -17, .2, .2); S(T5b, whoosh(.3, 500, 1500, 1.1), -19, .2, .1); S(T5b + .16, nrm(lp(np.sin(2 * PI * 100 * tt(.7)) + .5 * np.sin(2 * PI * 200 * tt(.7)), 600)) * pts(.7, (0, 0), (.3, 1), (1, 0)), -25, .3, .05)
# 6 uyuyan robot: elektronik horultu
for i in range(2): S(T6 + .12 + i * .66, nrm(lp(sg.sawtooth(2 * PI * np.cumsum(np.geomspace(95, 130, int(.42 * SR))) / SR) * (.6 + .4 * np.sin(2 * PI * 24 * tt(.42)[:int(.42 * SR)])), 700)) * pts(.42, (0, 0), (.6, 1), (1, 0))[:int(.42 * SR)], -20, .1, .2); S(T6 + .56 + i * .66, bip(980, 1180, .13, .0), -25, .1, .3)
# 7-8 telefon ölüyor, el fişe gider
S(wd('ama', 'die') - .04, bip(700, 420, .22, .15), -17, .1, .1); S(T8 + .04, whoosh(.24, 500, 1300, 1.1), -18, .3, .1); S(TAC - .30, squeak(300, 380, .20), -22, .4, .1)
e_tak(TAC, -2); S(TAC + .02, sonme(.40), -15, .3, .2); S(TAC, zap(.12), -19, .4, .1)
# 9 THUNK: ağır şalter; ardından tam sessizlik, sonra güç yükselir
S(TK, slam(.8, .4, .34), -3, .2, .25); S(TK, thud(50, .7, 7, .5), -4, 0, .35); S(TK + .01, raw('metal_hit3', .3, .7, rel=.2), -11, .2, .3); S(TK + .10, bip(1200, 1600, .09, .1), -20, .2, .1)
# 10 uyanış dalgası
S(T10 - .02, guc(1.0), -11, 0, .3)
for i in range(16): u = i / 15; S(T10 + .04 + 1.0 * u ** .85, bip(300 + 45 * i, 420 + 60 * i, .07, .6), -16 - 7 * u, (-1) ** i * (.25 + .5 * u), .25 + .3 * u)
for i in range(4): S(T10 + .06 + i * .17, servo(.18, 170 + 40 * i, 420), -19, (-1) ** i * .4, .25)
# 11 telsiz
e_telsiz(A('panik') - .12, B('panik')); kalabalik(T11, T12, -20, .055)
for i in range(5): S(T11 + .1 + i * .31, bip(280 + 60 * (i % 3), 200, .12, .8), -24, (-1) ** i * .7, .5)
# 12 koltuğa gömülür (müzik yok): gıcırtı ve hava
kalabalik(T12, T13 - .1, -27, .07); S(TW - .06, squeak(420, 250, .22), -13, 0, .08); S(TW + .02, breath(.42, 1400, 420, False), -13, 0, .06)
# 13 sinek + lazer
d = TZ - T13; t = tt(d); S(T13, nrm(lp(sg.sawtooth(2 * PI * np.cumsum(205 + 26 * np.sin(2 * PI * 5.1 * t)) / SR), 1700)) * (.6 + .4 * np.sin(2 * PI * 2.3 * t)), -21, .15, .1)
for i in range(6): S(T13 + .10 + i * .24, bip(1250, None, .045, .1), -23, -.2, .1)
for i in range(4): S(TZ - .34 + i * .08, bip(1700, None, .035, .1), -20, 0, .1)
S(TZ - .02, zap(.24), -8, 0, .2); S(TZ + .05, burst(.3), -17, 0, .2)
# 14 üç yıl: boşlukta tek ağ esnemesi ve servo
for i in range(4): S(T14 + .30 + i * .52, servo(.16, 240, 330 if i % 2 else 200), -23, (-1) ** i * .5, .25)
S(wd('uc', 'years') + .30, twang(50, 48, .3), -20, .4, .2)
# 15 tarama ve karar
S(T15, servo(.30, 300, 900), -20, 0, .1)
k = T15 + .05
while k < TF - .08: S(k, bip(900 + 260 * (k - T15), None, .03, .1), -23, 0, .1); k += .085
S(TF + .02, bip(1046, None, .10, .1), -14, 0, .15); S(TF + .13, bip(1568, None, .18, .1), -14, 0, .2)
for i in range(3): S(TF + .28 + i * .16, tick(1500 + 200 * i), -18, .3, .05)
# 16 saksı
S(T16 + .12, servo(.36, 170, 520), -17, -.2, .15); S(TS, woodhit(1.5, .2), -7, 0, .12); S(TS, thud(170, .14, 32, .6), -9, 0, .1); S(TS + .03, crash(.2), -24, 0, .1); S(T16 + 1.0, bip(784, 1046, .14, .05), -18, -.2, .2); kalabalik(T16 + 1.05, T17 + .3, -21, .07)
# 17-18 plan ve çay
S(T17 + .20, breath(.25, 700, 1300), -21, 0, .06); s0 = B('cay')
for q, l in ((.02, .28), (.54, .32), (1.02, .30)): S(s0 + q, squeak(250, 310, l), -21, -.2, .08)  # kol gıcırdayarak uzar
for i in range(4): S(s0 + .15 + i * .40, tick(1900 if i % 2 else 1500), -20, .3, .3)  # sessizlikte duvar saati
# 19 ÇIN: tek başına, upuzun
S(TC, zil(1.0), -5, -.1, .5); S(TC + .09, zil(.5), -15, -.1, .5); S(TC + .18, zil(.4), -22, -.1, .5)
# 20 bütün kafalar
for i in range(14): S(TD - .01 + i * .009, click_(1.1 + .06 * i, 0), -13 - .4 * i, rng.random() * 1.6 - .8, .35)
S(TD, servo(.16, 300, 900), -10, 0, .25); S(TD + .01, slam(1.0, .2, .3), -8, 0, .35); S(TD + .16, bip(300, 180, .35, .9), -15, 0, .4); e_telsiz(A('panik2') - .10, B('panik2')); kalabalik(TD + .55, T21, -23, .05)
# 21 yudum: müzik yok, ordu gelirken höpürtü
kalabalik(T21, T22, -21, .055); S(T21 + .66, slurp(.42, 1.0), -7, 0, .03); S(T21 + 1.18, breath(.26, 1300, 700, False), -17, 0, .05)
# 22 iki şeker
kalabalik(T22, T23, -22, .06)
for w in (wd('seker', 'two') - .02, wd('seker', 'sug') + .06): S(w + .18, nrm(thud(420, .09, 50, .3) + .5 * pop(700, .09)[:int(.09 * SR)]), -11, -.1, .1)
# 23-24 çember ve pençe
kalabalik(T23, T24, -16, .035); S(T23, guc(T24 - T23, 60, 170), -17, 0, .3); S(T24, servo(.30, 200, 760), -11, -.3, .15); S(T24 + .30, raw('metal_hit3', .12, 1.6, rel=.08), -13, 0, .2)
k = T24 + .5
while k < T0 - .05: S(k, bip(1000, None, .06, .2), -20, .1, .15); k += max(.10, .34 * (T0 - k) / (T0 - T24) + .08)
# 25 sıfır
S(T0, bip(900, 860, .30, .1), -12, 0, .15); S(T0 + .42, sonme(.60), -10, 0, .2)
# 26 üfler, robot devrilir
S(TU - .30, breath(.18, 700, 1500), -17, .2, .05); S(TU - .02, breath(.30, 2200, 1100, False), -9, .1, .05); S(TU + .10, squeak(520, 300, .26), -15, -.2, .15); S(T27 - .02, teneke(.9, .4), -4, -.2, .3)
# 27 domino: önce tek tek, sonra uğultuya dönüşür; ritim hızlanır
for r in range(7):
    for q in range(3): S(T27 + .44 + r * .105 + q * .02, teneke(.85 + .06 * r + .05 * q), -6.5 - (3 if q else 0), -.5 + .4 * q, .28)
k = T27b + .32; i = 0
while k < T27b + 2.35: u = (k - T27b - .32) / 2.03; S(k, teneke(.75 + .7 * rng.random(), .22), -9 - 12 * u, rng.random() * 1.5 - .75, .35 + .3 * u); k += .072 - .028 * u; i += 1
rg = lp(noise(2.2), 160); S(T27b + .2, nrm(rg) * pts(2.2, (0, 0), (.3, 1), (1, 0)), -12, 0, .3); S(T27b + 2.42, teneke(1.5, .3), -17, .5, .6)  # geç kalan son robot
# 28-29 üzgün robot: küçük titrek bipler
for dt_, f0, f1 in ((.22, 880, 780), (.46, 780, 640), (.80, 700, 540)): S(T28 + dt_ - .05, bip(f0, f1, .18, .0), -20, .1, .3)
S(wd('meger', 'out') + .30, bip(660, 990, .26, .0), -18, .3, .3)
# 30 sabah
for i in range(6): S(T30 + .22 + i * .20 + (i % 2) * .05, chirp(3200 + 420 * ((i * 3) % 4), .08), -25, -.6 + .2 * (i % 5), .4)
S(T30 + .62, slurp(.30), -10, 0, .05)
# 31 yüzde bir: gözler açılır
S(TP, squeak(480, 960, .15), -15, .05, .12); S(TP + .02, gasp(.26), -16, 0, .08); S(TP + .10, bip(700, 420, .22, .15), -17, .1, .1); S(TP + .70, breath(.32, 1100, 500, False), -18, 0, .08)
# 32 boş kablo sallanır
for i in range(3): S(T32 + .08 + i * .40, squeak(620 - 60 * i, 520 - 60 * i, .12), -22, .2, .15)
S(T32 + .26, raw('metal_hit5', .10, 1.8, rel=.06), -21, .3, .2)
S(T33 + .10, breath(.22, 900, 1600), -20, 0, .05)
# 34 mavi fiş (son sözcüğe yer açık)
S(TAC2 - .40, squeak(300, 380, .20), -23, -.4, .1); e_tak(TAC2, -4); S(TAC2 + .05, slam(.8, .4, .3), -8, -.2, .25); S(TAC2 + .06, thud(50, .6, 7, .5), -8, 0, .3)
# 35 depo 2
S(T35 - .02, guc(1.1, 60, 210), -11, 0, .3)
for i in range(14): u = i / 13; S(T35 + .06 + .95 * u ** .85, bip(380 + 50 * i, 520 + 66 * i, .07, .5), -16 - 5 * u, (-1) ** i * (.25 + .5 * u), .25 + .3 * u)
kalabalik(T35 + .8, DUR - .2, -19, .055); S(T35 + .82, slurp(.40), -6, 0, .03); S(DUR - .40, whoosh(.32, 1800, 260, 1.0, .5), -16, 0, .1)

# ================= ORTAM =================
bed(0, DUR, lp(noise(DUR), 240) + .06 * bp(noise(DUR), 500, 1400), -37, .02, .05)                                       # koca depo
hum = lambda d, f=50: nrm(lp(noise(d), 300)) * .5 + .5 * np.sin(2 * PI * f * tt(d)) + .25 * np.sin(2 * PI * 2 * f * tt(d))
bed(T2, TAC, hum(TAC - T2), -30); bed(T10, T16, hum(T16 - T10, 60), -28); bed(TD, T0, hum(T0 - TD, 60), -28); bed(T30, T34, bp(noise(T34 - T30), 1500, 5000), -44); bed(T35, DUR, hum(DUR - T35, 70), -27)

# ================= MÜZİK =================
m_kanca(.02, T2)                          # dörtnala giriş, "One million robots"ta sus
M(T2 + .02, strs(nt('D2'), 1.4) * pts(1.4, (0, 0), (.3, 1), (1, 0)), -21, 0, .4); M(T2 + .02, strs(nt('A3'), 1.4) * pts(1.4, (0, 0), (.4, 1), (1, 0)), -27, 0, .4)
m_tembel(T3, T5 - .02)                    # tembel tema
m_sinsi(T5 + .04, T6 - .04, bpm=130)      # kural: parmak ucunda
m_tembel(T6, TAC - .05)                   # ninni gibi sürer, TAK'ta kesilir; THUNK çıplak
m_patlama(T10 + .04, b=.30)               # uyanış
m_sinsi(T11 + .08, B('panik') + .08)      # telsiz altında; "He doesn't run" ve "chair" çıplak
m_bekleyis(T13, TZ - .02)                 # sinek gerilimi
m_sinsi(T14 + .05, T15 - .06, bpm=120)
m_zafer(TS + .10)                         # mobilya sayılmanın zaferi
m_tembel(T17, B('cay') + .04)             # "over there"den sonra sessizlik: yalnız saat, gıcırtı, ÇIN
m_patlama(TD + .05, b=.17)
m_kovalama(T22, T24 - .02, bpm=165)       # "He does not leave the tea" çıplak kaldı; çember kapanana dek
m_bekleyis(T24 + .32, T0 - .02)
m_kovalama(T27 + .44, T28 - .12, bpm=150)
b = .42                                   # üzgün robot: çelesta ile küçük ağıt
for i, n in enumerate(['A5', 'F#5', 'G5', 'D5', 'Eb5', 'D5']): M(T28 + .16 + i * b, cel(nt(n), 1.0), -18, .1 * (-1) ** i, .4)
for i, c in enumerate((('D3', 'A3'), ('G3', 'Bb3'), ('D3', 'F#3'))): [M(T28 + .16 + i * 2 * b, strs(nt(n), .84) * pts(.84, (0, 0), (.3, 1), (1, 0)), -22, 0, .35) for n in c]
m_zafer(T30 + .12); m_tembel(T30 + 1.35, TP - .02, g=-1)
m_vah(TP + .74)
m_tembel(T32, T34 - .05, g=-1.5); m_sinsi(T34, TAC2 - .05)
m_patlama(T35 + .05, b=.24); m_kovalama(T35 + .85, DUR - .42, bpm=170); m_son(DUR - .34)

bitir(soz_guc=[(TAC2 - .02, B('yine'), 3.0), (T24, B('santim'), 1.5), (A('panik2'), B('panik2') + .05, 4.0), (A('panik') - .02, A('panik') + .40, 3.5), (wd('pil', 'batt') - .02, B('pil'), 3.0)])
