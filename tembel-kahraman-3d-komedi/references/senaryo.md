# Senaryo

Konudan `script.json` dosyasına giden yol. Önce burayı bitir: kötü senaryoyu iyi görüntü kurtarmaz ve çekimlerin hepsi kelime zamanlarına bağlıdır.

## 1. Konuyu altı parçaya ayır

Konu ne olursa olsun bu altısını tek cümleyle yaz. Biri boş kalıyorsa film çalışmaz.

| Parça | Soru | Mumya Müzesi | Penguen Market |
|---|---|---|---|
| **Yüz X** | Sayılabilir, kalabalık, siluetten tanınan tehdit ne? | 100 mumya | 100 penguen |
| **Bir Y** | Hangi sıkıcı işi yapan biri? | Gece bekçisi | Gece kasiyeri |
| **Tek kural** | Tabelaya sığan, tek hareketle bozulan yasak ne? | Altın böceğe dokunma | Buzluğu açma |
| **Küçük dert** | Kuralı bozduran saçma, kişisel ihtiyaç ne? Elde taşınan bir nesneye bağla | Noodle'a kapak lazım | Kolası ılık |
| **Görünür çözüm** | Kahraman koşmadan, tembelce, fiziksel olarak anlaşılır biçimde nasıl halleder? | İpi temizlik makinesine bağlar, sargılar çözülür | Sıra tabelası diker |
| **Ters köşe** | Tehdit aslında ne istermiş? | Mumyalar utangaçmış | Penguenler sırayı severmiş |

Seçerken:
- Tehdidin **yönü ve kapısı** olsun (lahit, buzluk, kafes). "Girdi / çıktı" okunursa sayaç da okunur.
- Çözüm **sessizken anlaşılmalı.** "Onları ikna etti" görünmez. "İpi çekti, hepsi döndü" görünür.
- Küçük dert finalde **çözülmemiş** olmalı: kahraman aynı hatayı bu yüzden tekrar eder ve film başa bağlanır.
- Kahramanın elindeki nesne (bardak, kahve, simit) her çekimde bulunabilsin. Seyirci duyguyu ondan okur.

Kullanıcı yalnız konu verdiyse ("uzay istasyonunda geçsin") iki üç seçenek türet, en görüneni seç, ona tek cümleyle söyle ve ilerle.

## 2. Hikâye saati

30 saniye için. Başka süre için oranla: 20 sn'de "kurulum" kısalır, 60 sn'de "büyüme + çözüm" iki kez döner (iki ayrı küçük dert, sayaç iki adımda düşer).

| Sn | Kelime | Görev |
|---|---:|---|
| 0–3 | 9 | Tehlikenin burnunda başla. "X, bu geceyi atlatabilir mi?" Kamera geri uçar, ölçek, sakin kahraman |
| 3–7 | 8 | "Yüz X." "Bir Y." "Sıfır Z." Üç kısa parça. HUD ve isim etiketi girer |
| 7–10 | 10 | Tek kural tabelada. Hemen ardından küçük dert |
| 10–11 | 0 | **TAK.** Kural bozulur. Müzik susar. Söz yok |
| 11–14 | 9 | Sayaç renk değiştirir. Panik sesi telsizden bağırır: "Kaçtılar! Koş!" |
| 14–16 | 6 | "Koşmuyor." "O, spor." Müzik yok, yakın plan. Filmin en komik üç saniyesi |
| 16–21 | 13 | Çözüm: sebep → temas → sonuç, sırayla ve görünür |
| 21–24 | 8 | Ters köşe. Tehdit geri döner, sayaç sıfıra iner |
| 24–27 | 8 | Sabah. Minik zafer. "Ama kahvesi hâlâ ılık." En büyük göz açılması **burada** |
| 27–30 | 4 | "O da yine açıyor." İkinci TAK, açılış kadrajı, iris |

**Bütçe:** 30 sn için 68–75 İngilizce kelime ya da 50–62 Türkçe kelime. Konuşma bitişinden sonra 1–2 sn sözsüz final bırak.

## 3. Cümle kuralları

- Ortalama 5 kelime. Virgülle uzayan cümleyi böl.
- Üçlü ritim: iki ciddi bilgi, üçüncüsü banal. "Yüz penguen. Bir kasiyer. Sıfır telaş."
- Anlatıcı espri yaptığını belli etmez. Ünlem yalnız panik sesindedir.
- Görüntünün gösterdiğini söyleme. "Penguenler dışarı koşuyor" yerine "Koşmuyor."
- Neden–sonuç cümlesi, olay **göründükten** hemen sonra ya da tam o anda gelir.
- Türkçede devrik cümle ve tek kelimelik hüküm iyi çalışır: "Koşmuyor." "O, spor." "Bir tabela asıyor."
- Okunuşu bozacak rakam ve kısaltmayı yazıyla yaz ("6 AM" değil "Sabah altı").

## 4. script.json

```json
[
  { "id": "kanca", "metin": "Dünyanın en üşengeç kasiyeri, bu geceyi atlatabilir mi?", "bosluk": 0.30, "giris": 0.04 },
  { "id": "yuz",   "metin": "Yüz penguen.", "bosluk": 0.24 },
  { "id": "ama",   "metin": "Ama kolası ılık.", "bosluk": 1.05 },
  { "id": "panik", "metin": "Nuri, kaçtılar! Koş!", "bosluk": 0.18, "rol": "panik" }
]
```

- `id`: film.js ve ses.py bu adla çapa kurar. Kısa, Türkçe harfsiz, benzersiz.
- `bosluk`: bu satırdan **sonraki** sessizlik. Görsel şakanın yeri burasıdır. TAK'tan önceki satıra 0,9–1,2 sn ver. Normal ara 0,15–0,45.
- `giris`: yalnız ilk satırda, filmin başındaki pay.
- `rol`: film.json > `roller` içindeki ad. Yazılmazsa `anlatici`.
- `hiz`, `perde`: tek satır için ezme (`"+10%"`, `"-6Hz"`).
- `dosya`: hazır kayıt kullanmak için film klasörüne göre yol. Kelime zamanları o durumda yaklaşıktır, `words.json` içinde elle düzelt.

## 5. film.json

```json
{
  "ad": "Penguen Market", "dil": "tr", "sure": 22, "en": 1920, "boy": 1080, "fps": 60, "lufs": -14,
  "sesMotoru": "edge",
  "roller": {
    "anlatici": { "ses": "tr-TR-AhmetNeural", "hiz": "+16%", "perde": "-14Hz" },
    "panik":    { "ses": "tr-TR-AhmetNeural", "hiz": "+34%", "perde": "+48Hz", "telsiz": true }
  },
  "vurgu": { "YÜZ PENGUEN": "sari", "KOŞ!": "turuncu", "SPOR": "pembe" }
}
```

- `sure`: ses üretildikten sonra konuşma bitişi + 1–2 sn olacak biçimde ayarla.
- `dil`: büyük harfe çevirmeyi belirler (tr'de i → İ).
- `vurgu`: anahtar, ekranda görünen büyük harfli kart ya da tek kelimedir. Renkler: `sari turuncu yesil turkuaz pembe beyaz`.
- İsteğe bağlı: `tozRengi`, `kirintiRengi`, `obturator` (hareket bulanıklığı, varsayılan .55), `dikeyKapsam` (9:16'da kadraja sığan yatay pay, varsayılan .6).
- Dikey video: `"en": 1080, "boy": 1920`. HUD ve altyazı kendiliğinden yer değiştirir; kadrajları yine tek tek denetle.

**Ses seçimi (edge, ücretsiz):** Türkçe `tr-TR-AhmetNeural` (erkek), `tr-TR-EmelNeural` (kadın). İngilizce kuru anlatıcı `en-GB-OliverNeural` (Mumya Müzesi'nde kullanılan), panik `en-US-RogerNeural`. Liste: `python -m edge_tts --list-voices`.

## 6. Kendini sına

1. Sesi kapat: kim, ne tutuyor, ne açıldı, neden kurtuldu anlaşılıyor mu?
2. Yalnız metni oku: sonunda anlam değişiyor mu?
3. Kahraman herhangi bir yerde koşuyor ya da bağırıyor mu? Öyleyse yanlış.
4. Tabeladaki kural ile bozulan hareket **aynı nesne** mi?
5. Son cümle ilk çekime bağlanıyor mu?
