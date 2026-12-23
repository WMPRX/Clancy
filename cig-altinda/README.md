# Çığ Altında

85 saniyelik dikey (1080x1920, 60 fps) 3B komedi. `tembel-kahraman-3d-komedi` skill'iyle üretildi; anlatım Kokoro TTS'in George (`bm_george`) sesidir.

Bu klasör yalnız filmi ve motorda değişen dosyaları içerir; skill'in kendisi değişmedi.

## Yeniden üretme

1. `tembel-kahraman-3d-komedi/assets/proje` klasörünü bir çalışma klasörüne kopyalayın, bu klasörün içeriğini üzerine yazın ve `python araclar/kur.py` çalıştırın.
2. `pip install kokoro-onnx` kurun. `modeller/` klasörüne `kokoro-v1.0-timestamped.onnx` ve `voices-v1.0.bin` dosyalarını koyun (repoda yok, yaklaşık 340 MB).
3. Sırayla: `python araclar/tts.py cig`, `python filmler/cig/ses.py`, `node araclar/render.mjs cig final --n 4 --is 3`, `python araclar/kontrol.py cig`.

Ekran kartı yoksa render komutunun başına `LIBGL_ALWAYS_SOFTWARE=1 CHROME_ARGS="--use-angle=gl-egl"` ekleyin.

## Motorda değişenler

- `src/gfx.js`: ayrıntı dokusu (`tex`, `texC`) ve daha hızlı ışık/gölge.
- `src/overlay.js`: altyazıdan tırnak işaretleri atılır.
- `araclar/tts.py`, `araclar/kokoro_tr.py`: Kokoro motoru. Kokoro'nun resmî Türkçesi olmadığı için metin kurallarla fonemlere çevrilir.
- `araclar/render.mjs`: `film.json > ornek` ile hızlı hareketli bölümlerde örnek sayısı artırılır.
