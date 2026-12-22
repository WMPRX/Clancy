# Kokoro sesleriyle ünlem bankası: kalabalık taneleri, gladyatör bağırışları, aslan ve imparator ham sesleri -> ses/vokal.npz
import os, sys; K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sys.path.insert(0, os.path.join(K, 'araclar'))
import numpy as np, kokoro_tts as k; from scipy import signal as sg
R = {}; up = lambda y: sg.resample_poly(y, 2, 1).astype(np.float32)
def yap(ad, ses, ph, hiz=.8):
    y, _ = k.seslendir('x', ses, hiz, ph=ph); e = np.abs(y); q = np.where(e > e.max() * .04)[0]; R[ad] = up(y[max(0, q[0] - 200):q[-1] + 600] / e.max())
sesler = 'am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck bm_george bm_fable em_alex pm_alex af_bella af_nova af_sarah bf_emma bf_alice if_sara'.split(); ph = ['ɹˈɑːːː!', 'jˈɛːːː!', 'hˈAːːː!', 'wˈʊːːː!', 'ˈɑːːː!', 'bˈuːːː!']
for i, s in enumerate(sesler):
    for j in range(3): yap(f'k{i}_{j}', s, ph[(i + j * 2) % 6], .62 + .08 * j)
for i, s in enumerate(['am_onyx', 'am_fenrir', 'bm_george', 'am_adam', 'em_alex', 'pm_alex']): yap(f'g{i}', s, ['ˈʌf!', 'wˈoːː!', 'ˈɑːːː!', 'ˈʊf!', 'hˈA!', 'ˈW!'][i], .8)
yap('aslan0', 'am_onyx', 'ɹɹɹˈɔːːːːɹɹ!', .5); yap('aslan1', 'am_fenrir', 'ɹɹˈɑːːːːː!', .5); yap('aslan2', 'bm_lewis', 'hɹɹˈɔːːːː!', .5)
yap('imp0', 'im_nicola', 'kwˈid!', .85); yap('imp1', 'im_nicola', 'intˌɛrfiːʧˈiːtɛ!', .92); yap('imp2', 'im_nicola', 'ˈoːmnɛs!', .85); yap('sam', 'am_onyx', 'ɹɹˈɑːːːːː!', .6); yap('of', 'am_onyx', 'hˈʌːːː.', .8); yap('nefes', 'bm_daniel', 'ˈɑːː.', .9)
np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ses', 'vokal.npz'), **R); print(len(R), {a: round(len(b) / 48000, 2) for a, b in R.items() if not a.startswith('k')})
