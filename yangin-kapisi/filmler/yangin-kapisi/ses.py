# YANGIN KAPISI sesleri. Çalıştır: python filmler/yangin-kapisi/ses.py -> ses/mix.wav
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *

# --- zaman çapaları: film.js ile AYNI
q = lambda k, e='a': Q[k][e]
T2 = wd('alarm', 'yangın') - .06; T3 = q('kosu') - .08; T4 = wd('kosu', 'panikle') - .06; T5 = wd('kosu', 'acil') - .06; T6 = q('ama') - .06; T7 = wd('ama', 'kolu') - .06; TERS = wd('ama', 'ters'); T8 = wd('ama', 'metal') - .06; DOK = wd('ama', 'dokundu') + .10
T9 = q('isi') - .06; T10 = wd('isi', 'kontrol') - .06; T11 = q('guldu') - .06; T12 = q('laf') - .06; T13 = q('itf') - .06; T14 = q('acti') - .05; T15 = wd('acti', 'kapıyı') - .06; TAC = wd('acti', 'açtı') + .10; TF = q('acti', 'b') + .50; T17 = wd('alev', 'onu') - .06; YERE = wd('alev', 'savurdu') + .12
T18 = q('kapat') - .08; KAP = wd('kapat', 'kapattı') + .22; T19 = wd('kapat', 'herkesi') - .10; T20 = q('ders') - .34; T21 = wd('ders', 'yangında') - .06; T22 = wd('ders', 'sıcaklık') - .06; T23 = q('oksijen') - .06; AC2 = wd('oksijen', 'açtığınızda') + .12; T24 = wd('oksijen', 'içeri') - .05; T25 = wd('oksijen', 'alevi') - .05; PAT = wd('oksijen', 'patlama') + .05
T26 = q('tersi') - .08; T27 = wd('tersi', 'ısıyı') - .05; HIS = wd('tersi', 'hissedersiniz'); T28 = q('refleks') - .06; CEK = wd('refleks', 'refleksle') + .16; T29 = wd('refleks', 'de') - .30; T30 = q('son') - .06; T31 = wd('son', 'kapıyı') - .06; DUR_ = wd('son', 'açmak') + .05; T32 = wd('son', 'açmadan') - .06; SIRT = wd('son', 'sırtıyla') + .05

# --- bu filme özgü sesler
def zil(d, hz=13):  # yangın zili: hızlı tokmak, madeni tınlama
    n = int(SR * d); x = np.zeros(n + SR); t = tt(.5); v = sum(a * np.sin(2 * PI * f * t + f) * np.exp(-t * k) for f, a, k in ((1180, 1, 9), (1873, .7, 13), (2710, .5, 19), (3985, .35, 28), (612, .4, 12)))
    for i in range(int(d * hz)): j = int(i / hz * SR); x[j:j + len(v)] += v * (.85 + .15 * rng.random())
    return nrm(x[:n])
def citirti(d, yog=16):  # ateş: pes uğultu + rastgele çıtırtılar
    x = nrm(lp(noise(d), 260)) * (.75 + .25 * np.sin(2 * PI * 1.7 * tt(d))) + .35 * nrm(bp(noise(d), 500, 1800)) * (.6 + .4 * np.sin(2 * PI * 3.1 * tt(d) + 1))
    for _ in range(int(d * yog)):
        c = nrm(bp(noise(.03), 1400, 6500) * np.exp(-tt(.03) * (120 + 200 * rng.random()))); i = rng.integers(0, max(1, len(x) - len(c))); x[i:i + len(c)] += c * (.25 + .5 * rng.random())
    return nrm(x)
def ates(d=1.2): t = tt(d); return nrm(np.tanh(1.6 * nrm(sweepf(noise(d), np.interp(t, [0, .12, d], [240, 1500, 320]), 1.0) * np.interp(t, [0, .05, .3, d], [0, 1, .7, 0]) + .9 * lp(noise(d), 150) * np.exp(-t * 3)) + .5 * thud(46, d, 5, .2)[:len(t)]))
def ciz(d=.5): t = tt(d); return nrm(hp(noise(d), 4200) * np.exp(-t * 6) * (.7 + .3 * rng.random(len(t))))  # cızz
def ayak(p=1.0): return nrm(raw('Conga-HitN_v3_rr1_Sum', .10, .9 * p, rel=.05) + .3 * bp(noise(.10), 300, 1400)[:int(.10 * SR)] * np.exp(-tt(.10) * 50))
def adimlar(a, b, ara, g, pan=.4):
    i = 0; t = a
    while t < b: S(t, ayak(.85 + .1 * ((i * 3) % 4)), g, (-1) ** i * pan, .2); t += ara; i += 1
def civ(p=1.0, d=.09): return nrm(chirp(1500 * p, d) + .4 * squeak(900 * p, 1300 * p, d)[:len(tt(d))])  # oksijen cikirtisi

# ================= EFEKTLER =================
S(.04, wind(1.5), -23, 0, .3); S(T2 - .28, whoosh(.28, 400, 2400, 1.0, .8), -17, 0, .1)
# 2 zil: ilk an açıkta, sonra yatağa iner
S(T2 + .02, zil(.55), -17, -.15, .2); S(T2 + .02, raw('metal_hit3', .22, 1.4, rel=.15), -17, -.1, .2)
# 3 kapılar sırayla açılır
for i, a in enumerate((.02, .26, .50, .74)): S(T3 + a, slam(1.1 + .08 * i, .2, .26), -11 - i, (.5, -.4, .3, -.2)[i], .3); S(T3 + a + .05, squeak(700 + 90 * i, 1100 + 80 * i, .10), -25, (.5, -.4, .3, -.2)[i], .2)
adimlar(T3 + .3, T5 + .45, .072, -21, .6); S(T5 + .48, thud(90, .25, 18, .6), -11, 0, .2)
for i in range(3): S(T5 + .55 + i * .12, squeak(520 - 60 * i, 380 - 40 * i, .08), -25, .4 - .4 * i, .15)
# 6 tek yudum
S(T6 + 1.45, slurp(.26), -10, .05, .05); adimlar(T6 + .1, T6 + 1.2, .44, -24, .1)
# 7-8 el döner ve dokunur
S(TERS, whoosh(.22, 700, 1900, 1.1, .6), -17, .1, .1); S(TERS + .28, cel(nt('A5'), .7), -17, .1, .2); S(DOK, raw('metal_hit5', .18, .8, rel=.12), -15, 0, .2); S(DOK + .03, ciz(.55), -21, 0, .15)
# 9-10 ısı yükselir
S(T9 + .1, whoosh(1.7, 240, 1500, .9, .85), -21, 0, .2); S(T10 + 1.12, tick(900), -16, .1, .1); S(T10 + 1.34, pop(700), -20, .1, .1)
# 12 okşama taklidi
o = wd('laf', 'okşayacak')
for i in range(3): S(o - .05 + i * .22, whoosh(.16, 1900, 900, 1.2, .5), -24, .2, .05)
# 13 dur
S(q('uyari') - .10, whoosh(.16, 500, 1700, 1.2, .8), -16, .15, .1); S(q('uyari') + .02, thud(110, .2, 22, .3), -13, 0, .1)
# 14 umursamaz adımlar
adimlar(T14 + .05, T15 - .05, .21, -18, .15); S(T15 + .30, raw('metal_hit5', .16, 1.1, rel=.1), -17, .1, .2)
# 15 TAK, sonra kapıya emilen hava
e_tak(TAC, -4); S(TAC + .02, squeak(300, 210, .22), -18, .1, .25); S(TAC + .20, sg.convolve(whoosh(max(.3, TF - TAC - .20), 500, 3600, 1.0, .96), [1.0]), -11, 0, .15)
# 16-17 alev
S(TF, burst(1.0), -5, 0, .35); S(TF, ates(1.6), -7, 0, .3); S(TF + .10, slam(.8, .4, .3), -13, -.5, .3); S(T17 - .05, ates(.7), -11, 0, .2); S(T17, whoosh(max(.3, YERE - T17), 2600, 500, .9, .3), -12, 0, .2)
S(YERE, thud(62, .4, 11, .6), -5, 0, .25); S(YERE, crash(.5), -17, 0, .2); S(YERE + .12, squeak(900, 520, .50), -21, 0, .15); S(YERE + .74, pop(300), -14, 0, .1)
# 18 kapıyı kapatır
adimlar(T18 + .3, KAP - .1, .10, -17, .1); S(T18 + .35, squeak(260, 420, .6), -23, -.1, .25); S(KAP, slam(.75, .4, .4), -3, 0, .3); S(KAP, thud(52, .5, 9, .5), -6, 0, .3); S(KAP + .02, raw('metal_hit3', .3, .7, rel=.2), -11, 0, .3)
# 19-20 kalabalık balkona; oh
adimlar(T19 + .1, T20, .08, -22, .5); S(T20 + .10, breath(.55, 1300, 600), -15, 0, .2); S(T20 + .02, wind(1.0, 300, 500), -25, 0, .3)
# 22 termometre
S(T22 + .1, whirr(max(.5, wd('ders', 'dereceye') + .05 - T22), 9, 26, 500, 1500), -23, .1, .1)
for i, f in enumerate((700, 850, 1050, 1300)): S(T22 + .2 + i * .22, tick(f), -17, .1, .1)
S(q('ders', 'b') + .02, raw('metal_hit5', .2, 1.9, rel=.15), -16, .1, .2)
# 23-24 kapı ve oksijenler
S(AC2, slam(1.0, .5, .3), -9, 0, .2); S(AC2, squeak(320, 240, .15), -21, 0, .2)
for i in range(6): S(T23 + .15 + i * .17, civ(1.1 + .12 * ((i * 5) % 4)), -25, -.5, .1)
i = 0; t = AC2 + .15
while t < PAT - .08: S(t, civ(1.0 + .14 * ((i * 7) % 5), .07), -22, -.6 + 1.0 * (t - AC2) / (PAT - AC2), .12); t += .085; i += 1
S(T24, whoosh(max(.5, PAT - T24), 400, 2600, .8, .95), -17, -.1, .15)
# 25 patlama
S(PAT, burst(1.2), -4, 0, .35); S(PAT, ates(1.4), -7, 0, .3)
# 26-28 elin tersi
S(HIS - .02, ciz(.7), -20, .1, .15)
for i in range(3): S(T27 + .15 + i * .26, tick(1200 + 150 * i), -21, .1, .15)
S(CEK, whoosh(.18, 900, 3200, 1.1, .4), -11, .1, .1); S(CEK + .02, squeak(620, 1250, .13), -16, .1, .1)
for i in range(5): S(CEK + .12 + i * .10, flap(.09, 30, 30) if False else whoosh(.08, 1500, 900, 1.1, .5), -23, (-1) ** i * .2, .05)
# 29 avuç
for i, n in enumerate(('E5', 'A5', 'Db6')): S(T29 + .18 + i * .08, cel(nt(n), .8), -18, .1, .25)
S(q('refleks', 'b') + .04, slurp(.24), -9, .05, .05)
# 31-32 uzanır, durur, sorar
S(T31 + .12, whoosh(.28, 600, 2200, 1.1, .7), -14, .2, .1); S(DUR_, squeak(700, 420, .07), -17, .2, .1); S(SIRT, raw('wood_click_f', .1, .8), -11, .2, .25); S(SIRT + .05, cel(nt('A5'), .9), -16, .2, .25); S(SIRT + .13, cel(nt('D6'), 1.0), -17, .2, .25)
S(q('son', 'b') + .18, slurp(.26), -8, .05, .05); S(DUR - .36, whoosh(.30, 1800, 260, 1.0, .5), -16, 0, .1)

# ================= ORTAM =================
bed(T2 + .5, T6, zil(T6 - T2 - .5), -31, .05, .10); bed(T6, T11, lp(zil(T11 - T6), 1500), -40, .1, .1); bed(T11, TAC, lp(zil(TAC - T11), 2200), -37, .05, .01); bed(TF, T20, lp(zil(T20 - TF), 1600), -39, .1, .1)
bed(.1, T2, citirti(T2 - .1), -31); bed(T7, TAC, lp(citirti(TAC - T7), 700), -32, .3, .01); bed(TAC, TF, citirti(TF - TAC, 26), -22, .02, .02); bed(TF, KAP, citirti(KAP - TF, 34), -20, .02, .02); bed(KAP, T20, lp(citirti(T20 - KAP), 600), -33)
bed(T21, PAT, citirti(PAT - T21, 20), -28, .1, .02); bed(PAT, T26, citirti(T26 - PAT, 36), -20, .02, .05); bed(T26, T29, lp(citirti(T29 - T26), 800), -31)
bed(0, DUR, lp(noise(DUR), 200), -41, .05, .1)

# ================= MÜZİK =================
m_sinsi(.06, T2, bpm=150)
m_kovalama(T2 + .55, T5 + .48, bpm=164)     # alarmdan kapıya; yığılınca susar
m_tembel(T6, DOK - .25)                     # emeklinin teması; dokunuş sessizlikte
m_bekleyis(T9 + .2, T11 - .05)              # ısı yükselirken
m_tembel(T11, T13, bpm=100, g=-1)           # ukala gencin salınışı; uyarı çıplak kalır
m_sinsi(T14, TAC - .16)                     # kapıya yürüyüş, TAK'ta susar
m_patlama(TF + .08, b=.24)
m_kovalama(T18 + .05, KAP, bpm=160)         # kapı çarpınca kesilir
m_tembel(T19, T21, g=-1)
m_sinsi(T21, AC2, bpm=140)
m_kovalama(AC2 + .10, PAT - .05, bpm=172)   # oksijen akını
m_patlama(PAT + .06, b=.22)
m_tembel(T26, CEK, g=-1); m_vah(CEK + .40)
m_tembel(T29, T30 - .10)
m_tembel(T30, DUR_ - .02, g=-1)             # sabah; el havada donunca susar
m_bekleyis(DUR_ + .15, SIRT); m_zafer(q('son', 'b') + .02, b=.16); m_son(DUR - .28)

bitir(soz_guc=[(wd('alarm', 'çaldı'), q('alarm', 'b'), 2.5), (wd('alev', 'savurdu'), q('alev', 'b'), 3), (TAC - .12, q('acti', 'b'), 4.5), (q('itf'), q('itf', 'b'), 1.5)])
