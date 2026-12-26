# Blok seslendirme (ElevenLabs): python araclar/tts_blok.py <film> [--onay] [--yalniz=3,5]
# metin.txt: "kimlik | sonraki duraklama | [etiket] metin"; boş satır = yeni blok. Blok tek seferde okunur (cümle geçişleri doğal kalır),
# harf zamanlarından satırlara bölünür, duraklamalar metindeki değerle yeniden dizilir -> ses/vo_anlatici.wav + words.json + script.json
# film.json > anlatim: {voice_id, model_id, dil, voice_settings, giris, hiz, tekrar:{"blokNo": okumaNo}, secim:{"satirId": okumaNo}, oku:{"11:30'da":"on bir otuzda"}}
import base64, concurrent.futures as cf, hashlib, json, os, re, subprocess, sys, urllib.error, urllib.request
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from hizlandir import hizlandir; from kurut import kurut
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = os.path.join(KOK, 'filmler', sys.argv[1]); A = os.path.join(F, 'ses'); B = os.path.join(A, 'blok'); os.makedirs(B, exist_ok=True); SR = 48000
AY = json.load(open(os.path.join(F, 'film.json'), encoding='utf8')); AN = AY['anlatim']; OKU = AN.get('oku', {}); TEK = AN.get('tekrar', {}); onay = '--onay' in sys.argv
yalniz = next((set(map(int, a[9:].split(','))) for a in sys.argv if a.startswith('--yalniz=')), None)
BL = [[]]
for s in open(os.path.join(F, 'metin.txt'), encoding='utf8'):
    s = s.strip()
    if s.startswith('#'): continue
    if not s: BL.append([]) if BL[-1] else None; continue
    i, b, m = [q.strip() for q in s.split('|', 2)]; BL[-1].append({'id': i, 'bosluk': float(b), 'ham': m, 'metin': re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', m)).strip()})
BL = [b for b in BL if b]; assert len({l['id'] for b in BL for l in b}) == sum(map(len, BL)), 'kimlikler benzersiz olmalı'
def kur(bl):  # okunacak metin + her ekran kelimesinin harf aralığı
    t = ''; K = []
    for li, l in enumerate(bl):
        for tok in re.findall(r'\[[^\]]*\]|\S+', l['ham']):
            if t: t += ' '
            if tok.startswith('['): t += tok; continue
            c = re.sub(r'^["“(]+|["”),.:;!?…]+$', '', tok); o = tok.replace(c, OKU[c]) if c in OKU else tok; K.append((li, tok, len(t), len(t) + len(o))); t += o
    return t, K
def yol(n, t, k=0): return os.path.join(B, f'{n:02d}_' + hashlib.sha1(json.dumps([t, AN['voice_id'], AN['model_id'], AN.get('voice_settings'), k]).encode()).hexdigest()[:10])
def cek(n, t, k=0):
    p = yol(n, t, k)
    if os.path.exists(p + '.json'): return p
    g = {'text': t, 'model_id': AN['model_id'], 'language_code': AN.get('dil', 'tr'), 'seed': 7 + 101 * k, **({'voice_settings': AN['voice_settings']} if 'voice_settings' in AN else {})}
    r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{AN["voice_id"]}/with-timestamps?output_format=mp3_44100_192', json.dumps(g).encode(), {'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'dummy'), 'content-type': 'application/json'})
    try: y = json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as e: raise SystemExit(f'ElevenLabs {e.code}: {e.read()[:400].decode(errors="replace")}')
    open(p + '.mp3', 'wb').write(base64.b64decode(y['audio_base64'])); json.dump({'t': t, 'al': y.get('alignment'), 'nal': y.get('normalized_alignment')}, open(p + '.json', 'w', encoding='utf8'), ensure_ascii=False); return p
def coz(p, hiz=1.0): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *(['-af', SUZ.format(hiz)] if hiz != 1 else []), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
SUZ = 'rubberband=tempo={}:pitchq=quality:transients=smooth' if 'rubberband' in subprocess.run(['ffmpeg', '-hide_banner', '-filters'], capture_output=True, text=True).stdout else 'atempo={}'
HIZ = float(AN.get('hiz', 1)); SEC = AN.get('secim', {}); KURU = float(os.environ.get('KURU', AN.get('kuru', 0)))  # kuru: 0-1, kayıttaki oda yankısını azaltma miktarı
def hizala(p, t):  # ElevenLabs forced-alignment: kelimelerin gerçek başlangıç/bitişi (v4'ün kendi damgaları kayabiliyor)
    if os.path.exists(p + '.fa.json'): return json.load(open(p + '.fa.json', encoding='utf8'))
    m = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', t)).strip(); sn = 'sinir7f3a9b'; g = b''
    g += f'--{sn}\r\nContent-Disposition: form-data; name="text"\r\n\r\n{m}\r\n'.encode(); g += f'--{sn}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + open(p + '.mp3', 'rb').read() + f'\r\n--{sn}--\r\n'.encode()
    y = json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/forced-alignment', g, {'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'dummy'), 'content-type': f'multipart/form-data; boundary={sn}'}), timeout=180))
    w = [[q['text'], q['start'], q['end'], q.get('loss')] for q in y['words'] if q['text'].strip()]; json.dump(w, open(p + '.fa.json', 'w', encoding='utf8'), ensure_ascii=False); return w
KU = [kur(b) for b in BL]
IS = sorted({(n, k) for n, b in enumerate(BL) for k in {int(TEK.get(str(n), 0)), *(int(SEC[l['id']]) for l in b if l['id'] in SEC)}} | {(int(q.split(':')[0]), int(q.split(':')[1])) for a in sys.argv if a.startswith('--ek=') for q in a[5:].split(',')})
IS = [(n, k) for n, k in IS if yalniz is None or n in yalniz]
yeni = [(n, k) for n, k in IS if not os.path.exists(yol(n, KU[n][0], k) + '.json')]
if yeni and not onay: raise SystemExit(f'ElevenLabs kredisi harcanacak: {len(yeni)} blok, {sum(len(KU[n][0]) for n, _ in yeni)} karakter. Onay varsa --onay ekle.')
def blok(q):  # -> satır başına (ses, kelimeler)
    n, k = q; t, K = KU[n]; p = cek(n, t, k); fa = hizala(p, t); x = coz(p + '.mp3', HIZ); x *= .11 / np.sqrt((x[np.abs(x) > .01] ** 2).mean());  # x yalnız ÖLÇÜ içindir (kesim yerleri); duyulan ses net'tir
    net = hizlandir(kurut(coz(p + '.mp3'), KURU), HIZ); net = np.pad(net, (0, max(0, len(x) - len(net))))[:len(x)]; net *= .11 / np.sqrt((net[np.abs(net) > .01] ** 2).mean()); say = [len(t[q[2]:q[3]].split()) for q in K]
    if sum(say) != len(fa): print(f'UYARI blok {n}/{k}: hizalama {len(fa)} kelime, metin {sum(say)}')
    ka = []; j = 0
    for q, c in zip(K, say): w = fa[j:j + c]; j += c; ka.append((q[0], q[1], w[0][1] / HIZ, w[-1][2] / HIZ))
    FR = 240; e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same'))[::FR]; ses = lambda v: int(np.clip(v * SR / FR, 0, len(e) - 1)); L = len(BL[n]); kes = [(0, max(0, ka[0][2] - .06))]
    for i in range(L - 1):  # iki cümle arasındaki en uzun gerçek sessizlik
        s = max(q[3] for q in ka if q[0] == i); u = min(q[2] for q in ka if q[0] == i + 1); a, b = ses(s - .10), ses(max(u + .06, s + .05)); z = e[a:b] < max(.004, np.percentile(e[a:b], 5) * 1.6); en = (0, None); c = 0
        while c < len(z):
            if z[c]:
                d = c
                while d < len(z) and z[d]: d += 1
                if d - c > en[0]: en = (d - c, c)
                c = d
            else: c += 1
        if en[1] is None: m = a + int(np.argmin(e[a:b])); kes.append((m * FR / SR, m * FR / SR))
        else: kes.append(((a + en[1]) * FR / SR, (a + en[1] + en[0]) * FR / SR))
    son_ = max(q[3] for q in ka); q_ = ses(son_ + .05)
    while q_ < len(e) - 1 and e[q_] > .004 and q_ * FR / SR < son_ + .5: q_ += 1
    kes.append((q_ * FR / SR, len(x) / SR)); R = []
    for i in range(L):
        i0 = max(int(kes[i][0] * SR), int((kes[i][1] - .035) * SR)); i1 = min(int(kes[i + 1][1] * SR), int((kes[i + 1][0] + .05) * SR)); y = x[i0:i1].copy(); yz = net[i0:i1].copy(); fa_ = min(300, len(y) // 4); y[:fa_] *= np.linspace(0, 1, fa_) ** 2; fb = min(1400, len(y) // 4); y[-fb:] *= np.linspace(1, 0, fb); yz[:fa_] *= np.linspace(0, 1, fa_) ** 2; yz[-fb:] *= np.linspace(1, 0, fb)
        sus = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, 'same')) < .004; keep = np.ones(len(y), bool); j = 0; EN = int(AN.get('icBosluk', .34) * SR)
        while j < len(y):
            if sus[j]:
                q = j
                while q < len(y) and sus[q]: q += 1
                if q - j > EN and q < len(y) - 2400: keep[j + EN // 2:j + EN // 2 + (q - j - EN)] = False
                j = q
            else: j += 1
        cm = np.cumsum(keep) / SR; mp = lambda v: float(cm[int(np.clip(v * SR - i0, 0, len(cm) - 1))]); R.append((yz[keep], [(q[1], mp(q[2]), mp(q[3])) for q in ka if q[0] == i]))
    return R
with cf.ThreadPoolExecutor(4) as ex: RR = dict(zip(IS, ex.map(blok, IS)))
t0 = float(AN.get('giris', .1)); W = []; S = []; par = []; li = 0
for n, bl in enumerate(BL):
    if yalniz is not None and n not in yalniz: continue
    for i, l in enumerate(bl):
        k = int(SEC.get(l['id'], TEK.get(str(n), 0))); y, kel = RR[(n, k)][i]; W += [{'w': re.sub(r'["“”]', '', q[0]), 'a': round(t0 + q[1], 3), 'b': round(t0 + q[2], 3), 'l': li} for q in kel]
        S.append({'a': round(t0, 3), 'b': round(t0 + len(y) / SR, 3), 'text': re.sub(r'["“”]', '', l['metin']), 'id': l['id'], 'rol': 'anlatici', 'blok': n, 'al': k}); par.append((int(t0 * SR), y)); t0 += len(y) / SR + l['bosluk']; li += 1
for a in sys.argv:  # --ek=8:1,9:1 : ikinci okumaları dinlemek için ayrı dosyaya yaz
    if a.startswith('--ek='):
        for q in a[5:].split(','):
            n, k = map(int, q.split(':')); wavfile.write(os.path.join(B, f'ek_{n:02d}_{k}.wav'), SR, np.concatenate([np.concatenate([y, np.zeros(int(.6 * SR), np.float32)]) for y, _ in RR[(n, k)]]))
son = S[-1]['b']; DUR = float(AY.get('sure') or 0)
if '--sure' in sys.argv or not DUR: DUR = round(son + float(AN.get('bitis', 5)), 1); AY['sure'] = DUR; json.dump(AY, open(os.path.join(F, 'film.json'), 'w', encoding='utf8'), indent=2, ensure_ascii=False)
v = np.zeros(int(SR * (max(DUR, son) + 1)), np.float32)
for k, y in par: v[k:k + len(y)] += y
wavfile.write(os.path.join(A, 'vo_anlatici.wav'), SR, v[:int(SR * DUR)]); json.dump({'words': W, 'lines': S}, open(os.path.join(F, 'words.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False)
json.dump([{'id': l['id'], 'metin': l['metin'], 'bosluk': l['bosluk']} for b in BL for l in b], open(os.path.join(F, 'script.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
for s in S: print(f'{s["a"]:7.2f} {s["b"]:7.2f} {s["b"] - s["a"]:5.2f} b{s["blok"]:<2} {s["id"]:<4} {s["text"]}')
print(f'konuşma sonu {son:.2f} / film {DUR} sn | {len(W)} kelime | {len(W) / son * 60:.0f} kelime/dk')
