# 1.000.000 ALIENS sesleri. Çapalar film.js ile AYNI. Çalıştır: python filmler/uzayli-kargo/ses.py
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *
A = lambda i: Q[i]['a']; B = lambda i: Q[i]['b']
sifir = [w['a'] for w in D['words'] if w['l'] == ids.index('zero') and w['w'].lower().startswith('zero')]
T1b = A('cant') - .06; T1c = A('pkg') - .06; TCAR = A('cars') - .08; TSIG = A('sig') - .06; TVAN = A('van') - .06; TTRK = A('trk') - .06; TTRK2 = TTRK + .86; TSP = A('spec') - .06; TYR = A('yrs') - .06; TGA = A('gate') - .06; TBAM = wd('gate', 'dead') + .06; TNU = A('num') - .06; TGU = B('num') + .08; TBIP = TGU + .22
TCL = A('cln') - .06; TSPL = A('blend') - .06; TSNAP = A('spot') + .02; TSPO = A('spot') + .52; TBZ = A('buzz') - .06; TMI = A('miss') - .06; TSIL = B('moth') + .02; TEYE = A('wake') - .10; TWK = TEYE + .62; TFR = A('frz') - .06; TDROP = wd('frz', 'freeze') - .08
TBE = A('beam') - .06; THO = A('hood') - .06; TGRAB = wd('hood', 'grabs') + .10; TLIFT = B('hood') - .10; TCD = A('cd') - .06; TLA = A('las') - .06; TDO = A('dot') - .06; TCO = A('cour') - .06; TOP = wd('cour', 'opens') + .02; TPI = A('pin') - .06; TPW = A('pw') - .06; TOFF = A('pw') + .30; TDK = B('pw') - .02
TCI = A('city') - .06; TRI = A('rip') - .06; TRIP = wd('rip', 'rips') + .10; TCA = A('cab') - .06; TWR = B('cab') + .08; TPL = A('wrong'); TST = B('wrong') + .14; TST2 = TST + 1.45; TRE = A('re') - .06; TTAP = wd('re', 'reorder') + .12; TDING = A('chm') + .02; TTW = A('two') - .06

# ---------------- özel sesler
def horn(d=2.0): t = tt(d); x = sum(a * osc(np.full(len(t), f) * (1 + .004 * np.sin(2 * PI * .9 * t + f)), shape='saw') for f, a in ((36.7, 1), (55.0, .8), (73.4, .7), (73.9, .6), (110.2, .35))); x = sweepf(x, np.interp(t, [0, .10, .5 * d, d], [180, 1500, 700, 160]), .8) + .7 * lp(x, 160); return fade(nrm(np.tanh(1.7 * nrm(x))) * np.interp(t, [0, .05, .45 * d, d], [0, 1, .75, 0]), .004, .2)
def ding(): t = tt(1.3); return fade(nrm(sum(a * np.sin(2 * PI * f * np.maximum(t - o, 0)) * np.exp(-np.maximum(t - o, 0) * k) * (t >= o) for f, a, k, o in ((1174.7, 1, 5.5, 0), (2349.3, .28, 9, 0), (1760, 1, 4.2, .095), (3520, .25, 8, .095), (5280, .08, 14, .095)))), .001, .2)
def bip(f=990, d=.09): t = tt(d); return fade(nrm(np.sin(2 * PI * f * t) + .25 * np.sin(6 * PI * f * t)), .003, .02)
def mutlu(): return np.concatenate([bip(784, .07), bip(988, .07), bip(1319, .15)])
def hata(d=.42): t = tt(d); f = np.interp(t, [0, .15, d], [196, 185, 104]); return fade(nrm(lp(osc(f, shape='saw') + osc(f * 1.012, shape='saw'), 1500)) * np.interp(t, [0, .14, .17, .19, d], [1, 1, .15, 1, .3]), .003, .06)
def hum(d, f=62, w=6.3): t = tt(d); x = lp(osc(np.full(len(t), f), shape='saw') + osc(np.full(len(t), f * 1.503), shape='saw') + .6 * osc(np.full(len(t), f * 2.01), shape='saw'), 900) * (.72 + .28 * np.sin(2 * PI * w * t)); return nrm(x + .25 * sweepf(noise(d), 1400 + 700 * np.sin(2 * PI * w / 2 * t), 5))
def cekim(d, f0=160, f1=900): t = tt(d); f = np.geomspace(f0, f1, len(t)); return nrm(np.sin(2 * PI * np.cumsum(f * (1 + .05 * np.sin(2 * PI * 9 * t))) / SR) + .5 * np.sin(2 * PI * np.cumsum(1.5 * f) / SR)) * np.interp(t, [0, .2 * d, .85 * d, d], [0, 1, .8, 0])
def pew(r=1.0, d=.20): t = tt(d); f = (2600 * np.exp(-t * 17) + 210) * r; return fade(nrm(np.tanh(2 * np.sin(2 * PI * np.cumsum(f) / SR)) * np.exp(-t * 13) + .2 * hp(noise(d), 3000) * np.exp(-t * 50)), .001, .03)
def alarm(d): t = tt(d); f = np.where((t * 4.2) % 1 < .5, 740, 560); return nrm(lp(osc(f, shape='saw'), 2600)) * np.interp(t, [0, .01, d - .03, d], [0, 1, 1, 0])
def kapan(d=1.7): t = tt(d); f = 640 * np.exp(-t * 2.1) + 26; x = osc(f, shape='saw') + .7 * osc(f * .5, shape='saw') + .5 * osc(f * 1.505); return fade(nrm(sweepf(x, np.maximum(f * 4, 130), .9) + .5 * lp(x, 300)) * np.interp(t, [0, .04, .7 * d, d], [0, 1, .7, 0]), .003, .1)
def titres(): return np.concatenate([np.concatenate([motor(.16, 88) * pts(.16, (0, 0), (.1, 1), (.9, 1), (1, 0)), np.zeros(int(.05 * SR))]) for _ in range(2)])
def tink(): t = tt(.5); return fade(nrm(sum(a * np.sin(2 * PI * f * t) * np.exp(-t * k) for f, a, k in ((2210, 1, 26), (3790, .6, 34), (5620, .35, 48), (910, .5, 60)))), .0006, .05)
def kucuk_tik(): return raw('wood_click_f', .06, 2.3, rel=.04)
def uguldama(d, f=48): t = tt(d); return nrm(lp(osc(np.full(len(t), f), shape='saw'), 240) + .5 * lp(noise(d), 160))
def tirmanis(d, f0=110, f1=880): t = tt(d); f = np.geomspace(f0, f1, len(t)); return nrm(lp(osc(f, shape='saw') + osc(f * 1.01, shape='saw'), 3000) * .6 + sweepf(noise(d), f * 5, 1.6)) * (t / d) ** 1.8
def ayak(): return nrm(lp(noise(.09), 700) * np.exp(-tt(.09) * 45) + .5 * thud(95, .09, 30, .2)[:int(.09 * SR)])
def kalabalik(d, f=1.0):
    y = np.zeros(int(d * SR) + SR); V = ['wow', 'waa', 'eek', 'g2', 'g4']
    for i in range(int(26 * d)): v = pitch(vx(V[i % 5]), f * (1.05 + .6 * rng.random())); v = v[:int(.7 * SR)]; k = int(rng.random() * d * .85 * SR); y[k:k + len(v)] += fade(v, .03, .15) * (.4 + .6 * rng.random())
    return nrm(lp(y[:int(d * SR)], 4200) + .15 * bp(noise(d), 700, 2600))
def ep(m, d, g=1.0): t = tt(d); f = m2f(m); return fade((np.sin(2 * PI * f * t + 1.4 * np.exp(-t * 7) * np.sin(2 * PI * f * 2 * t)) * np.exp(-t * 1.7) + .16 * np.sin(2 * PI * f * 7 * t) * np.exp(-t * 16)) * (1 + .12 * np.sin(2 * PI * 4.6 * t)) * g, .006, .09)

# ================= EFEKTLER =================
# 1 kanca
S(0, horn(2.3), -9.5, 0, .5); S(0, thud(41, .8, 6), -10, 0, .3); S(.34, ding(), -13, .3, .25)
for i in range(7): S(.5 + i * .23, whoosh(.34, 500 + 170 * (i % 3), 260, 2.2, .5), -24, (-1) ** i * .7, .4)
S(T1b - .06, whoosh(.12, 900, 2600), -20, 0, .1); S(T1b + .28, slurp(.30, 1.0), -9.5, .05, .06); S(T1c + .02, ding(), -20, .2, .2)
# 2 sokak
S(TCAR - .06, whoosh(.3, 300, 1800), -15, 0, .3); S(TCAR, cekim(1.25, 120, 620), -16, 0, .4); S(TCAR, hum(1.3, 58), -17, 0, .3)
for i in range(6): S(TCAR + .05 + i * .11, squeak(420 + 70 * i, 700 + 60 * i, .13), -25, -.6 + .24 * i, .3); S(TCAR + .02 + i * .10, raw('metal_hit3', .16, .7 + .08 * i, rel=.1), -23, .6 - .24 * i, .3)
for k in (.12, .33): S(TCAR + .25 + k, bp(raw('wood_click_f', .1, .5), 300, 900), -30, -.5, .3)
S(TSIG + .06, whoosh(.22, 500, 1700), -19, -.2, .1)
for i in range(5): S(TSIG + .30 + i * .11, bip([587, 740, 880, 1109, 1480][i], .08), -16.5 + .4 * i, .25, .15)
S(TSIG + .86, mutlu()[:int(.14 * SR)], -40, 0, .1)
S(TVAN - .14, whoosh(.34, 260, 2400, 1.1, .5), -11, 0, .3); S(TVAN, horn(1.0), -17, 0, .4); S(TVAN + .05, hum(1.45, 73, 7.5), -13, 0, .3); S(TVAN + .10, cekim(1.35, 150, 760), -16.5, 0, .35)
for i in range(7): S(TVAN + .15 + i * .17, raw(['metal_hit3', 'wood_click_f'][i % 2], .14, .8 + .1 * (i % 3), rel=.1), -23, .5 * (-1) ** i, .25)
S(TTRK - .10, whoosh(.24, 400, 3400, 1.3), -13, 0, .2)
for i in range(8): S(TTRK + .05 + i * .10, bip(660 + 70 * i, .035), -24, .2, .1)
S(TTRK2 - .02, mutlu(), -14, .15, .2)
# 3 uzman
S(TSP - .10, whoosh(.52, 300, 3000, 1.2, .7), -10, .5, .2); S(TSP + .05, nrm(bp(noise(.45), 1800, 7000)) * pts(.45, (0, .2), (.4, 1), (1, 0)), -19, .3, .2); S(TSP + .42, burst(.8), -6, 0, .4); S(TSP + .42, thud(42, .7, 6), -7, 0, .3)
S(TYR + .30, raw('metal_hit3', .10, 1.25, rel=.07), -10, -.1, .2); S(TYR + .30, click_(.7), -11, -.1, .2); S(TYR + .50, raw('metal_hit3', .16, .85, rel=.1), -7, .1, .25); S(TYR + .50, woodhit(1.8, .2), -11, .1, .2); S(TYR + .54, cekim(.5, 300, 1500), -20, 0, .2)
for i in range(6):
    k = TGA + .04 + i * .165
    if k < TBAM - .05: S(k, ayak(), -11 + i, 0, .2)
S(TBAM, thud(120, .4, 12, .8), -2, 0, .3); S(TBAM, raw('metal_hit3', .5, .55, rel=.3), -8, 0, .4); S(TBAM + .01, boing(140, .6), -13, .1, .2); S(TBAM + .12, hata(), -9, .3, .15)
S(TBAM + .42, raw('metal_hit3', .3, .9, rel=.2), -14, .5, .25); S(TBAM + .60, raw('metal_hit3', .2, 1.1, rel=.15), -19, .5, .25)
S(TNU + .30, hata(.28), -19, .4, .15); k = wd('num', 'tracking'); S(k - .02, whoosh(.10, 700, 3000), -16, 0, .1); S(k + .08, squeak(900, 1200, .07), -22, 0, .1); S(k + .20, squeak(1100, 850, .08), -24, 0, .1)
for i in range(5): S(TGU + .02 + i * .235, squeak(520 + 40 * (i % 2), 610, .06), -25, 0, .1); S(TGU + .02 + i * .235, ayak(), -18, 0, .1)
S(TBIP, mutlu(), -10, .3, .15); S(TBIP + .05, whoosh(.2, 500, 1500), -19, 0, .1); S(TCL - .28, whoosh(.24, 1300, 400), -14, 0, .2); S(TCL - .04, thud(75, .4, 13, .6), -8, 0, .35)
# 4 depo
for i in range(int((TSNAP - TCL) / .30)):
    for p in (-.6, .6, 0): S(TCL + .06 + i * .30 + .03 * p + .02 * rng.random(), nrm(bp(noise(.16), 500, 2600)) * pts(.16, (0, 0), (.4, 1), (1, 0)), -25, p, .5)
for i in range(6): S(TCL + .3 + i * .8, bip(1400, .03), -31, (-1) ** i * .7, .6)
S(TSPL - .04, whoosh(.14, 800, 2800), -17, 0, .1); S(TSPL + .12, bip(1175, .10), -20, -.5, .1); S(A('blink'), hata(.26), -16, .5, .1)
for i in range(4): S(TSPL + .5 + i * .36, squeak(1300, 1500, .04), -25, .5, .05)
S(TSNAP - .01, strs(nt('Eb6') if False else nt('D5'), .5, 1), -9, .1, .3); S(TSNAP - .01, strs(nt('Eb5'), .5, 1), -10, -.1, .3); S(TSNAP, squeak(1500, 1900, .35), -15, .2, .3); S(TSNAP, thud(60, .5, 9, .4), -7, 0, .3)
for i in range(9): S(TSNAP + .005 * i, click_(.6), -18, -.8 + .2 * i, .3)
S(TSNAP + .12, alarm(TBZ - TSNAP - .14), -17.5, 0, .35)
for i in range(6): S(TSPO + .05 + i * .16, beast(['g1', 'g3', 'g6'][i % 3], .3, 1.5 + .1 * i, 1.8, .2, .3), -20, (-1) ** i * .6, .4)
S(TBZ, thud(80, .2, 25), -20, 0, .1); S(TBZ + .28, titres(), -7.5, -.1, .12); S(TMI - .06, whoosh(.10, 700, 2400), -18, 0, .1); S(TMI + .02, bip(1480, .06), -14, 0, .15); S(TMI + .10, bip(988, .12), -13, 0, .2); S(A('moth') - .02, titres()[:int(.17 * SR)], -10, -.1, .1)
# sessizlik: TSIL -> TEYE arasında HİÇBİR ses yok
S(TEYE, raw('bell_tree_scrape1', .5, 1.4, rel=.3), -15, .1, .4); S(TEYE, cel(nt('D7'), 1.2), -13, 0, .5); S(TEYE, cel(nt('A6'), 1.2), -14, .2, .5); S(TEYE, thud(50, .6, 7), -5, 0, .3)
S(TWK - .30, whoosh(.30, 200, 2000, 1.0, .9), -11, 0, .2); S(TWK - .02, burst(1.2), -3.5, 0, .5); S(TWK - .02, thud(36, 1.1, 4.5), -4, 0, .4); S(TWK, uguldama(TFR - TWK + .2, 46) * pts(TFR - TWK + .2, (0, 0), (.3, 1), (1, .5)), -14, 0, .3)
for i in range(9): S(TWK + .2 + rng.random() * .7, click_(.8 + .6 * rng.random()), -21, rng.random() * 1.6 - .8, .4)
for i in range(6): S(TFR + .30 + i * .10, ayak(), -15 + (i % 2), -.5 + .2 * i, .3)
for i in range(3): S(TFR + .08 + i * .22, beast(['g2', 'g6', 'g4'][i], .3, 1.35, 1.8, .2, .3), -18, -.4 + .4 * i, .4)
for i in range(20): u = rng.random() * .14; S(TDROP + .33 + u + (.28 if i > 12 else 0), raw(['metal_hit3', 'wood_click_f', 'wood_click_ff_2'][i % 3], .14, .9 + .5 * rng.random(), rel=.09), -13 - (6 if i > 12 else 0), rng.random() * 1.6 - .8, .4)
# 5 ışın
S(TBE + .02, burst(1.3), -4, 0, .5); S(TBE + .02, raw('brick_scrape2', .5, .7), -8, -.4, .4); S(TBE + .10, raw('brick_scrape2', .5, .6), -9, .4, .4); S(TBE + .25, hum(TCD - TBE - .20, 49, 5.2) * pts(TCD - TBE - .20, (0, 0), (.15, 1), (1, .8)), -12.5, 0, .4); S(TBE + .25, cekim(1.0, 90, 420), -14, 0, .4)
for i in range(9): S(TBE + .4 + i * .07, crash(.2), -24, rng.random() * 1.6 - .8, .4)
for i in range(4): S(THO + .02 + i * .10, ayak(), -11, .4 - .1 * i, .2)
S(TGRAB, nrm(bp(noise(.12), 500, 3000)) * np.exp(-tt(.12) * 25), -9, .1, .1); S(TGRAB + .02, squeak(400, 760, .12), -20, .1, .1); S(TLIFT, whoosh(.9, 250, 1900, 1.1, .6), -11, 0, .3); S(TLIFT + .12, pitch(vx('waa'), .95)[:int(.8 * SR)], -13, .3, .35)
# 6 geri sayım
for i in range(int((TCO - TCD) / .35)): S(TCD + .02 + i * .35, raw('claves_mf' if i % 2 else 'wood_click_f', .1, 1.6 if i % 2 else 1.35, rel=.05), -11 + min(3, i * .3), .15 * (-1) ** i, .15)
S(TCD, wind(TCO - TCD, 500, 1300), -16, 0, .2); S(TCD, hum(TDO - TCD, 55, 8), -18, 0, .3)
for i in range(38):
    u = i / 37; k = TCD + .7 + (TDO - TCD - .75) * u ** .72 + .05 * rng.random()
    if k < TDO - .03: S(k, pew(.7 + .7 * rng.random(), .16 + .1 * rng.random()), -21 + 5 * u, rng.random() * 1.8 - .9, .3)
for i in range(5): S(TLA + .1 + i * .28, crash(.4), -17, (-1) ** i * .7, .5)
S(TDO, whoosh(.10, 900, 3000), -15, 0, .1); S(TDO + .06, alarm(.55), -20, -.7, .1); S(TDO + .55, ding(), -13, .5, .2)
for i in range(6): S(TDO + .2 + i * .2, pew(.8 + .1 * i), -26, -.6, .4)
# 7 hangar
S(TCO - .04, whoosh(.5, 1800, 200, 1, .3), -14, 0, .3); S(TCO + .50, burst(.8), -7, 0, .5); S(TCO + .50, squeak(330, 260, .22), -17, .1, .3); S(TCO + .62, squeak(300, 360, .16), -21, .1, .3)
S(TOP - .02, raw('metal_hit3', .10, 1.2, rel=.07), -12, .1, .2); x = squeak(620, 1350, .34) + 0; S(TOP + .02, x, -11.5, .1, .25); S(TOP + .32, squeak(1250, 700, .20), -15, .1, .25); S(TOP + .44, thud(110, .25, 18, .7), -10, .2, .3)
S(TPI + .02, bip(1320, .05), -18, .1, .1)
for i, k in enumerate(sifir): S(k + .05, bip(880, .13), -11.5, 0, .3); S(k + .05, thud(70, .3, 14), -15, 0, .3)
S(TPW + .02, mutlu(), -12, 0, .35); S(TPW + .14, thud(55, .5, 8), -9, 0, .4); S(TOFF, kapan(1.55), -8, 0, .45)
for i in range(7): S(TOFF + .55 + i * .10, thud(85 - 5 * i, .22, 18, .6), -13 - .6 * i, -.7 + .23 * i, .5); S(TOFF + .1 + i * .13, click_(.5), -20, (-1) ** i * .6, .4)
S(TDK, whoosh(.55, 1500, 180, 1.0, .5), -10, 0, .4)
for i in range(5): S(TDK + .02 + i * .09, whoosh(.3, 1900 - 200 * i, 400, 2, .4), -18, (-1) ** i * .7, .3)
# 8 pist
S(TCI - .02, thud(38, .9, 5, .6), -4, 0, .5); S(TCI - .02, crash(.7), -11, 0, .5); ch = kalabalik(TPL - TCI + .05); S(TCI, ch * np.interp(tt(len(ch) / SR)[:len(ch)], [0, .15, 1.2, 2.2, len(ch) / SR - .02, len(ch) / SR], [0, 1, .8, .45, .35, 0]), -17, 0, .4)
S(TRI + .06, thud(70, .3, 15, .7), -11, .5, .2); S(TRI + .10, breath(.35, 1100, 450, False), -17, .5, .1); S(TRIP - .06, rip(.34), -8, -.1, .15); S(TRIP + .02, raw('wood_click_f', .15, .6), -14, -.1, .15)
for i in range(9): S(TCA + .02 + i * .06, nrm(hp(noise(.03), 2500)) * np.exp(-tt(.03) * 150), -24, rng.random() - .5, .1)
for i, n in enumerate(['A5', 'D6', 'F#6', 'A6']): S(TCA + .46 + i * .05, cel(nt(n), .9), -16, .1 * i, .4)
b1 = TWR + .16; S(b1, tink(), -14, 0, .08); S(b1 + .28, tink(), -14, .05, .08); S(b1 + .42, whoosh(.12, 900, 1500), -27, 0, .05); S(TPL + .10, tink(), -7, 0, .25)
S(TST + .10, squeak(1200, 1350, .05), -30, 0, .1); S(TST + .95, kucuk_tik(), -24, 0, .1)
S(TST, wind(TRE - TST, 260, 520), -20, 0, .2); S(TST2 + .25, fade(pitch(vx('hmph'), 1.05)[:int(.3 * SR)], .02, .1), -25, -.6, .4)
for i in range(4): S(TST2 + .35 + i * .22, nrm(hp(noise(.04), 1500)) * np.exp(-tt(.04) * 90), -28, -.6 + .35 * i, .2)
# 9 ev: dokunuş + ilk karedeki AYNI ding
S(TRE - .06, whoosh(.16, 600, 2600), -17, 0, .1); S(TTAP, kucuk_tik(), -9, 0, .08); S(TTAP + .01, bip(1175, .05), -14, 0, .1); S(TTAP + .09, bip(1568, .09), -14, 0, .15); S(TDING, ding(), -9.5, .3, .25)
S(TTW + .10, whoosh(1.3, 300, 700, 1.0, .7), -26, 0, .2)
for i in range(18): S(TTW + .45 + i * .042, kucuk_tik(), -29, .1, .04)
S(60 - .55, tirmanis(.55, 40, 60), -20, 0, .2)

# ================= ORTAM ================= (sessizlikte tamamen kesik)
sehir = lp(noise(12), 300) + .2 * bp(noise(12), 500, 1500)
for a, b_, g in ((0, TSP, -37), (TSP, TCL, -35), (TCL, TSIL - .03, -33), (TWK, TCD, -33), (TCO, TOFF + 1.0, -32), (TCI, TPL, -34), (TRE, 60, -38)): bed(a, b_, sehir, g, .03, .03)
bed(TCL, TSIL - .03, nrm(osc(np.full(int(SR * 11), 100.0), shape='saw')) * .3 + bp(noise(11), 3000, 6000) * .2, -41, .05, .02)

# ================= MÜZİK =================
def lofi(t0, t1, bpm=84, g=0, giris=False):  # uykulu lo-fi: Rhodes, bas, tembel davul, cızırtı
    b = 60 / bpm; AK = [('D2', ('F#3', 'A3', 'Db4', 'E4')), ('B1', ('D3', 'F#3', 'A3', 'Db4')), ('G2', ('B3', 'D4', 'F#3', 'A3')), ('A1', ('G3', 'Db4', 'E4', 'B3'))]; MEL = [(0, 'A4'), (.75, 'F#4'), (1.5, 'E4'), (2.25, 'F#4'), (3.0, 'D4'), (4.5, 'B4'), (5.25, 'A4'), (6.0, 'F#4'), (7.0, 'E4')]; i = 0
    while t0 + i * b * 2 < t1 - .08:
        k = t0 + i * b * 2; bn, ch = AK[i % 4]; dl = min(b * 2.1, t1 - k)
        for j, c in enumerate(ch): M(k + .012 * j, ep(nt(c), dl), -15 + g, -.25 + .15 * j, .25)
        M(k, bass(nt(bn), min(.7, dl)), -8.5 + g, 0, .05)
        for q, f, gg in ((0, kick, -11), (.98, snare, -19), (1.30, kick, -15)):
            if k + q * b * 1.0 < t1 - .05: M(k + q * b, lp(f(), 3500), gg + g, 0, .1)
        for q in range(4):
            u = k + (q * .5 + (.06 if q % 2 else 0)) * b
            if u < t1 - .05: M(u, lp(hat(), 9000), -29 + g, .3, .08)
        i += 1
    for p, n in MEL * 2:
        pass
    j = 0
    while True:
        p, n = MEL[j % 9]; k = t0 + (p + 8 * (j // 9)) * b
        if k > t1 - .15: break
        M(k, ep(nt(n) + 12, min(.8, t1 - k)), -19 + g, .25, .35); j += 1
    d = t1 - t0; c = np.zeros(int(d * SR)); ix = (rng.random(int(d * 22)) * len(c)).astype(int); c[ix] = rng.random(len(ix)); M(t0, bp(c, 1500, 7000), -30 + g, 0, .05)
lofi(1.90, TSP - .02); stops.append((TSP - .06, TSP + .02))
# uzman: aksiyon teması, çarpınca sert kesilir
b = 60 / 150; t0 = TSP + .42; i = 0
while t0 + i * b < TBAM - .06:
    k = t0 + i * b; e = i % 8 in (4, 5); M(k, bass(nt('Eb2' if e else 'D2'), .22), -7.5, 0, .05); M(k + b / 2, bass(nt('Eb2' if e else 'D2') + 12, .14), -11, 0, .05); M(k, kick(), -8, 0, .05); M(k + b / 2, snare(), -17, .1, .12)
    for q in range(4): M(k + q * b / 4, hat(), -25, -.3, .05); M(k + q * b / 4, pizz(nt(['D4', 'D4', 'F4', 'D4', 'Ab4', 'G4', 'F4', 'Eb4'][(i * 4 + q) % 8]), .14), -15, .25, .1)
    if i % 4 == 0:
        for c in (('Eb3', 'Bb3', 'Eb4') if e else ('D3', 'A3', 'D4')): M(k, brass(nt(c), .30), -12, -.1, .25)
        M(k, timp(39 if e else 38, .6), -9, 0, .2)
    i += 1
stops.append((TBAM - .02, TBAM + .03))
for i, (n, l) in enumerate((('D4', .14), ('Db4', .14), ('C4', .34))): M(TNU + .12 + i * .17, mute(nt(n), l), -14, .1, .15)
lofi(TGU, TCL - .05, 92, -1); stops.append((TCL - .06, TCL + .01))
# depo: parmak ucunda
m_sinsi(TCL + .06, TSNAP - .04, 0, 150); stops.append((TSNAP - .04, TSNAP + .01))
for q in range(7): M(TSNAP + .24 + q * .20, timp(38 + (q % 2), .3), -11, 0, .2); M(TSNAP + .24 + q * .20, strs(nt(['D3', 'Eb3'][q % 2]), .18, 1), -15, 0, .2)
stops.append((TBZ - .04, TBZ + .02)); M(TBZ + .04, bass(nt('D2'), .5), -12, 0, .1)
# "Missed delivery": müzik ANINDA susar; TEYE'ye kadar geri dönmez
stops.append((TMI - .02, TEYE - .02))
# uyanış: pes, ağır, kahramanca
for c, g in (('D2', -8), ('A2', -11), ('D3', -11), ('F3', -13), ('A3', -13)): M(TWK - .02, brass(nt(c), 1.25), g, 0, .4)
M(TWK - .02, timp(38, 1.0), -5, 0, .3); M(TWK - .02, cym(1.4), -17, 0, .4)
for q in range(4): M(TWK + .5 + q * .30, timp(38, .4), -12 + q, 0, .3)
for c, g in (('D2', -13), ('Eb2', -17), ('A2', -16)): M(TFR + .02, strs(nt(c) + 12, 1.1, 1) * pts(1.1, (0, .3), (1, 1)), g - 2, 0, .3)
stops.append((TDROP - .02, TDROP + .30))
# ışın + geri sayım: vurmalı yükseliş
b = .35; t0 = TBE + .02; n = int((TCO - .06 - t0) / b)
for i in range(n):
    k = t0 + i * b; u = i / n; ch = [('D3', 'A3'), ('D3', 'A3'), ('F3', 'C4'), ('Eb3', 'Bb3')][(i // 4) % 4]; r = {'D': 'D2', 'F': 'F2', 'E': 'Eb2'}[ch[0][0]]
    M(k, timp(nt(r) if nt(r) < 45 else 41, .4), -9 + 1.5 * u, 0, .25); M(k, kick(), -9, 0, .06); M(k + b / 2, bass(nt(r), .15), -10, 0, .05)
    if i % 2: M(k, snare(), -17 + 3 * u, .1, .15)
    for q in range(2 if u < .5 else 4): M(k + q * b / (2 if u < .5 else 4), strs(nt(ch[0]) + 12 + (12 if u > .5 and q % 2 else 0), .10, 1), -15 + 2 * u, .2 * (-1) ** q, .15)
    if i % 4 == 0:
        for c in ch: M(k, brass(nt(c), .8), -12.5 + u, -.1, .3)
M(TCD + .2, tirmanis(TDO - TCD - .2, 110, 700), -21, 0, .3); stops.append((TDO + .42, TDO + .52)); stops.append((TCO - .05, TCO + .01))
# hangar: tehditkâr koro... sonra kuryeye asansör müziği
for c, g in (('D2', -8), ('D3', -12), ('Ab3', -13), ('D4', -14)): M(TCO + .02, brass(nt(c), .9), g, 0, .45)
M(TCO + .02, timp(38, 1.0), -7, 0, .4); stops.append((TOP - .02, TOP + .30))
lofi(TOP + .42, A('zero') - .05, 96, -2); stops.append((A('zero') - .06, A('zero')))
for i, k in enumerate(sifir): M(k + .05, timp(38 + i, .5), -11 + i * .7, 0, .3); M(k + .05, strs(nt('D3') + i, min(.6, (sifir + [TPW])[i + 1] - k - .06), 1), -17 + i, 0, .3)
for c in ('D3', 'A3', 'D4', 'F#4'): M(TPW + .02, brass(nt(c), .28), -13, 0, .35)
stops.append((TOFF + .02, TCI - .04))
# fanfar: TPL'de tek plastik "tink" ile kesilir
FN = [(0, ('D3', 'F#4', 'A4', 'D4'), .10), (.12, ('D3', 'F#4', 'A4', 'D4'), .09), (.24, ('D3', 'F#4', 'A4', 'D5'), .42), (.72, ('G3', 'B3', 'D4', 'B4'), .32), (1.08, ('A3', 'Db4', 'E4', 'A4'), .32), (1.44, ('D3', 'A3', 'F#4', 'D5'), .52), (2.02, ('G3', 'D4', 'B4', 'G4'), .30), (2.36, ('A3', 'E4', 'Db4', 'A4'), .30), (2.70, ('D3', 'A3', 'F#4', 'D5'), .40), (3.12, ('G3', 'D4', 'B4'), .34)]
for p, ch, l in FN:
    k = TCI + .10 + p
    if k > TPL - .05: break
    for c in ch: M(k, brass(nt(c), l), -14, -.1, .3)
    M(k, timp(38 if ch[0] == 'D3' else 43, .4), -11, 0, .2); M(k, snare(), -18, .1, .2)
for k in np.arange(TCI + .34, TPL - .1, .36): M(k + .18, snare(.08, 1.6), -23, .1, .15); M(k, kick(), -12, 0, .05)
stops.append((TPL - .04, TPL + .16))
# hüzünlü trombon ("Classic."ten sonra) ve uzun boşluk
for i, (n, l) in enumerate((('D4', .26), ('Db4', .26), ('C4', .26), ('B3', .75))): M(B('clas') + .10 + i * .29, mute(nt(n), l), -10.5, .1, .2); M(B('clas') + .10 + i * .29, brass(nt(n) - 12, l), -19, -.1, .2)
stops.append((TST2 + .55, TRE - .03)); lofi(TRE, 60.0 - .30, 84, 0)
# efektin altında kalan kelimeler: (başlangıç, dB)
BOG = [(1.94, 2.5), (4.71, 2), (6.14, 1), (7.82, 2), (8.80, 2), (13.46, 1.5), (28.56, 3.5), (32.12, 2.5), (41.82, 2), (56.08, 2), (57.34, 2)]
soz = [(A('las'), B('las'), 1.0), (A('pw') + .3, B('pw'), 1.0)]
for k, g in BOG:
    w = min(D['words'], key=lambda w: abs(w['a'] - k)); soz.append((w['a'], max(w['b'], w['a'] + .10), g + .5))
bitir(soz_guc=soz)
