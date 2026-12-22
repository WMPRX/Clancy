# 1,000,000 Robots vs The Laziest Guard Alive

60 sn, 1080x1920, 30 fps, İngilizce. `tembel-kahraman-3d-komedi` projesiyle üretildi.

Yeniden üretmek için (projenin bir kopyasında):

1. `film/` içeriğini `filmler/milyon-robot/` klasörüne kopyala.
2. `patch -p1 < motor-farklari/motor.patch` (boş kopyaları çizmeme, `--olcek` önizleme seçeneği, yumuşak halka, sayaç ölçüsü).
3. `python araclar/kur.py`, `python araclar/tts.py milyon-robot`, `python filmler/milyon-robot/ses.py`
4. `node araclar/render.mjs milyon-robot final --n 4 --is 4`

Ekran kartı yoksa: `CHROME_ARGS="--use-angle=swiftshader --enable-unsafe-swiftshader"` (4 çekirdekte yaklaşık 40 dk).
