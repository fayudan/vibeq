# VibeEQ

Kulaklık, araç, telefon veya hoparlörünü seç; en çok dinlediğin 5 şarkıyı ekle. VibeEQ cihazının karakterini ve müzik zevkini birleştirip Spotify, YouTube Music / Android ve Apple Music için ekolayzır ayarı önerir. Önerilen ayarı sayfada canlı dinleyerek deneyebilirsin.

## Kullanım

Kurulum yok: `index.html` dosyasını tarayıcıda aç.

1. **Cihaz seç** – kategoriye göre süz ya da marka/model ara.
2. **Şarkı ekle** – arama iTunes Search API ile yapılır; bulunamayan şarkı elle eklenebilir. Eklenen şarkıların türleri "Müzik DNA"nı oluşturur.
3. **Platformu seç** – bant sayısı platforma göre değişir:
   - Spotify: 6 bant (60 Hz – 15 kHz)
   - YouTube Music / Android: 5 bant (Android sistem ekolayzırı; iOS'ta EQ yok)
   - Apple Music: Mac'te 10 bant, iPhone'da hazır ayar önerisi
4. **Dinle ve kopyala** – 30 sn önizleme, kendi MP3/WAV dosyan ya da demo ritimle EQ'yu açıp kapatarak farkı dinle; "Ayarları Kopyala" ile değerleri al.

## Notlar

- Cihaz profilleri yaklaşık değerlerdir, ölçüme dayanmaz.
- Canlı testte ses bozulmasın diye en yüksek artı bant kadar ön kazanç (preamp) düşürülür.
- Önizlemeler ve kapak görselleri Apple'ın iTunes servisinden gelir.
