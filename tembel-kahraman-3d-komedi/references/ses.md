# Ses

`ses.py` yazarken kullan. Sıra: anlatım (`tts.py`) → çekimler → efekt → müzik → miks. Miksi en son `bitir()` yapar.

**İçindekiler:** 1 Üç ilke · 2 ses.py iskeleti · 3 Seviyeler · 4 Müzik kalıpları · 5 Efekt sözlüğü · 6 Yaratık sesi · 7 Miks ve onarım · 8 Dinleyerek denetim · 9 ElevenLabs

## 1. Üç ilke

1. **Her sesin görünen bir sebebi olsun.** Ekranda karşılığı olmayan ses hata gibi duyulur.
2. **Az ve ayrık.** 55 ms aralıklı vuruşlar tek tek duyulur, 28 ms aralıklılar gürültüye karışır. Yedi kapak kapanıyorsa yedi vuruş yeter; ilki ağır olsun.
3. **Sessizlik esprinin parçasıdır.** Müzik kuralın bozulduğu anda, çarpmada ve espri cümlesinde makasla kesilmiş gibi susar.

Koddan üretilen yudum, inilti ve yay sesi çabuk sahte duyulur. Önce `ornekler()` içindeki gerçek kayıtlara ya da işlenmiş insan sesine (`vx`, `beast`) bak; sentezi destek olarak kat.

## 2. ses.py iskeleti

```python
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'araclar'))
from sesmotoru import *

TAC = Q['ama']['b'] + .52                      # film.js ile AYNI çapalar
S(TAC + .02, raw('metal_hit3', .22, .8), -9, .1, .25)   # S(an, ses, dB, pan -1..1, yankı 0..1)
bed(0, DUR, lp(noise(DUR), 220), -38)          # ortam yatağı: başlangıç, bitiş, ses, dB
m_tembel(TB, TAC)                              # müzik; TAC anında sert kesilir
bitir(soz_guc=[(TAC2, Q['yine']['b'], 3.0)])
```

`Q`, `wd`, `DUR`, `SR`, `N` hazır gelir. `M(...)` müzik hattına, `S(...)` efekt hattına ekler. Kendi müzik kesintin için `stops.append((t0, t1))`.

## 3. Seviyeler (dB, S ve M için başlangıç değerleri)

| Ses | dB |
|---|---|
| TAK (yasak temas) | +1,5 |
| Ağır kapı, çarpma | -4 … -8 |
| Yudum, esneme, espri sesi | -7 … -10 |
| Orta vuruş, telsiz | -10 … -14 |
| Savrulma (whoosh), ayak, tıkırtı | -13 … -18 |
| Kalabalık sesi | -18 … -24 |
| Oda sesi | -36 … -40 |

Konuşma sürerken efektler ayrıca kısılır. İlk 100–150 ms'yi anlatıcıya bırak.

## 4. Müzik kalıpları

Hepsi Re merkezli, Hicaz tadında ve gerçek enstrüman örnekleriyle çalar. `ton` yarım ses kaydırır, `bpm` hızı değiştirir.

| Kalıp | Duygu | Yer |
|---|---|---|
| `m_kanca(t0, t1)` | Dörtnala, 172 | Açılış sorusu |
| `m_tembel(t0, t1, bpm=86)` | Topal, umursamaz | Kahraman, sabah |
| `m_bekleyis(t0, t1)` | Titrek yaylı yükselir | Temastan önce |
| `m_patlama(t0, b=.35)` | Üç ağır darbe | Felaket |
| `m_sinsi(t0, t1)` | Parmak ucunda | Telsiz altında |
| `m_kovalama(t0, t1)` | Çift zaman, vuruşu t1'e oturur | Çözüm, sayaç |
| `m_zafer(t0)` | Minik fanfar | Sıfır |
| `m_vah(t0)` | "Vah vah" | Küçük dert |
| `m_son(t1)` | Tek vuruş | İris |

`t1`'i olan kalıplar orada **sert** kesilir (`m_bekleyis` hariç; o temasa kadar sürer). Aynı anda iki kalıp çalma. Elle yazmak için: `oom(t0, vuruş, [('D2', Dm), …])` bas+akor, `line(t0, vuruş, [(vuruşNo, 'D3', uzunluk), …], enstrüman)` ezgi. Enstrümanlar: `pizz bass bassoon brass xylo cel harp mute strs timp kick snare hat shaker cym`. Nota sayısı `nt('F#3')`; Bb, Eb ve diyez yazılabilir. Zengin elle yazım örneği: `filmler/mumya-muzesi/ses.py`.

## 5. Efekt sözlüğü

`raw('ad', süre, hız, rel=.1)` gerçek örnek çalar; hız >1 tizleştirir. Bütün adlar için ses.py içine geçici olarak `print(ornekler())` ya da `print(ornekler('metal'))` yaz. Öne çıkanlar:

| İhtiyaç | Kullan |
|---|---|
| Kapı, metal | `metal_hit1/3/5/7/9`, `Anvil_Hit1_v2_Sum`, `chain_grind`, `brake_mf_1` |
| Taş, sürtünme | `brick_scrape`, `brick_scrape2` |
| Tahta, kemik, tıkırtı | `wood_click_f`, `wood_click_ff_2`, `claves_mf`, `click_(hız)`, `slam()` |
| Mekanizma, sayma | `ratchet1`, `guiro_short`, `vibraslap1` |
| Kaynama, su | `bubbles`, `bubbles2`, `bubbles4` |
| Yay, şaşkınlık | `flexatone1`, `flexatone2`, `twang(m0, m1)` |
| Büyü, ışıltı | `bell_tree_scrape1`, `windchimes_fastAsc1`, `cel(nt('D6'))` |
| Şaplak | `slapstick1`, `slapstick2` |
| Koddan | `whoosh(d, f0, f1)`, `thud(f)`, `burst()`, `crash()`, `pop(f)`, `squeak(f0, f1, d)`, `rip(d)`, `flap(d, r0, r1)`, `motor(d, hız)`, `wind(d)`, `chirp()`, `slurp(d)`, `snore(d)`, `breath(d, f0, f1)`, `gasp()` |
| Hazır birleşik | `e_tak(t)` yasak temas · `e_telsiz(a, b)` telsiz açılır/kapanır |

Bir şeyi inandırıcı yapan katman sayısı üçtür: **temas** (kısa, tiz) + **gövde** (pes) + **kuyruk** (yankı ya da hava).

## 6. Yaratık sesi

`beast('g1', süre, r)`: insan ünleminden kaba yaratık. `r` .7 büyük, 1.0 orta, 1.4 küçük. `vx('eek2')` ham ünlem. Hazır adlar: `g1`–`g6` inilti, `yawn eek eek2 gasp hmph wow waa`. Küçük hayvan için tizleştirip kısalt: `pitch(vx('g2'), 1.6)[:int(.2*SR)]` (penguen örneği). Yeni ünlem gerekiyorsa `araclar/vokal.py` listesine satır ekle.

Kalabalıkta 5–10 ayrı ses, farklı `r` ve pan ile yeter. Biri mutlaka öne çıksın.

## 7. Miks ve onarım

`bitir(soz_guc, muzik_db, efekt_db, ortam_db)` yüksekliği film.json'daki `lufs` değerine getirir ve şunu yazar:

```
LUFS -14.00 | tepe -1.60 dBTP
konuşma RMS -15.6 | altında müzik -25.8 (fark 10.2, hedef 9-13)
```

| Belirti | Çözüm |
|---|---|
| Fark 9'un altında | `muzik_db=0` ya da daha düşük |
| `kontrol.py` "boğulan kelime" diyor | Önce efekti 60–100 ms kaydır, sonra kıs, en son `soz_guc=[(t0, t1, 2.5)]` |
| İkinci TAK son kelimeyi yutuyor | `e_tak(t, -2.5)` + `soz_guc` |
| Her şey aynı gürlükte | Espri anlarında efekt sayısını yarıya indir |
| Pizzicato geç duyuluyor | Zamanı atak anına göre ver. Örnekler atağa hizalıdır; elle eklenen kayıtta baştaki boşluğu kırp |

## 8. Dinleyerek denetim

Sen sesi duyamayabilirsin. Ölçümler gürlük, maskeleme ve kesintiyi yakalar; "bu yudum mu yoksa cızırtı mı" sorusunu yakalamaz. Bu yüzden:

- Elinde ses dinleyebilen bir model ya da araç varsa taslağı ona dinlet. **Bu, kullanıcının sesini/videosunu dışarı göndermek demektir;** kullanıcı istemediyse önce sor.
- Yoksa teslimde açıkça söyle: "Miks ölçüldü, kulakla denetlenmedi."

Dinleyiciye verilecek görev metni:

> Bu kısa animasyonu sesiyle izle ve dinle. Yalnız gerçekten duyduğunu yaz, senaryodan tahmin yürütme. 1) Her saniye için duyduğun belirgin sesleri zamanıyla listele. 2) Ekranda karşılığı olmayan ya da ekrandaki olaya uymayan sesleri işaretle. 3) Anlaşılmayan ya da ezilen kelimeleri yaz. 4) Sahte, sentetik ya da rahatsız edici gelen sesleri nedeniyle söyle. 5) Müziğin sustuğu anları ve orada espri çalışıyor mu, yaz. 6) En çok kazandıracak beş düzeltmeyi zaman damgasıyla, önem sırasıyla ver.

Gelen her maddeyi ölçümle ya da kareyle doğrula, sonra düzelt. Dinleyici de yanılabilir.

## 9. ElevenLabs

Ücretsiz edge sesleri varsayılandır ve yeterlidir. Kullanıcı kendi ElevenLabs hesabını isterse:

1. film.json: `"sesMotoru": "elevenlabs"` ve role `"elevenlabs": { "voice_id": "…", "model_id": "…", "voice_settings": { … } }`.
2. Anahtar yalnız `ELEVENLABS_API_KEY` ortam değişkeninden okunur. Dosyaya, komut geçmişine ya da çıktıya yazma.
3. `python araclar/tts.py <film>` önce kaç satır ve karakter harcanacağını söyleyip durur. Kullanıcı onaylayınca `--onay` ekle.

Satırlar önbelleğe alınır; değişmeyen satır yeniden ücretlenmez. Bu yol gerçek hesapla denenmedi, yalnız örnek yanıtla sınandı: ilk kullanımda tek satırlık bir deneme yap.
