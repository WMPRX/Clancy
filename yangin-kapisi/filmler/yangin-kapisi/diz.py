# ham.mp3 + stt.json -> satırlara böler, komik/dramatik duraklarla dizer -> ses/vo_anlatici.wav + words.json (metin seslendir.py'deki asıl metindir)
import json, os, re, subprocess, numpy as np
from scipy.io import wavfile
F = os.path.dirname(os.path.abspath(__file__)); SR = 48000; J = lambda *p: os.path.join(F, *p)
AY = json.load(open(J('film.json'), encoding='utf8')); LN = json.load(open(J('script.json'), encoding='utf8')); T = [w for w in json.load(open(J('ses', 'stt.json'), encoding='utf8'))['words'] if w['type'] == 'word']
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', J('ses', 'ham.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
tem = lambda s: re.sub(r'[^\w]', '', s.replace('İ', 'i').replace('I', 'ı')).lower(); k = 0; t = LN[0].get('giris', 0.05); out = np.zeros(int(SR * AY['sure']), np.float32); W = []; S = []; onceki = 0
for i, l in enumerate(LN):
    ws = l['metin'].split(); q = T[k:k + len(ws)]; assert [tem(a) for a in ws] == [tem(b['text']) for b in q], (l['id'], [b['text'] for b in q])
    k += len(ws); son = T[k]['start'] if k < len(T) else len(x) / SR; a = max(q[0]['start'] - .07, (onceki + q[0]['start']) / 2); b = min(q[-1]['end'] + .16, (q[-1]['end'] + son) / 2 + .02); onceki = q[-1]['end']
    y = x[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-3 * f:] *= np.linspace(1, 0, 3 * f); i0 = int(t * SR); out[i0:i0 + len(y)] += y
    W += [{'w': w, 'a': round(t + z['start'] - a, 3), 'b': round(t + z['end'] - a, 3), 'l': i} for w, z in zip(ws, q)]; e = t + len(y) / SR
    S.append({'a': round(t + q[0]['start'] - a, 3), 'b': round(t + q[-1]['end'] - a, 3), 'text': l['metin'], 'id': l['id'], 'rol': 'anlatici'}); t = e + l.get('bosluk', .3)
assert k == len(T); out *= .11 / np.sqrt((out[np.abs(out) > .01] ** 2).mean()); wavfile.write(J('ses', 'vo_anlatici.wav'), SR, out); json.dump({'words': W, 'lines': S}, open(J('words.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False)
for s in S: print(f'{s["a"]:6.2f} {s["b"]:6.2f} {s["id"]:<8} {s["text"][:90]}')
print('son', S[-1]['b'], '/', AY['sure'])
