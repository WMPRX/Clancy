# Kokoro-82M (Apache-2.0) yerel seslendirme: seslendir(metin, ses, hiz) -> (24 kHz dalga, [[kelime, a, b], ...]). Kelime anları modelin kendi süre çıktısından gelir.
# Model: huggingface onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/onnx/model.onnx -> ornekler/kokoro/kts.onnx ; sesler: kokoro-onnx voices-v1.0.bin -> voices.bin
import os, re, json
import numpy as np, onnxruntime as ort
from kokoro_onnx.tokenizer import Tokenizer
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ornekler', 'kokoro'); _T = _S = _V = None
HAR = [('ɒnðə', 'ɒn ðə'), ('tʃ', 'ʧ'), ('dʒ', 'ʤ'), ('eɪ', 'A'), ('aɪ', 'I'), ('aʊ', 'W'), ('ɔɪ', 'Y'), ('əʊ', 'Q'), ('eə', 'ɛː'), ('iə', 'ɪə'), ('əl', 'ᵊl'), ('ɐ', 'ə')]  # espeak -> Kokoro'nun eğitildiği İngiliz yazımı
def ses(ad):  # 'bm_george' ya da karışım 'bm_george:.7,bm_lewis:.3'
    p = [q.split(':') for q in ad.split(',')]; w = [float(q[1]) if len(q) > 1 else 1.0 for q in p]; return sum(_V[q[0]] * k for q, k in zip(p, w)) / sum(w)
def seslendir(metin, ad='bm_george', hiz=1.0, dil='en-gb', ph=None):
    global _T, _S, _V
    if _T is None: _T = Tokenizer(); _S = ort.InferenceSession(os.path.join(D, 'kts.onnx')); _V = np.load(os.path.join(D, 'voices.bin'))
    kel = metin.split(); p = ph or _T.phonemize(re.sub(r'["“”]', '', metin), dil)
    for a, b in HAR: p = p.replace(a, b)
    if len(p.split()) != len(kel): raise SystemExit(f'kelime/fonem sayısı farklı: {metin} -> {p}')
    ids = [0, *_T.tokenize(p), 0]; ch = [c for c in p if c in _T.vocab]; st = ses(ad)[len(ids) - 2].reshape(1, 256).astype(np.float32)
    y, du = _S.run(None, {'input_ids': np.array([ids], np.int64), 'style': st, 'speed': np.array([hiz], np.float32)}); y = y.ravel(); du = du.ravel().astype(float); t = np.cumsum(np.r_[0, du]) * len(y) / du.sum() / 24000
    W = []; cur = None
    for i, c in enumerate(ch):
        a, b = t[i + 1], t[i + 2]
        if c == ' ': cur = None
        elif c in ',.:;?!': continue
        elif cur is None: cur = [None, a, b]; W.append(cur)
        else: cur[2] = b
    for w, k in zip(W, kel): w[0] = re.sub(r'[",.:;?!“”]', '', k)
    return y, W
