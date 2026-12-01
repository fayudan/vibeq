// VibeEQ — çeviri sistemi (TR / EN)
// Kullanım: t('anahtar', { n: 3 })   |   HTML'de: data-i18n="anahtar"
// Yeni bir dil eklemek için I18N içine yeni bir nesne eklemen yeterli.
(function () {
  const I18N = {
    tr: {
      'meta.title': 'VibeEQ — Müzik DNA & Cihaza Özel Ekolayzır',
      'meta.desc': 'Kulaklık, araç, telefon veya hoparlörünü seç; en çok dinlediğin 5 şarkıyı ekle. Spotify, YouTube Music ve Apple Music için sana özel ekolayzır ayarını bul ve canlı dinle. Ücretsiz, hesap gerekmez.',
      'h1': 'Cihazın + 5 şarkın = senin sesin.',
      'lead': 'Kulaklığını, arabanı ya da hoparlörünü seç, en çok dinlediğin 5 şarkıyı ekle. EQ ayarın ve paylaşılabilir kartın saniyeler içinde hazır.',
      'lang.switch': 'English',
      'hero.cta': 'Kartını oluştur',
      'hero.note': 'Hesap yok, ücretsiz, verin tarayıcında kalır.',
      'nav.label': 'Adımlar',
      'nav.device': 'Cihaz', 'nav.music': 'Müzik', 'nav.eq': 'EQ', 'nav.listen': 'Dinle',

      'dev.title': 'Cihazını seç',
      'dev.desc': 'Ölçüm rozetli cihazlar gerçek ölçüme dayanır. Bulamazsan kendi cihazını tanımla.',
      'dev.count': '{n} Cihaz Listeleniyor',
      'dev.search': 'Marka veya model ara (Örn: AirPods, Sony, BMW, iPhone, JBL)...',
      'dev.none': 'Eşleşen marka/model bulunamadı. Aşağıdan kendi cihazını tanımlayabilirsin.',
      'cat.all': 'Tümü', 'cat.headphone': 'Kulaklık', 'cat.car': 'Araba', 'cat.phone': 'Telefon & Tablet', 'cat.speaker': 'Hoparlör', 'cat.laptop': 'Laptop & TV',

      'custom.summary': 'Modelini bulamadın mı? Kendi cihazını tanımla',
      'custom.name': 'Cihaz adı (ör. Odamdaki Hoparlör)',
      'custom.cat': 'Cihaz türü',
      'custom.hint': 'Cihazın hangi bölgeyi fazla (+) ya da az (−) veriyor? Ekolayzır bunu dengeler.',
      'custom.bass': 'Bas', 'custom.mid': 'Orta / Vokal', 'custom.treble': 'Tiz',
      'custom.add': 'Cihazı Ekle',
      'custom.tag': 'Özel',
      'custom.remove': 'Cihazı sil',
      'custom.defaultName': 'Özel Cihazım',
      'custom.char': 'Senin tanımladığın cihaz',
      'custom.added': 'Cihaz eklendi.',

      'song.title': 'Müzik zevkini ekle',
      'song.desc': '5 şarkı yeter. Türlerin karışımı Müzik DNA\'nı çıkarır. Liste yapıştırarak ya da ListenBrainz ile de ekleyebilirsin.',
      'song.example': 'Örnek Ekle',
      'song.import': 'İçe Aktar',
      'song.placeholder': 'Şarkı veya sanatçı yazmaya başla (Örn: Tarkan, Weeknd, Daft Punk)...',
      'song.empty': 'Yukarıdaki kutuya şarkı yazdıkça çıkan listeden seç. Her seçimde Müzik DNA\'n ve Ekolayzırın anında güncellenir!',
      'song.analyze': 'Analizi Yenile',
      'song.clear': 'Listeyi Temizle',
      'song.max': 'En fazla 5 favori şarkı ekleyebilirsin. Yeni eklemek için birini listeden çıkar.',
      'song.searching': 'Şarkılar aranıyor...',
      'song.manual': '"{q}" olarak manuel ekle',
      'song.manualOffline': '"{q}" olarak ekle',
      'song.notFound': 'Katalogda bulunamadı',
      'song.offline': 'Çevrimdışı mod',
      'song.add': '+ Ekle',
      'song.manualArtist': 'Manuel Giriş',
      'song.remove': 'Listeden çıkar',

      'dna.title': 'Müzik DNA Analizi',
      'dna.count': '{n}/5 şarkı analiz edildi',
      'dna.balanced': 'Dengeli Profil',
      'dna.mixed': '{g} Ağırlıklı Karma DNA',
      'dna.single': '{g} DNA',

      'eq.title': 'EQ\'nu ayarla',
      'eq.desc': 'Noktaları sürükleyerek eğriyi değiştir. Spotify, YouTube Music ve Apple Music için hazır değerleri kopyala.',
      'eq.dragHint': 'Noktaları yukarı ya da aşağı sürükle. Klavyeyle: Tab ve ok tuşları.',
      'eq.note': 'Cihazının akustik karakterine ve müzik DNA\'na göre optimize edildi.',
      'eq.refresh': 'Profili Yenile',
      'eq.on': 'EQ: AÇIK',
      'eq.off': 'EQ: KAPALI (Ham Ses)',
      'eq.custom': '{dev} (Özel İnce Ayar)',
      'eq.noteAuto': 'Cihaz karakteri ({c}) ve dinleme profilin birleştirildi.',
      'eq.noteShift': ' Bozulmayı önlemek için eğri {n} dB aşağı kaydırıldı.',
      'eq.noteMeasured': ' Cihaz verisi ölçüme dayanıyor ({src}).',
      'recipe.heading': '{p} EQ Reçetesi',
      'recipe.copy': 'Ayarları Kopyala',
      'recipe.copied': 'Kopyalandı!',
      'recipe.ios': 'iPhone (iOS) Ayarlar > Müzik > EQ Menüsü Önerisi: {x}',

      'plat.spotify': 'Spotify (6 Bant)',
      'plat.ytmusic': 'YouTube Music / Android EQ (5 Bant)',
      'plat.apple': 'Apple Music (Mac 10 Bant / iOS)',
      'plat.path.spotify': 'Yol: Spotify > Ayarlar > Çalma > Ekolayzer',
      'plat.path.ytmusic': 'Yol: YouTube Music > Ayarlar > Çalma > Ekolayzer (Android sistem EQ\'sunu açar; iOS\'ta EQ yok)',
      'plat.path.apple': 'Yol: Mac Müzik > Pencere > Ekolayzer (iOS: Ayarlar > Müzik > EQ)',
      'plat.name.ytmusic': 'YouTube Music / Android',

      'band.sub': 'Sub Bas', 'band.kick': 'Bas Vuruşu', 'band.lowmid': 'Alt Mid', 'band.vocal': 'Orta / Vokal',
      'band.clarity': 'Netlik', 'band.air': 'Hava / Tiz', 'band.body': 'Gövde', 'band.vox': 'Vokal',
      'band.bright': 'Parlaklık', 'band.treble': 'Üst Tiz', 'band.sub2': 'Sub', 'band.bass': 'Bas',
      'band.upbass': 'Üst Bas', 'band.mid': 'Orta', 'band.presence': 'Varlık', 'band.air2': 'Hava',

      'preset.auto': 'Senin Profilin',
      'preset.balanced': 'Dengeli (Flat)', 'preset.bass': 'Yüksek Bas', 'preset.vocal': 'Net Vokal', 'preset.treble': 'Kristal Tiz & Sahne', 'preset.night': 'Gece Modu',
      'preset.balanced.label': 'Dengeli (Flat)', 'preset.balanced.note': 'Tüm frekanslar 0 dB referans seviyesinde.', 'preset.balanced.ios': 'Düz (Flat)',
      'preset.bass.label': 'Yüksek Bas (Bass Boost)', 'preset.bass.note': 'Derin sub-bas ve güçlü ritim vurgusu.', 'preset.bass.ios': 'Bas Güçlendirici (Bass Booster)',
      'preset.vocal.label': 'Net Vokal', 'preset.vocal.note': 'İnsan sesini ve sözleri en öne çıkarır.', 'preset.vocal.ios': 'Vokalleri Güçlendir (Vocal Booster)',
      'preset.treble.label': 'Kristal Tiz & Sahne', 'preset.treble.note': 'Yüksek detay, parlaklık ve geniş sahne.', 'preset.treble.ios': 'Tiz Güçlendirici (Treble Booster)',
      'preset.night.label': 'Gece Modu (Yumuşak)', 'preset.night.note': 'Düşük ses seviyesinde kulak yormayan yumuşak denge.', 'preset.night.ios': 'Gece Modu (Late Night)',
      'ios.edmHiphop': 'Elektronik (Electronic) veya Hip-Hop', 'ios.bass': 'Bas Güçlendirici (Bass Booster)', 'ios.vocal': 'Vokalleri Güçlendir (Vocal Booster)',
      'ios.rock': 'Rock', 'ios.night': 'Gece Modu (Late Night)', 'ios.acoustic': 'Akustik (Acoustic)', 'ios.pop': 'Pop veya Dengeli (Flat)',

      'act.save': 'Profili Kaydet',
      'act.link': 'Link Kopyala',
      'act.card': 'Paylaşım Kartı',
      'act.linkCopied': 'Paylaşım linki kopyalandı!',
      'act.cardMaking': 'Kart hazırlanıyor...',
      'act.cardDone': 'Kart hazır!',
      'act.shareText': 'VibeEQ ile {dev} için ekolayzır ayarımı buldum!',

      'prof.title': 'Profillerim',
      'prof.sub': 'Bu tarayıcıda saklanır, hesap gerekmez.',
      'prof.namePh': 'Profil adı (ör. Arabam, Kulaklığım)',
      'prof.save': 'Kaydet',
      'prof.empty': 'Henüz kayıtlı profil yok. Ayarını beğenince kaydet; bir daha açtığında hazır bulursun.',
      'prof.load': 'Yükle',
      'prof.delete': 'Sil',
      'prof.saved': 'Profil kaydedildi.',
      'prof.loaded': 'Profil yüklendi.',
      'prof.deleted': 'Profil silindi.',
      'prof.songs': '{n} şarkı',
      'prof.defaultName': '{dev}',
      'prof.confirmDelete': 'Bu profil silinsin mi?',
      'prof.limit': 'En fazla 20 profil saklanabilir. Önce birini sil.',
      'prof.restored': 'Son ayarların geri yüklendi.',
      'link.loaded': 'Paylaşılan profil yüklendi.',

      'test.title': 'Kulağınla dene',
      'test.desc': 'Şarkı ara, kendi dosyanı bırak ya da demo ritmi çal. EQ\'yu aç kapat, iki ayarı A ve B ile karşılaştır.',
      'test.demo': 'Canlı Demo Ritim Çal',
      'test.demoStop': '⏹ Demo Ritmi Durdur',
      'test.searchPh': 'Test etmek için şarkı ara (Örn: Tarkan, Weeknd)...',
      'test.search': 'Ara',
      'test.drop': 'Kendi MP3/WAV dosyanı seç veya sürükle',
      'test.none': 'Henüz ses seçilmedi',
      'test.hint': 'Şarkı ara, MP3 bırak veya Demo Ritim başlat',
      'test.searching': 'Aranıyor...',
      'test.noResult': 'Sonuç bulunamadı.',
      'test.connErr': 'Bağlantı hatası. MP3 veya Demo Ritim ile test edebilirsin.',
      'test.preview': '(30sn Önizleme)',
      'test.loading': 'Yükleniyor...',
      'test.playing': 'Çalıyor — EQ aktif',
      'test.paused': 'Duraklatıldı',
      'test.ended': 'Tamamlandı',
      'test.failed': 'Oynatılamadı',
      'test.demoTitle': 'VibeEQ Referans Demo Ritim',
      'test.demoStatus': 'Canlı çalıyor — EQ: AÇIK / KAPALI ile farkı dinle!',
      'test.vol': 'SES', 'test.mute': 'MUTE', 'test.muteTitle': 'Sesi Kapat / Aç',

      'ab.title': 'A/B Karşılaştırma',
      'ab.hint': 'İki ayarı kaydet, müzik çalarken anında geçiş yap. (Klavye: A ve B tuşları)',
      'ab.saveA': 'Mevcudu A\'ya kaydet',
      'ab.saveB': 'Mevcudu B\'ye kaydet',
      'ab.empty': 'boş',
      'ab.savedTo': 'Ayar {s} yuvasına kaydedildi.',
      'ab.needBoth': 'Önce hem A hem B yuvasına bir ayar kaydet.',
      'ab.active': 'Şu an: {s}',

      'imp.title': 'Şarkıları İçe Aktar',
      'imp.close': 'Kapat',
      'imp.tab.paste': 'Liste yapıştır',
      'imp.tab.lb': 'ListenBrainz',
      'imp.tab.lfm': 'Last.fm',
      'imp.tab.sp': 'Spotify',
      'imp.pasteHelp': 'Her satıra bir şarkı yaz: "Sanatçı - Şarkı". Spotify, Apple Music veya notlarından kopyala-yapıştır yapabilirsin. İlk 5 satır alınır.',
      'imp.pastePh': 'The Weeknd - Blinding Lights\nDaft Punk - Instant Crush\nTarkan - Kuzu Kuzu',
      'imp.userPh': 'Kullanıcı adın',
      'imp.lbHelp': 'ListenBrainz profilindeki en çok dinlediğin şarkılar alınır. Anahtar gerekmez.',
      'imp.lfmHelp': 'Last.fm profilindeki en çok dinlediğin şarkılar alınır (son 12 ay).',
      'imp.spHelp': 'Spotify hesabınla giriş yap; en çok dinlediğin 5 şarkı otomatik eklenir. Şifren bu siteye ulaşmaz.',
      'imp.spBtn': 'Spotify ile Giriş Yap',
      'imp.run': 'İçe Aktar',
      'imp.working': 'Şarkılar aranıyor...',
      'imp.done': '{n} şarkı eklendi.',
      'imp.none': 'Hiç şarkı bulunamadı.',
      'imp.error': 'İçe aktarma başarısız: {e}',
      'imp.userNotFound': 'Kullanıcı bulunamadı ya da listesi boş.',
      'imp.spError': 'Spotify girişi tamamlanamadı.',

      'foot.privacy': 'Gizlilik: Seçimlerin ve profillerin yalnızca bu tarayıcıda saklanır. Hesap, çerez ya da takip yoktur.',
      'foot.accuracy': 'Cihaz profilleri yaklaşık değerlerdir; ölçüme dayananlar işaretlidir. Sonuçlar sana göre değişebilir, kulağına göre ince ayar yap.',
      'foot.notAffiliated': 'Marka ve model adları yalnızca cihaz tanımlamak için kullanılmıştır; VibeEQ bu markalarla bağlantılı değildir.',
      'foot.source': 'Açık kaynak — GitHub',
      'foot.autoeq': 'Ölçüm rozetli cihazlar, AutoEq projesinin (MIT) oratory1990, crinacle, HypetheSonics ve Rtings ölçümlerinden türetilmiş, yumuşatılmış düzeltmelere dayanır.',

      'measured.badge': 'Ölçüm',
      'measured.tip': 'Ölçüme dayalı profil',

      'card.label': 'Canlı paylaşım kartı',
      'card.noSongs': 'Şarkı ekledikçe burada görünür.',
      'card.download': 'Kartı indir',
      'card.tagline': 'Cihazın + 5 şarkın = senin sesin',

      'age.title': 'VibeEQ 16 yaş ve üzeri içindir.',
      'age.body': 'Devam etmek için 16 yaşında ya da daha büyük olduğunu onayla. Cevabın yalnızca bu tarayıcıda saklanır.',
      'age.yes': '16 yaşında ya da büyüğüm',
      'age.no': '16 yaşından küçüğüm',
      'age.blocked': 'VibeEQ\'yu kullanmak için en az 16 yaşında olmalısın. Anlayışın için teşekkürler.',
      'age.back': 'Geri dön',
      'foot.age': 'VibeEQ 16 yaş ve üzeri kullanıcılar içindir.',
      'match.invite': 'Arkadaşınla eşleş',
      'match.dlgTitle': 'Vibe eşleşme linki',
      'match.dlgBody': 'Linki arkadaşına gönder. O kendi cihazını ve şarkılarını seçtikçe uyum skorunuz canlı hesaplanır. Linkte yalnızca takma adın, cihaz adın ve şarkıların bulunur.',
      'match.nickLabel': 'Takma ad (isteğe bağlı)',
      'match.nickPh': 'Takma adın (en fazla 20 karakter)',
      'match.copy': 'Davet linkini kopyala',
      'match.copied': 'Davet linki kopyalandı!',
      'match.needSongs': 'Eşleşmek için önce en az 1 şarkı ekle.',
      'match.friend': 'Bir arkadaşın',
      'match.you': 'Sen',
      'match.p1': '1. kişi',
      'match.p2': '2. kişi',
      'match.kickerInvite': '{n} vibe\'ını seninle karşılaştırmak istiyor',
      'match.kickerResult': 'Vibe eşleşmesi',
      'match.waiting': 'Şarkılarını ekle, skorun hesaplansın',
      'match.hintLive': 'Aşağıda cihazını ve şarkılarını değiştirdikçe skor canlı güncellenir. Senin ayarların bu cihazda kalır.',
      'match.tier.soul': 'Ruh ikizi',
      'match.tier.freq': 'Aynı frekans',
      'match.tier.ok': 'Uyumlu',
      'match.tier.opp': 'Zıt kutuplar',
      'match.curve': 'Ses eğrisi',
      'match.shared': 'Ortak sanatçılar',
      'match.noShared': 'Ortak sanatçı yok, keşfedecek çok şey var.',
      'match.noSongs': 'Henüz şarkı yok.',
      'match.breakdown': 'DNA {d} · Eğri {c} · Ortak {s}',
      'match.yourNick': 'Senin takma adın (isteğe bağlı)',
      'match.shareResult': 'Sonuç linkini kopyala',
      'match.resultCopied': 'Sonuç linki kopyalandı!',
      'match.card': 'Sonuç kartını indir',
      'match.edit': 'Şarkılarımı düzenle',
      'match.close': 'Kapat',
      'match.bad': 'Eşleşme linki okunamadı.',
      'match.shareText': '{a} × {b}: {p} vibe uyumu! VibeEQ ile sen de dene.'
    },

    en: {
      'meta.title': 'VibeEQ — Music DNA & Device-Aware Equalizer',
      'meta.desc': 'Pick your headphones, car, phone or speaker and add your 5 favorite songs. Get a custom EQ setting for Spotify, YouTube Music and Apple Music and listen to it live. Free, no account.',
      'h1': 'Your device + 5 songs = your sound.',
      'lead': 'Pick your headphones, car or speaker and add the 5 songs you play most. Your EQ setting and a shareable card are ready in seconds.',
      'lang.switch': 'Türkçe',
      'hero.cta': 'Build your card',
      'hero.note': 'No account, free, your data stays in your browser.',
      'nav.label': 'Steps',
      'nav.device': 'Device', 'nav.music': 'Music', 'nav.eq': 'EQ', 'nav.listen': 'Listen',

      'dev.title': 'Pick your device',
      'dev.desc': 'Devices with a Measured badge are based on real measurements. Can\'t find yours? Define your own.',
      'dev.count': '{n} devices listed',
      'dev.search': 'Search brand or model (e.g. AirPods, Sony, BMW, iPhone, JBL)...',
      'dev.none': 'No matching brand/model. You can define your own device below.',
      'cat.all': 'All', 'cat.headphone': 'Headphones', 'cat.car': 'Car', 'cat.phone': 'Phone & Tablet', 'cat.speaker': 'Speaker', 'cat.laptop': 'Laptop & TV',

      'custom.summary': "Can't find your model? Define your own device",
      'custom.name': 'Device name (e.g. Living-room speaker)',
      'custom.cat': 'Device type',
      'custom.hint': 'Which range does your device over-emphasize (+) or lack (−)? The equalizer will compensate.',
      'custom.bass': 'Bass', 'custom.mid': 'Mids / Vocals', 'custom.treble': 'Treble',
      'custom.add': 'Add Device',
      'custom.tag': 'Custom',
      'custom.remove': 'Remove device',
      'custom.defaultName': 'My Custom Device',
      'custom.char': 'Device you described',
      'custom.added': 'Device added.',

      'song.title': 'Add your taste',
      'song.desc': '5 songs is all it takes. Your genre mix becomes your Music DNA. You can also paste a list or import from ListenBrainz.',
      'song.example': 'Add Examples',
      'song.import': 'Import',
      'song.placeholder': 'Start typing a song or artist (e.g. Tarkan, Weeknd, Daft Punk)...',
      'song.empty': 'Pick songs from the list as you type. Your Music DNA and EQ update with every choice!',
      'song.analyze': 'Refresh Analysis',
      'song.clear': 'Clear List',
      'song.max': 'You can add up to 5 favorite songs. Remove one to add another.',
      'song.searching': 'Searching songs...',
      'song.manual': 'Add "{q}" manually',
      'song.manualOffline': 'Add "{q}"',
      'song.notFound': 'Not found in the catalog',
      'song.offline': 'Offline mode',
      'song.add': '+ Add',
      'song.manualArtist': 'Manual entry',
      'song.remove': 'Remove from list',

      'dna.title': 'Music DNA Analysis',
      'dna.count': '{n}/5 songs analyzed',
      'dna.balanced': 'Balanced Profile',
      'dna.mixed': '{g}-leaning Mixed DNA',
      'dna.single': '{g} DNA',

      'eq.title': 'Tune your EQ',
      'eq.desc': 'Drag the points to reshape the curve. Copy ready-made values for Spotify, YouTube Music and Apple Music.',
      'eq.dragHint': 'Drag the points up or down. Keyboard: Tab and the arrow keys.',
      'eq.note': 'Optimized for your device\'s sound character and your Music DNA.',
      'eq.refresh': 'Reset to My Profile',
      'eq.on': 'EQ: ON',
      'eq.off': 'EQ: OFF (Raw Sound)',
      'eq.custom': '{dev} (Custom Fine-Tune)',
      'eq.noteAuto': 'Combined your device character ({c}) with your listening profile.',
      'eq.noteShift': ' The curve was lowered by {n} dB to avoid distortion.',
      'eq.noteMeasured': ' Device data is based on measurements ({src}).',
      'recipe.heading': '{p} EQ Recipe',
      'recipe.copy': 'Copy Settings',
      'recipe.copied': 'Copied!',
      'recipe.ios': 'iPhone (iOS) Settings > Music > EQ suggestion: {x}',

      'plat.spotify': 'Spotify (6 Bands)',
      'plat.ytmusic': 'YouTube Music / Android EQ (5 Bands)',
      'plat.apple': 'Apple Music (Mac 10 Bands / iOS)',
      'plat.path.spotify': 'Path: Spotify > Settings > Playback > Equalizer',
      'plat.path.ytmusic': 'Path: YouTube Music > Settings > Playback > Equalizer (opens the Android system EQ; no EQ on iOS)',
      'plat.path.apple': 'Path: Mac Music > Window > Equalizer (iOS: Settings > Music > EQ)',
      'plat.name.ytmusic': 'YouTube Music / Android',

      'band.sub': 'Sub Bass', 'band.kick': 'Kick', 'band.lowmid': 'Low Mids', 'band.vocal': 'Mids / Vocals',
      'band.clarity': 'Clarity', 'band.air': 'Air / Treble', 'band.body': 'Body', 'band.vox': 'Vocals',
      'band.bright': 'Brightness', 'band.treble': 'Upper Treble', 'band.sub2': 'Sub', 'band.bass': 'Bass',
      'band.upbass': 'Upper Bass', 'band.mid': 'Mids', 'band.presence': 'Presence', 'band.air2': 'Air',

      'preset.auto': 'Your Profile',
      'preset.balanced': 'Balanced (Flat)', 'preset.bass': 'Bass Boost', 'preset.vocal': 'Clear Vocals', 'preset.treble': 'Crystal Treble & Stage', 'preset.night': 'Night Mode',
      'preset.balanced.label': 'Balanced (Flat)', 'preset.balanced.note': 'All frequencies at the 0 dB reference level.', 'preset.balanced.ios': 'Flat',
      'preset.bass.label': 'Bass Boost', 'preset.bass.note': 'Deep sub-bass and a strong rhythm emphasis.', 'preset.bass.ios': 'Bass Booster',
      'preset.vocal.label': 'Clear Vocals', 'preset.vocal.note': 'Brings voices and lyrics forward.', 'preset.vocal.ios': 'Vocal Booster',
      'preset.treble.label': 'Crystal Treble & Stage', 'preset.treble.note': 'High detail, sparkle and a wide stage.', 'preset.treble.ios': 'Treble Booster',
      'preset.night.label': 'Night Mode (Soft)', 'preset.night.note': 'A soft balance that is easy on the ears at low volume.', 'preset.night.ios': 'Late Night',
      'ios.edmHiphop': 'Electronic or Hip-Hop', 'ios.bass': 'Bass Booster', 'ios.vocal': 'Vocal Booster',
      'ios.rock': 'Rock', 'ios.night': 'Late Night', 'ios.acoustic': 'Acoustic', 'ios.pop': 'Pop or Flat',

      'act.save': 'Save Profile',
      'act.link': 'Copy Link',
      'act.card': 'Share Card',
      'act.linkCopied': 'Share link copied!',
      'act.cardMaking': 'Preparing card...',
      'act.cardDone': 'Card ready!',
      'act.shareText': 'I found my EQ setting for {dev} with VibeEQ!',

      'prof.title': 'My Profiles',
      'prof.sub': 'Stored in this browser, no account needed.',
      'prof.namePh': 'Profile name (e.g. My car, My headphones)',
      'prof.save': 'Save',
      'prof.empty': 'No saved profiles yet. Save a setting you like and it will be waiting next time.',
      'prof.load': 'Load',
      'prof.delete': 'Delete',
      'prof.saved': 'Profile saved.',
      'prof.loaded': 'Profile loaded.',
      'prof.deleted': 'Profile deleted.',
      'prof.songs': '{n} songs',
      'prof.defaultName': '{dev}',
      'prof.confirmDelete': 'Delete this profile?',
      'prof.limit': 'You can store up to 20 profiles. Delete one first.',
      'prof.restored': 'Your last settings were restored.',
      'link.loaded': 'Shared profile loaded.',

      'test.title': 'Hear it',
      'test.desc': 'Search a song, drop your own file or play the demo beat. Toggle the EQ and compare two settings with A and B.',
      'test.demo': 'Play Live Demo Beat',
      'test.demoStop': '⏹ Stop Demo Beat',
      'test.searchPh': 'Search a song to test (e.g. Tarkan, Weeknd)...',
      'test.search': 'Search',
      'test.drop': 'Pick or drop your own MP3/WAV file',
      'test.none': 'No audio selected yet',
      'test.hint': 'Search a song, drop an MP3 or start the Demo Beat',
      'test.searching': 'Searching...',
      'test.noResult': 'No results.',
      'test.connErr': 'Connection error. You can test with an MP3 or the Demo Beat.',
      'test.preview': '(30s Preview)',
      'test.loading': 'Loading...',
      'test.playing': 'Playing — EQ active',
      'test.paused': 'Paused',
      'test.ended': 'Finished',
      'test.failed': 'Could not play',
      'test.demoTitle': 'VibeEQ Reference Demo Beat',
      'test.demoStatus': 'Playing live — toggle EQ ON / OFF to hear the difference!',
      'test.vol': 'VOL', 'test.mute': 'MUTE', 'test.muteTitle': 'Mute / Unmute',

      'ab.title': 'A/B Compare',
      'ab.hint': 'Save two settings and switch instantly while music plays. (Keyboard: A and B keys)',
      'ab.saveA': 'Save current to A',
      'ab.saveB': 'Save current to B',
      'ab.empty': 'empty',
      'ab.savedTo': 'Setting saved to slot {s}.',
      'ab.needBoth': 'Save a setting to both A and B first.',
      'ab.active': 'Now: {s}',

      'imp.title': 'Import Songs',
      'imp.close': 'Close',
      'imp.tab.paste': 'Paste a list',
      'imp.tab.lb': 'ListenBrainz',
      'imp.tab.lfm': 'Last.fm',
      'imp.tab.sp': 'Spotify',
      'imp.pasteHelp': 'One song per line: "Artist - Song". Copy-paste from Spotify, Apple Music or your notes. The first 5 lines are used.',
      'imp.pastePh': 'The Weeknd - Blinding Lights\nDaft Punk - Instant Crush\nTarkan - Kuzu Kuzu',
      'imp.userPh': 'Your username',
      'imp.lbHelp': 'Pulls your most-listened songs from your ListenBrainz profile. No key needed.',
      'imp.lfmHelp': 'Pulls your most-listened songs from your Last.fm profile (last 12 months).',
      'imp.spHelp': 'Sign in with Spotify and your top 5 songs are added automatically. This site never sees your password.',
      'imp.spBtn': 'Sign in with Spotify',
      'imp.run': 'Import',
      'imp.working': 'Searching songs...',
      'imp.done': '{n} songs added.',
      'imp.none': 'No songs found.',
      'imp.error': 'Import failed: {e}',
      'imp.userNotFound': 'User not found or the list is empty.',
      'imp.spError': 'Spotify sign-in could not be completed.',

      'foot.privacy': 'Privacy: your choices and profiles are stored only in this browser. No accounts, cookies or tracking.',
      'foot.accuracy': 'Device profiles are approximations; measurement-based ones are marked. Results vary from person to person, so fine-tune by ear.',
      'foot.notAffiliated': 'Brand and model names are used only to identify devices; VibeEQ is not affiliated with these brands.',
      'foot.source': 'Open source — GitHub',
      'foot.autoeq': 'Devices marked Measured use smoothed corrections derived from the AutoEq project (MIT), based on oratory1990, crinacle, HypetheSonics and Rtings measurements.',

      'measured.badge': 'Measured',
      'measured.tip': 'Based on measurements',

      'card.label': 'Live share card',
      'card.noSongs': 'Your songs show up here as you add them.',
      'card.download': 'Download card',
      'card.tagline': 'Your device + 5 songs = your sound',

      'age.title': 'VibeEQ is for ages 16 and up.',
      'age.body': 'Confirm that you are 16 or older to continue. Your answer is stored only in this browser.',
      'age.yes': "I'm 16 or older",
      'age.no': "I'm under 16",
      'age.blocked': 'You need to be at least 16 to use VibeEQ. Thanks for understanding.',
      'age.back': 'Go back',
      'foot.age': 'VibeEQ is intended for users aged 16 and over.',
      'match.invite': 'Match with a friend',
      'match.dlgTitle': 'Vibe match link',
      'match.dlgBody': 'Send the link to a friend. As they pick their device and songs, your match score is calculated live. The link only carries your nickname, device name and songs.',
      'match.nickLabel': 'Nickname (optional)',
      'match.nickPh': 'Your nickname (up to 20 characters)',
      'match.copy': 'Copy invite link',
      'match.copied': 'Invite link copied!',
      'match.needSongs': 'Add at least 1 song before matching.',
      'match.friend': 'A friend',
      'match.you': 'You',
      'match.p1': 'Person 1',
      'match.p2': 'Person 2',
      'match.kickerInvite': '{n} wants to compare vibes with you',
      'match.kickerResult': 'Vibe match',
      'match.waiting': 'Add your songs to get a score',
      'match.hintLive': 'The score updates live as you change your device and songs below. Your own settings stay on this device.',
      'match.tier.soul': 'Soulmates',
      'match.tier.freq': 'Same frequency',
      'match.tier.ok': 'In tune',
      'match.tier.opp': 'Opposites attract',
      'match.curve': 'Sound curve',
      'match.shared': 'Shared artists',
      'match.noShared': 'No shared artists yet, lots to discover.',
      'match.noSongs': 'No songs yet.',
      'match.breakdown': 'DNA {d} · Curve {c} · Shared {s}',
      'match.yourNick': 'Your nickname (optional)',
      'match.shareResult': 'Copy result link',
      'match.resultCopied': 'Result link copied!',
      'match.card': 'Download result card',
      'match.edit': 'Edit my songs',
      'match.close': 'Close',
      'match.bad': 'Could not read the match link.',
      'match.shareText': '{a} × {b}: {p} vibe match! Try yours on VibeEQ.'
    }
  };

  const STORAGE_KEY = 'vibeeq.lang';
  let lang = 'tr';

  function detectLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    const nav = (navigator.language || 'tr').toLowerCase();
    return nav.startsWith('tr') ? 'tr' : 'en';
  }

  function t(key, vars) {
    let s = (I18N[lang] && I18N[lang][key]);
    if (s === undefined) s = I18N.tr[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return s;
  }

  // Bir veri nesnesinden (cihaz, tür...) dile uygun alanı seç: pick(dev, 'char') -> char / charEn
  function pick(obj, field) {
    if (lang === 'en' && obj[field + 'En']) return obj[field + 'En'];
    return obj[field];
  }

  function applyI18n(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    scope.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    scope.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    scope.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.documentElement.lang = lang;
    document.title = t('meta.title');
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));
  }

  function getLang() { return lang; }

  function setLang(next) {
    if (!I18N[next]) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    applyI18n();
    if (typeof window.onLangChange === 'function') window.onLangChange(lang);
  }

  lang = detectLang();
  window.t = t;
  window.pick = pick;
  window.getLang = getLang;
  window.setLang = setLang;
  window.applyI18n = applyI18n;
})();
