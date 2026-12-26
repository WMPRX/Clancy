# Kayıttaki oda yankısını azaltır (WPE: geç yansımaları geçmiş karelerden doğrusal öngörüp çıkarır; konuşmanın kendisine süzgeç uygulamaz).
# kurut(x, m): m = 0 dokunmaz, 0-1 WPE karışımı, 1-2 arası ek olarak kelime sonlarında kalan kuyruğu da kısar (en çok ~8 dB).   pip install nara_wpe
import numpy as np
def kurut(x, m=1.0, sr=48000, gecikme=3, uzunluk=14, tur=3):
    if m <= 0: return x
    k = max(0.0, m - 1); m = min(m, 1.0)
    from nara_wpe.wpe import wpe
    from nara_wpe.utils import stft, istft
    n = len(x); Y = stft(np.asarray(x, np.float64)[None], size=1536, shift=384).transpose(2, 0, 1)
    Z = wpe(Y, taps=uzunluk, delay=gecikme, iterations=tur, statistics_mode='full').transpose(1, 2, 0)
    z = istft(Z, size=1536, shift=384)[0]; z = np.pad(z, (0, max(0, n - len(z))))[:n]; z = (1 - m) * x + m * z
    return (kuyruk(z, k, sr) if k > 0 else z).astype(np.float32)
def kuyruk(x, k, sr=48000, t60=.40, td=.048, F=1024, H=256):  # geç yankı gücü, td önceki güçten üstel sönümle kestirilir; konuşma ondan güçlüyken kazanç 1 kalır
    from scipy import signal as sg
    from scipy.ndimage import uniform_filter
    _, _, X = sg.stft(x, sr, nperseg=F, noverlap=F - H); P = np.abs(X) ** 2; a = .55; S = P.copy()
    for i in range(1, S.shape[1]): S[:, i] = a * S[:, i - 1] + (1 - a) * P[:, i]
    d = max(1, int(round(td * sr / H))); L = np.zeros_like(S); L[:, d:] = S[:, :-d] * np.exp(-13.8 * td / t60)
    g = np.sqrt(np.clip(1 - 1.0 * L / (S + 1e-12), 10 ** (-8 * k / 10), 1)); g = uniform_filter(g, (5, 3)); y = sg.istft(X * g, sr, nperseg=F, noverlap=F - H)[1]; return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
