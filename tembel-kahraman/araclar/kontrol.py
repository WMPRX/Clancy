# Teslim öncesi ölçüm: python araclar/kontrol.py <film> [video.mp4]     (video verilmezse final, yoksa taslak)
# GEÇTİ = ölçüldü ve uygun. UYARI = bak, bilerek yapıldıysa sorun değil. HATA = teslim etme.
# Bu betik yalnız ölçülebileni ölçer; oyunculuk, espri ve okunurluk için out/<film>/kontrol.jpg ile planlar.jpg'ye GÖZLE bak.
import json, os, re, subprocess, sys
import numpy as np
[a.reconfigure(encoding='utf-8', errors='replace') for a in (sys.stdout, sys.stderr)]; KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) < 2: raise SystemExit('kullanım: python araclar/kontrol.py <film> [video.mp4]')
ad = sys.argv[1]; F = os.path.join(KOK, 'filmler', ad); O = os.path.join(KOK, 'out', ad); js = lambda p: json.load(open(p, encoding='utf8')) if os.path.exists(p) else None
A = js(os.path.join(F, 'film.json')) or sys.exit(f'filmler/{ad}/film.json yok'); W = js(os.path.join(F, 'words.json')); P = js(os.path.join(O, 'planlar.json'))
fin, tas = os.path.join(O, ad + '.mp4'), os.path.join(O, 'taslak.mp4'); V = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else fin if os.path.exists(fin) else tas
if not os.path.exists(V): raise SystemExit('video yok: önce render.mjs taslak ya da final')
taslak = os.path.basename(V).startswith('taslak'); hata = uyari = 0
def yaz(d, m, zorunlu=True):
    global hata, uyari
    if d: print('  GEÇTİ ', m)
    elif zorunlu: hata += 1; print('  HATA  ', m)
    else: uyari += 1; print('  UYARI ', m)
def kos(*x): r = subprocess.run(x, capture_output=True, text=True, encoding='utf-8', errors='replace'); return r.stdout + r.stderr
print(V)

print('\nDOSYA')
q = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', V], capture_output=True, text=True, encoding='utf-8').stdout); v = next(s for s in q['streams'] if s['codec_type'] == 'video'); a = next((s for s in q['streams'] if s['codec_type'] == 'audio'), None)
n, d = map(int, v['r_frame_rate'].split('/')); fps = n / d; sure = float(q['format']['duration']); kare = int(v['nb_read_packets'])
yaz(v['width'] == A['en'] and v['height'] == A['boy'], f'boyut {v["width"]}x{v["height"]}'); yaz(fps == A['fps'] or taslak, f'{fps:g} fps' + (' (taslak)' if taslak else '')); yaz(kare == round(A['sure'] * fps), f'{kare} kare, beklenen {round(A["sure"] * fps)}'); yaz(abs(sure - A['sure']) < .06, f'süre {sure:.3f} sn, hedef {A["sure"]}')
yaz(v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p', f'{v["codec_name"]} {v["pix_fmt"]}'); yaz(bool(a), 'ses akışı ' + (f'{a["codec_name"]} {a["sample_rate"]} Hz' if a else 'YOK'))

print('\nGÖRÜNTÜ')
from concurrent.futures import ThreadPoolExecutor  # uzun film: görüntü 4 dilimde (sınırlarda 1 sn bindirmeli), ses aynı anda ölçülür
havuz = ThreadPoolExecutor(5); ses_is = havuz.submit(kos, 'ffmpeg', '-hide_banner', '-nostats', '-i', V, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-') if a else None
DL = 4 if sure > 120 else 1; D = sure / DL
def dilim(i):
    b0 = max(0, round(i * D) - (1 if i else 0)); b1 = sure if i == DL - 1 else round((i + 1) * D)
    c = kos('ffmpeg', '-hide_banner', '-nostats', '-threads', '1', '-ss', str(b0), '-t', str(b1 - b0 + .001), '-i', V, '-an', '-vf', 'blackdetect=d=0.05:pix_th=0.06:pic_th=0.98,freezedetect=n=-62dB:d=0.35,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-')
    return b0, c
dl = list(havuz.map(dilim, range(DL)))
sy = [(b0 + float(x), b0 + float(y)) for b0, s in dl for x, y in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', s)]; ic = [(x, y) for x, y in sy if y < A['sure'] - .15]; yaz(not ic, f'film içinde siyah kare: {ic or "yok"}'); yaz(any(y > A['sure'] - .15 for x, y in sy) or not sy, 'kapanış iris ile biter', False)
do = sorted({round(b0 + float(x), 2) for b0, s in dl for x in re.findall(r'freeze_start: ([\d.]+)', s)}); yaz(not do, f'donmuş görüntü (>0,35 sn): {do or "yok"}. Bekleyişte bile göz, nefes ya da toz kıpırdamalı', False)
Yt = [(b0 + float(p), float(x)) for b0, s in dl for p, x in re.findall(r'pts_time:([\d.]+)\s+lavfi.signalstats.YAVG=([\d.]+)', s)]; assert len(Yt) >= kare * .99, 'kare ölçümü eksik'; be = np.array(sorted({round(p * fps) for p, x in Yt if x > 215})); yaz(len(be) == 0, f'patlak beyaz kare: {np.round(be[:8] / fps, 2).tolist() or "yok"}', False)

print('\nSES')
if a:
    e = ses_is.result(); L = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); T = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]); h = A.get('lufs', -14)
    yaz(abs(L - h) <= .7, f'{L:.1f} LUFS (hedef {h})'); yaz(T <= -1.0, f'gerçek tepe {T:.1f} dBTP (en çok -1,0)')
kp = os.path.join(F, 'ses', 'katmanlar.npy')
if os.path.exists(kp) and W:
    K = np.load(kp); SR = 48000; r = lambda x, p, q: 10 * np.log10(np.mean(x[int(p * SR):max(int(q * SR), int(p * SR) + 480)] ** 2) + 1e-12); son = {}
    for i, l in enumerate(W['lines']): son[i] = max(w['b'] for w in W['words'] if w['l'] == i)
    m = np.concatenate([np.arange(int(l['a'] * SR), int(l['b'] * SR)) for l in W['lines']]); m = m[m < K.shape[1]]; g = lambda x: 10 * np.log10(np.mean(x[m] ** 2) + 1e-12); f = g(K[0]) - g(K[1]); yaz(8.5 <= f <= 14, f'müzik, konuşmanın {f:.1f} dB altında (hedef 9-13)', False)
    alt_ = K[1] + K[2]; bog = []  # kelimenin sesli çekirdeği, altındaki müzik+efektten en az 3 dB yüksek mi?
    for w in W['words']:
        p, z = w['a'], max(w['b'], w['a'] + .10); u = r(K[0], p, z) - r(alt_, p, z)
        if u < 3: bog.append(f'{w["w"]} @{p:.2f} ({u:+.0f} dB)')
    yaz(not bog, 'boğulan kelime: ' + (', '.join(bog) if bog else 'yok') + ('  -> efekti kaydır/kıs ya da bitir(soz_guc=[(t0, t1, dB)])' if bog else ''), False)
    mu = K[1]; H = SR // 50; e = 10 * np.log10((mu[:len(mu) // H * H].reshape(-1, H) ** 2).mean(1) + 1e-12); q_ = e < e.max() - 38; bas = np.where(np.diff(np.r_[0, q_.astype(int)]) == 1)[0] / 50; ds = [round(float(b), 2) for b in bas if .3 < b < A['sure'] - .5]
    yaz(len(ds) >= max(2, A['sure'] // 10), f'müziğin sustuğu anlar: {ds}. Kural bozulurken, çarpmada ve espride susmalı', False)
else: print('  ATLANDI: ses/katmanlar.npy yok, önce ses.py çalıştır')

print('\nKURGU')
if P:
    c = P['planlar']; b = sorted(x['b'] - x['a'] for x in c); md = b[len(b) // 2]; yaz(1.0 <= md <= 2.4, f'{len(c)} çekim, medyan {md:.2f} sn (referans 2,20; kısa filmde 1,2-2,2)', False)
    uz = [f'{x["ad"]} {x["b"] - x["a"]:.1f} sn' for x in c if x['b'] - x['a'] > 4.5]; yaz(not uz, f'4,5 sn üstü çekim: {uz or "yok"}', False); ks = [f'{x["ad"]} {x["b"] - x["a"]:.2f} sn' for x in c if x['b'] - x['a'] < .45]; yaz(not ks, f'0,45 sn altı çekim (okunmayabilir): {ks or "yok"}', False)
    ke = [x['a'] for x in c[1:]]; al = P.get('altyazi', []); ta = [f'{t} @{p:.2f}' for p, z, t in al if any(p + .02 < k < z - .02 for k in ke)]; yaz(not ta, f'kesmenin üstünden taşan altyazı: {ta or "yok"}', False); hz = [f'{t} {z - p:.2f} sn' for p, z, t in al if z - p < .12]; yaz(not hz, f'0,12 sn altı altyazı: {hz or "yok"}', False)
else: print('  ATLANDI: planlar.json yok, önce render.mjs <film> planlar')
if W:
    k = len(W['words']); so = W['lines'][-1]['b']; wpm = k / A['sure'] * 60; yaz(105 <= wpm <= 165, f'{k} kelime, {wpm:.0f} kelime/dk (referans 146; Türkçede 110-140 yeter, sözcükler uzun)', False); yaz(A['sure'] - so >= .9, f'konuşma {so:.2f} sn\'de biter, {A["sure"] - so:.2f} sn sözsüz final', False)

sy_ = os.path.join(O, 'kontrol.jpg'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-vf', f'select=not(mod(n\\,{max(1, kare // 24)})),scale=480:-2,tile=6x4', '-frames:v', '1', '-fps_mode', 'vfr', '-q:v', '3', sy_])
print(f'\n{hata} hata, {uyari} uyarı. Bitmiş videodan 24 kare: {sy_}'); sys.exit(1 if hata else 0)
