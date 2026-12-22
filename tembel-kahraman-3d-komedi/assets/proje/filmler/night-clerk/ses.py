# THE NIGHT CLERK mix. Run: python filmler/night-clerk/ses.py -> ses/mix.wav. Anchors are identical to film.js.
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *
a = lambda k: Q[k]['a']; b = lambda k: Q[k]['b']
T2 = wd('hook', 'survive') - .06; TY = a('hundred') - .05; TB = a('clerk') - .05; TK = a('rule') - .06; TBL = wd('rule', 'bell') - .10; TN = a('never') - .06; TFY = a('fly') - .06; LAND = TFY + .98
TAC = b('fly') + .85; TL = TAC + .62; TP = a('boss') - .22; TC = a('chair') - .06; THO = a('hot') - .06; HOTW = wd('hot', 'hot'); TFN = a('fan') - .06; PUL = wd('fan', 'fan') + .12; TV = PUL + .72
TSU = b('fact') + .08; TKA = TSU + 1.62; SPL = TKA + .22; TPF = a('perfect') - .06; PRF = wd('perfect', 'perfect'); TCO = a('boss2') - .55; TLK = a('look') - .06; ROAR = b('look') + .22; TBK = a('book') - .06; UP = wd('book', 'up'); TSI = b('name') + .10
TTU = a('turns') - .06; TWA = a('wait') - .06; TSN = a('since') - .06; TKE = a('keys') - .06; TQ = b('keys') + .04; TSA = a('six') - .06; CIN = TSA - .40; TBA = a('back') - .06; WID = wd('back', 'back') + .06; LAND2 = TBA + .62; TE = b('back') + .78; TAC2 = TE + .58; TF = TAC2 + .52; TF2 = b('out') + .06

# --- sounds of this film
def bell(d=2.2):  # desk bell: hammer click + bright inharmonic partials, slightly detuned pair beats
    t = tt(d); x = sum(g * np.sin(2 * PI * f * t + i) * np.exp(-t * k) for i, (f, g, k) in enumerate(((2180, 1, 2.0), (2187, .7, 2.2), (4630, .55, 3.6), (4652, .3, 4.0), (7350, .28, 7), (9900, .12, 12), (1090, .15, 5)))); c = hp(noise(.012), 2500) * np.exp(-tt(.012) * 380); x[:len(c)] += c * .8; return fade(nrm(x), .0004, .3)
def woo(d=.7, m=69, up=5, i=0):  # sheet ghost: breathy human "ooh" under a wobbling theremin
    t = tt(d); g = np.interp(t, [0, d * .45, d], [0, up, up * .2]); f = m2f(m) * 2 ** ((g + .45 * np.sin(2 * PI * 5.6 * t + i)) / 12); s = osc(f, shape='sin') + .22 * np.sin(4 * PI * np.cumsum(f) / SR); n = len(t)
    v = pitch(stretch(vx(['g6', 'g2', 'g4'][i % 3]), 1.6), 1.45 + .12 * (i % 4)); v = np.pad(v, (0, max(0, n - len(v))))[:n]; return nrm(.55 * s + .7 * nrm(lp(v, 3400))) * np.interp(t, [0, d * .2, d * .7, d], [0, 1, .85, 0])
def buzz(d, f=205, w=0.0): t = tt(d); q = f * (1 + .10 * np.sin(2 * PI * 2.3 * t + w) + .05 * np.sin(2 * PI * 7.1 * t)); return nrm(bp(osc(q, shape='saw') * (.75 + .25 * np.sin(2 * PI * 31 * t)), 260, 4200))
def fly(t0, t1, g=-15, p0=-.6, p1=.4, f=205):  # moving pan in slices
    x = fade(buzz(t1 - t0, f, t0), .04, .02); k = int(.05 * SR)
    for i in range(0, len(x), k): z = x[i:i + k + 96].copy(); n = min(96, len(z)); z[:n] *= np.linspace(0, 1, n); z[-n:] *= np.linspace(1, 0, n); S(t0 + i / SR, z, g, p0 + (p1 - p0) * i / len(x), .06)
def lift_open(t, g=0): S(t, whoosh(.55, 500, 1500, 1.2, .35), -15 + g, 0, .3); S(t, raw('metal_hit5', .3, .7, rel=.2), -14 + g, 0, .3); S(t + .05, raw('chain_grind', .5, .9, rel=.2), -20 + g, 0, .25)
def lift_shut(t, g=0): S(t - .16, whoosh(.17, 900, 1900), -16 + g, 0, .2); S(t, raw('metal_hit3', .28, .75, rel=.2), -9 + g, 0, .3); S(t, thud(70, .35, 13, .5), -6 + g, 0, .25)
def lding(t, g=-12): S(t, cel(nt('E6'), 1.2), g, .1, .35); S(t, cel(nt('B5'), 1.2), g - 3, .1, .35)
def key(t, g=0): S(t, raw('metal_hit9', .16, 2.2, rel=.1), -13 + g, .4, .12); S(t + .05, raw('metal_hit7', .12, 2.6, rel=.08), -17 + g, .4, .12)
def ding(t, g=0): S(t - .10, whoosh(.11, 900, 2600), -15, .2, .08); S(t, thud(120, .16, 26, .5), -9 + g, .15, .08); S(t, bell(), -.5 + g, .12, .38)

# ================= EFFECTS =================
S(.02, burst(.7), -12, -.2, .3); lift_open(.02, 2)
for i in range(6): S(.30 + i * .19, woo(.55, 64 + (i * 5) % 9, 4, i), -19, (-1) ** i * .5, .45)
S(1.02, whoosh(.5, 500, 2200, 1.0, .7), -14, 0, .15); S(1.00, woo(.55, 71, 7, 1), -12, 0, .3)
S(T2 + .06, whoosh(1.2, 2600, 380, .9, .3), -16, 0, .2)
for i in range(8): S(T2 + .10 + i * .15, woo(.5, 62 + (i * 7) % 11, 3, i), -22, (-1) ** i * .6, .5)
S(b('hook') + .03, slurp(.20), -10, .05, .05)
for i, d in enumerate((.42, .62, 1.0)): S(TY + d, raw('wood_click_f', .1, 1.0 + .15 * i), -13, .05, .4)  # rattle behind the doors
S(TY + .80, woo(.45, 72, 3, 0), -23, 0, .5)
y0 = a('zero'); S(TB + .02, pop(420), -16, -.4, .1); S(y0 + .05, breath(.28, 700, 1500), -19, .05, .08); S(b('zero') - .02, fade(nrm(lp(pitch(stretch(vx('yawn'), 1.05), .85), 3600)), .05, .25), -11, .05, .12)
S(TK + .04, raw('metal_hit5', .22, 1.3, rel=.15), -17, .2, .2); S(TK + .20, squeak(760, 560, .10), -25, .2, .2); S(TBL + .12, cel(nt('E7'), 1.0), -20, 0, .35)
# the fly
fly(TN + .75, TFY, -17, -.9, -.2); fly(TFY, LAND, -17, -.4, .35); S(LAND, tick(3000), -15, .2, .2)
for d in (.22, .30, .46): S(LAND + d, tick(3800, .02), -23, .2, .1)
ding(TAC); fly(TAC + .02, TL, -20, .3, .8, 240)
# needle, doors, eyes
S(TL + .06, raw('ratchet1', .34, 1.2, rel=.05), -14, 0, .2); lding(TL + .40, -9); lift_open(TL + .44, 1); S(TL + .5, wind(1.0, 260, 700), -20, 0, .4)
for i in range(3): S(TL + .72 + i * .09, woo(.5, 60 + i * 4, 5, i), -16, -.4 + .4 * i, .5)
e_telsiz(a('boss') - .12, b('boss'))
for i in range(11): S(TP + .05 + i * .22, woo(.5, 61 + (i * 5) % 12, 4, i), -22, ((i * 7) % 10) / 5 - 1, .5)
# chair: the only sound in the room
S(b('chair') - .22, squeak(210, 330, .34), -12, 0, .08); S(b('chair') - .20, nrm(bp(noise(.34), 300, 1400)) * .5, -24, 0, .06); S(b('chair') + .16, thud(110, .16, 24, .4), -15, 0, .05)
S(THO + .30, slurp(.24), -12, .05, .04); S(HOTW + .10, fade(nrm(pitch(vx('gasp'), .95)), .003, .06), -13, .05, .08); S(HOTW + .22, hp(noise(.35), 3500) * np.exp(-tt(.35) * 7), -26, 0, .1)
# pull chain, fan, storm
for i in range(5): S(PUL - .34 + i * .055, tick(2600 + 200 * i, .025), -22, .25, .1)
S(PUL, raw('metal_hit7', .12, 1.5, rel=.08), -9, .25, .12); S(PUL + .02, click_(1.0, 2), -10, .25, .1)
d = TKA - PUL; S(PUL + .05, flap(d, 2.2, 17), -13, 0, .15); S(TV - .25, wind(TKA - TV + .4, 380, 1300), -14, 0, .25); S(PUL + .1, motor(d, 38) * np.linspace(.3, 1, int(d * SR)), -27, 0, .1)
for i in range(16): S(TV + .05 + i * .17, woo(.45, 66 + (i * 5) % 13, 7 * (-1) ** i, i), -20, np.sin(i * 1.3) * .8, .4)
for i in range(6): S(TV + .3 + i * .42, click_(.7 + .1 * i), -20, np.sin(i * 2.1) * .7, .3)  # suitcases knocking
for i in range(16): S(TSU + .24 + i * .076, pop(420 + 34 * i, .06), -15, 0, .2)  # each pop is a few guests going through the door
S(TSU, whoosh(1.5, 400, 3200, 1.0, .85), -11, 0, .2); lift_shut(TKA, 2)
S(SPL, raw('slapstick1', .16, .75, rel=.1), -8, .05, .2); S(SPL, thud(95, .3, 15, .5), -8, .05, .2); S(SPL + .36, squeak(900, 380, .85), -20, .05, .2)
S(TPF + .25, slurp(.24), -8, .05, .04); S(PRF + .40, breath(.40, 1300, 600, False), -17, .05, .05)
# the Colonel
S(TCO + .10, thud(42, 1.5, 2.2, .1), -9, 0, .4); S(TCO + .2, groan(58, 1.6, (300, 620), .5), -16, 0, .4); S(TCO + .1, wind(1.9, 180, 420), -19, 0, .4); e_telsiz(a('boss2') - .12, b('boss2'))
S(ROAR - .24, breath(.24, 500, 1600), -12, 0, .2); S(ROAR, beast('g3', 1.15, .62), -4.5, 0, .35); S(ROAR, beast('g5', 1.05, .50), -7, -.1, .3); S(ROAR, wind(1.2, 500, 1500), -12, 0, .3); S(ROAR, flap(1.1, 14, 10), -17, .1, .1)
S(TBK + .5, nrm(bp(noise(.14), 700, 4200)) * np.hanning(len(noise(.14))), -21, .3, .08); S(UP - .02, raw('slapstick2', .10, .9, rel=.06), -15, .35, .1); S(UP + .02, flap(.22, 24, 12), -20, .35, .08)
for q in (.30, .95, 1.18): S(TSI + q, pop(300, .05), -17, 0, .15)  # huge eyelids
S(TSI + .72, fade(nrm(lp(pitch(vx('hmph'), .62), 2200)), .01, .08), -11, 0, .2)
# polite people
for i in range(4): S(TTU + .5 + i * .45, thud(140, .10, 34, .5), -21, .2 + .12 * i, .2)
S(TWA + .45, woo(.40, 76, 3, 0), -17, .3, .3); S(TSN + .05, whoosh(.22, 1200, 3200), -20, 0, .1); S(TSN + .24, tick(1500), -17, 0, .1)
for i, k in enumerate((wd('keys', 'one'), a('keys') + (b('keys') - a('keys')) * .42, wd('keys', 'small'))): key(k + .22); S(k + .42, whoosh(.45, 700, 2400), -21, .5, .2); S(k + .34, cel(nt(['D6', 'F#6', 'A6'][i]), .7), -20, .4, .3)
for i in range(18): S(TQ + .18 + i * (CIN - TQ - .4) / 18, pop(380 + 26 * i, .055), -18, 0, .2)
lift_shut(CIN + .22, 1); lding(CIN + .34, -14)
# morning
for i, d in enumerate((.10, .22, .34, 1.05, 1.17)): S(TSA + d, chirp(3300 + 260 * (i % 3), .08), -25, .6, .4)
S(b('six') + .02, slurp(.22), -10, .05, .04); fly(TBA, LAND2, -13, -.8, .3); S(LAND2, tick(3000), -14, .2, .2); S(WID + .02, squeak(480, 940, .15), -13, .05, .12)
for d in (.55, .63, .80): S(WID + d, tick(3800, .02), -21, .2, .1)
ding(TAC2, -1.0); fly(TAC2 + .02, TF, -20, .3, .8, 240)
lift_open(TF + .08, 3); S(TF + .10, burst(.6), -11, 0, .3); lding(TF + .02, -12)
for i in range(11): S(TF + .22 + i * .15, woo(.45, 66 + (i * 5) % 11, 5, i), -20, (-1) ** i * .6, .4)
for i in range(7): S(TF2 + i * .14, click_(.65 + .08 * i), -21, np.sin(i * 1.9) * .7, .25)
fly(TF2 + .05, DUR - .45, -23, -.5, .5); S(DUR - .98, slurp(.28), -7, .1, .03); S(DUR - .40, whoosh(.32, 1800, 260, 1.0, .5), -16, 0, .1)

# ================= ROOM =================
bed(0, DUR, lp(noise(DUR), 220), -39, .02, .05); bed(TY, TB, nrm(lp(noise(1.4), 420)) + .5 * np.sin(2 * PI * 55 * tt(1.4)), -28)

# ================= MUSIC: silence belongs to the jokes =================
m_kanca(.02, TY); m_tembel(TB, LAND - .02)
m_patlama(TL + .46, b=.20); m_sinsi(TP + .10, b('boss') + .1)            # "doesn't run / has a chair": bare
m_tembel(THO, HOTW - .02); m_bekleyis(TFN + .05, PUL)
m_kovalama(TV, TKA, bpm=160); m_zafer(b('sixty') - .42, b=.22); m_tembel(TPF + .10, TCO, g=-1)
m_bekleyis(TCO + .15, ROAR - .24, ton=-2)                                  # roar and the whole book gag: no music
m_tembel(TTU, TSN - .02, bpm=96); m_tembel(TKE, TQ, bpm=100, ton=2); m_kovalama(TQ, CIN + .22, bpm=140, ton=2)
m_tembel(TSA, WID - .02, g=-1); m_vah(WID + .36)
m_patlama(TF + .12, b=.20); m_kanca(TF + .95, DUR - .40); m_son(DUR - .32)
bitir(soz_guc=[(b('hook') - .30, b('hook'), 2), (a('fly'), b('fly'), 2), (a('out'), b('out'), 3), (wd('out','out') - .04, b('out'), 2.5), (a('fact'), b('fact'), 1.5), (a('boss2'), b('boss2'), 1.5)])
