# PENGUEN MARKET sesleri. Çalıştır: python filmler/baslangic/ses.py  -> ses/mix.wav
# Kural: her sesin ekranda görünen bir sebebi olsun. S(t, ses, dB, pan, yankı) efekt, M(...) müzik, bed(a, b, ses, dB) ortam.
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *

# --- zaman çapaları: film.js ile AYNI
T2 = wd('kanca', 'bu') - .06; TY = Q['yuz']['a'] - .04; TB = Q['bir']['a'] - .05; TK = Q['kural']['a'] - .06; TA = Q['ama']['a'] - .06; TAC = Q['ama']['b'] + .52
TP = Q['panik']['a'] - .24; TS = Q['spor']['a'] - .06; TT = Q['tabela']['a'] - .06; TI = wd('tabela', 'as'); TR = Q['sira']['a'] - .08; TKP = TR + 2.68
TH = Q['hala']['a'] - .06; ILIK = wd('hala', 'ıl'); TE = Q['yine']['a'] - .06; TAC2 = wd('yine', 'aç') + .16; TF = TAC2 + .50

# --- bu filme özgü sesler
def gak(d=.20, r=1.6, i=0): return fade(nrm(lp(pitch(vx(['g2', 'g4', 'g1', 'g6'][i % 4]), r), 5200))[:int(d * SR)], .004, .05)  # penguen: insan sesi, tizleştirilmiş ve kısa
def pat(p=1.0): return nrm(raw('Conga-HitN_v3_rr1_Sum', .10, 1.5 * p, rel=.05) + .5 * bp(noise(.10), 600, 2600)[:int(.10 * SR)] * np.exp(-tt(.10) * 60))  # ıslak ayak
def kapi(t, g=0): S(t, raw('metal_hit3', .22, .8, rel=.15), -9 + g, .1, .25); S(t, thud(74, .35, 13, .5), -6 + g, .1, .25); S(t + .01, whoosh(.35, 3200, 900, .8, .1), -16 + g, .1, .25)  # ağır buzluk kapısı + soğuk hava

# ================= EFEKTLER =================
# 1 kapı patlar; ilk 100 ms anlatıcıya yer bırak
S(.02, burst(.8), -9, -.2, .3); kapi(.02, 1); S(.04, crash(), -18, .2, .3)
for i in range(5): S(.14 + i * .055, click_(1.3 + rng.random()), -22, rng.random() * 1.4 - .7, .3)  # buz kırıkları
for i in range(6): S(.55 + i * .16, gak(.18, 1.5 + .12 * (i % 3), i), -18, (-1) ** i * .5, .25)
S(1.02, whoosh(.45, 500, 2200, 1.0, .6), -14, 0, .15); S(1.08, gak(.40, 1.25, 1), -12, 0, .2)
# 2 geri uçuş: rüzgâr + kalabalık; sonunda tek bir yudum
S(T2 + .10, whoosh(1.1, 2600, 380, .9, .3), -16, 0, .2)
for i in range(9): S(T2 + .06 + i * .12, gak(.16, 1.4 + .1 * ((i * 5) % 6), i), -20, (-1) ** i * .6, .4)
S(Q['kanca']['b'] + .02, slurp(.22), -9, .05, .05)
# 3 sessiz buzluk: uğultu + içeriden iki tık
for i, d in enumerate((.30, .52)): S(TY + d, raw('wood_click_f', .1, 1.2 + .1 * i), -13, .05, .4)
# 4 esneme
y0 = TB + (Q['sifir']['a'] - Q['bir']['a']); S(y0 - .12, breath(.28, 700, 1500), -18, .05, .08); S(y0 + .16, fade(nrm(lp(pitch(stretch(vx('yawn'), 1.05), .85), 3600)), .05, .25), -10, .05, .12); S(TB + .02, pop(420), -16, -.4, .1)
# 5 tabela sallanıp oturur
S(TK + .04, raw('metal_hit5', .22, 1.3, rel=.15), -17, 0, .2); S(TK + .20, squeak(760, 560, .10), -24, 0, .2); S(TK + .36, squeak(620, 480, .09), -27, 0, .2)
# 7 TAK
e_tak(TAC); kapi(TAC, 0)
# 8-9 telsiz ve kalabalık
e_telsiz(Q['panik']['a'] - .12, Q['panik']['b'])
for i in range(10): S(TP + i * .23, gak(.15, 1.35 + .1 * ((i * 4) % 7), i), -21, ((i * 7) % 10) / 5 - 1, .45)
for i in range(12): S(TP + .05 + i * .115, pat(.9 + .05 * (i % 4)), -21, (-1) ** i * .5, .2)
S(Q['spor']['b'] + .06, slurp(.24), -8, .05, .04)
# 10 tabela yere iner; herkes susar
S(TI - .14, whoosh(.15, 700, 1700), -17, .3, .1); S(TI, slam(1.0, .5, .3), -4, .3, .2); S(TI, raw('metal_hit3', .3, 1.2, rel=.2), -14, .3, .3)
for i in range(6): S(TI + .10 + i * .018, click_(1.0 + .1 * i), -23, -.5 + .15 * i, .2)  # dönen kafalar
# 11 uygun adım: ayaklar önce tane tane, sonra hızlanır; kapı kapanır
k = TR + .15; ad = .16
while k < TKP - .12: S(k, pat(.95 + .1 * (int(k * 10) % 2)), -15, .1 * (-1) ** int(k * 10), .2); k += ad; ad = max(.075, ad * .93)
kapi(TKP, 3); S(TKP + .10, raw('wood_click_ff_2', .12, .7), -10, .1, .2)
# 12 fırlayan gözler
S(ILIK + .02, squeak(480, 900, .14), -17, .05, .12); S(ILIK - .30, slurp(.16), -13, .05, .04)
# 13 ikinci TAK; son sözcük duyulsun diye biraz daha alçak
e_tak(TAC2, -2.5); kapi(TAC2, -4)
# 14 tekrar aynı facia
kapi(TF, 2); S(TF + .02, burst(.6), -11, -.3, .3)
for i in range(8): S(TF + .10 + i * .13, gak(.17, 1.4 + .1 * (i % 4), i), -17, (-1) ** i * .6, .3)
S(DUR - .72, slurp(.26), -7, .1, .03); S(DUR - .36, whoosh(.30, 1800, 260, 1.0, .5), -16, 0, .1)

# ================= ORTAM =================
bed(0, DUR, lp(noise(DUR), 220) + .3 * np.sin(2 * PI * 100 * tt(DUR)) * .02, -38, .02, .05)  # oda + floresan
bed(TY, TB + .05, nrm(lp(noise(1.6), 500)) + .5 * np.sin(2 * PI * 50 * tt(1.6)), -27); bed(TK, TA, nrm(lp(noise(2.6), 500)) + .5 * np.sin(2 * PI * 50 * tt(2.6)), -29)  # buzluk motoru

# ================= MÜZİK: hazır kalıplar. Her kalıp t1'de SERT kesilir; sessizlik esprinin parçası =================
m_kanca(.02, TY)                       # dörtnala giriş, "yüz penguen"de sus
m_tembel(TB, TAC)                      # tembel tema, TAK'ta sus
m_patlama(TAC + .30, b=.20)            # felaket
m_sinsi(TP + .10, Q['panik']['b'] + .1) # telsiz altında parmak ucunda; "Koşmuyor" ve "O, spor" çıplak kalır
m_bekleyis(TT, TI)                     # tabela inene kadar gerilim
m_kovalama(TR, TKP, bpm=150)           # tören yürüyüşü gibi kovalamaca, kapıda sus
m_tembel(TH, ILIK - .02, g=-1)         # sabah; "ılık"ta sus
m_vah(ILIK + .34)
m_tembel(TE, TAC2, bpm=172)
m_patlama(TF + .06, b=.22); m_son(DUR - .30)

bitir(soz_guc=[(T2, T2 + .22, 2.5), (Q['kanca']['b'] - .26, Q['kanca']['b'] - .08, 2.0), (TAC2 + .02, Q['yine']['b'], 3.0)])  # kısa sözcükler ve ikinci TAK'ın altındaki "açıyor" kaybolmasın
