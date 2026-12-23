# Çığ Altında

80 saniyelik dikey (1080x1920, 60 fps) 3B komedi. `tembel-kahraman-3d-komedi` skill'iyle üretildi; anlatım ElevenLabs `eleven_v4` modelinin George sesidir.

Bu klasör yalnız filmi ve motorda değişen dosyaları içerir; skill'in kendisi değişmedi.

## Yeniden üretme

1. `tembel-kahraman-3d-komedi/assets/proje` klasörünü bir çalışma klasörüne kopyalayın, bu klasörün içeriğini üzerine yazın ve `python araclar/kur.py` çalıştırın.
2. `ELEVENLABS_API_KEY` ortam değişkenini tanımlayın.
3. Sırayla: `python araclar/tts.py cig --onay` (ElevenLabs kredisi harcar, yaklaşık 1.200 karakter), `python filmler/cig/ses.py`, `node araclar/render.mjs cig final --n 4 --is 3`, `python araclar/kontrol.py cig`.

Ekran kartı yoksa render komutunun başına `LIBGL_ALWAYS_SOFTWARE=1 CHROME_ARGS="--use-angle=gl-egl"` ekleyin.

## Motorda değişenler

- `src/gfx.js`: ayrıntı dokusu (`tex`, `texC`) ve daha hızlı ışık/gölge.
- `src/overlay.js`: altyazıdan tırnak işaretleri atılır; vurgulu ikililer ("BAŞ AŞAĞI") bölünmez.
- `araclar/tts.py`: ElevenLabs isteğine dil ve komşu satırlar eklenir.
- `araclar/kokoro_tr.py`: isteğe bağlı yerel Kokoro motoru (`sesMotoru: "kokoro"`; model dosyaları repoda yok). Kokoro'nun resmî Türkçesi olmadığı için metin kurallarla fonemlere çevrilir.
- `araclar/render.mjs`: `film.json > ornek` ile hızlı hareketli bölümlerde örnek sayısı artırılır.
