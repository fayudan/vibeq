# VibeEQ

Kulaklık, araç, telefon, hoparlör veya laptop modelini seç; en çok dinlediğin 5 şarkıyı ekle. VibeEQ cihazının karakterini ve müzik zevkini birleştirip Spotify, YouTube Music / Android ve Apple Music için ekolayzır ayarı önerir. Ayarı sayfada canlı dinleyip A/B karşılaştırabilirsin. Türkçe ve İngilizce.

*Pick your device, add your 5 favorite songs, get an EQ setting for Spotify / YouTube Music / Apple Music and hear it live. Turkish and English.*

## Kullanım

Kurulum yok: `index.html` dosyasını tarayıcıda aç (ya da GitHub Pages ile yayınla).

1. **Cihaz seç**: 80+ cihaz; kategoriye göre süz, ara. Bulamazsan "Kendi cihazını tanımla" ile bas/orta/tiz karakterini kendin gir.
2. **Şarkı ekle**: iTunes aramasıyla, ya da **İçe Aktar** ile liste yapıştırarak / ListenBrainz'den (isteğe bağlı Last.fm ve Spotify). Türler "Müzik DNA"nı oluşturur.
3. **Platformu seç**: Spotify 6 bant, YouTube Music / Android 5 bant, Apple Music Mac'te 10 bant (iPhone'da hazır ayar önerisi).
4. **Dinle**: 30 sn önizleme, kendi MP3/WAV dosyan ya da demo ritimle EQ'yu aç/kapat; **A/B** ile iki ayarı anında karşılaştır (klavyede `A` / `B`).
5. **Kaydet ve paylaş**: profilini bu tarayıcıya kaydet, link kopyala ya da paylaşım kartını (PNG) indir.

## Gizlilik

Hesap, çerez, analitik yok. Profiller ve özel cihazlar yalnızca tarayıcının `localStorage`'ında durur. Dışarıya giden tek istekler iTunes araması (şarkı/kapak) ve senin seçtiğin içe aktarma servisidir.

## Proje yapısı

```
index.html          sayfa
css/style.css       stiller
js/app.js           cihaz listesi, Müzik DNA, EQ motoru, canlı test, A/B
js/i18n.js          TR / EN çeviriler
js/storage.js       profiller ve özel cihazlar (localStorage)
js/share.js         paylaşım linki ve görsel kart
js/import.js        şarkı içe aktarma (liste, ListenBrainz, Last.fm, Spotify)
js/config.js        isteğe bağlı API anahtarları
data/devices.js     cihaz veritabanı (buraya satır ekleyerek katkı verebilirsin)
data/measured.js    ölçüme dayalı profiller (tools/build_measured.py üretir)
tools/              veri üretim betikleri
```

## Cihaz eklemek

`data/devices.js` içine bir satır ekle:

```js
d('id', 'headphone', 'Marka', 'Model', 'Karakter (TR)', 'Character (EN)', [60Hz, 230Hz, 910Hz, 3.6kHz, 14kHz]);
```

Değerler dB düzeltmesidir: pozitif = cihaz o bölgeyi zayıf veriyor, EQ'da yükselt. Mümkünse ölçüme dayandır.

## İsteğe bağlı: Last.fm ve Spotify ile içe aktarma

`js/config.js` içinde anahtar boşsa ilgili sekme arayüzde görünmez.

- **Last.fm**: https://www.last.fm/api/account/create adresinden ücretsiz API anahtarı al, `lastfmApiKey` alanına yaz.
- **Spotify**: https://developer.spotify.com/dashboard üzerinde uygulama oluştur, Redirect URI olarak sitenin adresini ekle (örn. `https://kullanici.github.io/vibeqq/`), `spotifyClientId` alanına yaz. Giriş PKCE ile tarayıcıda yapılır, gizli anahtar gerekmez. Not: Spotify, geliştirme modundaki uygulamaları az sayıda kullanıcıyla sınırlar; herkese açık kullanım için Spotify'ın ek kota onayı gerekir.

## Ölçüme dayalı profiller

Kulaklıkların 29'u (Sony, Apple, Sennheiser, Bose, JBL, Samsung, Beats, Jabra vb.) **Ölçüm** rozeti taşır. Bu profiller [AutoEq](https://github.com/jaakkopasanen/AutoEq) projesinin (MIT) oratory1990, crinacle, HypetheSonics ve Rtings ölçümlerinden hesapladığı Harman hedefi düzeltmelerinden türetilir. Ham değerler ölçüm ayrıntılarına aşırı duyarlı olduğu için betik bunları yumuşatır, 10 kHz üstünü yarıya indirir, 0.7 ile ölçekler ve ±6 dB'ye sınırlar. Bir kartın tek model adı birden fazla modeli kapsıyorsa (örn. "WH-1000XM5 / XM4") ölçüm listedeki ilk modelden gelir; rozetin üzerine gelince hangi modelin ölçüldüğü görünür. Araç, telefon ve hoparlör profilleri yaklaşık değerlerdir.

Yeniden üretmek için (internet erişimi veya yerel AutoEq klonu gerekir):

```
python3 tools/build_measured.py            # doğrudan GitHub'dan
python3 tools/build_measured.py --local AutoEq   # yerel klondan (ayrıntı betiğin başında)
```

Yeni cihaz eşleştirmek için `tools/build_measured.py` içindeki `QUERIES` listesine AutoEq'teki model adını ekle.

## Yayınlama (GitHub Pages)

Repo ayarları → **Pages** → Source: `Deploy from a branch` → Branch: `main` / `(root)`. Site `https://<kullanici>.github.io/vibeqq/` adresinde açılır. Paylaşım önizlemesi için `index.html` içindeki `og:url` ve `og:image` adreslerini kendi adresinle güncelle.

## Notlar

- Cihaz profilleri yaklaşık değerlerdir; kulağına göre ince ayar yap.
- Canlı testte ses bozulmasın diye en yüksek artı bant kadar ön kazanç (preamp) düşürülür.
- Önizlemeler ve kapak görselleri Apple'ın iTunes servisinden gelir.
- Marka ve model adları yalnızca cihaz tanımlamak içindir; proje bu markalarla bağlantılı değildir.
