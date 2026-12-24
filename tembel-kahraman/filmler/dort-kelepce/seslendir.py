# metin.txt -> ElevenLabs v4 -> ses/ham/*.mp3 + harf zamanları (önbellekli). Anlatıcı bölüm bölüm okunur ki tonlama sürsün.
# Anahtar: ELEVENLABS_API_KEY (bu ortamda ağ katmanı ekliyor, sahte değer yeter)
import base64, hashlib, json, os, re, sys, time, urllib.request, urllib.error
F = os.path.dirname(os.path.abspath(__file__)); H = os.path.join(F, 'ses', 'ham'); os.makedirs(H, exist_ok=True)
SES = {'A': ('nPczCjzI2devNBz1zQrb', .45), 'S': ('TX3LPaxmHKxFdv7VOQHJ', .5), 'D': ('pNInz6obpgDQGcFmaJgB', .5), 'U': ('pqHfZKP75CvOlQylNhV4', .5), 'P': ('N2lVS1w4EtoT3dr4eOWO', .4), 'O': ('IKne3meq5aSn9XLyUdCD', .5), 'N': ('onwK4e9ZLuTAKqWW03F9', .5)}
L = [l.rstrip('\n').split('|') for l in open(os.path.join(F, 'metin.txt'), encoding='utf8') if l.strip() and l[0] != '#']
G = []
for i, l in enumerate(L):
    bol = l[0].rstrip('0123456789')
    if l[1] == 'A' and G and (g := next((g for g in reversed(G) if g['rol'] == 'A'), None)) and g['bol'] == bol and sum(len(x[3]) for x in g['l']) < 900: g['l'].append(l)
    else: G.append({'rol': l[1], 'bol': bol, 'l': [l]})
def uret(g):
    txt = '\n\n'.join(l[3] for l in g['l']); v, st = SES[g['rol']]
    if g['rol'] == 'A': txt = '[dramatically] ' + txt
    k = hashlib.sha1((v + str(st) + txt).encode()).hexdigest()[:12]; p = os.path.join(H, k); g['k'] = k; g['txt'] = txt
    if os.path.exists(p + '.json'): return 0
    body = json.dumps({'text': txt, 'model_id': 'eleven_v4', 'language_code': 'tr', 'voice_settings': {'stability': st, 'similarity_boost': .8}}).encode()
    for d in range(4):
        try: r = urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128', body, {'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy'), 'content-type': 'application/json'}), timeout=300); break
        except urllib.error.HTTPError as e:
            m = e.read()[:400].decode(errors='replace')
            if e.code in (429, 500, 503) and d < 3 and 'quota' not in m: time.sleep(6); continue
            print('HATA', g['l'][0][0], e.code, m); sys.exit(1)
    y = json.load(r); open(p + '.mp3', 'wb').write(base64.b64decode(y['audio_base64'])); json.dump({'txt': txt, 'al': y['alignment']}, open(p + '.json', 'w', encoding='utf8'), ensure_ascii=False)
    return int(r.headers.get('character-cost') or 0)
if __name__ == '__main__':
    lim = int(sys.argv[1]) if len(sys.argv) > 1 else 999; tot = 0
    for g in G[:lim]:
        c = uret(g); tot += c; al = json.load(open(os.path.join(H, g['k'] + '.json'), encoding='utf8'))['al']; d = al['character_end_times_seconds'][-1]; n = len(re.sub(r'\[.*?\]', '', g['txt']))
        print(f"{g['rol']} {g['l'][0][0]:>4}-{g['l'][-1][0]:<4} {n:5d} harf {d:6.1f} sn  {n / d:4.1f} harf/sn  maliyet {c}", flush=True)
    print('toplam maliyet', tot)
