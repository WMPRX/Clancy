# 500 Gladiators vs. A Guy Apartment Hunting

- `500-gladiators.mp4`: bitmiş video (render tamamlanınca eklenir) (1080x1920, 30 fps, 60 sn, İngilizce, kesintisiz döngü).
- `senaryo.md`: videonun yapıldığı senaryo.
- `proje/`: filmin kaynağı. `tembel-kahraman-3d-komedi/assets/proje` kopyasının ÜSTÜNE yazılır (değişen motor dosyaları + `filmler/gladiators`).

Yeniden üretmek için (proje kopyasının içinde):

```
npm i && pip install -r requirements.txt kokoro-onnx soundfile
# Kokoro modeli: araclar/kokoro_tts.py başındaki iki dosya -> ornekler/kokoro/
python araclar/tts.py gladiators            # seslendirme (Kokoro)
python filmler/gladiators/vokal.py          # kalabalık, aslan ve imparator ham sesleri
python filmler/gladiators/ses.py            # efekt + müzik + miks
node araclar/render.mjs gladiators final --n 4 --is 3
```

Seslendirme: Kokoro-82M (Apache-2.0). Enstrümanlar: VSCO 2 CE (CC0). Yazı tipi: Montserrat (OFL).
