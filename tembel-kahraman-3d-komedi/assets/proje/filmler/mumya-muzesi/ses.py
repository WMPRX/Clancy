# MUMYA MÜZESİ sesleri: efekt, ortam ve müzik zaman çizelgesi. Çalıştır: python filmler/mumya-muzesi/ses.py
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *
# --- zaman çapaları (film.js ile aynı)
T2 = wd('q', 'survive') - .06; TH = Q['hundred']['a'] - .04; TG = Q['guard']['a'] - .05; TR = Q['rule']['a'] - .08; TL = Q['lid']['a'] - .08; TC = Q['lid']['b'] + .44
T3 = Q['three']['a'] - .04; TS = Q['soare']['a'] - .06; TW = wd('soare', 'mummies') - .02; TB = Q['boss']['a'] - .22; TCA = Q['cardio']['a'] - .06; TE = Q['thread']['a'] - .06; TT = wd('thread', 'loose') - .06
TK = Q['ties']['a'] - .06; TKN = wd('ties', 'floor'); D0 = Q['ties']['b'] + .12; HS = D0 + .88; HE = D0 + 1.46; K0 = Q['shy']['a'] - .10; SHY = wd('shy', 'shy') - .04; KC = Q['shy']['b'] + .05
N0 = Q['six']['a'] - .04; CO = Q['cold']['a'] - .05; CC = wd('cold', 'cold'); TA = Q['again']['a'] - .05; TC2 = wd('again', 'another') + .20; F0 = TC2 + .52

# ================= EFEKTLER =================
# 1 kanca (ilk 150 ms anlatıcıya yer bırakır)
S(.015, burst(1.0), -8, -.35, .35); S(.02, thud(44, .7, 8), -8, 0, .2); S(.03, raw('brick_scrape2', .35, .9), -15, -.4, .3); S(.03, crash(), -16, -.2, .3)
S(.10, beast('g5', 1.05, .82, 2.0, .35, .35), -10.5, .05, .25)
for i in range(6): S(.12 + i * .06 + rng.random() * .03, click_(.8 + rng.random() * .8), -21, rng.random() * 1.4 - .7, .3)
S(T2 - .16, whoosh(.42, 420, 3800, 1.0, .5), -10, .2, .2)
# 2 geri uçuş
S(T2 + .05, whoosh(1.9, 2600, 320, .9, .22), -13.5, 0, .2)
for i in range(8): S(T2 + .12 + i * .18, whoosh(.24, 900 + 160 * (i % 3), 420, 1.2, .4), -17, (-1) ** i * .8, .2)
CR = ['g1', 'g2', 'g4', 'g6']
for i in range(7): S(T2 + .05 + i * .24, beast(CR[i % 4], .55 + .1 * (i % 3), .74 + .07 * ((i * 5) % 6), 2.4, .4, .4, 3200), -20.5, (-1) ** i * .55, .45)
S(T2 + .62, beast('g4', .7, 1.05, 2.6, .5, .4), -15.5, -.5, .3); S(T2 + 1.18, beast('g2', .6, .95, 2.6, .5, .4), -15.5, .55, .3)
S(2.84, slurp(.26), -9, .05, .05)
# 3 sessiz salon + horultu
S(TH - .02, thud(60, .5, 9, .2), -14, 0, .5); S(TH + .28, snore(.82), -1.5, -.6, .45); S(TH + .06, pop(560), -15, -.6, .1)
# 4 Gus: esneme
S(TG + .02, pop(420), -16, -.5, .1); y0 = TG + (Q['zero']['a'] - Q['guard']['a'])
S(y0 - .16, breath(.30, 700, 1500), -17, .05, .08); S(y0 + .10, fade(nrm(lp(pitch(stretch(vx('yawn'), 1.15), .95), 3600)), .05, .25), -8.5, .05, .12); S(y0 + .84, breath(.34, 1300, 600, False), -15, .05, .08)
# 5 tabela, skarabe
S(TR, whoosh(.18, 500, 1900, 1.2), -17, .3, .1); S(TR + .06, raw('wood_click_f', .3, .62), -10, .25, .2); S(TR + .06, woodhit(1.6, .25), -14, .25, .2); S(TR + .20, squeak(760, 540, .10), -26, .25, .2); S(TR + .34, squeak(560, 700, .09), -29, .25, .2)
g0 = wd('rule', 'golden')
for i, n in enumerate(['A5', 'Bb5', 'D6', 'Eb6', 'F#6', 'A6', 'D7']): S(g0 - .02 + i * .042, cel(nt(n), 1.0), -20 + i * .1, -.3 + i * .1, .5)
S(g0 + .02, raw('bell_tree_scrape1', 1.0, 1.0, rel=.6), -23, .2, .4); S(g0 + .55, cel(nt('Eb7'), .8), -22, .3, .5); S(TR + .72, whoosh(.40, 380, 1200, 1.2), -20, .2, .1)
# 7 kapak: gerçek fleksaton + kısa yay
S(TL + .12, whoosh(.10, 700, 1800), -20, 0, .1); S(TL + .20, thud(210, .12, 40, .8), -13, 0, .08); S(TL + .36, raw('flexatone1', .55, 1.25, rel=.3), -9, .05, .15)
ev = wd('lid', 'need') + .08; S(ev + .10, squeak(620, 980, .16), -21, .1, .15)
# 9 TAK
S(TC - .16, whoosh(.17, 2600, 700, 1.1, .8), -13, 0, .1); S(TC, clunk(), 1.5, 0, .30); S(TC + .02, whoosh(.3, 1600, 500, .8, .1), -18, 0, .2)
# 10 üç dakika: saat, sonra kaynayan bardak
tl = wd('three', 'later')
for i in range(4): S(tl - .10 + i * .16, raw('claves_mf' if i % 2 else 'wood_click_f', .12, 1.5 if i % 2 else 1.7, rel=.06), -11, -.5, .15)
d = TS - T3 - .30; t = tt(d); S(T3 + .30, fade(raw('bubbles', d, 1.5, .1), .1, .02) * pts(d, (0, .15), (.5, .5), (1, 1)), -14, 0, .15); x = bp(noise(d), 2600, 9000) * (.6 + .4 * np.abs(lp(noise(d), 60)) * 8); S(T3 + .30, nrm(x) * pts(d, (0, 0), (.4, .4), (1, 1)) ** 1.4, -25, 0, .1)
hum = osc(np.interp(t, [0, d], [74, 138]), shape='saw') * (.7 + .3 * np.sin(2 * PI * 19 * t)); S(T3 + .30, nrm(lp(hum, 700)) * pts(d, (0, 0), (.45, .3), (1, 1)) ** 1.6, -17, 0, .25)
for i in range(9): u = i / 9; S(T3 + .75 + u * (d - .5), click_(1.6), -25 + 6 * u, .1 * (-1) ** i, .1)
# 11 lahitler: önce taş sürtünmesi, sonra ayrı ayrı kapaklar
S(TS - .02, raw('brick_scrape2', .22, .8, rel=.06), -10, -.5, .3); S(TS + .06, thud(46, .7, 7), -9, -.2, .4)
for r in range(12):
    k = TS + .10 + r * .105; u = r / 11; S(k, burst(.55) if r < 1 else slam(.92 + .03 * r, .5 if r < 3 else .2, .34), (-3.5 if r < 3 else -6.5) - 8 * u, -.55 + .5 * u, .30 + .3 * u); S(k + .01, whoosh(.18, 900, 300, 1, .2), -20 - 6 * u, -.4, .2)
    if r % 3 == 1: S(k + .12, beast(CR[r % 4], .55, .8 + .03 * r, 2.4, .4, .4), -14.5 - 5 * u, -.5 + .5 * u, .35)
S(TW, pop(300, .1), -13, -.6, .1)
# 12-13 telsiz, kalabalık, höpürtü
S(TB + .02, click(), -10, -.35, .02); S(TB + .03, squelch(.15), -18, -.35, .05); S(TB + .03, bp(breath(.18, 1200, 2400), 420, 3300), -14, -.35, .05); S(Q['boss']['b'] + .03, squelch(.10), -17, -.35, .05); S(Q['boss']['b'] + .14, click(), -13, -.35, .02)
for i in range(11): S(TB - .05 + i * .30, beast(CR[(i * 3) % 4], .5 + .12 * (i % 3), .70 + .06 * ((i * 4) % 7), 2.6, .4, .45, 2600), -24, ((i * 7) % 11) / 5.5 - 1, .55)
S(Q['boss']['b'] - .02, beast('g4', .62, .92, 2.8, .5, .45), -15, .5, .3); S(Q['run']['b'] - .06, beast('g1', .5, 1.0, 2.8, .5, .45), -15.5, -.55, .3)
S(TCA + .24, slurp(.27, 1.0), -7, .06, .04)
# 14 göz + 15 ip
S(TE + .13, squeak(480, 900, .15), -18.5, .1, .12)
for i, n in enumerate(['F#5', 'A5', 'D6']): S(TT + .10 + i * .05, harp(nt(n), 1.0), -14, .2, .4)
S(TT + .60, twang(62, 69, .26), -12, .3, .12); S(TT + .60, rip(.10), -20, .3, .1)
# 16 düğüm: saat 26 dakika ileri sarar
for i in range(7): S(TK - .02 + i * .05, raw('claves_mf', .08, 1.6 + .05 * i, rel=.05), -10, -.5, .1)
S(TK + .14, rip(.10), -21, 0, .08); S(TK + .32, rip(.10), -21, .1, .08); S(TKN - .10, zipp(.12, 700, 3400), -14, 0, .1); S(TKN, raw('wood_click_ff_2', .16, .8), -6, 0, .15); S(TKN, thud(150, .2, 26, .7), -9, 0, .15)
S(TKN + .30, motor(.12, 30) * pts(.12, (0, 0), (.3, 1), (1, 0)), -12, -.1, .1); S(TKN + .47, motor(.12, 33) * pts(.12, (0, 0), (.3, 1), (1, 0)), -11, -.1, .1)
dm = K0 - D0 + .10; S(D0 - .16, motor(dm + .06, 47) * pts(dm + .06, (0, 0), (.06, 1), (.94, .85), (1, 0)), -16.5, -.05, .08)
# 18-19 ip herkese dolanır, gerilir, çözülme
S(D0 + .02, squeak(330, 330, .09), -15, .15, .1); S(D0 + .13, squeak(292, 290, .15), -15, .15, .1)
S(D0 + .30, twang(57, 69, .22), -9, 0, .2); S(D0 + .50, rip(.34), -7.5, -.1, .15); S(D0 + .50, flap(1.46, 9, 27), -8, .1, .15); S(D0 + .50, whirr(1.44, 9, 30, 380, 1500), -18, 0, .15)
S(HS - .02, flap(.60, 20, 32), -8.5, -.1, .12); S(HS + .10, rip(.30), -14, .2, .12); S(HS - .06, whoosh(.2, 500, 2400), -15, .2, .1); S(HE - .10, whoosh(.3, 2400, 500), -15, -.2, .15)
for i in range(24): u = i / 23; S(D0 + .86 + 1.06 * u ** .85, raw('wood_click_mp' if i % 2 else 'claves_mf', .07, .9 + .9 * u, rel=.045), -15.5, .6 * (-1) ** i, .12)
for i in range(3): S(D0 + .60 + i * .36, beast(CR[i], .34, 1.35 + .1 * i, 2.0, .2, .3), -16.5, (-1) ** i * .5, .3)
# 20 iskeletler: kuru tahta tıkırtısı
for i in range(11): S(K0 + .02 + .50 * (i / 11) ** 1.25 + rng.random() * .03, click_(.62 + .55 * rng.random()), -12.5 - .7 * i, rng.random() * 1.5 - .75, .22)
S(K0 + .02, raw('vibraslap1', .7, 1.1, rel=.4), -17, .1, .25)
for i in range(3): S(K0 + .06 + i * .13, xylo(nt(['A5', 'F5', 'D5'][i]), .2), -20, .3, .25)
S(wd('shy', 'mummies') - .06, click_(.7, 3), -16, 0, .25)
for i in range(8): S(SHY + .07 + rng.random() * .12, click_(.7 + .5 * rng.random()), -18, rng.random() * 1.5 - .75, .22)
for g, pn, r, dt_ in ((-14.5, .05, 1.25, .0), (-18, -.5, 1.42, .05), (-19, .5, 1.12, .09)): S(wd('shy', 'shy') + .20 + dt_, fade(pitch(vx('eek2'), r), .005, .04), g, pn, .25)
# 21 kapaklar kapanır: 7 ayrı vuruş, ilki ağır, sonda mandal
for i in range(4): S(KC + .01 + i * .03, click_(.8 + .3 * rng.random()), -19, -.4 + .2 * i, .2)
for r in range(7): S(KC + .19 + r * .055, slam(.80 + .055 * r, .8 if r == 0 else .15, .30), -3.5 - 1.5 * r, (-.55 if r % 2 else .25), .30)
S(KC + .19 + 7 * .055 + .02, raw('metal_hit3', .10, 1.7, rel=.06), -17, .1, .3)
# 22 sabah
S(N0 + .02, whoosh(.18, 1400, 400, 1, .7), -15, .3, .1); S(N0 + .20, thud(65, .7, 8, .5), -4, .15, .3); S(N0 + .20, raw('BDrumNewhit_v7_rr1_Sum', .8, 1.1, rel=.5), -7, .15, .3); S(N0 + .20, thud(150, .25, 18, .6), -10, .15, .2)
for i in range(7): S(N0 + .62 + i * .19 + (i % 2) * .05, chirp(3200 + 420 * ((i * 3) % 4), .08), -25, -.6 + .2 * (i % 5), .4)
# 23 soğuk
S(CC - .02, wind(.95, 500, 1100), -14.5, 0, .3); S(CC + .01, breath(.26, 900, 2100), -13.5, 0, .1)
for i in range(5): S(CC + .05 + i * .06, cel(nt(['Bb6', 'A6', 'F6', 'Db6', 'A5'][i]), .5), -22, -.3 + .1 * i, .4)
S(CC + .46, breath(.30, 1100, 500, False), -17, 0, .1)
# 24 ikinci TAK (son kelimeye yer açık)
S(TC2 - .16, whoosh(.17, 2600, 700, 1.1, .8), -14, 0, .1); S(TC2, clunk(), -.7, 0, .30)
for i in range(9): u = i / 9; S(TC2 + .12 + .42 * u ** .8, raw('claves_mf', .07, 1.0 + .7 * u, rel=.045), -21 + (5 if u > .6 else 0), -.6, .1)
x = nrm(lp(osc(np.interp(tt(.5), [0, .5], [80, 150]), shape='saw') * (.7 + .3 * np.sin(2 * PI * 21 * tt(.5))), 700)) * pts(.5, (0, 0), (.6, .12), (.8, 1), (1, 1)); S(F0 - .42, fade(x[:int(.42 * SR)], .002, .03), -18, 0, .2)
# 25 final: kapaklar, omuzda bir mumya, umursamaz höpürtü (görüntüde noodle çekiliyor), iris
for r in range(6): S(F0 + .05 + r * .055, slam(.85 + .05 * r, .5 if r == 0 else .1, .30), -5.5 - 1.8 * r, (-.6 if r % 2 else .6), .3)
S(F0 + .14, whoosh(.26, 400, 1600), -15, .3, .1); S(F0 + .30, beast('g6', .46, .91, 2.6, .35, .5), -10.5, .35, .15)
S(29.32, slurp(.28, 1.0), -6.5, .0, .03); S(29.66, whoosh(.30, 1800, 260, 1.0, .5), -16, 0, .1)

# ================= ORTAM =================
room = lp(noise(30), 260) + .25 * bp(noise(30), 500, 1400); bed(0, 30, room, -36, .02, .05)
bed(TH, TG + .1, wind(1.4), -24); bed(D0, K0, bp(noise(3), 300, 1200), -30, .05, .05); bed(N0, TA, bp(noise(4), 1500, 5000), -44)

# ================= MÜZİK =================
# 1) kanca: 172 BPM dörtnala giriş
b = 60 / 172; t0 = .02
for n, g in (('D2', -9), ('D3', -12), ('A3', -13), ('Eb4', -15)): M(t0, brass(nt(n), .34), g - 2, -.1, .25)
M(t0, kick(), -9, 0, .2); M(t0, cym(1.2), -19, .1, .2)
run = ['D5', 'Eb5', 'F#5', 'G5', 'A5', 'Bb5', 'A5', 'G5', 'F#5', 'Eb5', 'D5', 'C5', 'D5', 'F#5', 'A5', 'D6']
for i in range(1, 9):
    tb = i * b + t0
    if tb > TH - .1: break
    M(tb, bass(nt(['D2', 'A2', 'D2', 'A2', 'Eb2', 'Bb2', 'D2', 'A2'][(i - 1) % 8]), .3), -7.5, 0, .06); M(tb, kick(), -10, 0, .05)
    for c in (Dm if (i - 1) % 8 not in (4, 5) else Eb_): M(tb + b / 2, pizz(nt(c), .2), -15, .3, .12)
    M(tb + b / 2, snare(), -19, .1, .12); [M(tb + b * q, hat(), -27, -.3, .05) for q in (0, .25, .5, .75)]
    for q in (0, 1): M(tb + q * b / 2, pizz(nt(run[((i - 1) * 2 + q) % 16]), .22, 1.2), -11.5, -.3, .15); M(tb + q * b / 2, xylo(nt(run[((i - 1) * 2 + q) % 16]) , .2), -20, -.35, .2)
for i, n in enumerate(['D4', 'Eb4', 'F#4']): M(t0 + b * (6 + i * .5), brass(nt(n), .15), -14, .2, .2)
tl_ = 3.05; M(tl_, brass(nt('D3'), .16), -12, 0, .25); M(tl_, brass(nt('A3'), .16), -13, 0, .25); M(tl_, kick(), -8, 0, .1); stops.append((TH - .02, TH + .02))
# 3) salon: tek pes nota
M(TH + .02, strs(nt('D2'), 1.0) * pts(1.0, (0, 0), (.3, 1), (1, 0)), -21, 0, .4); M(TH + .02, strs(nt('Eb3'), 1.0) * pts(1.0, (0, 0), (.4, 1), (1, 0)), -26, 0, .4)
# 4-7) tembel adam teması, 86 BPM, TAK'ta keskin dur
b = 60 / 86; t0 = TG; seq = [('D2', Dm), ('A1', Dm), ('D2', Dm), ('A1', Dm), ('Eb2', Eb_), ('Bb1', Eb_), ('D2', Dm), ('A1', Dm), ('D2', ())]; oom(t0, b, seq, -8.5, -15)
line(t0, b, [(0, 'D3', .55), (.6, 'F#3', .32), (1, 'G3', .5), (1.6, 'A3', .9), (2.6, 'Bb3', .32), (3, 'A3', .4), (3.6, 'G3', .3), (4, 'F#3', .5), (4.6, 'Eb3', .3), (5, 'D3', .85), (6, 'D3', .4), (6.6, 'F#3', .3), (7, 'A3', .4), (7.6, 'G3', .28), (7.9, 'Eb3', .2)], g=-13.5)
for p, n in ((2.0, 'D5'), (2.3, 'A4'), (5.6, 'Bb4'), (5.8, 'A4')): M(t0 + p * b, pizz(nt(n), .3), -14, -.35, .15)
stops.append((TC - .05, T3 - .1))
# 10) bekleyiş: saat + tremolo
d = TS - T3 + .06
for n, g in (('D3', -20), ('Eb3', -22), ('A3', -23), ('D4', -25)): M(T3, strs(nt(n), round(d, 3), 15) * pts(round(d, 3), (0, .1), (.5, .35), (1, 1)) ** 1.3, g, 0, .2)
for i in range(5): M(T3 + .04 + i * .349, pizz(nt(['D3', 'A3', 'D3', 'Bb3', 'D3'][i]), .3), -14, .1 * (-1) ** i, .2)
# 11) patlama
b = .349; t0 = TS + .10
for i, ch in enumerate([('D2', 'D3', 'A3', 'D4'), None, ('Eb2', 'Eb3', 'Bb3', 'Eb4'), ('D2', 'D3', 'A3', 'F#4')]):
    if ch:
        for n in ch: M(t0 + i * b, brass(nt(n), .30 if i < 3 else .26), -10.5, -.1, .25)
        M(t0 + i * b, timp(38 if i != 2 else 39, .7), -7, 0, .2); M(t0 + i * b, cym(.6, 6), -22, .2, .2)
for q in range(6): M(t0 + q * b / 2, snare(.1, 1.4), -21, .15, .15)
stops.append((TB - .03, TB + .02))
# 12-13) sinsi pizzicato; "He doesn't run"de boşluk, "cardio"da tembel cevap
b = 60 / 86 / 2; t0 = TB + .10; walk = ['D3', 'F3', 'Ab3', 'F3']
for i in range(5): n = ['D2', 'Eb2', 'E2', 'Eb2', 'D2'][i]; M(t0 + i * b, bass(nt(n), .3), -10, 0, .08); M(t0 + (i + .5) * b, pizz(nt(['A3', 'Bb3', 'B3', 'Bb3', 'A3'][i]), .22), -15, .3, .15); M(t0 + (i + .5) * b, shaker(), -22, -.4, .1)
t0 = Q['run']['a'] - .02; M(t0, bass(nt('D2'), .4), -11, 0, .1)
b = 60 / 86; t0 = Q['cardio']['a'] - .02; oom(t0, b, [('D2', Dm), ('A1', ())], -9, -15)
line(t0, b, [(0, 'A3', .35), (.45, 'Bb3', .2), (.72, 'A3', .2), (1.0, 'F#3', .3)], g=-13); stops.append((TE - .06, TE + .02))
# 14-15) dur; ip için küçük arp
for i, n in enumerate(['D4', 'F#4', 'A4', 'C5', 'Eb5', 'F#5', 'A5']): M(TT - .20 + i * .04, pizz(nt(n), .5, 1.2), -17, -.4 + i * .12, .3)
# 16) düğüm: yükselen pizzicato
b = 60 / 172; t0 = TK + .02
for i in range(4):
    n = ['D3', 'Eb3', 'F#3', 'G3'][i]
    if t0 + i * b > D0 - .1: break
    M(t0 + i * b, bass(nt(['D2', 'D2', 'F#2', 'G2'][i]), .28), -10, 0, .06); M(t0 + (i + .5) * b, pizz(nt(n) + 12, .2), -13, .2, .12)
for q in range(6): M(D0 - .30 + q * .05, snare(.07, 1.6), -23 + q * 1.4, .1, .1)
# 18-19) kovalamaca: 6 vuruş, K0'da keskin dur
b = (K0 - D0) / 6; t0 = D0; mel = ['D5', 'D5', 'F#5', 'A5', 'Bb5', 'A5', 'G5', 'F#5', 'Eb5', 'G5', 'F#5', 'Eb5', 'D5', 'F#5', 'A5', 'C6', 'D6', 'C6', 'Bb5', 'A5', 'Bb5', 'C6', 'Db6', 'D6']
for i in range(6):
    tb = t0 + i * b; e = i in (2, 3); M(tb, bass(nt('Eb2' if e else 'D2'), .22), -7, 0, .05); M(tb + b / 2, bass(nt('Bb2' if e else 'A2'), .2), -9, 0, .05); M(tb, kick(), -8, 0, .05)
    for q in (.25, .75): [M(tb + q * b, pizz(nt(c), .16), -15, .3, .1) for c in (Eb_ if e else Dm)]
    M(tb + b / 2, snare(), -15, .1, .12); M(tb + b * .75, snare(.07, 1.6), -22, .1, .1); [M(tb + b * q / 4, hat(), -25, -.3, .05) for q in range(4)]
    for q in range(4): n = mel[i * 4 + q]; M(tb + q * b / 4, xylo(nt(n), .18), -16.5, -.3, .15); M(tb + q * b / 4, pizz(nt(n), .16, 1.3), -14, -.2, .1)
    if i % 2 == 0:
        for c in (('Eb3', 'Bb3', 'G4') if e else ('D3', 'A3', 'F#4')): M(tb, brass(nt(c), .20), -13.5, .15, .18)
stops.append((K0 - .015, K0 + .02))
# 20) iskeletler: ksilofonla mahcup iki nota
for p, n in ((-.52, 'D5'), (-.36, 'F5'), (-.20, 'Ab5')): M(SHY + p, xylo(nt(n), .3), -16, .1, .2)
for i, n in enumerate(['Bb5', 'A5']): M(SHY + .24 + i * .15, cel(nt(n), .7), -15, .1, .3); M(SHY + .24 + i * .15, pizz(nt(n) - 24, .4), -13, 0, .2)
# 22) küçük zafer
b = .30; t0 = N0 + .30
for p, ch, l in ((0, ('D3', 'A3', 'D4', 'F#4'), .10), (.5, ('D3', 'A3', 'D4', 'F#4'), .10), (1, ('G3', 'B3', 'D4', 'G4'), .24), (2, ('D3', 'A3', 'F#4', 'A4'), .60)):
    for c in ch: M(t0 + p * b - .015, brass(nt(c) , l, 1.1), -16, -.1, .22); M(t0 + p * b, pizz(nt(c) + 12, .4), -18, .3, .2)
    M(t0 + p * b, timp(38 if p != 1 else 43, .5), -11, 0, .15)
M(t0 + 2 * b, cym(1.0, 4), -22, .2, .2)
for i, n in enumerate(['D6', 'F#6', 'A6', 'D7']): M(t0 + 2 * b + i * .05, cel(nt(n), .9), -18, -.2 + i * .15, .35)
# 23) soğuk noodle: "cold"da dur, hüzünlü wah-wah
b = 60 / 86; t0 = CO + .02; M(t0, bass(nt('D2'), .5), -10, 0, .08); [M(t0 + .6 * b, pizz(nt(c), .3), -15, .25, .14) for c in Dm]; line(t0, b, [(0, 'F#3', .4), (.5, 'G3', .35)], g=-13.5); stops.append((CC - .02, CC + .05))
for i, (n, l) in enumerate((('Bb3', .16), ('A3', .30))): M(CC + .38 + i * .18, mute(nt(n), l), -12.5, .1, .18)
# 24) bir tane daha
t0 = TA + .03; b = .349
for i in range(2): M(t0 + i * b, bass(nt(['D2', 'A1'][i]), .4), -9, 0, .06); [M(t0 + (i + .5) * b, pizz(nt(c), .2), -15, .25, .12) for c in Dm]
line(t0, b, [(0, 'D3', .5), (.6, 'F#3', .3), (1, 'A3', .7)], g=-13); stops.append((TC2 - .04, TC2 + .06))
# 25) final: iki kısa darbe + kapanış
for p, ch, g in ((F0 + .04, ('D2', 'D3', 'A3', 'Eb4'), -11), ):
    for c in ch: M(p, brass(nt(c), .28), g, -.1, .25)
    M(p, timp(38, .7), -7, 0, .2)
t0 = F0 + .74; b = .209
for i, (bn, ch) in enumerate((('D2', ()), ('A1', Dm), ('D2', ()))):
    M(t0 + i * b, bass(nt(bn), .22), -9, 0, .06); [M(t0 + i * b + b / 2, pizz(nt(c), .16), -15, .25, .12) for c in ch]
t1 = 29.68
for c in ('D2', 'A2', 'D3', 'F#3'): M(t1, brass(nt(c), .20), -12.5, 0, .10)
M(t1, timp(38, .3), -8, 0, .05); M(t1, kick(), -9, 0, .05)

# "another" kelimesinin sonu ikinci TAK altında boğulmasın
bitir(soz_guc=[(TC2 + .07, TC2 + .36, 1.5)])
