# 500 GLADIATORS sesleri: film.js ile AYNI çıpalar. Çalıştır: python filmler/gladiators/vokal.py && python filmler/gladiators/ses.py
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *
import sesmotoru as SM
V = dict(np.load(os.path.join(FILM, 'ses', 'vokal.npz'))); V = {k: v.astype(float) for k, v in V.items()}
def ham(n, r=1.0, d=None): x = pitch(V[n], r); return nrm(stretch(x, d / (len(x) / SR)) if d else x)
def canavar(n, r, d, drive=3.0, br=3800):  # aslan: pes insan sesi + alt oktav + boğaz titremesi + nefes
    x = ham(n, r, d); lo = ham(n, r * .5, d)[:len(x)]; lo = np.pad(lo, (0, len(x) - len(lo))); t = np.arange(len(x)) / SR; e = env(x, .01, .08); ti = .62 + .38 * np.sign(np.sin(2 * PI * (27 + 5 * np.sin(5 * t)) * t)) * .8; y = np.tanh(drive * (x + .9 * lo) * ti) + bp(noise(len(x) / SR + .01)[:len(x)], 300, 2600) * e * .55 * ti; return fade(nrm(lp(hp(y, 55), br)), .02, .12)
Z = dict(s2=2.02, s3=Q['studio']['a'] - .05, s4=Q['list']['a'] - .05, s5=wd('list', 'great') - .10, s6=Q['notes']['a'] - .02, s7=wd('notes', 'slight') - .05, s8=Q['champ']['a'] - .06, s9=wd('champ', 'swings'), s10=Q['mold']['a'] - .11, gec=14.98, s11=wd('mold', 'for') - .10, s12=Q['miss']['a'] - .06, s13=Q['pull']['a'] - .02, s14=wd('pull', 'to') + .04, s15=Q['trip']['a'] - .08, s16=22.26, s17=24.22, s18=Q['gates']['a'] - .02, s19=Q['lions']['a'] - .08, s20=27.90, don=28.45, s22=Q['pet']['a'] - .02, s23=31.22, s24=Q['emp']['a'] - .05, s25=wd('emp', 'screams') - .28, s26=Q['thumb']['a'] - .08, s27=36.46, s28=Q['rent']['a'] - .12, s29=39.22, s30=Q['sword']['a'] - .06, s31=41.56, s32=Q['sit']['a'] - .12, s33=45.32, s33b=46.66, s34=Q['chair']['a'] - .10, s35=Q['noise']['a'] - .08, s36=Q['noisy']['a'] - .10, s37=55.0, s38=Q['same']['a'] - .16, s39=57.86)
TI = [22.02, 22.32, 22.62, 22.92, 23.22]; DUS = [x + .40 for x in TI]; TIK = [8.62, 24.26, 30.58, wd('deal', 'closed') + .03]
SUS = (28.44, 29.17)  # tam sessizlik
_o = SM.Bus.out
def out(s, ir):
    y = _o(s, ir); t = np.arange(len(y)) / SR; return y * np.interp(t, [SUS[0] - .004, SUS[0], SUS[1], SUS[1] + .02], [1, 0, 0, 1])[:, None]
SM.Bus.out = out

# ================= KALABALIK: 6 sn'lik çembersel döngü (60 sn'ye tam bölünür: son = ilk)
LP = 6; n = LP * SR; TR = tt(LP)
def kalabalik(seed, adet=420):
    g = np.random.default_rng(seed); y = np.zeros(n); ks = [k for k in V if k[0] == 'k']
    for i in range(adet):
        x = pitch(V[ks[g.integers(len(ks))]], g.uniform(.82, 1.22)); x = x / (np.max(np.abs(x)) + 1e-9) * np.sin(np.linspace(0, PI, len(x))) ** .5; a = g.integers(n); y[(a + np.arange(len(x))) % n] += x * g.uniform(.3, 1)
    w = g.standard_normal(n); F = np.fft.rfft(w); f = np.fft.rfftfreq(n, 1 / SR); w = np.fft.irfft(F * np.exp(-((np.log2(np.maximum(f, 1) / 900)) / 1.25) ** 2), n); y = y / y.std() + .55 * w / w.std(); return y / y.std()
def suz(y, fc, tip='low'):  # çembersel süzgeç: döngü dikişi oluşmaz
    F = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR); h = 1 / np.sqrt(1 + (f / fc) ** 6); return np.fft.irfft(F * h, len(y))
KL, KR = kalabalik(1), kalabalik(2); KT = [np.tile(suz(k, 5200), 10) for k in (KL, KR)]; KB = [np.tile(suz(k, 620), 10) for k in (KL, KR)]
t = np.arange(N) / SR; soz = np.zeros(N)
for l in D['lines']: soz = np.maximum(soz, np.interp(t, [l['a'] - .06, l['a'], l['b'], l['b'] + .10], [0, 1, 1, 0]))
def egri(k): return db(np.interp(t, [a for a, _ in k], [b for _, b in k]))
AC = [(0, -1), (1.98, -1), (2.02, -34), (3.6, -33), (3.75, -20), (5.6, -9), (5.74, -9), (5.76, -24), (7.7, -24), (7.75, -17), (9, -17), (9.02, -25), (10.27, -25), (10.30, -5), (11.45, -5), (11.52, -11), (14.2, -10), (14.25, -14), (14.97, -12), (15.05, -40), (16.8, -40), (17.4, -26), (18, -22), (21, -20), (22.2, -18), (22.5, -10), (24.2, -12), (25, -20), (26.2, -12), (28.40, -5), (28.44, -80), (29.2, -80), (31.2, -60), (32, -30), (33, -18), (34.7, -14), (35.8, -12), (35.95, -24), (36.4, -50), (37.4, -50), (38.6, -26), (40, -26), (41.1, -28), (41.2, -44), (43.2, -36), (44.4, -26), (46.6, -24), (46.95, -8), (48.4, -12), (48.7, -46), (50.2, -44), (57.9, -44), (58.3, -26), (59.1, -9), (59.75, -1), (60, -1)]
BO = [(0, -60), (48.5, -60), (48.9, -26), (50.2, -24), (50.7, -8), (53.1, -5), (53.3, -16), (55, -17), (55.1, -21), (56.6, -17), (57.9, -13), (58.4, -7), (59.2, -14), (59.7, -60), (60, -60)]
du = 1 - .40 * soz; gA, gB = egri(AC) * du, egri(BO) * du
for c, (a, b) in enumerate(zip(KT, KB)): amb.x[:N, c] += (a[:N] * gA + b[:N] * gB * 1.5) * db(-22.5)
# mızrak vuruşları (saniyede iki): görüntüdeki vuruşla aynı anda; döngü sonunda da sürer
def mizrak(k, g): S(k, thud(62, .28, 13, .7), g, -.1, .10); S(k + .008, crash(.25), g - 9, .2, .08); S(k + .012, raw('Tumba-HitN_v3_rr1_Sum', .3, .7), g - 6, 0, .08)
for i in range(4): mizrak(.40 + i * .5, -8)
for i in range(3): mizrak(58.40 + i * .5, -20 + i * 5)

# ================= EFEKTLER
def serit(d, f0=900, f1=2600): return nrm(zipp(d, f0, f1) + .5 * hp(whirr(d, 60, 160, 1800, 4200), 1500))
def sak(g=0, t0=0): S(t0, raw('metal_hit3', .10, 1.9, rel=.05), -9 + g, .1, .04); S(t0, click_(1.7), -8 + g, .1, .03); S(t0 + .01, tick(3100, .04), -12 + g, .1, .03)
# 2: küçücük metre şaklaması
S(Z['s2'], serit(.12, 2600, 1100), -15, .05, .03); sak(0, Z['s2'] + .12)
a = wd('tape', 'tape'); S(a - .28, serit(.38, 900, 2100), -13, .05, .05); b = wd('tape', 'measure') + .20; S(b, serit(.09, 2600, 1200), -14, .05, .04); sak(-1, b + .09)
S(Z['s3'] + .12, pop(620), -15, .1, .1); S(Z['s4'], whoosh(.22, 500, 2200), -18, .2, .1); S(6.55, pop(740), -11, 0, .1); S(6.58, cel(nt('A5'), .5), -20, 0, .2)
# 5: uzak borazan + tik
for i, (nn, d_) in enumerate((('D4', .22), ('D4', .16), ('A4', .55))): S(Z['s5'] + .02 + i * .22, lp(brass(nt(nn), d_), 1500), -19, -.5, .6)
S(Z['s5'] + .05, cel(nt('D6'), 1.0), -20, .3, .5); S(Z['s5'] + .12, cel(nt('A6'), 1.0), -22, .3, .5)
def tikla(k, g=0): S(k + .10, raw('wood_click_f', .1, 1.5), -9 + g, -.3, .05); S(k + .12, cel(nt('E6'), .5), -13 + g, -.25, .2); S(k + .20, cel(nt('B6'), .9), -12 + g, -.2, .25)
for k in (TIK[0], TIK[1]): tikla(k)
# 6: kalem
def kalem(a, b, g=-15):
    k = a
    while k < b: d = .05 + .05 * rng.random(); S(k, bp(noise(d), 2200 + 900 * rng.random(), 7200) * np.sin(PI * tt(d) / d) * .5, g - 4 * rng.random(), -.15, .04); k += d + .02 + .03 * rng.random()
kalem(9.40, 10.22, -12); kalem(10.45, 11.1, -17)
for i in range(9): S(10.30 + i * .11, ham('k%d_%d' % (i * 2 % 18, i % 3), .9 + .05 * (i % 4)), -17, (-1) ** i * .7, .3)
S(Z['s8'] - .22, whoosh(.30, 400, 3800, 1.0, .75), -8, .3, .12)
# 8-9 şampiyon
S(Z['s8'] + .05, thud(44, .9, 6, .5), -7, 0, .3); S(Z['s8'] + .06, canavar('sam', .72, 1.25, 2.6), -11.5, .05, .25); S(Z['s8'] + .30, raw('metal_hit5', .5, .8, rel=.3), -17, .3, .3)
for i in range(6): k = Z['s9'] + .06 + i * .209; S(k, thud(56, .30, 12, .7), -11 + i * 1.1, 0, .15); S(k + .02, raw('chain_grind', .12, 1.3, .1 * i), -21 + i, .2, .1)
S(Z['s9'] + .25, canavar('aslan1', .95, .95, 2.4), -14, 0, .2)
# 10 balta: VUUŞ + davul → tık tık
S(14.55, whoosh(.40, 300, 900, 1.2, .8), -14, .5, .1); S(Z['gec'] - .20, whoosh(.24, 700, 4200, .9, .80), -1, -.1, .12); S(Z['gec'] - .16, nrm(lp(whoosh(.24, 180, 700, .8, .75), 900)), -4, .1, .1)
S(Z['gec'], thud(46, .9, 7, .5), 0, 0, .3); S(Z['gec'], raw('BDrumNewhit_v7_rr1_Sum', .9, .8, rel=.4), -2, 0, .3); S(Z['gec'], clunk(), -5, -.1, .2); S(Z['gec'] + .01, raw('brick_scrape2', .3, .9), -13, -.1, .2)
S(Z['gec'] + .05, nrm(sum(np.sin(2 * PI * f * tt(.7)) * a for f, a in ((172, 1), (257, .5), (431, .3))) * np.exp(-tt(.7) * 5) * (1 + .5 * np.sin(2 * PI * 19 * tt(.7)))), -15, -.1, .15)  # sapın titremesi
for i in range(7): S(Z['gec'] + .15 + rng.random() * .4, click_(1.6 + rng.random()), -24, rng.random() - .5, .1)
for k in (16.36, 16.54): S(k, raw('wood_click_mp', .10, .85, rel=.05), 1, -.15, .10); S(k, thud(190, .08, 50, .3), -7, -.15, .06)
S(wd('mold', 'mold') - .02, pop(420, .1), -15, 0, .05)
S(17.05, squeak(180, 240, .22), -20, .3, .1); S(17.35, squeak(170, 260, .26), -19, .3, .1); S(17.02, ham('g3', .7), -19, .3, .1)
# 13-17 şerit + domino
S(Z['s13'] + .05, serit(1.62, 600, 2600) * pts(1.62, (0, .4), (.1, 1), (.9, 1), (1, .2)), -14.5, .1, .06)
for i in range(6): S(Z['s13'] + .1 + i * .285, nrm(bp(noise(.07), 700, 3200) * np.exp(-tt(.07) * 45)), -22, .15 * (-1) ** i, .05)
for i in range(13): S(Z['s15'] + .02 + i * .098, thud(80 + 9 * (i % 3), .12, 26, .8), -18 + i * .45, -.5 + i * .05, .1)
for i in range(3): S(Z['s15'] + .1 + i * .4, ham('g%d' % [2, 4, 1][i], .85), -19, -.4, .2)
TW = [220, 247, 262, 294, 330]
for i, (a, b) in enumerate(zip(TI, DUS)):
    S(a, twang(50 + i * 2, 57 + i * 2, .20), -10, -.2, .1); S(a + .06, ham('g%d' % [1, 5, 2, 1, 5][i], .95 + .06 * i), -13.5, -.1, .15); S(b, raw(['metal_hit1', 'metal_hit5', 'brake_mf_1', 'metal_hit7', 'metal_hit9'][i], .55, .9 + .08 * i, rel=.3), -3.5, -.2 + .1 * i, .2); S(b, crash(.4), -9, 0, .15); S(b, thud(70, .3, 12, .8), -5, 0, .1); S(b + .01, raw('LogDrumHi_MedM_v3_rr1_Sum', .3, 1.1 + .1 * i), -8, .1, .1); S(b + .03, ham(['g0', 'g3'][i % 2], .9), -15, 0, .1)
S(DUS[4] + .28, raw('Fing_Cymb', .8, 1.0, rel=.5), -17, .2, .2); kalem(24.35, 24.9, -18)
# 18 kapı
S(Z['s18'] + .10, raw('chain_grind', .5, .8), -8, 0, .3); S(25.20, raw('ratchet1', .42, .8), -9, 0, .2); S(25.60, thud(40, 1.1, 5, .7), -1, 0, .35); S(25.60, raw('metal_hit1', .9, .6, rel=.5), -4, 0, .35); S(25.60, crash(.7), -7, 0, .3); S(25.45, canavar('aslan2', .42, .9, 2.2, 1800), -11, 0, .4)
# 19-20 aslanlar
for k, nm, r, d, g, p in ((26.30, 'aslan0', .52, 1.0, -8, -.4), (26.75, 'aslan1', .46, 1.1, -9, .4), (27.25, 'aslan2', .55, .8, -10, .1), (27.88, 'aslan0', .42, .62, 0, 0), (27.90, 'aslan1', .36, .58, -3, .1)): S(k, canavar(nm, r, d, 3.4), g, p, .15)
for i in range(20): S(26.25 + i * .083, thud(66 + 12 * (i % 3), .16, 20, .9), -15 + i * .35, (-1) ** i * .4, .08)
# 22: DING
S(29.42, cel(nt('G5'), .4), -24, .1, .2); tikla(TIK[2] - .06, 5); S(TIK[2] + .02, cel(nt('G6'), 1.4), -7, 0, .3); S(TIK[2] + .10, cel(nt('C7'), 1.6), -8, .1, .3)
for i, k in enumerate((31.36, 31.49, 31.62)): S(k, squeak(420 + 90 * i, 700 + 110 * i, .16), -17, [-.5, .5, 0][i], .1)
# 24-29 imparator
S(Z['s24'] + .02, thud(42, 1.0, 6, .4), -6, 0, .3); S(32.45, flap(.35, 12, 20), -15, 0, .15)
for k, nm, r, d, g in ((33.28, 'imp0', 1.0, .50, -7.5), (33.80, 'imp1', 1.02, .98, -6)): x = ham(nm, r, d); S(k, fade(nrm(np.tanh(2.6 * hp(x, 160))), .005, .04), g, .05, .30)
S(34.05, whoosh(.5, 600, 1800, .9, .5), -22, 0, .1); q = wd('thumb', 'straight') + .04; S(q - .14, whoosh(.18, 500, 3000, 1.1, .8), -7, 0, .1); S(q + .02, thud(44, 1.0, 6, .5), 0, 0, .3); S(q + .02, timp(38, 1.1), -4, 0, .3)
g_ = nrm(sum(sg.resample_poly(np.r_[np.zeros(int(300 * i)), gasp(.45)], 1, 1)[:int(.45 * SR)] for i in range(6))); S(q + .16, g_, -11, -.4, .4); S(q + .20, g_, -12, .4, .4)
S(38.60, raw('Ratchet1-Crank_v1_rr1_Sum', .16, 1.4), -12, .1, .05); S(38.80, cel(nt('B6'), .5), -8, .1, .2); S(38.80, raw('sleighbell1_shake1', .25, 1.3), -15, .1, .15); S(38.90, cel(nt('E7'), 1.3), -6, .1, .3); S(38.80, raw('agogoBell_mf1', .4, 1.6), -14, .1, .2); kalem(38.46, 39.1, -18)
S(39.30, squeak(700, 520, .18), -20, 0, .1); S(39.60, squeak(520, 500, .10), -22, 0, .1)
# 30-33
k = wd('sword', 'throws') + .10; S(k - .05, whoosh(.36, 500, 2600, 1.1, .5), -9, -.2, .1); D_ = 41.18
for dt, g, r in ((0, -1, 1.0), (.13, -6, 1.2), (.24, -9, 1.35), (.32, -12, 1.5), (.38, -15, 1.65)): S(D_ + dt, raw('metal_hit3' if r < 1.3 else 'metal_hit7', .6, r, rel=.4), g, -.1, .15); S(D_ + dt, raw('Anvil_Hit1_v2_Sum', .4, 1.3 * r, rel=.3), g - 7, -.1, .15)
S(D_, thud(80, .25, 14, .8), -8, 0, .1); S(41.72, ham('of', .72, .55), -12, 0, .1)
for i in range(4): S(42.28 + i * .39, thud(58, .22, 14, .7), -13 - i * 2, .05, .15)
for i, k in enumerate((43.62, 43.98, 44.34)): S(k + .04, thud(74, .2, 16, .8), -9, [-.5, 0, .5][i], .1); S(k + .10, squeak(900 + 120 * i, 620 + 80 * i, .24), -16, [-.5, 0, .5][i], .12)
for i in range(16): S(44.15 + i * .11, breath(.09, 900, 1500, i % 2 == 0), -19, [-.5, 0, .5][i % 3], .05)
kalem(45.42, 46.12, -13); tikla(TIK[3] - .06, 4); S(46.93, pop(300, .11), -5, 0, .15); S(46.93, thud(150, .12, 30, .6), -8, 0, .08)
for i in range(26): S(47.0 + i * .06 + rng.random() * .04, nrm(bp(noise(.05), 900, 3800) * np.exp(-tt(.05) * 80)), -19 - i * .15, rng.random() * 1.6 - .8, .3)
# 34-36 gün batımı
amb.add(48.66, fade(wind(6.3, 220, 420), .6, .4), -27, 0, .2)
S(49.08, squeak(240, 330, .20), -12, .1, .12); S(49.34, squeak(300, 230, .18), -13, .1, .12); S(49.62, raw('metal_hit9', .16, 1.3, rel=.1), -10, .1, .1); S(49.70, raw('wood_click_ff_2', .2, .7), -4, .1, .15); S(49.71, thud(95, .16, 22, .8), -8, .1, .1); S(50.32, squeak(190, 260, .26), -11, 0, .1); S(50.46, thud(100, .14, 22, .7), -13, 0, .08)
for i, (nn, d_) in enumerate((('A3', .20), ('D4', .20), ('F#4', .20), ('A4', .7))): S(52.35 + i * .20, lp(brass(nt(nn), d_), 900), -21, .5, .8)
S(54.30, slurp(.36, .8), -7, .05, .05); S(54.74, ham('nefes', .92, .30), -19, .05, .05)
# 37-39 koridor
for i in range(4): S(55.05 + i * .42, raw('wood_click_mp', .2, .55, rel=.1), -11, .1 * (-1) ** i, .55); S(55.05 + i * .42, thud(100, .12, 26, .5), -15, 0, .4)
for x_ in (55.0,): amb.add(x_, fade(nrm(bp(noise(4.4), 300, 1600) * (.6 + .4 * np.abs(lp(noise(4.4), 9)) * 14)), .2, .6), -36, 0, .2)
S(Z['s38'] + .02, pop(660), -14, .2, .3); S(58.04, raw('wood_click_ff_2', .2, .6), -7, .2, .3)
cr = np.concatenate([squeak(150 + 20 * (i % 4), 190 + 26 * i, .11 + .02 * (i % 3)) for i in range(7)]); S(58.12, cr, -10, .1, .35); S(58.95, thud(60, .35, 11, .7), -9, .2, .15); S(59.35, whoosh(.62, 260, 3600, .9, .92), -9, 0, .02)
for i in range(16): S(58.0 + i * .057, raw('wood_click_f', .04, 2.2, rel=.02), -24, 0, .02)

# ================= MÜZİK (kesmeler sert)
m_kanca(0, 2.0); m_tembel(Z['s3'] + .02, Z['s7'] + .02, bpm=92, g=-1); m_kovalama(Z['s8'], Z['gec'] - .16, bpm=164)
m_vah(17.28); m_tembel(Z['s13'] + .02, Z['s15'], bpm=92, g=-1); m_sinsi(Z['s15'], TI[0], bpm=184); m_zafer(24.24, b=.24); m_bekleyis(Z['s18'], Z['s19'] - .02); m_kovalama(Z['s19'], SUS[0], bpm=172)
stops.append((SUS[0], 31.18)); [M(31.30 + i * .13, pizz(nt(n_)), -14, [-.4, .4, 0][i], .2) for i, n_ in enumerate(('Eb4', 'E4', 'F4'))]
m_patlama(Z['s24'], b=.30); m_bekleyis(Z['s25'], q); stops.append((q + .5, Z['s28'] - .02)); m_tembel(Z['s28'] + .10, Z['s30'] - .02, bpm=96); m_bekleyis(Z['s30'], 41.10); m_vah(42.0)
m_tembel(Z['s32'] + .05, Z['s33'] + .3, bpm=96, g=-1); m_zafer(46.50, b=.26)
for i, (k, n_) in enumerate([(j * .42, x) for j, x in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'F#4', 'D4', 'A3', 'G2', 'D3', 'G3', 'B3', 'D4', 'A3', 'F#3'])]): M(48.75 + k, harp(nt(n_), 1.8), -10.5, .2 * (-1) ** i, .45)
for n_, g in (('D3', -24), ('A3', -25), ('F#4', -27)): x = strs(nt(n_), 5.8, 15); M(48.8, x * pts(5.8, (0, 0), (.3, 1), (.8, .8), (1, 0)), g, 0, .35)
stops.append((54.9, 55.02)); [M(55.05 + i * .84, bass(nt(x), .7), -9, 0, .3) for i, x in enumerate(('D2', 'Eb2', 'D2'))]; m_bekleyis(57.90, 59.97)
bitir(muzik_db=1.0, efekt_db=0.7, ortam_db=6.5, soz_guc=[(13.38, 14.15, 3), (14.94, 15.32, 3.5), (25.57, 25.95, 3), (27.78, 28.1, 3), (32.84, 33.05, 2), (33.85, 34.3, 3), (35.75, 36.08, 3)])
