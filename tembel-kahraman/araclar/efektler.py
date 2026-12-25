# ElevenLabs ses efektleri: python araclar/efektler.py <film>   (film klasöründeki efektler.json -> ses/fx/<ad>.mp3; var olanı atlar)
import sys, os, json, subprocess
from concurrent.futures import ThreadPoolExecutor
F = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'filmler', sys.argv[1]); L = json.load(open(os.path.join(F, 'efektler.json'), encoding='utf8')); D = os.path.join(F, 'ses', 'fx'); os.makedirs(D, exist_ok=True)
def al(k):
    p = os.path.join(D, k + '.mp3')
    if os.path.exists(p) and os.path.getsize(p) > 3000: return k, 'var'
    s, d = L[k][:2]; b = {'text': s, 'duration_seconds': d, 'prompt_influence': .5}
    if len(L[k]) > 2: b['loop'] = True; b['model_id'] = 'eleven_text_to_sound_v2'
    for _ in range(3):
        r = subprocess.run(['curl', '-sS', '--max-time', '60', '-o', p, '-w', '%{http_code}', 'https://api.elevenlabs.io/v1/sound-generation', '-H', 'Content-Type: application/json', '-d', json.dumps(b)], capture_output=True, text=True)
        if r.stdout == '200': return k, 'tamam'
    m = open(p, 'rb').read()[:200] if os.path.exists(p) else r.stderr; os.path.exists(p) and os.remove(p); return k, m
with ThreadPoolExecutor(4) as e:
    for k, m in e.map(al, L): m not in ('var', 'tamam') and print(k, m)
print(len(os.listdir(D)), '/', len(L))
