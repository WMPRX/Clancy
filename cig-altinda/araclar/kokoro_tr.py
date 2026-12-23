# Kokoro için Türkçe: yazım -> fonem (kurallı), kelime zamanlı sentez
import os, re, numpy as np, onnxruntime as ort
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'modeller'); UN = 'aıoueiöü'
TEMEL = {'a':'a','b':'b','c':'ʤ','ç':'ʧ','d':'d','e':'ɛ','f':'f','g':'ɡ','h':'h','ı':'ɯ','i':'i','j':'ʒ','k':'k','l':'l','m':'m','n':'n','o':'o','ö':'ø','p':'p','r':'ɾ','s':'s','ş':'ʃ','t':'t','u':'u','ü':'y','v':'v','y':'j','z':'z'}
_s = None; _v = None; _voc = None
def yukle(ses='bm_george'):
    global _s, _v, _voc
    if _s: return
    from kokoro_onnx.tokenizer import Tokenizer
    _voc = Tokenizer().vocab; o = ort.SessionOptions(); o.intra_op_num_threads = 4
    _s = ort.InferenceSession(os.path.join(D, 'kokoro-v1.0-timestamped.onnx'), o); _v = np.load(os.path.join(D, 'voices-v1.0.bin'))[ses]
kucuk = lambda s: s.replace('I', 'ı').replace('İ', 'i').lower()
# vurgu istisnaları: sondan sayılan hece (1 = son). Varsayılan son hece.
VURGU = {'öfkeyle': 2, 'panikle': 2, 'yerçekimi': 4, 'yerçekimini': 5, 'belliydi': 2, 'hemen': 2, 'bazen': 2, 'yani': 2, 'biraz': 2, 'aslında': 2, 'daima': 3, 'yukarı': 2, 'aşağı': 2, 'aşağıya': 2, 'burada': 3, 'hissedince': 2, 'kazarak': 2, 'hazırlanırken': 2, 'metrelerce': 2, 'karanlıkta': 1, 'dinlemektir': 2, 'görüyorsunuz': 3}
OZEL = {'çığ': 'ʧˈɯːɣ', 'sağ': 'sˈaːɣ', 'yanağına': 'janaɣɯnˈa', 'aşağı': 'aʃˈaːɯ', 'aşağıya': 'aʃaːˈɯja', 'sakin': 'saːkˈin', 'gömdü': 'ɡœmdˈy'}
SESSIZ = {'ve', 'de', 'bile', 'ise', 'bir', 'ki', 'ya'}  # vurgusuz ekler, bağlaçlar
def fon(k, M=TEMEL, vurgu=None):
    h = re.sub(r'[^a-zçğıöşü]', '', kucuk(k))
    if h in OZEL: return OZEL[h]
    si = [i for i, c in enumerate(h) if c in UN]; n = vurgu or VURGU.get(h) or 1
    if not vurgu and h not in VURGU:
        m = re.search(r'(ıyor|iyor|uyor|üyor)', h)
        if m: n = sum(1 for i in si if i >= m.start())
        elif len(si) > 2 and re.search(r'(maz|mez)$', h): n = 1
    n = min(n, len(si)); vi = si[-n]; o = ''
    for i, c in enumerate(h):
        if c == 'ğ':
            p = h[i - 1] if i else ''; q = h[i + 1] if i + 1 < len(h) else ''
            o += 'j' if p in 'eiöü' and q in UN and q else ('' if q in UN and q else 'ː'); continue
        o += ('ˈ' if i == vi and h not in SESSIZ else '') + M[c]
    return o
def seslendir(metin, hiz=1.0, M=TEMEL, vurgular=None):
    """-> (dalga 24k, [[kelime, a, b], ...])"""
    yukle(); ks = metin.split(); ph = ''; ar = []
    for j, k in enumerate(ks):
        if j: ph += ' '
        q = fon(k, M, (vurgular or {}).get(re.sub(r'[^\wçğıöşü]', '', kucuk(k)))); a = len(ph); ph += q; ar.append((a, len(ph))); s = re.search(r'[,:;.?!]+$', k.replace('"', '')); ph += s.group(0) if s else ''
    ek = {c for c in ph if c not in _voc}; assert not ek, ek
    ids = [_voc[c] for c in ph]; st = _v[len(ids)].reshape(1, 256).astype(np.float32)
    w, d = _s.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': st, 'speed': np.array([hiz], np.float32)})
    w = w[0]; d = d[0].astype(float); c = np.concatenate([[0], np.cumsum(d)]) * (len(w) / d.sum()) / 24000
    return w, [[k, float(c[a + 1]), float(c[b + 1])] for k, (a, b) in zip(ks, ar)], ph
