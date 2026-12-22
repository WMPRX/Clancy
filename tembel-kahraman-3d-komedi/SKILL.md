---
name: tembel-kahraman-3d-komedi
description: >-
  Verilen herhangi bir konudan, tamamı koddan üretilen 3D çizgi film komedi videosu yapar. Tarz: "Dünyanın en
  tembel/şanslı X'i bu geceyi atlatabilir mi?" sorusu, umursamaz kahraman, yüzlerce yaratık, kuru anlatıcı, sol
  üstte saat ve sayaç, patlayan 1-2 kelimelik altyazılar, espride susan müzik. Senaryo, seslendirme, 3D animasyon,
  efekt, müzik, miks, 1080p60 render ve kalite denetimi dahildir; çalışan proje ve iki örnek film içerir. Kullanıcı
  "dinozor/mumya/penguen videosu gibi", "aynı tarzda yeni video", "tembel kahraman videosu", "komik 3D animasyon
  short", "bu konuyu o tarzda yap" dediğinde ya da skill adını anmadan böyle bir animasyon istediğinde kullan.
  Yatay ve dikey (Shorts, Reels, TikTok), Türkçe ve İngilizce. Also use for English requests such as "make a
  luckiest/laziest man alive style 3D comedy short". Gerçek görüntü kurgusu ya da Kurt ve Koyun fabl videoları için değildir.
---

# Tembel Kahraman 3D Komedi

Konu ver, bitmiş mp4 al. Dışarıdan model, video üreticisi ya da ücretli servis gerekmez: karakterler matematikle yontulur, görüntü yerel tarayıcıda (three.js) çizilir, müzik gerçek enstrüman örnekleriyle kurulur, konuşma ücretsiz edge-tts'ten gelir.

**Tarzın özü:** seyirci tehlikeyi görür, anlatıcı düzeneği açıklar, kahraman ise çok daha küçük bir şeye üzülür. Her kararda buna dön. Güzel ama bu üçünden birini taşımayan çekim atılır.

## Hangi belge ne zaman

| Dosya | Ne zaman oku |
|---|---|
| [references/senaryo.md](references/senaryo.md) | Konu gelir gelmez. Formül, süre bütçesi, script.json ve film.json |
| [references/cekim-ve-oyunculuk.md](references/cekim-ve-oyunculuk.md) | film.js yazmadan önce. Çekim kalıpları, kamera, oyun, ışık |
| [references/motor-api.md](references/motor-api.md) | Kod yazarken. Bütün fonksiyonlar ve seçenekler |
| [references/ses.md](references/ses.md) | ses.py yazarken. Müzik kalıpları, efekt sözlüğü, miks, ElevenLabs |
| [references/hatalar.md](references/hatalar.md) | Bir şey ters gidince ve teslimden önce |
| [references/stil-olculeri.md](references/stil-olculeri.md) | Ölçüye bağlı bir karar verirken ya da tarza sadakat sorulunca |

**Hedefi gör:** başlamadan önce `assets/ornek/mumya-muzesi-planlar.jpg` ve `assets/ornek/penguen-market-planlar.jpg` dosyalarını aç. İki bitmiş filmin her çekiminin başı, ortası ve sonudur; çizgi, ışık, kadraj ve yazı beklentisi budur.

Kod örneği için en hızlı yol iki filmi okumaktır: `filmler/baslangic/` (kısa, açıklamalı) ve `filmler/mumya-muzesi/` (30 sn, zengin).

## Kurulum (makine başına bir kez)

`assets/proje` klasörünü kullanıcının çalışma alanına kopyala ve orada çalış. Skill klasörünün içinde üretim yapma: salt okunur olabilir ve güncellemede silinir. Çalışma alanında zaten bir kopya varsa onu kullan, üstüne yazma.

```
cp -r <skill>/assets/proje ./tembel-kahraman
cd tembel-kahraman
python araclar/kur.py
```

Gerekenler: Node 20+, Python 3.10+, ffmpeg, ekran kartı olan bir makine, internet (kurulum ve seslendirme için). `kur.py` paketleri kurar, tarayıcıyı bulur ya da indirir ve `out/kurulum-testi.jpg` üretir. O kareyi aç: masada bardakla oturan kahraman görünmüyorsa ilerleme.

## İş akışı

Sıra önemli: görüntü kelime zamanlarına bağlıdır, bu yüzden önce ses gelir. Kare tablosunda saniyeler içinde görülen hata, finalde dakikalara mal olur.

### 1. Fikir ve senaryo
`senaryo.md` içindeki altı parçayı konuya uygula: yüz X, bir Y, tek kural, küçük dert, görünür çözüm, ters köşe. Kullanıcı süre, dil ya da oran söylemediyse **30 sn, Türkçe, yatay 1920×1080** al ve tek cümleyle belirt. Fikri iki üç cümlede söyle, onay beklemeden sürdür; kullanıcı onay istediğini söylediyse bekle.

### 2. Film klasörü ve seslendirme
```
python araclar/yeni.py kisa-ad
# filmler/kisa-ad/script.json ve film.json düzenle
python araclar/tts.py kisa-ad
```
Çıktı satır zamanlarını ve kelime/dk değerini verir. Konuşma, filmin bitişinden 1–2 sn önce sussun. TAK'tan önceki satırın `bosluk` değeri 0,9 sn altındaysa görsel şakaya yer kalmaz.

### 3. Kahraman, kalabalık, set
- Kahraman: yalnız `new Kahraman(sc, {...})` seçenekleri. Mesleği şapka, önlük, isim etiketiyle anlat.
- Kalabalık: `penguen.js` dosyasını kopyala, parçaları değiştir. Siluetten tanınsın, komik olsun.
- Kopyalanan filmde kalan eski sözcükleri ara: tabela dokusu (`signTex`), isim, etiket, bardak yazısı ve HUD etiketleri modüllerin içindedir, script.json değişince kendiliğinden değişmez.
- Set: `market.js` dosyasını kopyala. Kahramanın bankosu ile yasak nesne ayrı uçlarda, aynı eksende dursun. Yalnız kameranın gördüğünü yap.

Yeni modeli filmde ilk kez görme: geçici tek çekimle ya da `kare` komutuyla önden, yandan, yakından bak ve düzelt.

### 4. Çekimler
`film.js` içindeki çekimleri tek tek yeni konuya çevir. 30 sn için 13–25 çekim. Her zamanı `Q` ve `wd` ile kelimeye bağla. Sonra:

```
node araclar/render.mjs kisa-ad planlar
```
`out/kisa-ad/planlar.jpg` dosyasını **aç ve bak**. Her çekimin başı, ortası, sonu yan yanadır. `cekim-ve-oyunculuk.md` §8'deki soruları sor, düzelt, yeniden al. Temas ve çözüm anlarında `serit` kullan. Görmeden doğru olduğunu varsayma; çoğu hata (kamera duvarın içinde, el boşta, altyazı bardağın üstünde) yalnız karede görünür.

### 5. Ses
`ses.py` içindeki çapaları film.js ile eşitle, efektleri görünen olaylara koy, müzik kalıplarını TAK, çarpma ve espride susacak biçimde diz.

```
python filmler/kisa-ad/ses.py
```

### 6. Taslak ve denetim
```
node araclar/render.mjs kisa-ad taslak
python araclar/kontrol.py kisa-ad
```
0 hata iste, uyarıların her birini anla. `kontrol.jpg` dosyasına bak. Ses dinleyebilen bir araç varsa `ses.md` §8'deki görevi ver (kullanıcının dosyasını dışarı göndermeden önce izin al).

### 7. Final
```
node araclar/render.mjs kisa-ad final
python araclar/kontrol.py kisa-ad
```
Arka planda çalıştır. Yarıda kalırsa aynı komut kaldığı yerden sürer. Dar bir düzeltmeden sonra `--degisen "9-12"` yalnız o aralığı üretir.

**Süre fikri** (orta sınıf dizüstü ekran kartı, 1080p): `planlar` yarım dakika, taslak film saniyesi başına ~2 sn, final film saniyesi başına ~12 sn (30 sn'lik film ≈ 6 dk). Zayıf kartta katlanır; `ms/kare` ve `final` çıktısındaki kalan süreye bak.

### 8. Teslim
mp4'ü kullanıcının istediği yere kopyala. Kısa yaz: film ne anlatıyor, süre/boyut, dosya yolu, neyi doğrulamadığın. Sesi kulakla denetlemediysen bunu söyle.

## Değişmez kurallar ve nedenleri

- **Her kare yalnız `t`'ye bağlı.** `Math.random`, saat ve birikim yok. Kareler sırasız ve paralel üretilir; aksi halde parça sınırlarında sıçrama olur.
- **Görüntü ve ses aynı çapaları kullanır.** Elle yazılmış saniye, metin değişince sessizce bozulur.
- **Kahraman koşmaz, bağırmaz.** Paniği telsizdeki ikinci ses taşır. Kahraman paniklerse şaka biter.
- **En büyük göz açılması kişisel derde aittir.** Tehlike için harcarsan finalde elinde bir şey kalmaz.
- **Müzik espride sert susar.** Altında müzik süren espri, espri olduğunu belli etmez.
- **Sebep → temas → sonuç görünür.** Çözüm anlatıcıya bırakılırsa seyirci "nasıl oldu?" der.
- **Tarz alınır, eser alınmaz.** Referans videonun ya da başka bir yapımın karakterini, adını, logosunu, cümlelerini kullanma. Gerçek kişileri karaktere çevirme.
- **Ücretli servis ve dışarı dosya göndermek onay ister.** Varsayılan yol ücretsiz ve yereldir (edge-tts yalnız anlatım metnini gönderir).

## Sık istekler

| İstek | Yol |
|---|---|
| Dikey (Shorts/Reels) | film.json `"en": 1080, "boy": 1920`. Yazılar yer değiştirir, görüş genişler. `planlar` ile her kadrajı yeniden denetle, geniş planlarda kamerayı yaklaştır |
| Başka dil | `dil`, roller.ses ve script.json. Motor dilden bağımsızdır; `wd` önekleri yeni kelimelere göre güncellenir |
| Aynı film, farklı metin | script.json → tts → önek düzelt → ses.py → planlar → final |
| 60 sn ve üstü | Küçük dert + çözüm döngüsünü ikiye çıkar, sayaç basamak basamak düşsün, ikinci çözüm birinciden daha saçma olsun |
| Seri | Aynı kahraman ayarını koru, yalnız tehdit, kural ve set değişsin |
| Müziksiz ya da anlatıcısız | `ses/muzik_efekt.wav` anlatımsız miks, `ses/vo_*.wav` tek tek anlatım |
| Hazır ses kaydı | script.json satırında `"dosya"`; kelime zamanlarını words.json'da düzelt |

## Lisans

Enstrüman örnekleri VSCO 2 Community Edition (CC0), yazı tipi Anton (SIL OFL). Ayrıntı ve edge-tts notu: [LISANS-VE-KAYNAKLAR.md](LISANS-VE-KAYNAKLAR.md).
