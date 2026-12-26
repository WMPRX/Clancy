# Konuşmayı YANKISIZ hızlandırır/yavaşlatır (zaman alanında, tek tek ses periyodu çıkararak ya da ekleyerek).
# Neden: rubberband ve benzeri faz kodlayıcıları her sesin ~46 ms arkasına zayıf bir kopya bırakır; kulak bunu "yankılı, boğuk oda" diye duyar.
# Burada sinyalin ~%95'i ham kayıttaki örneklerin aynısıdır; yalnız dikiş yerlerinde 4-8 ms'lik geçiş vardır. Zaman haritası doğrusaldır (sapma < ~15 ms).
import numpy as np
from scipy import signal as sg
def hizlandir(x, hiz, sr=48000):
    x = np.asarray(x, np.float32)
    if abs(hiz - 1) < 1e-4: return x.copy()
    K = sr // 16000; z = sg.resample_poly(x, 1, K).astype(np.float64); W = 128; T0, T1 = 64, 232; yon = 1 if hiz > 1 else -1  # 16 kHz'de: 8 ms pencere, 4-14,5 ms periyot
    hedef = int(round(len(x) / hiz)); par = []; p = 0; q = 0  # p: girişte, q: çıkışta konum
    cs = np.concatenate([[0], np.cumsum(z ** 2)]); en = lambda i, n: cs[np.minimum(i + n, len(z))] - cs[np.minimum(i, len(z))]; tab = np.percentile(z ** 2, 95) * W
    kes = []; kay = 0  # kay: şimdiye dek çıkarılan (+) / eklenen (-) örnek
    adim = int(.045 * sr)
    while True:
        # sıradaki dikiş: borç bir periyodun yarısına ulaştığı an çevresinde en uygun yer aranır
        bas = p + adim; borc = lambda i: i - i / hiz - kay  # giriş i iken çıkarılmış olması gereken fazla
        i0 = bas
        while i0 < len(x) and yon * borc(i0) < .0035 * sr: i0 += sr // 200
        a = i0 // K; b = min(a + 480, len(z) - W - T1 - 2)
        if b - a < 16: break
        P = np.arange(a, b, 16); en_iyi = (-9, None)
        for s in P:
            r = z[s:s + W]; seg = z[s + T0:s + T1 + W]; nc = np.correlate(seg, r, 'valid'); e = en(np.arange(s + T0, s + T0 + len(nc)), W); e0 = en(s, W)
            c = nc / np.sqrt(e * e0 + 1e-9 + (1e-4 * tab) ** 2); k = int(np.argmax(c)); g = min(1.0, (e0 + e[k]) / (2 * tab)); puan = 1 - (1 - c[k]) * (.15 + .85 * g ** .5) - .0004 * (s - a) / 16  # sessiz yerde benzerlik daha az önemli
            if puan > en_iyi[0]: en_iyi = (puan, s, T0 + k)
        _, s, T = en_iyi; s *= K; T *= K; r = x[s:s + W * K]; ar = np.arange(-K * 2, K * 2 + 1); T += int(ar[np.argmax([np.dot(r, x[s + T + d:s + T + d + W * K]) for d in ar])])
        kes.append((s, T)); kay += yon * T; p = s + (T if yon > 0 else 0)
    F = min(W * K, int(.008 * sr)); w = .5 - .5 * np.cos(np.pi * (np.arange(F) + .5) / F); cik = []; p = 0
    for s, T in kes:  # s'de T kadar atla (hızlan) ya da T kadar geri dön (yavaşla)
        A, B = (s, s + T) if yon > 0 else (s + T, s)
        cik += [x[p:A], x[A:A + F] * (1 - w) + x[B:B + F] * w]; p = B + F
    y = np.concatenate(cik + [x[p:]]).astype(np.float32); return y[:hedef] if len(y) >= hedef else np.pad(y, (0, hedef - len(y)))
