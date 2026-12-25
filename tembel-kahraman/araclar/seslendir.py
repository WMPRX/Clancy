# Uzun, çok sesli seslendirme (ElevenLabs v4): python araclar/seslendir.py <film> [--dizi]
# metin.txt -> ses/satir/*.mp3+json (önbellek) -> ses/vo.wav, ses/vo_<rol>.wav yok; words.json, film.json.sure, zarf.json (dudak)
import base64, concurrent.futures as cf, hashlib, json, os, re, subprocess, sys, time, urllib.request, urllib.error
import numpy as np
from scipy.io import wavfile
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = os.path.join(KOK, 'filmler', sys.argv[1]); A = os.path.join(F, 'ses'); SAT = os.path.join(A, 'satir'); os.makedirs(SAT, exist_ok=True); SR = 48000
AY = json.load(open(os.path.join(F, 'film.json'), encoding='utf8')); ROL = AY['roller']; ETK = AY.get('etiketler', {})
L = []; sah = ''; no = 0
for s in open(os.path.join(F, 'metin.txt'), encoding='utf8').read().split('\n'):
    s = s.strip()
    if not s: continue
    if s[0] == '#': sah = s[1:].strip(); no = 0; continue
    m = re.match(r'^(?:@(\w+) )?(.*?)(?: ~([\d.]+))?$', s); no += 1; L.append({'id': f'{sah}{no}', 'rol': m[1] or 'anlatici', 'metin': m[2], 'bosluk': float(m[3] or .16), 'sahne': sah})
def key(l): r = ROL[l['rol']]; return hashlib.sha1(json.dumps([l['metin'], ETK.get(l['id']), r['voice_id'], r.get('ayar')], ensure_ascii=False).encode()).hexdigest()[:14]
def uret(l):
    p = os.path.join(SAT, key(l))
    if os.path.exists(p + '.json'): return 0
    r = ROL[l['rol']]; t = l['metin'].strip('"'); e = ETK.get(l['id']); g = {'text': (f'[{e}] ' if e else '') + t, 'model_id': 'eleven_v4', 'language_code': 'tr', 'seed': 7}
    if r.get('ayar'): g['voice_settings'] = r['ayar']
    for d in range(6):
        try:
            y = urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{r["voice_id"]}/with-timestamps?output_format=mp3_44100_128', json.dumps(g).encode(), {'content-type': 'application/json', 'xi-api-key': 'proxy'}), timeout=120); c = int(y.headers.get('character-cost') or 0); y = json.load(y); break
        except urllib.error.HTTPError as h:
            b = h.read()[:200].decode(errors='replace')
            if h.code in (429, 500, 502, 503) and d < 5: time.sleep(2 + 2 * d); continue
            raise SystemExit(f'{l["id"]}: {h.code} {b}')
    q = y['alignment']; w = []; k = None; kose = 0
    for ch, a, b in zip(q['characters'], q['character_start_times_seconds'], q['character_end_times_seconds']):
        if ch == '[': kose = 1
        if kose:
            if ch == ']': kose = 0; k = None
            continue
        if ch.isspace(): k = None
        elif k is None: k = [ch, a, b]; w.append(k)
        else: k[0] += ch; k[2] = b
    open(p + '.mp3', 'wb').write(base64.b64decode(y['audio_base64'])); json.dump([z for z in w if re.search(r'\w', z[0])], open(p + '.json', 'w', encoding='utf8'), ensure_ascii=False); return c
if '--dizi' not in sys.argv:
    with cf.ThreadPoolExecutor(4) as ex: print('kredi', sum(ex.map(uret, L)))
def coz(p, af): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *(['-af', af] if af else []), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
def isle(l):
    p = os.path.join(SAT, key(l)); r = ROL[l['rol']]; tm = r.get('tempo', 1); pt = 2 ** (r.get('yari', 0) / 12); x = coz(p + '.mp3', f'rubberband=tempo={tm}:pitch={pt:.5f}:formant=preserved' if tm != 1 or pt != 1 else None); kel = [[w, a / tm, b / tm] for w, a, b in json.load(open(p + '.json', encoding='utf8'))]
    x = x / (np.abs(x).max() + 1e-9) * .5; ev = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); on = np.where(ev > .010)[0]; a, b = max(0, on[0] - 500), min(len(x), on[-1] + 2200); y = x[a:b]; y[-1100:] *= np.linspace(1, 0, 1100); y[:240] *= np.linspace(0, 1, 240)
    q2 = np.convolve(np.abs(y), np.ones(960) / 960, 'same') < .007; keep = np.ones(len(y), bool); j = 0; mx = .30 if '...' in l['metin'] else .20
    while j < len(y):
        if q2[j]:
            q = j
            while q < len(y) and q2[q]: q += 1
            if q - j > mx * SR and q < len(y) - 2400: h = int(mx / 2 * SR); keep[j + h:q - h] = False
            j = q
        else: j += 1
    cm = np.cumsum(keep) / SR; y = y[keep]; mp = lambda v: float(cm[int(np.clip(v * SR - a, 0, len(cm) - 1))]); g = y[np.abs(y) > .01]; return y * .11 / np.sqrt((g ** 2).mean()) * 10 ** (r.get('db', 0) / 20), [[w, mp(s), mp(e)] for w, s, e in kel]
with cf.ThreadPoolExecutor(4) as ex: R = list(ex.map(isle, L))
t = .05; W = []; S = []; par = []
for i, (l, (y, kel)) in enumerate(zip(L, R)):
    par.append((t, y, l['rol'])); W += [{'w': w, 'a': round(t + a, 3), 'b': round(t + b, 3), 'l': i} for w, a, b in kel]; S.append({'a': round(t, 3), 'b': round(t + len(y) / SR, 3), 'text': l['metin'].strip('"'), 'id': l['id'], 'rol': l['rol']}); t += len(y) / SR + l['bosluk']
D = round(S[-1]['b'] + AY.get('son', 3.2), 2); AY['sure'] = D; v = np.zeros(int(SR * D) + SR, np.float32); rz = {}
for a, y, r in par: k = int(a * SR); v[k:k + len(y)] += y; rz.setdefault(r, np.zeros_like(v))[k:k + len(y)] += y
os.makedirs(os.path.join(A, 'rol'), exist_ok=True)
for r, x in rz.items(): np.save(os.path.join(A, 'rol', r + '.npy'), x[:int(SR * D)])
H = SR // 60; e = np.sqrt((v[:len(v) // H * H].reshape(-1, H) ** 2).mean(1)); e = np.convolve(e, [.25, .5, .25], 'same'); json.dump([round(float(min(1, q / .2)), 2) for q in e], open(os.path.join(F, 'zarf.json'), 'w'))
json.dump({'words': W, 'lines': S}, open(os.path.join(F, 'words.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False); json.dump(AY, open(os.path.join(F, 'film.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
bs = {}
for s, l in zip(S, L): bs.setdefault(l['sahne'], [s['a'], 0])[1] = s['b']
print(f'süre {D} sn = {D / 60:.1f} dk, {len(L)} satır, {len(W)} kelime'); print(' '.join(f'{k}:{a:.0f}-{b:.0f}' for k, (a, b) in bs.items()))
