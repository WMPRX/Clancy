# On Beş Dolarlık Otopark

77,6 saniyelik dikey (1080x1920, 60 fps) 3B komedi: şık giyimli bir adam spor arabasını teminat gösterip bankadan 5.000 dolar kredi alır. `tembel-kahraman-3d-komedi` skill'iyle üretildi; anlatım ElevenLabs `eleven_v4` modelinin George sesidir.

Bu klasör yalnız filmi ve motorda değişen dosyaları içerir; skill'in kendisi değişmedi.

## Yeniden üretme

1. `tembel-kahraman-3d-komedi/assets/proje` klasörünü bir çalışma klasörüne kopyalayın, bu klasörün içeriğini üzerine yazın ve `python araclar/kur.py` çalıştırın.
2. `ELEVENLABS_API_KEY` ortam değişkenini tanımlayın.
3. Sırayla: `python araclar/tts.py kredi --onay` (ElevenLabs kredisi harcar, yaklaşık 1.100 karakter), `python filmler/kredi/ses.py`, `node araclar/render.mjs kredi final --n 4 --is 3 --crf 16`, `python araclar/kontrol.py kredi`.

Yeni bir seslendirme kelime zamanlarını değiştirir; `words.json` da yenilendiği için görüntü ve efektler kendiliğinden uyar, yalnız `film.json > sure` değerini gözden geçirin.

Ekran kartı yoksa render komutunun başına `LIBGL_ALWAYS_SOFTWARE=1 CHROME_ARGS="--use-angle=gl-egl"` ekleyin.

## Filmin dosyaları (`filmler/kredi`)

- `film.js`: 54 çekimin tamamı, kelime zamanlarına bağlı. `ses.py`: aynı zamanlarla efekt ve müzik.
- `araba.js`, `kadro.js`: spor araba ve karakterler. `sehir.js`: banka cephesi ve New York sokağı. `ic.js`: banka salonu, kasa garajı, hayal sahnesi, Paris ve küçük eşyalar. `doku.js`: mermer, taş, ahşap, çelik ve asfalt dokuları.

## Motorda değişenler

- `src/gfx.js`: ayrıntı dokusu (`tex`, `texC`) ve daha hızlı ışık/gölge.
- `src/overlay.js`: altyazıdan tırnak işaretleri atılır; vurgulu ikililer bölünmez.
- `src/kahraman.js`: karakterler ortak biçimleri paylaşır (yükleme yaklaşık iki kat hızlı), `duz` kısa saç seçeneği.
- `araclar/tts.py`: ElevenLabs isteğine dil ve komşu satırlar eklenir.
- `araclar/render.mjs`: `film.json > ornek` hızlı bölümlerde örnek sayısını artırır; `--crf` final kalitesini ayarlar.
