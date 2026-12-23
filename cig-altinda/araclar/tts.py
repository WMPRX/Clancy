# Seslendirme: python araclar/tts.py <film> [--onay]
# script.json satırlarını tek tek seslendirir, sessizlikleri kırpar, komik duraklarla dizer -> ses/vo_<rol>.wav + words.json
# Satır alanları: id, metin, bosluk (SONRAKİ duraklama, sn), giris (yalnız ilk satır), rol, hiz, perde, dosya (hazır kayıt: film klasörüne göre yol)
import asyncio, base64, hashlib, json, os, re, subprocess, sys, urllib.error, urllib.request
import numpy as np
from scipy.io import wavfile
[a.reconfigure(encoding='utf-8', errors='replace') for a in (sys.stdout, sys.stderr)]; KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) < 2: raise SystemExit('kullanım: python araclar/tts.py <film>')
F = os.path.join(KOK, 'filmler', sys.argv[1]); A = os.path.join(F, 'ses'); os.makedirs(os.path.join(A, 'satir'), exist_ok=True); SR = 48000; onay = '--onay' in sys.argv
AYAR = json.load(open(os.path.join(F, 'film.json'), encoding='utf8')); LN = json.load(open(os.path.join(F, 'script.json'), encoding='utf8')); ROL = AYAR['roller']; MOTOR = AYAR.get('sesMotoru', 'edge')
if len({l['id'] for l in LN}) != len(LN): raise SystemExit('script.json: id alanları benzersiz olmalı')
def ayar(l): r = {**ROL[l.get('rol', 'anlatici')]}; r.update({k: l[k] for k in ('hiz', 'perde') if k in l}); return r
def anahtar(l): r = ayar(l); return hashlib.sha1(json.dumps([MOTOR, l['metin'], r.get('ses'), r.get('hiz'), r.get('perde'), r.get('elevenlabs'), l.get('okunus')], ensure_ascii=False).encode()).hexdigest()[:14]
async def edge(l, mp3):
    import edge_tts; r = ayar(l)
    for d in range(4):
        try:
            c = edge_tts.Communicate(l['metin'], r['ses'], rate=r.get('hiz', '+0%'), pitch=r.get('perde', '+0Hz'), boundary='WordBoundary'); w = []; b = b''
            async for m in c.stream():
                if m['type'] == 'audio': b += m['data']
                elif m['type'] == 'WordBoundary': w.append([m['text'], m['offset'] / 1e7, (m['offset'] + m['duration']) / 1e7])
            if not b or not w: raise RuntimeError('boş ses döndü')
            open(mp3, 'wb').write(b); return w
        except Exception as e: print('  tekrar', l['id'], repr(e)[:90]); await asyncio.sleep(1.5)
    raise SystemExit(f'"{l["id"]}" seslendirilemedi (internet ya da ses adı: python -m edge_tts --list-voices)')
def harften(ch, a, b):  # harf zamanlarından kelime zamanları
    w = []; c = None
    for x, s, e in zip(ch, a, b):
        if x.isspace(): c = None
        elif c is None: c = [x, s, e]; w.append(c)
        else: c[0] += x; c[2] = e
    return [q for q in w if re.search(r'\w', q[0])]
def eleven(l, mp3):  # film.json > roller.<rol>.elevenlabs = {"voice_id": "...", "model_id": "...", "voice_settings": {...}} ; anahtar yalnız ELEVENLABS_API_KEY ortam değişkeninden
    r = ayar(l).get('elevenlabs') or {}; k = os.environ.get('ELEVENLABS_API_KEY')
    if not k: raise SystemExit('ELEVENLABS_API_KEY ortam değişkeni yok')
    if not r.get('voice_id') or not r.get('model_id'): raise SystemExit('elevenlabs için voice_id ve model_id gerekli. Modeller: GET https://api.elevenlabs.io/v1/models')
    g = {'text': l['metin'], 'model_id': r['model_id'], **({'voice_settings': r['voice_settings']} if 'voice_settings' in r else {}), 'language_code': AYAR.get('dil', 'en')}; i = next(n for n, q in enumerate(LN) if q['id'] == l['id'])
    if i: g['previous_text'] = ' '.join(q['metin'] for q in LN[max(0, i - 2):i])  # komşu satırlar tonlamayı bütünler
    if i + 1 < len(LN): g['next_text'] = LN[i + 1]['metin']
    try: y = json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{r["voice_id"]}/with-timestamps', json.dumps(g).encode(), {'xi-api-key': k, 'content-type': 'application/json'}), timeout=120))
    except urllib.error.HTTPError as e: raise SystemExit(f'ElevenLabs {e.code}: {e.read()[:300].decode(errors="replace")}')
    open(mp3, 'wb').write(base64.b64decode(y['audio_base64'])); q = y['alignment']; print('  ', l['id'], y.get('quality_check')); return harften(q['characters'], q['character_start_times_seconds'], q['character_end_times_seconds'])
def kokoro(l, wav):  # yerel Kokoro-82M (modeller/): film.json > "sesMotoru": "kokoro", roller.<rol>.ses = "bm_george", hiz = 0.95 gibi sayı
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kokoro_tr as K; r = ayar(l); K.yukle(r['ses']); w, z, ph = K.seslendir(l.get('okunus', l['metin']), float(r.get('hiz', 1))); wavfile.write(wav, 24000, w.astype(np.float32)); print('  ', l['id'], ph); ks = l['metin'].split(); return [[re.sub(r'[,:;.?!"]', '', k), a, b] for k, (_, a, b) in zip(ks, z)]
def coz(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
def tahmin(metin, x):  # hazır kayıt: kelime zamanlarını sesli bölgeye harf sayısıyla dağıtır (yaklaşık; gerekirse words.json elle düzeltilir)
    e = np.convolve(np.abs(x), np.ones(960) / 960, 'same') > .02 * np.abs(x).max(); c = np.cumsum(e); ws = metin.split(); n = np.array([len(w) + 1 for w in ws], float); s = np.concatenate([[0], np.cumsum(n)]) / n.sum() * c[-1]; t = np.searchsorted(c, np.maximum(s, 1)) / SR; return [[re.sub(r'[,:;.?!]', '', w), float(t[i]), float(t[i + 1])] for i, w in enumerate(ws)]
async def main():
    yeni = [l for l in LN if 'dosya' not in l and not os.path.exists(os.path.join(A, 'satir', anahtar(l) + '.json'))]
    if MOTOR == 'elevenlabs' and yeni and not onay: raise SystemExit(f'ElevenLabs kredisi harcanacak: {len(yeni)} satır, {sum(len(l["metin"]) for l in yeni)} karakter. Kullanıcı onayladıysa --onay ile çalıştır.')
    t = float(LN[0].get('giris', 0)); DUR = AYAR['sure']; sesler = {k: np.zeros(int(SR * (DUR + 60)), np.float32) for k in ROL}; W = []; S = []
    for i, l in enumerate(LN):
        rol = l.get('rol', 'anlatici')
        if 'dosya' in l: x = coz(os.path.join(F, l['dosya'])); kel = tahmin(l['metin'], x)
        else:
            p = os.path.join(A, 'satir', anahtar(l))
            if not os.path.exists(p + '.json'): kel = kokoro(l, p + '.wav') if MOTOR == 'kokoro' else await edge(l, p + '.mp3') if MOTOR == 'edge' else eleven(l, p + '.mp3'); json.dump(kel, open(p + '.json', 'w', encoding='utf8'), ensure_ascii=False)
            kel = json.load(open(p + '.json', encoding='utf8')); x = coz(p + ('.wav' if MOTOR == 'kokoro' else '.mp3'))
        x = x / (np.abs(x).max() + 1e-9) * .5; env = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); on = np.where(env > .008)[0]; a, b = max(0, on[0] - 480), min(len(x), on[-1] + 1900); y = x[a:b]; y[-900:] *= np.linspace(1, 0, 900); y[:200] *= np.linspace(0, 1, 200)
        # cümle içi uzun sessizlikleri 0,17 sn'ye indir, kelime zamanlarını aynı haritayla kaydır
        e2 = np.convolve(np.abs(y), np.ones(720) / 720, 'same') < .006; keep = np.ones(len(y), bool); j = 0
        while j < len(y):
            if e2[j]:
                q = j
                while q < len(y) and e2[q]: q += 1
                if q - j > .20 * SR and q < len(y) - 2400: keep[j + int(.085 * SR):q - int(.085 * SR)] = False
                j = q
            else: j += 1
        cm = np.cumsum(keep) / SR; y = y[keep]; off = a / SR; mp = lambda v: float(cm[int(np.clip((v - off) * SR, 0, len(cm) - 1))]); k = int(t * SR)
        if k + len(y) > len(sesler[rol]): raise SystemExit('metin süreye göre çok uzun')
        y = y * .11 / np.sqrt((y[np.abs(y) > .01] ** 2).mean()); sesler[rol][k:k + len(y)] += y; W += [{'w': w[0], 'a': round(t + mp(w[1]), 3), 'b': round(t + mp(w[2]), 3), 'l': i} for w in kel]
        S.append({'a': round(t, 3), 'b': round(t + len(y) / SR, 3), 'text': l['metin'], 'id': l['id'], 'rol': rol}); t += len(y) / SR + float(l.get('bosluk', .15))
    for k, v in sesler.items(): wavfile.write(os.path.join(A, f'vo_{k}.wav'), SR, v[:int(SR * DUR)])
    json.dump({'words': W, 'lines': S}, open(os.path.join(F, 'words.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False)
    for s in S: print(f'{s["a"]:6.2f} {s["b"]:6.2f}  {s["id"]:<10} {s["text"]}')
    son = S[-1]['b']; print(f'konuşma sonu {son:.2f} / film {DUR} sn | {len(W)} kelime | {len(W) / DUR * 60:.0f} kelime/dk'); 
    if son > DUR - 1.0: print(f'UYARI: konuşma {son:.2f} sn sürüyor. Finalde 1-2 sn sözsüz pay bırak: metni kısalt, boslukları azalt ya da sure değerini büyüt.')
asyncio.run(main())
