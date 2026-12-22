# Motor başvurusu

**İçindekiler:** 1 Dosyalar · 2 Komutlar · 3 yonetmen() · 4 Zamanlama · 5 Kahraman · 6 Kalabalık · 7 Biçim yontma (SDF) · 8 Malzeme · 9 Hazır dekor · 10 Parçacık · 11 HUD ve kapanış · 12 Genişletme

Birim yaklaşık metre: kahraman ≈1,4, kalabalık bireyi ≈1. +y yukarı, kahraman ve yaratıklar +z'ye bakar, oda -z yönünde derinleşir, kamera genelde +z tarafındadır.

## 1. Dosyalar

```
proje/
  src/            motor. Filmler bunu değiştirmeden kullanır
    yonetmen.js   sahne, zaman, kamera, ışık paleti, parçacık, çekim listesi
    kahraman.js   ayarlanabilir insan karakteri + yüz ifadeleri
    kalabalik.js  yüzlerce kopya + hareket sözlüğü
    dekor.js      oda, masa, telsiz, lamba, monitör, bardak, temizlik makinesi, tabela
    kit.js sdf.js gfx.js overlay.js    küçük yardımcılar, biçim, çizim hattı, ekran yazısı
  araclar/        kur.py yeni.py tts.py render.mjs sesmotoru.py vokal.py kontrol.py
  ornekler/       vsco-paket (gerçek enstrüman ve vurmalı örnekler), vokal (kur.py üretir)
  filmler/
    baslangic/    22 sn Türkçe başlangıç filmi. yeni.py bunu kopyalar
    mumya-muzesi/ 30 sn İngilizce tam örnek. Zengin çekim ve ses örnekleri
  out/<film>/     bütün çıktılar
```

Bir filmin dosyaları: `film.json script.json words.json film.js ses.py` + isteğe bağlı kendi modülleri (yaratık, set).

## 2. Komutlar

| Komut | Sonuç |
|---|---|
| `python araclar/kur.py` | Bağımlılık, tarayıcı, vokal, deneme karesi |
| `python araclar/yeni.py kisa-ad` | `filmler/kisa-ad` klasörü |
| `python araclar/tts.py <film> [--onay]` | `ses/vo_*.wav`, `words.json`. `--onay` yalnız ElevenLabs kredisi için |
| `node araclar/render.mjs <film> planlar` | `planlar.jpg`, `planlar.json`, çekim süreleri |
| `… kare "1.2,3.4" [--en 900 --sutun 2 --n 10 --out x.jpg]` | Seçili anlar |
| `… serit 4.2 5.0 [--adet 16]` | Bir hareketin kareleri |
| `python filmler/<film>/ses.py` | `ses/mix.wav` ve ölçüm |
| `… taslak [t0 t1] [--fps 30 --n 3]` | `taslak.mp4`, sesli |
| `… final [--n 20 --is 2]` | `<film>.mp4`, 1080p60. Yarıda kalırsa aynı komutla sürer |
| `… final --degisen "9-12"` | Yalnız o saniyeleri yeniden üretir, kalanı önceki finalden alır |
| `python araclar/kontrol.py <film>` | Ölçüm raporu + `kontrol.jpg` |

`--n` kare başına alt örnek sayısıdır (hareket bulanıklığı, alan derinliği, kenar yumuşatma birlikte). 3 taslak, 10 kare incelemesi, 20 final. `--degisen` yalnız değişikliğin o aralıkta kaldığından eminsen kullan: `src/` ya da ortak yardımcı değiştiyse tam final al.

## 3. yonetmen()

```js
import { yonetmen, E, mixv, kf, imp, spring, nz, blink, lidB, shake, PAL, COL } from '../../src/yonetmen.js';
export default async function () {
  const Y = await yonetmen({ paletler, isikYonu, palDegisti, demetler });   // hepsi isteğe bağlı
  Y.add(...); Y.add(...);
  Y.basla({ hud, etiket, flas, iris, kareBasi });
}
```

| Alan | Kullanım |
|---|---|
| `sc`, `fxs` | Ana sahne, ışık kartı sahnesi (kontursuz) |
| `Q.satir.a / .b` | Satırın başlangıcı ve bitişi. `L` satır dizisi |
| `wd('satir', 'önek')` | O satırda önekle başlayan kelimenin anı. Küçük harf yaz. Yoksa hata verir |
| `DUR`, `ayar`, `data` | Süre, film.json, words.json |
| `add(başlangıç, [x,y,z,r], fn, {ad, lines})` | Çekim. Dizi, gölgenin düştüğü bölgenin merkezi ve yarıçapı: küçük tut, gölge keskin olsun. `lines: lt => 0..1` hız çizgisi |
| `view(konum, bakış, fov, {t, ap, f, roll, sh, hh})` | Çekim fonksiyonu bunu **döndürmek zorunda** |
| `mood('gece')`, `mood('a','b',u)` | Palet, iki palet arası geçiş |
| `setLights([{p, r, c, k}])` | gfx.js'ten. En çok 8 nokta ışık: konum, erim, renk, güç |
| `put(nesne, [x,y,z], ry, rx, rz, ölçek)` | Yerleştirir ve görünür yapar |
| `elde(kök, nesne, [x,y,z], dy, ry, rx)` | Nesneyi kahramanın el noktasına bağlar |

Paletler: `gece sicak tehlike kovalamaca safak soguk`. Yenisi: `paletler: { neon: [ortam, anaIşık, sis, sisYoğunluğu, demetRengi, demetOpaklığı, [r,g,b çarpan], kenarIşığı] }`.

Çekim iskeleti:

```js
add(T3, [0, 0, 2, 4], (t, lt) => {
  sifirla(); mood('sicak'); setLights([...]);
  nuri.root.visible = true; nuri.face(...); nuri.pose({...}); elde(nuri.root, kola, EL);
  return view([.1, 1.35, 4.4 - lt * .15], [0, 1.15, 1.9], 36, { t, ap: .012, f: 2.4 });
}, { ad: 'portre' });
```

`t` filmin zamanı, `lt` çekimin zamanı. `sifirla()` her filmde kendin yazdığın, bütün nesneleri gizleyen fonksiyondur.

## 4. Zamanlama

| Fonksiyon | Anlamı |
|---|---|
| `kf(t, [t0, v0], [t1, v1, 'out'], …)` | Anahtar kareler. Değer sayı ya da dizi. Eğri o anahtara varıştır |
| Eğriler `E` | `io` (varsayılan) `in` `out` `lin` `back` (taşar) `expo` |
| `ss(a, b, x)` | 0→1 yumuşak geçiş (kit.js) |
| `imp(t, t0, d)` | Vuruş: t0'da 1, sonra söner |
| `spring(t, t0, f, d)` | 0→1 yaylanarak |
| `blink(t, t0)`, `lidB(yüz, b)` | Göz kırpma |
| `shake(t, t0, güç, d)` | `view(..., { sh })` için sarsıntı |
| `nz(t, s)` | Yumuşak gürültü |
| `cl lerp rnd mixv` | Sınırla, ara değer, sabit rastgele (`rnd(i)` 0..1), dizi ara değeri |

## 5. Kahraman

```js
const nuri = new Kahraman(sc, { isim: 'NURİ', sapka: 'kep', sapkaRenk: '#e2404a', onluk: '#3f9f7a', biyik: '#4a3140', ayak: 'spor' });
```

| Seçenek | Değerler |
|---|---|
| `isim` | Göğüs etiketi. Boş bırakılabilir |
| `ten kapak gomlek yaka pantolon kemer sac kas` | Renkler. `kas: null` saçın koyusu. `kapak` göz kapağı: tenin biraz koyusu |
| `sacTip` | `normal uzun kel` |
| `sapka`, `sapkaRenk` | `bekci kep bere asci baret yok` |
| `kravat onluk biyik gozluk` | Renk ya da `null` |
| `ayak`, `ayakRenk` | `tavsan` (terlik) `spor` |
| `kirli` | Sakal gölgesi |
| `agizda` | Ağızdan sarkan şeyin rengi; yüzde `nl` (uzunluk) `nw` (sallanma) ile açılır |

**Yüz** `.face({...})`: `FACE.bored smug wide sad sly closed`. Alanlar: `lid` 0 açık–1 kapalı, `lidL lidR` tek göz farkı, `low` alt kapak, `look [x,y]` -1..1, `pup` göz bebeği (21 şaşkın, 30 normal), `browL/browR [yükseklik, eğim]`, `mouth {w genişlik, o açıklık, c kıvrım (+ gülümse), s çarpık, x, y}`, `sweat` 0..1 ter damlası, `tilt`.

**Beden** `.pose({...})`: `pos yaw` · `hipY` (.46 ayakta, düşükse oturur/çöker) `hipX hipZ` · `lean twist roll` · `head [x,y,z]` `neck` · `sq` ezil-uza · `tie` · `hand: [sol, sağ]` = `{ p: [x,y,z], g: 'grip'|'fist'|'open', e: [x,y,z] açı, l: kol parçası, pole: dirsek yönü, flip }` · `feet: [sol, sağ]` = `{ p, yaw, pitch, pole }`.

`grip` dikey silindir kavrar (bardak): `e: [0, -1, 0]` sol el için iyi başlangıçtır. Masaya konan el: `{ p: [.36,.82,.62], e: [PI/2,0,0], l: .27 }`. Masa üstü y ≈ .775.

## 6. Kalabalık

`filmler/baslangic/penguen.js` şablondur. Tanım:

```js
new Kalabalik(sc, 100, {
  kafaY: .70,        // kafa pivotunun yüksekliği
  salin: 1.9,        // yürürken yana sallanma çarpanı
  bacakAc: .7, bakis: .026, agizAci: .22, yuru: 1,
  parcalar: { govde: { geo, mat, rol: 'govde' }, kafa: { geo, mat, rol: 'kafa' }, ...gozler(ax, y, z, r), kanatL: { geo, mat, rol: 'kolL', p, e }, atki: { geo, mat, rol: 'govde', var: 1 } },
});
```

Roller: `govde kafa goz bebek agiz kolL kolR bacakL bacakR kuyruk`. Kafa, göz, bebek ve ağız kafa pivotuna göre konumlanır. Kol ve bacak geometrisi eklemi orijinde olacak şekilde aşağı doğru yontulur. `var: k` parçası yalnız `set(i, { var: k })` olanlarda görünür.

`set(i, {...})`: `p yaw` · `ph` faz `walk` 0..1 · `lean roll spin jump` · `reach` kollar öne `spread` kollar yana `arms [l,r]` · `head [x,y,z]` · `look [x,y]` `blink` `eye` `pup` · `open` ağız · `sc w h` ölçek · `var`. Hepsinden sonra `flush()`. `hide(i0)` gerisini gizler, `visible(false)` tümünü.

`ordu(K, t, zf, { cols, dx, dz, sp, say, atla, poz })`: ön sırası `zf` hizasında yürüyen kalabalık. `poz: i => ({...})` alan ekler ya da ezer.

## 7. Biçim yontma (SDF)

`mesh(f, [x0,y0,z0, x1,y1,z1], çözünürlük)` bir uzaklık fonksiyonunu pürüzsüz modele çevirir. Kutu, biçimi her yönden biraz payla sarmalı; dar gelirse yüzey kesilir.

`sph(x,y,z,r)` küre · `ell(x,y,z, rx,ry,rz)` elipsoit · `box(x,y,z, yarıX,yarıY,yarıZ, köşe)` · `cap([a],[b], r1, r2)` incelen kapsül · `cyl(x,y,z, r, yarıBoy, köşe)` · `tor(x,y,z, R, r, eksen)` · `U(k, ...f)` yumuşak birleşim (k kaynaşma) · `sub(f, g)` oyma · `isect(f, g)` kesişim · `rotd(f, eksen, açı, merkez)` · `mirX(f)` sağ-sol ayna.

Çözünürlük: küçük parça 24–40, gövde 56–72, kahraman kafası 84. Kalabalık parçalarında düşük tut.

Düz eşya için: `rb(en, boy, derinlik, köşe)`, `lathe([[r,y],…])`, three.js geometrileri. `M(geo, malzeme, [konum], ebeveyn)` ekler, `group(ebeveyn, [konum])` gruplar. Esnek kablo ve kol: `Tube`, bant ve ip: `Ribbon`, çok sayıda eş parça: `Inst`.

## 8. Malzeme

`toon({ color, paint, ps, gloss, emi, emiK, flat, rim, lift, shade, crease, map, mode, uvt, decal, side, idm })`

- `paint` boya lekesi (.1 deri, .2–.3 kumaş), `ps` lekelerin sıklığı.
- `emi` + `emiK` kendinden ışık. `flat` gölgelendirmeyi azaltır (ekran, göz).
- `map` + `uvt [ux, uy, kayX, kayY]` normal doku. `mode: 2` + `decal [merkezX, merkezY, genişlik, yükseklik]` önden yansıtılan resim: yüz, gömlek, penguen göbeği.
- `crease: false` ve `rim: 0` küçük/parlak parçalarda gereksiz çizgiyi kapatır.
- Gölge düşürmesin ama görünsün (tavan lambası, cam): `M(...).layers.set(1)`.
- Doku: `canvasTex(en, boy, (x, w, h) => …)` 2D tuval çizimi. Yazılı levha: `signTex('ÜST', 'alt', { bg, bd, c1, c2, sk, s1, s2, h })` + `tabela(ebeveyn, konum, en, boy, doku)`.

## 9. Hazır dekor

`oda(sc, { en, boy, yuk, zOn, zemin: [a, b], duvar, serit, tavan, karo, lamba, lambaAra })` · `masa(ebeveyn, konum, { en, der, ust, govde, on })` · `masaLambasi` · `monitor` · `telsiz` (konuşurken `userData.led.material.uniforms.uEmiK.value`) · `makeCup(sc, cupTex('KOLA', { zemin, renk, sus }), { ic: 'noodle'|'sivi'|'bos', sivi, kapak, kapakYazi, pipet })`, kapak `userData.lid` · `makeCleaner(sc, doku)` binilen temizlik makinesi.

Yeni set: `market.js` dosyasını kopyala. Yalnız kameranın gördüğünü yap. Tekrarlayan ürünleri tek `InstancedMesh` ile koy.

## 10. Parçacık

Hepsi `Y` içinden gelir, her karede yeniden çağrılır, `t` ile kendini bilir.

`dust(t, merkez, n, [alan], [renk], a)` havada toz · `steam(t, p, renk, a, n, h)` buhar · `boom(t, t0, p, n, r, s)` toz bulutu patlaması · `debris(t, t0, p, n, hız)` kırıntı · `halka(t, t0, p, r0, r1, n, sz, renk)` temas halkası · doğrudan kartlar: `soft.add(p, boy, [r,g,b], a)` yumuşak ışık/sis, `smoke` duman, `lamp` parlama, `star` parıltı, `ring` ses dalgası, `mote` nokta.

## 11. HUD ve kapanış

```js
Y.basla({
  hud: t => t < T0 ? null : { clock: '00:15', clockC: COL.YEL, n: 100, label: 'SERBEST', col: 'o', pop: 0, shake: 0, in: cl((t - T0) / .28) },
  etiket: t => ({ s: 'EN ÜŞENGEÇ KASİYER', in: 1 }) /* ya da null */,
  flas: [[TAC, .40, 22]],                 // [an, güç, sönme hızı]
  iris: { x: .57, y: .60, sure: .36 },    // kapanış merkezi 0..1; false kapatır
  kareBasi: t => {},                      // her kareden önce, isteğe bağlı
});
```

`col`: `g` yeşil, `o` turuncu. `pop` .55 üstünde rakam beyaz yanar.

## 12. Genişletme

Yeni bir şapka, saç ya da hareket gerekiyorsa önce film klasöründe yap (`nuri.head` ve `nuri.cap` gruplarına parça eklenebilir). İki filmde işe yaradıysa `src/` içine taşı. `src/` değişince eski filmlerden birinin `planlar` çıktısına bakarak bozulmadığını doğrula.
