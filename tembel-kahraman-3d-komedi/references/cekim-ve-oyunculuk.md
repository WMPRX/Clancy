# Çekim ve oyunculuk

`film.js` yazarken kullan. Kod adları için [motor-api.md](motor-api.md).

**İçindekiler:** 1 Çekim listesi · 2 Çekim kalıpları · 3 Kamera · 4 Kahramanın oyunu · 5 Kalabalık · 6 Işık ve renk · 7 HUD ve altyazı · 8 Kare kare denetim

## 1. Çekim listesi

Ses üretildikten sonra her çekimi bir kelimeye bağla. Sayı yazma: metin değişince her şey kayar.

```js
const TAC = Q.ama.b + .52;            // TAK: satırın bitişinden sonra
const TI  = wd('tabela', 'as');       // tabela "asıyor" kelimesinde yere değer
const TS  = Q.spor.a - .06;           // kesme, kelimeden bir iki kare önce
```

- Kesme, ilgili kelimenin 0,04–0,08 sn **önüne** düşer. Göz yeni görüntüye kelimeyle birlikte varır.
- Çarpma ve temas tam vurgulu heceye oturur.
- `ses.py` aynı çapaları **aynı formülle** kurar. Birini değiştirince ötekini de değiştir.
- Çekim adını (`ad`) ver: `planlar`, `kontrol.py` ve hata iletileri onu kullanır.

Her çekim fonksiyonu sahneyi baştan kurar. Önceki çekimden kalan bir şeye güvenme: kareler sırasız ve birden çok süreçte üretilir. `Math.random`, `Date`, biriken değişken yok; rastgelelik `rnd(i)` ile.

## 2. Çekim kalıpları

| Kalıp | Ne zaman | Nasıl |
|---|---|---|
| **Burun buruna açılış** | 0–1,7 sn | Tehdit kameraya atlar, yavaş yaklaşan kamera, `lines` .5, fov 44–50 |
| **Geri uçuş** | Kancanın ikinci yarısı | Tek hamle: kapıdan geriye ve yukarı, kalabalığın üstünden, sakin kahramanın önünde `out` ile durur. fov 66 → 36, `roll` ±.09 |
| **Sessiz kapı** | "Yüz X" | Kapalı kutu, camda bir çift göz. Kıpırtı çok az |
| **Portre** | "Bir Y, sıfır Z" | Bel planı, fov 32, `ap` .018. Esneme ya da yudum |
| **Kural** | "Tek kural" | Tabela itişi, sonra nesnenin tamamı. Kural ile nesne aynı kadrajda |
| **Küçük dert** | "Ama..." | Yakın plan. Bakış bardağa, sonra yasak nesneye kayar (`FACE.sly`) |
| **TAK** | Sözsüz | El nesnede, kahraman profilden görünür. 0,4 sn bekleme, temas, flaş, renk değişir |
| **Üç derinlik** | Telsiz | Ön: telsiz titrer. Orta: kahraman kıpırdamaz. Arka: ordu yaklaşır. Odak önden ortaya kayar |
| **Espri yakın planı** | "O, spor." | Yüz kadrajın yarısı, tehdit iki yanda. Müzik yok |
| **Çözüm** | | Sebep, temas, sonuç üç ayrı okunur an. Kafalar aynı anda döner |
| **Geri dönüş** | Sayaç iner | Yüksek geniş plan, düzenli akış, sonra kapı kapanır |
| **Göz açılması** | "Hâlâ ılık" | Filmdeki tek `FACE.wide`. 0,4 sn sonra `FACE.sad` |
| **İkinci TAK** | "Yine" | İlk TAK ile aynı kadraj, aynı açı |
| **Final** | | Açılış kadrajı, önde yudum alan kahraman, iris |

## 3. Kamera

- Her çekimde küçük bir hareket olsun: `3.6 - lt * .12` gibi yavaş itiş yeter. Duran kamera ölü görünür, sürekli sallanan kamera ucuz görünür.
- Kahraman planı 32–42 fov, geniş plan 45–56, geri uçuş 60–66.
- `ap` (alan derinliği): portrede .010–.018, genişte 0–.006. `f` odak uzaklığını kameradan kahramana ölç; vermezsen bakış noktasına odaklanır.
- `sh: shake(t, an, .02-.05, 9)` yalnız çarpmada.
- Kameranın duvarın, kapağın ya da dolabın **içinden** geçmediğini çekimin ilk karesinde denetle. Hızlı geri uçuşta en sık hata budur.
- **Altyazı bandı** kadrajın %85–93 yüksekliğidir. Anahtar nesne (bardak, el, tabela) bu bandın üstünde kalmalı. Çözüm: bakış noktasını .1 aşağı al, fov'u 4–6 artır.

## 4. Kahramanın oyunu

Kahraman neredeyse hiçbir şey yapmaz; bu yüzden yaptığı her küçük şey okunur.

- Dinlenme yüzü `FACE.bored`. İfadeler arasında `mixFace(a, b, ss(t0, t0 + .2, t))` ile geç.
- Göz kırpma: `lidB(FACE.bored, blink(lt, .5))`. 1,5 sn'den uzun her portrede bir tane.
- Nefes: `sq: .012 * S(t * 2.4)`. Baş: `[eğim, dönüş, yatıklık]`, dönüş ±.05 salınım.
- Bakış (`look`) baştan 2–3 kare önce hareket eder.
- Şaşkınlık: göz açılır (0,07 sn), 0,3–0,4 sn donar, üzgün yüze çöker.
- Eldeki nesne `elde(kok, nesne, elNoktasi, dy, ry)` ile bağlanır; `hand[0].p` ile aynı noktayı ver. Nesne masada dururken de eli yakınında kalsın.
- İçme: pipetli bardakta ağız `{ w: 26, o: .10 }`, el `[-.07, .955, .385]`, bardak dönüşü `-2.6`.
- Yürüyüş gerekiyorsa adım 0,45 sn, ayak kaldırma küçük, bardak dik. Koşma yok.
- El noktaları kahramanın kendi uzayındadır: +z yüzünün baktığı yön, `hand[0]` ekranın solundaki el (yüzü kameraya dönükken).
- Kolun yetişmesi için `l` (kol parçası boyu) .235–.36 arasında ayarlanır. Dünya noktasına uzanırken formül: `dx = q[0]-pos[0]`, `dz = q[2]-pos[2]`, `x = cos(yaw)*dx - sin(yaw)*dz`, `z = sin(yaw)*dx + cos(yaw)*dz`.
- Kapıya, düğmeye uzanan kahramanı **sırtından gösterme**: `yaw` ≈ -.38π ile profilden, yüzü okunur.

## 5. Kalabalık

- Korkutucu değil komik: iri göz, kısa bacak, tek siluet özelliği (atkı, sargı, ibik).
- `ph: t * 10 + rnd(i) * 6.28` ile fazları dağıt. Aynı anda aynı pozda duran kopyalar plastik görünür. Tek istisna: hepsinin **aynı anda** dönüp baktığı espri anı.
- Kalabalığın kahramanı geçtiği yerde `atla: (x, z) => ...` ile boşluk aç.
- Hızlı tekrar tuzağı: bir karede iki kopya arasındaki aralığın yarısından fazla yol alan sıra **geriye akıyormuş** gibi görünür. Sırayı genişlet (üçerli) ya da hızı düşür.
- Türleri `var` ile ayır (her dokuzuncu atkılı). Göz tek bir farkı takip etmeyi sever.
- Yakın planda 5–7 kopyayı elle yerleştir; `ordu()` yalnız uzak plan içindir.

## 6. Işık ve renk

- Her çekim: `mood(palet)` + `setLights([...])`. En çok 8 nokta ışık. Çekimin baktığı bölgeye koy, bütün sete değil.
- Hikâye rengi izler: güvende `sicak`, yasak nesne `soguk`, felaket `kovalamaca` ya da `tehlike`, sonuç `gece`, sabah `safak`.
- TAK'ta geçiş: `mood('sicak', 'soguk', ss(TAC - .02, TAC + .16, t))`. Tek karede çevirme; titreme gibi görünür.
- Kahraman ile arka plan arasında sıcak/soğuk karşıtlık bırak: kahramana sıcak lamba, arkaya soğuk ışık.
- Beyaz ya da çok açık büyük yüzey koyma. Parlama eklenince patlar. Buzluk gibi "beyaz" nesneyi orta mavi yap, beyaz görünür.

## 7. HUD ve altyazı

- `hud(t)` sayacı **sonuçtan sonra** değiştirir. Kapıdan giren kişiye bağla (`kac(t)`), süreye değil.
- Durum değişiminde sıra: beyaz vuruş (`pop`), yeni etiket, yeni renk, küçük sarsıntı (`shake`).
- Saat atladığında `clockC: COL.YEL`, .45 sn.
- Altyazılar `words.json` dosyasından kendiliğinden oluşur, kesmede biter, çok kısa kelimeleri birleştirir. Elle zamanlama yapma.
- Açılıştaki ilk 3 saniyede HUD yok. Önce olay, sonra veri.

## 8. Kare kare denetim

```
node araclar/render.mjs <film> planlar                    # her çekimin başı, ortası, sonu
node araclar/render.mjs <film> kare "9.2,9.66,9.8" --en 900 --sutun 2   # büyük bak
node araclar/render.mjs <film> serit 9.5 10.0             # temas anı, 16 kare
```

`planlar.jpg` dosyasını aç ve her satır için sor: ilk karede kamera bir şeyin içinde mi, kahramanın yüzü okunuyor mu, altyazı nesneyi örtüyor mu, elle nesne arasında boşluk var mı, beyaz patlama var mı, bu üç kare arasında gerçekten bir şey değişiyor mu? Sonra TAK, çözüm ve geri dönüş için `serit` al: sebep, temas ve sonuç ayrı ayrı seçilebilmeli.
