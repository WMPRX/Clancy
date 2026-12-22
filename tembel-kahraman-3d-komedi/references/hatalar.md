# Hatalar ve teslim denetimi

Bir şey ters gittiğinde ilk bölüme, teslimden önce ikinci bölüme bak. Buradaki maddeler iki film yapılırken gerçekten yaşandı.

## 1. Belirti → sebep → çözüm

### Görüntü

| Belirti | Sebep | Çözüm |
|---|---|---|
| Sebep-sonuç anlaşılmıyor | Temas anı kadraj dışında ya da çok kısa | Sebep, temas ve sonucu ayrı okunur anlara böl; `serit` ile bak |
| Anlamsız düz renk ya da dev bulanık leke | Kamera bir cismin ya da kahramanın içinde/içinden geçiyor | Yolu yana kaydır; geri uçuşun son yarısını `serit` ile gör, çünkü `planlar` çekimin yalnız üç anını gösterir |
| Büyük yüzey bembeyaz | Açık renk + parlama + ışık | Malzemeyi orta tona indir, `emiK` ve ışık `k` değerini düşür |
| Işık bir karede sıçrıyor | Palet anahtar gibi çevrildi | `mood(a, b, ss(...))` ile 0,15–0,2 sn geçiş |
| Kalabalık geri akıyor gibi | Karede yarım aralıktan fazla yol | Sırayı genişlet ya da hızı düşür |
| Kahramanın yüzü görünmüyor | Arkadan ya da tam yandan çekim | `yaw` ile profile çevir, kamerayı karşı tarafa al |
| El nesneden kopuk | `elde` noktası ile `hand.p` farklı ya da kol yetişmiyor | Aynı noktayı ver, `l` değerini artır |
| Altyazı bardağı/tabelayı örtüyor | Anahtar nesne %85–93 bandında | Bakış noktasını indir, fov'u artır |
| Altyazı yanıp sönüyor | Çok kısa kelime tek başına kalmış | Motor birleştirir; hâlâ varsa metni değiştir |
| Kare beyaz ya da siyah | Çekim `view(...)` döndürmüyor, sahnede görünür nesne yok ya da doku yüklenmemiş | Konsol iletisine bak; `sifirla()` sonrası neyi görünür yaptığını denetle |
| Model kesik ya da delik | SDF kutusu dar | `mesh` sınırlarını her yönden büyüt |
| Paralel parçalar birbirini tutmuyor | Çekim, geçmişe bağlı değişken kullanıyor | Her şeyi `t`'den hesapla, `rnd(i)` kullan |

### Ses

| Belirti | Sebep | Çözüm |
|---|---|---|
| Espri düşüyor | Altında müzik var | Kalıbın `t1` anını espriden önceye al |
| Son kelime duyulmuyor | Sıfırlama sesi üstüne biniyor | Sesi 0,1 sn geciktir, `soz_guc` ver |
| Vuruşlar tek gürültü oluyor | Aralık 30 ms altında | En az 50–55 ms |
| Yudum/inilti sahte | Tamamı sentez | Gerçek örnek ya da işlenmiş insan sesi |
| Görüntü ile ses kaymış | film.js ve ses.py çapaları farklı | Aynı formülü kullan |

### Araçlar

| Belirti | Çözüm |
|---|---|
| `Chrome/Chromium bulunamadı` | `npx playwright-core install chromium-headless-shell` ya da `CHROME` değişkenine tarayıcı yolunu yaz |
| `UYARI: yazılımsal çizim` | Ekran kartı kullanılmıyor. Sürücüyü güncelle; Linux'ta `CHROME_ARGS="--use-angle=vulkan"` dene. Yazılımsal çizim onlarca kat yavaştır |
| `ERR_BLOB_OUT_OF_MEMORY` | `render.mjs` 16 karede bir `gc()` çağırarak önler. Aktarım kodunu değiştirirsen bunu koru; hata yalnız ~280 kareden sonra çıkar, kısa testte görünmez |
| Final yarıda kaldı | Aynı komutu yeniden çalıştır; biten parçalar korunur |
| Bellek ya da GPU hatası | `--is 1`, gerekirse `--n 12` |
| edge-tts hata veriyor | İnternet gerekir. Bir dakika bekleyip yinele, ses adını listeden doğrula |
| `"x" satırında "y" ile başlayan kelime yok` | Metin değişmiş. Çapadaki öneki güncelle (küçük harf, Türkçe harflerle) |
| Windows'ta uzun komut reddediliyor | Dosyayı düzenleme aracıyla yaz, komut satırına gömme |
| Yeni ffmpeg `-vsync` tanımıyor | `-fps_mode` kullan |

## 2. Teslim denetimi

Önce ölç, sonra gözle bak. İkisi birbirinin yerine geçmez.

**Ölçülen** — `python araclar/kontrol.py <film>` 0 hata vermeli. Her UYARI için ya düzelt ya da neden bilerek öyle olduğunu bil.

**Gözle** — `planlar.jpg` ve `kontrol.jpg`:

1. İlk karede hareket halinde bir tehlike var ve hemen bir soru soruluyor.
2. Ölçek ile sakin kahraman aynı akıcı kamera hamlesinde açılıyor.
3. Kahramanın elinde izlenmesi kolay bir nesne ve sıradan bir amacı var.
4. Kural tabelada okunuyor ve bozulan nesneyle aynı kadrajda.
5. Sebep, temas ve sonuç bu sırayla görünüyor.
6. Kahraman hiçbir yerde koşmuyor, bağırmıyor. Göz kapakları alçak.
7. En büyük göz açılması kişisel derde ayrılmış.
8. Panik ikinci, zıt bir seste.
9. Sayaç sonuçtan sonra değişiyor, rakamla ekrandaki kalabalık çelişmiyor.
10. Altyazı 1–2 kelime, hiçbir anahtar nesneyi örtmüyor, renk vurgusu seyrek.
11. Müzik TAK'ta, çarpmada ve esprideki cümlede susuyor.
12. En az bir küçük ses tek başına duyuluyor.
13. Sessiz izlenince olay, yalnız dinlenince hikâye anlaşılıyor.
14. Türkçe harfler (İ, ı, ğ, ş) doğru.
15. Son kare açılışa bağlanıyor, iris tam kapanıyor.

**Söyle** — teslimde neyi doğrulamadığını yaz (ör. "miks kulakla dinlenmedi"). Dosya kapanıp `kontrol.py` geçmeden "hazır" deme.
