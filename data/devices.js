// VibEQ cihaz veritabanı.
// offsets = [60 Hz, 230 Hz, 910 Hz, 3.6 kHz, 14 kHz] için dB düzeltme değerleri.
// (Pozitif = o bölgeyi cihaz zayıf veriyor, EQ'da yükselt. Negatif = cihaz zaten vurguluyor, kıs.)
// Değerler cihazların bilinen karakterine dayalı YAKLAŞIK değerlerdir, ölçüm değildir.
// Katkı vermek için: aşağıdaki listeye d(...) satırı eklemen yeterli.
//   d(id, kategori, marka, model, karakter (TR), karakter (EN), offsets)
// Kategoriler: headphone | car | phone | speaker | laptop | venue (kafe, restoran gibi işletmeler)

const DEVICES_DB = [];
function d(id, cat, brand, model, char, charEn, offsets) {
  DEVICES_DB.push({ id, cat, brand, model, char, charEn, offsets });
}

// ---------- KULAKLIKLAR ----------
d('airpods_pro', 'headphone', 'Apple', 'AirPods Pro / 4 / 5', 'Dengeli, hafif sıcak bas', 'Balanced, slightly warm bass', [2.5, 0.5, -0.5, 1.5, 1.0]);
d('airpods_23', 'headphone', 'Apple', 'AirPods 2 / 3 (açık kulaklık)', 'Zayıf bas, parlak orta', 'Thin bass, bright mids', [5.0, 1.0, -0.5, 0.5, 0.5]);
d('airpods_max', 'headphone', 'Apple', 'AirPods Max', 'Geniş sahne, net midler', 'Wide stage, clear mids', [1.5, 0.0, 0.5, 1.0, 1.5]);
d('earpods', 'headphone', 'Apple', 'EarPods (kablolu)', 'İnce bas, öne çıkan vokal', 'Light bass, forward vocals', [5.5, 1.5, 0.0, 0.0, 1.5]);
d('beats_pro', 'headphone', 'Beats', 'Studio Pro / Fit Pro', 'Yoğun bas, enerjik', 'Heavy bass, energetic', [-1.5, -1.0, 1.5, 2.0, 1.0]);
d('beats_buds', 'headphone', 'Beats', 'Studio Buds / Solo', 'Bas ağırlıklı, yumuşak tiz', 'Bass-heavy, soft treble', [-1.0, -0.5, 1.0, 2.0, 1.5]);
d('sony_xm5', 'headphone', 'Sony', 'WH-1000XM5 / XM4', 'Güçlü alt bas, yumuşak tiz', 'Strong sub-bass, soft treble', [-1.0, -1.5, 1.0, 2.5, 2.0]);
d('sony_wf', 'headphone', 'Sony', 'WF-1000XM5 / XM4 Kulak İçi', 'Sıcak bas, detaylı vokal', 'Warm bass, detailed vocals', [0.5, -1.0, 0.5, 2.0, 1.5]);
d('sony_budget', 'headphone', 'Sony', 'WH-CH720 / CH520 / LinkBuds', 'Hafif bas, zayıf tiz detayı', 'Light bass, rolled-off treble', [1.5, 0.0, 0.5, 2.0, 3.0]);
d('sony_7506', 'headphone', 'Sony', 'MDR-7506 / MDR-V6 (stüdyo)', 'Parlak, analitik, bas az', 'Bright, analytical, bass-light', [3.0, 0.5, -0.5, -2.0, -0.5]);
d('bose_qc', 'headphone', 'Bose', 'QuietComfort Ultra / 45', 'V-shape, parlak tizler', 'V-shape, bright treble', [1.0, 1.0, 1.5, -0.5, 0.0]);
d('bose_buds', 'headphone', 'Bose', 'QC Earbuds / Sport Earbuds', 'Dolgun bas, yumuşak üst', 'Full bass, smooth top end', [0.5, 0.0, 1.0, 1.0, 1.5]);
d('sennheiser_m4', 'headphone', 'Sennheiser', 'Momentum 4 / HD Serisi', 'Referans dengesi, temiz tiz', 'Reference balance, clean treble', [1.5, 0.0, 0.5, 1.0, 0.5]);
d('sennheiser_tw', 'headphone', 'Sennheiser', 'Momentum TW / CX Plus', 'Sıcak, hafif v-shape', 'Warm, mild V-shape', [1.0, 0.0, 0.5, 1.0, 1.0]);
d('sennheiser_hd6', 'headphone', 'Sennheiser', 'HD 560S / 600 / 650', 'Geniş sahne, hafif ince bas', 'Open stage, slightly lean bass', [2.5, 0.5, 0.0, 0.0, 0.5]);
d('samsung_buds', 'headphone', 'Samsung', 'Galaxy Buds 3 / 2 Pro', 'AKG imzalı canlı tiz', 'AKG-tuned lively treble', [2.0, 0.5, 0.0, -0.5, 0.5]);
d('samsung_buds_fe', 'headphone', 'Samsung', 'Galaxy Buds FE / Core', 'Dengeli, hafif bas vurgusu', 'Balanced, light bass lift', [1.0, 0.0, 0.5, 1.0, 1.0]);
d('jbl_hp', 'headphone', 'JBL', 'Tune / Live / Tour', 'Pure Bass vurgulu', 'Pure Bass emphasis', [-1.5, -0.5, 1.5, 2.0, 1.5]);
d('jbl_quantum', 'headphone', 'JBL', 'Quantum (oyuncu)', 'Bas ve tiz öne çıkarılmış', 'Boosted bass and treble', [-1.0, -0.5, 1.5, 1.0, 0.0]);
d('anker_q45', 'headphone', 'Anker Soundcore', 'Space Q45 / Liberty 4 / Life Q30', 'BassUp, parlak tiz', 'BassUp, bright treble', [0.0, -1.0, 1.5, 0.5, -0.5]);
d('marshall_hp', 'headphone', 'Marshall', 'Major IV / Motif II / Monitor', 'Rock/Gitar odaklı mid', 'Rock/guitar-focused mids', [2.0, 0.5, -0.5, 1.0, 1.5]);
d('huawei_buds', 'headphone', 'Huawei / Xiaomi', 'FreeBuds Pro / Redmi Buds', 'Parlak vokal odaklı', 'Bright, vocal-forward', [3.0, 1.0, 0.0, 0.5, 1.0]);
d('nothing_ear', 'headphone', 'Nothing', 'Ear / Ear (a) / Headphone (1)', 'Dengeli, kontrollü bas', 'Balanced, controlled bass', [1.0, 0.0, 0.5, 1.0, 0.5]);
d('oneplus_buds', 'headphone', 'OnePlus / Oppo / Realme', 'Buds Pro / Enco / Buds Air', 'Bas vurgulu, yumuşak tiz', 'Bass-forward, soft treble', [-0.5, -0.5, 1.0, 1.5, 2.0]);
d('jabra_elite', 'headphone', 'Jabra', 'Elite 8 / 10 / Active', 'Dengeli, konuşma odaklı', 'Balanced, voice-friendly', [1.5, 0.5, 0.0, 0.5, 1.0]);
d('skullcandy', 'headphone', 'Skullcandy', 'Crusher / Hesh / Sesh', 'Çok bas, boğuk orta', 'Heavy bass, recessed mids', [-3.0, -1.5, 1.5, 2.5, 2.0]);
d('at_m50x', 'headphone', 'Audio-Technica', 'ATH-M50x / M40x', 'Stüdyo, parlak tiz, sıkı bas', 'Studio, bright treble, tight bass', [1.0, 0.0, 0.0, -1.5, 0.0]);
d('beyer_dt', 'headphone', 'Beyerdynamic', 'DT 770 / DT 990 / DT 1990', 'Parlak, geniş tiz', 'Bright, extended treble', [0.5, 0.0, 0.5, -2.5, -1.0]);
d('akg_k', 'headphone', 'AKG', 'K371 / K702 / K240', 'Nötr-parlak, hafif ince', 'Neutral-bright, slightly lean', [1.5, 0.5, 0.0, -1.0, 0.0]);
d('edifier_hp', 'headphone', 'Edifier / QCY / Baseus', 'W820NB / T13 / Bowie', 'Bas vurgulu bütçe kulaklık', 'Bass-boosted budget buds', [-0.5, -0.5, 1.0, 1.5, 2.0]);
d('gaming_hp', 'headphone', 'Razer / Logitech / HyperX', 'BlackShark / G Pro / Cloud', 'Oyun: vurgulu bas ve tiz', 'Gaming: boosted bass and treble', [-0.5, 0.0, 1.0, 0.5, 0.5]);
d('generic_hp', 'headphone', 'Genel', 'Diğer kulaklık (bilinmeyen model)', 'Nötr başlangıç noktası', 'Neutral starting point', [1.0, 0.5, 0.5, 1.0, 1.0]);
d('generic_iem', 'headphone', 'Genel', 'Diğer kulak içi (bilinmeyen model)', 'Hafif bas takviyesi', 'Mild bass reinforcement', [2.0, 0.5, 0.0, 1.0, 1.0]);

// ---------- ARABALAR ----------
// Her arabanın kendi ses menüsü (kontroller, kademe aralığı) dosyanın sonundaki CAR_EQ'de.
d('bmw_hk', 'car', 'BMW', 'Harman Kardon / Standart', 'Net sahne, derin alt bas', 'Clear stage, deep sub-bass', [3.0, -1.0, 0.5, 2.0, 2.5]);
d('mini_hk', 'car', 'Mini', 'Harman Kardon / Standart', 'Canlı bas, parlak tiz', 'Lively bass, bright treble', [3.0, -0.5, 0.5, 2.0, 2.5]);
d('merc_burm', 'car', 'Mercedes-Benz', 'Burmester Ses Sistemi', 'Kristal tiz, lüks denge', 'Crystal treble, refined balance', [3.5, 0.0, 0.0, 1.0, 1.5]);
d('merc_std', 'car', 'Mercedes-Benz', 'Standard Sound System', 'Dengeli, hafif yumuşak tiz', 'Balanced, slightly soft treble', [4.0, -0.5, 0.0, 1.5, 2.0]);
d('audi_bo', 'car', 'Audi', 'Bang & Olufsen / Standart', 'Yüksek detay, keskin tiz', 'High detail, sharp treble', [3.5, -0.5, 0.5, 1.5, 1.5]);
d('vw_beats', 'car', 'Volkswagen', 'Beats / Standart', 'Sıcak mid, yol gürültüsü telafisi', 'Warm mids, road-noise compensation', [4.0, -1.5, 0.5, 2.5, 2.5]);
d('skoda_canton', 'car', 'Skoda', 'Canton / Standard', 'Sıcak mid, sakin tiz', 'Warm mids, relaxed treble', [4.0, -1.0, 0.5, 2.0, 2.0]);
d('seat_cupra', 'car', 'Seat / Cupra', 'Sennheiser / Beats / Standart', 'Dengeli, hafif parlak', 'Balanced, slightly bright', [3.5, -1.0, 0.5, 2.0, 2.0]);
d('toyota_jbl', 'car', 'Toyota', 'JBL / Standart Sistem', 'Orta frekans ağırlıklı', 'Mid-frequency heavy', [4.5, -1.0, -0.5, 2.5, 3.0]);
d('lexus_ml', 'car', 'Lexus', 'Mark Levinson / Standart', 'Geniş sahne, düzgün bas', 'Wide stage, smooth bass', [2.5, 0.0, 0.5, 1.0, 1.5]);
d('honda_std', 'car', 'Honda', 'Bose / Standard', 'Dolgun orta, sınırlı alt bas', 'Full mids, limited low end', [4.5, -1.0, -0.5, 2.0, 2.5]);
d('nissan_mazda', 'car', 'Nissan', 'Bose / Standart', 'Dolgun mid, zayıf alt bas', 'Full mids, weak low end', [4.5, -1.0, 0.0, 2.0, 3.0]);
d('mazda_bose', 'car', 'Mazda', 'Bose / Standard', 'Sıcak, dolgun mid', 'Warm, full mids', [4.0, -1.0, 0.0, 2.0, 2.5]);
d('suzuki_std', 'car', 'Suzuki', 'Standard', 'İnce bas, sert tiz', 'Thin bass, harsh treble', [5.0, -1.0, 0.0, 1.5, 2.0]);
d('hyundai_std', 'car', 'Hyundai', 'Bose / Standard', 'Yol sesi için bas+tiz', 'Bass+treble for road noise', [4.0, -1.0, 0.5, 2.0, 2.5]);
d('kia_std', 'car', 'Kia', 'Harman Kardon / Standard', 'Canlı bas, parlak tiz', 'Lively bass, bright treble', [3.5, -1.0, 0.5, 2.0, 2.5]);
d('ford_bo', 'car', 'Ford', 'B&O / Standart', 'Yol sesi için bas+tiz', 'Bass+treble for road noise', [4.0, -1.0, 0.5, 2.0, 2.5]);
d('renault_fiat', 'car', 'Renault', 'Bose / Arkamys / Standart', 'Zayıf sub-bas telafisi', 'Compensates weak sub-bass', [5.0, -1.5, 0.0, 2.5, 3.5]);
d('dacia_std', 'car', 'Dacia', 'Media Display / Standard', 'Temel sistem, bas eksik', 'Basic system, lacks bass', [5.5, -1.0, 0.0, 3.0, 3.5]);
d('peugeot_focal', 'car', 'Peugeot', 'Focal / Standard', 'Detaylı tiz, sıkı bas', 'Detailed treble, tight bass', [4.0, -1.0, 0.5, 1.5, 2.0]);
d('citroen_opel', 'car', 'Citroën', 'Standart / Bluetooth Radyo', 'Dar bant, bas ve tiz eksik', 'Narrow band, bass and treble lacking', [5.5, -1.0, 0.0, 3.0, 4.0]);
d('opel_std', 'car', 'Opel', 'Standard / IntelliLink', 'Dar bant, bas ve tiz eksik', 'Narrow band, bass and treble lacking', [5.0, -1.0, 0.0, 2.5, 3.5]);
d('fiat_std', 'car', 'Fiat', 'Uconnect / Standard', 'Dar bant, zayıf bas', 'Narrow band, weak bass', [5.5, -1.0, 0.0, 2.5, 3.0]);
d('jeep_alfa', 'car', 'Jeep / Alfa Romeo', 'Alpine / Harman Kardon / Standard', 'Güçlü bas, öne çıkan orta', 'Strong bass, forward mids', [3.0, -1.0, 0.0, 2.0, 2.5]);
d('volvo_bw', 'car', 'Volvo', 'Bowers & Wilkins', 'Stüdyo kalitesi, geniş dinamik', 'Studio quality, wide dynamics', [2.5, 0.0, 0.5, 1.0, 1.5]);
d('tesla_audio', 'car', 'Tesla', 'Premium Immersive Audio', 'Güçlü sub, çevresel ses', 'Strong sub, immersive', [2.0, -0.5, 0.5, 1.5, 2.0]);
d('togg_meridian', 'car', 'Togg', 'Meridian Ses Sistemi', 'Temiz vokal, dengeli bas', 'Clean vocals, balanced bass', [3.0, 0.0, 0.5, 1.5, 2.0]);
d('togg_std', 'car', 'Togg', 'Standard Sound System', 'Dengeli, temiz orta', 'Balanced, clean mids', [3.5, -0.5, 0.5, 1.5, 2.0]);
d('porsche_jlr', 'car', 'Porsche', 'Burmester / Bose', 'Hassas, geniş sahne', 'Refined, wide stage', [2.5, 0.0, 0.5, 1.0, 1.5]);
d('landrover_jag', 'car', 'Land Rover / Jaguar', 'Meridian / Standard', 'Hassas, geniş sahne', 'Refined, wide stage', [2.5, 0.0, 0.5, 1.0, 1.5]);
d('byd_dyn', 'car', 'BYD', 'Dynaudio / Standard', 'Bas yüklü, parlak tiz', 'Bass-heavy, bright treble', [1.5, -1.0, 0.5, 1.5, 2.0]);
d('chinese_ev', 'car', 'MG / Chery / Geely', 'Standart / Dynaudio', 'Bas yüklü, boğuk orta', 'Bass-heavy, muddy mids', [1.5, -1.5, 0.5, 2.0, 2.5]);
// Model bazlı standart (fabrika) sistemler — yaklaşık karakter değerleri, ölçüm değil
d('hyundai_i20', 'car', 'Hyundai', 'i10 / i20 / Bayon (Standard)', 'İnce bas, sert üst orta', 'Thin bass, edgy upper mids', [5.0, -1.0, 0.0, 1.5, 2.5]);
d('hyundai_tucson', 'car', 'Hyundai', 'Tucson / Kona / Elantra (Standard)', 'Dolgun orta, sınırlı alt bas', 'Full mids, limited low end', [4.0, -1.0, 0.0, 2.0, 2.5]);
d('kia_ceed', 'car', 'Kia', 'Picanto / Rio / Stonic (Standard)', 'İnce bas, dar sahne', 'Thin bass, narrow stage', [5.0, -1.0, 0.0, 2.0, 2.5]);
d('kia_sportage', 'car', 'Kia', 'Ceed / Sportage / Niro (Standard)', 'Dengeli, hafif boğuk orta', 'Balanced, slightly muddy mids', [4.0, -1.5, 0.5, 2.0, 2.0]);
d('renault_clio', 'car', 'Renault', 'Clio / Captur / Taliant (Standard)', 'İnce bas, parlak orta', 'Thin bass, bright mids', [5.0, -1.0, -0.5, 2.0, 3.0]);
d('renault_megane', 'car', 'Renault', 'Megane / Austral / Kadjar (Standard)', 'Dolgun orta, yumuşak tiz', 'Full mids, soft treble', [4.5, -1.5, 0.0, 2.0, 3.0]);
d('fiat_egea', 'car', 'Fiat', 'Egea / Tipo (Standard)', 'Dar bant, zayıf bas ve tiz', 'Narrow band, weak bass and treble', [5.5, -1.0, -0.5, 2.5, 3.5]);
d('fiat_500', 'car', 'Fiat', '500 / Panda / Doblo (Standard)', 'Küçük hoparlör, bas eksik', 'Small speakers, lacks bass', [6.0, -0.5, -0.5, 2.0, 3.0]);
d('vw_polo', 'car', 'Volkswagen', 'Polo / T-Cross / Taigo (Standard)', 'İnce bas, temiz orta', 'Thin bass, clean mids', [4.5, -1.0, 0.0, 1.5, 2.5]);
d('vw_golf', 'car', 'Volkswagen', 'Golf / Passat / T-Roc / Tiguan (Standard)', 'Dengeli, hafif sıcak', 'Balanced, slightly warm', [3.5, -1.0, 0.5, 1.5, 2.0]);
d('ford_focus', 'car', 'Ford', 'Fiesta / Focus / Puma (Standard)', 'Orta ağırlıklı, tiz az', 'Mid-heavy, light treble', [4.0, -1.5, -0.5, 2.0, 3.0]);
d('ford_courier', 'car', 'Ford', 'Courier / Connect / Kuga (Standard)', 'Yol sesi için bas+tiz', 'Bass+treble for road noise', [4.5, -1.0, 0.0, 2.0, 3.0]);
d('peugeot_208', 'car', 'Peugeot', '208 / 2008 / 308 / 3008 (Standard)', 'Parlak, bas eksik', 'Bright, lacks bass', [5.0, -1.0, 0.0, 1.5, 2.0]);
d('opel_corsa', 'car', 'Opel', 'Corsa / Astra / Mokka (Standard)', 'Dar bant, ince bas', 'Narrow band, thin bass', [5.0, -1.0, 0.0, 2.0, 3.0]);
d('generic_car', 'car', 'Genel', 'Diğer araç (bilinmeyen sistem)', 'Yol gürültüsü için güvenli başlangıç', 'Safe start for road noise', [4.0, -1.0, 0.0, 2.0, 2.5]);

// ---------- TELEFON & TABLET ----------
d('iphone_spk', 'phone', 'Apple', 'iPhone 14 / 15 / 16 Stereo', 'Temiz mid, sub-bas limiti', 'Clean mids, limited sub-bass', [-4.0, 3.5, 1.5, 2.5, 2.0]);
d('iphone_se', 'phone', 'Apple', 'iPhone SE / Eski Modeller', 'Tek hoparlör, dar bant', 'Single speaker, narrow band', [-5.0, 4.0, 1.5, 2.5, 2.5]);
d('ipad_spk', 'phone', 'Apple', 'iPad / iPad Pro / Air', 'Geniş sahne, hafif bas', 'Wide stage, light bass', [-2.0, 2.5, 1.0, 2.0, 1.5]);
d('samsung_spk', 'phone', 'Samsung', 'Galaxy S23 / S24 / Ultra', 'Dolby Atmos, parlak tiz', 'Dolby Atmos, bright treble', [-4.0, 3.0, 2.0, 2.0, 1.5]);
d('samsung_a', 'phone', 'Samsung', 'Galaxy A / M Serisi', 'Tek hoparlör, ince ses', 'Mono speaker, thin sound', [-5.0, 4.0, 1.0, 2.0, 2.5]);
d('xiaomi_spk', 'phone', 'Xiaomi / Poco / Redmi', 'Harman Kardon / Stereo', 'Yüksek ses, keskin üst-mid', 'Loud, harsh upper mids', [-4.5, 3.5, 1.0, 1.5, 2.0]);
d('pixel_spk', 'phone', 'Google', 'Pixel Serisi Hoparlör', 'Konuşma odaklı netlik', 'Speech-focused clarity', [-4.0, 3.0, 2.0, 2.5, 2.0]);
d('huawei_spk', 'phone', 'Huawei / Honor / OnePlus', 'Stereo Hoparlör', 'Kompakt gövde desteği', 'Compensates compact body', [-4.5, 3.5, 1.5, 2.5, 2.0]);
d('oppo_vivo', 'phone', 'Oppo / Vivo / Realme', 'Stereo / Mono Hoparlör', 'Parlak, bas yok denecek kadar az', 'Bright, almost no bass', [-4.5, 3.5, 1.0, 2.0, 2.0]);
d('sony_motorola', 'phone', 'Sony Xperia / Motorola', 'Stereo Hoparlör', 'Geniş sahne, hafif ince', 'Wide stage, slightly thin', [-3.5, 3.0, 1.0, 2.0, 2.0]);
d('nothing_phone', 'phone', 'Nothing', 'Phone (1) / (2) / (3)', 'Dengeli, temiz üst', 'Balanced, clean top end', [-3.5, 3.0, 1.5, 2.0, 1.5]);
d('generic_phone', 'phone', 'Genel', 'Diğer telefon / tablet', 'Küçük hoparlör telafisi', 'Small speaker compensation', [-4.0, 3.5, 1.5, 2.0, 2.0]);

// ---------- HOPARLÖRLER ----------
d('jbl_spk', 'speaker', 'JBL', 'Flip / Charge / Boombox', 'Güçlü bas, dış mekan', 'Strong bass, outdoor voicing', [0.5, 0.5, 1.0, 2.0, 2.5]);
d('ue_spk', 'speaker', 'Ultimate Ears', 'Boom / Megaboom / Wonderboom', '360° ses, yumuşak bas', '360° sound, soft bass', [1.5, 0.5, 0.5, 1.5, 2.0]);
d('marshall_spk', 'speaker', 'Marshall', 'Acton / Stanmore / Emberton', 'Analog sıcaklık, rock ruhu', 'Analog warmth, rock character', [2.0, 1.0, 0.5, 1.5, 2.0]);
d('sonos_spk', 'speaker', 'Sonos', 'Era 100 / 300 / Move / Roam', 'Oda akustiği, Trueplay', 'Room-tuned, Trueplay', [2.0, 0.5, 0.5, 1.5, 1.5]);
d('sonos_bar', 'speaker', 'Sonos / Sound Bar', 'Beam / Arc / Ray', 'Film odaklı, vokal net', 'Cinema-oriented, clear dialogue', [2.5, 0.0, 0.0, 1.0, 1.5]);
d('bose_spk', 'speaker', 'Bose', 'SoundLink Flex / Max / Revolve', 'Derin gövde, yumuşak tiz', 'Deep body, smooth treble', [1.5, 0.0, 1.0, 2.0, 2.5]);
d('hk_spk', 'speaker', 'Harman Kardon', 'Onyx Studio / Aura', 'Çok güçlü sub-bas', 'Very strong sub-bass', [-1.0, -0.5, 1.5, 2.0, 2.0]);
d('anker_spk', 'speaker', 'Anker Soundcore', 'Motion+ / Boom 2 / Select', 'Fiyat/performans netliği', 'Value clarity', [2.0, 0.5, 1.0, 1.5, 1.5]);
d('bo_spk', 'speaker', 'Bang & Olufsen', 'Beosound A1 / Explore / Balance', '360° detaylı sahne', 'Detailed 360° stage', [2.0, 0.5, 0.5, 1.0, 1.5]);
d('homepod', 'speaker', 'Apple', 'HomePod / HomePod mini', 'Güçlü bas, oda düzeltmeli', 'Strong bass, room-corrected', [1.0, 0.0, 0.5, 1.5, 1.5]);
d('echo_nest', 'speaker', 'Amazon / Google', 'Echo / Nest Audio / Mini', 'Konuşma odaklı, ince bas', 'Voice-focused, thin bass', [3.0, 1.0, 0.5, 1.5, 2.0]);
d('xiaomi_spk2', 'speaker', 'Xiaomi / Edifier / Creative', 'Mi Speaker / Pebble / R1280', 'Masaüstü, bas ve tiz sınırlı', 'Desktop, limited extension', [3.0, 0.5, 0.5, 1.0, 1.5]);
d('studio_mon', 'speaker', 'Yamaha / KRK / JBL', 'HS5 / Rokit / 305P (stüdyo)', 'Düz referans, hafif ince alt bas', 'Flat reference, slightly light sub-bass', [2.0, 0.0, 0.0, 0.0, 0.5]);
d('soundbar_tv', 'speaker', 'Samsung / LG / Sony / JBL', 'Soundbar (genel)', 'Film modu, bas yapay', 'Movie mode, synthetic bass', [1.0, 0.5, 1.0, 1.5, 2.0]);
d('generic_bt_spk', 'speaker', 'Genel', 'Diğer hoparlör (bilinmeyen model)', 'Küçük BT hoparlör için güvenli', 'Safe for a small BT speaker', [1.5, 0.5, 1.0, 1.5, 2.0]);

// ---------- LAPTOP & TV ----------
d('macbook', 'laptop', 'Apple', 'MacBook Air / Pro', 'Çok iyi laptop hoparlörü, geniş', 'Excellent laptop speakers, wide', [0.0, 1.0, 0.5, 1.0, 1.0]);
d('win_laptop', 'laptop', 'Dell / HP / Lenovo / ASUS', 'Dizüstü Hoparlör', 'İnce, plastik sesli', 'Thin, plasticky', [-4.0, 3.5, 1.0, 2.0, 2.0]);
d('gaming_laptop', 'laptop', 'Asus ROG / MSI / Razer', 'Oyuncu Dizüstü', 'Daha dolgun ama kutulu', 'Fuller but boxy', [-2.0, 2.0, 0.5, 1.5, 2.0]);
d('tv_speaker', 'laptop', 'Samsung / LG / Sony / TCL', 'TV Dahili Hoparlör', 'Dar ve ince, vokal zayıf', 'Narrow and thin, vocals recessed', [-3.0, 2.0, 1.5, 2.0, 2.0]);
d('generic_laptop', 'laptop', 'Genel', 'Diğer laptop / TV', 'İnce hoparlör telafisi', 'Thin speaker compensation', [-3.5, 3.0, 1.0, 2.0, 2.0]);

// ---------- İŞLETME (kafe, restoran, bar) ----------
// Her sistemin kendi kontrolleri (amfi düğmeleri, mikser, uygulama) dosyanın sonundaki VENUE_EQ'de.
d('venue_ceiling', 'venue', 'TOA / Inter-M / Bosch / Apart', 'Tavan hoparlörü + hat amfisi (100 V)', 'Küçük hoparlör, derin bas yok', 'Small drivers, no deep bass', [-1.0, 1.0, 0.0, 0.5, 1.5]);
d('venue_wall', 'venue', 'JBL / Bose / Yamaha', 'Duvar hoparlörü (Control, FreeSpace, VXS) + amfi', 'Dengeli, sınırlı alt bas', 'Balanced, limited sub-bass', [0.0, 0.5, 0.0, 0.5, 1.0]);
d('venue_sonos', 'venue', 'Sonos', 'One / Era / Five / Amp (mekân kurulumu)', 'Dolgun, hafif yumuşak tiz', 'Full, slightly soft treble', [1.0, 0.0, 0.0, 0.5, 0.5]);
d('venue_pa', 'venue', 'JBL / Yamaha / Behringer', 'Aktif kolon + mikser (EON, DXR, Xenyx)', 'Güçlü, öne çıkan orta', 'Powerful, forward mids', [0.5, -0.5, 0.0, 0.0, 0.5]);
d('venue_party', 'venue', 'JBL / Sony / LG', 'Bluetooth parti hoparlörü (PartyBox, XV, XBOOM)', 'Bas ağırlıklı, boğuk orta', 'Bass-heavy, recessed mids', [-1.5, -0.5, 1.0, 1.0, 1.0]);
d('venue_dsp', 'venue', 'Genel', 'Grafik EQ / DSP işlemci (10 bant)', 'Sistemin kendi karakteri', 'Depends on your speakers', [0.0, 0.0, 0.0, 0.0, 0.0]);
d('generic_venue', 'venue', 'Genel', 'Diğer işletme ses sistemi', 'Nötr başlangıç noktası', 'Neutral starting point', [0.0, 0.5, 0.0, 0.5, 1.0]);

// ---------- Derin bası çalamayan cihazlar ----------
// Telefon, laptop/TV, küçük taşınabilir hoparlör ve tavan hoparlörü 90 Hz altını fiziksel olarak veremez;
// orayı artırmak yalnızca bozulma ve boşa harcanan güç getirir (EQ'da çukur doldurulmaz, tepe kısılır).
const NO_SUB_CATS = ['phone', 'laptop'];
const NO_SUB_IDS = ['ue_spk', 'anker_spk', 'bose_spk', 'echo_nest', 'xiaomi_spk2', 'generic_bt_spk', 'venue_ceiling'];
function noDeepBass(dev) { return !!dev && (NO_SUB_CATS.includes(dev.cat) || NO_SUB_IDS.includes(dev.id)); }

// ---------- Müzik türü akustik profilleri ----------
const GENRE_OFFSETS = {
  pop:       { name: 'Pop / Vokal',    nameEn: 'Pop / Vocal',      color: '#FF5CA8', offsets: [1.0, 0.5, 1.5, 2.0, 1.5] },
  hiphop:    { name: 'Hip-Hop / Rap',  nameEn: 'Hip-Hop / Rap',    color: '#FF7A1A', offsets: [4.5, 1.5, -1.0, 1.5, 1.0] },
  rock:      { name: 'Rock / Metal',   nameEn: 'Rock / Metal',     color: '#E8FF5A', offsets: [2.5, -1.5, 1.0, 3.0, 2.5] },
  edm:       { name: 'Elektronik/EDM', nameEn: 'Electronic / EDM', color: '#B8F2FF', offsets: [5.0, -1.0, -1.5, 2.5, 3.5] },
  acoustic:  { name: 'Akustik / Jazz', nameEn: 'Acoustic / Jazz',  color: '#7DF0B4', offsets: [0.5, 1.5, 1.0, 1.5, 2.0] },
  classical: { name: 'Klasik / Enstr.',nameEn: 'Classical / Instr.', color: '#A68BFF', offsets: [0.5, 1.0, 0.5, 1.5, 2.5] }
};

// ---------- İngilizce model adları (yalnızca Türkçe kelime içerenler) ----------
const MODEL_EN = {
  generic_hp: 'Other headphones (unknown model)', generic_iem: 'Other earbuds (unknown model)',
  generic_car: 'Other car (unknown system)', generic_phone: 'Other phone / tablet',
  generic_bt_spk: 'Other speaker (unknown model)', generic_laptop: 'Other laptop / TV',
  venue_ceiling: 'Ceiling speakers + line amplifier (100 V)', venue_wall: 'Wall speakers (Control, FreeSpace, VXS) + amplifier',
  venue_sonos: 'One / Era / Five / Amp (venue setup)', venue_pa: 'Powered speakers + mixer (EON, DXR, Xenyx)',
  venue_party: 'Bluetooth party speaker (PartyBox, XV, XBOOM)', venue_dsp: 'Graphic EQ / DSP processor (10 bands)',
  generic_venue: 'Other venue sound system',
  merc_burm: 'Burmester Sound System', audi_bo: 'Bang & Olufsen / Standard', bmw_hk: 'Harman Kardon / Standard',
  vw_beats: 'Beats / Standard', seat_cupra: 'Sennheiser / Beats / Standard', toyota_jbl: 'JBL / Standard System',
  lexus_ml: 'Mark Levinson / Standard', nissan_mazda: 'Bose / Standard', renault_fiat: 'Bose / Arkamys / Standard',
  citroen_opel: 'Standard / Bluetooth Radio', togg_meridian: 'Meridian Sound System', ford_bo: 'B&O / Standard',
  mini_hk: 'Harman Kardon / Standard', chinese_ev: 'Standard / Dynaudio',
  iphone_se: 'iPhone SE / Older Models', pixel_spk: 'Pixel Series Speaker', huawei_spk: 'Stereo Speaker',
  oppo_vivo: 'Stereo / Mono Speaker', sony_motorola: 'Stereo Speaker', samsung_a: 'Galaxy A / M Series',
  earpods: 'EarPods (wired)', airpods_23: 'AirPods 2 / 3 (open-fit)', sony_7506: 'MDR-7506 / MDR-V6 (studio)',
  studio_mon: 'HS5 / Rokit / 305P (studio)', soundbar_tv: 'Soundbar (general)', jbl_quantum: 'Quantum (gaming)',
  win_laptop: 'Laptop Speakers', gaming_laptop: 'Gaming Laptop', tv_speaker: 'Built-in TV Speakers'
};
DEVICES_DB.forEach(x => {
  if (MODEL_EN[x.id]) x.modelEn = MODEL_EN[x.id];
  if (x.brand === 'Genel') x.brandEn = 'Generic';
});

// ---------- Araç ses sistemlerinin kendi EQ menüleri ----------
// Araba seçilince EQ adımı müzik uygulaması yerine arabanın kendi menüsünü gösterir.
//   bands: arabanın ekranındaki kontroller; freq = eğrinin o kontrole eşlendiği yaklaşık frekans
//   max:   kademe aralığı (±max). null = resmi kaynaktan doğrulanamadı; arayüz ±5 varsayar ve not gösterir
//   unit:  'step' (birimsiz kademe) | 'dB' (Tesla gibi dB gösterenler)
//   src:   aralığı / düzeni doğrulayan kaynak (yoksa genel düzen)
const CAR_BMT = [{ label: 'Bass', freq: 100 }, { label: 'Mid', freq: 1000 }, { label: 'Treble', freq: 10000 }];
const CAR_BT = [{ label: 'Bass', freq: 100 }, { label: 'Treble', freq: 10000 }];
const CAR_EQ = {
  generic: { name: 'Car sound settings', path: 'Settings › Sound › Tone (Bass / Mid / Treble)', bands: CAR_BMT, max: null, unit: 'step' },
  toyota: { name: 'Toyota multimedia', path: 'Audio › Sound › Bass / Mid / Treble', bands: CAR_BMT, max: 5, unit: 'step',
    note: 'Older Toyota systems use −5 to +5; newer ones may use a wider scale.',
    src: 'https://www.manualsdir.com/manuals/746437/toyota-2011-rav4.html?page=292' },
  honda: { name: 'Honda Display Audio', path: 'Menu › Sound Settings › Bass / Mid / Treble', bands: CAR_BMT, max: 6, unit: 'step',
    src: 'https://owners.honda.com/static/pdfs/2026/Passport/2026_Passport_Customized_Settings.PDF' },
  mazda: { name: 'Mazda Connect', path: 'Settings › Audio Settings › Bass / Treble', bands: CAR_BT, max: 9, unit: 'step',
    note: 'Set the Equalizer preset to Flat first.',
    src: 'https://owners-manual.mazda.com/gen/en/mzdconnect/mzdconnect_v1/contents/34050300.html' },
  hyundai_kia: { name: 'Hyundai / Kia infotainment', path: 'Setup › Sound › Tone (Bass / Mid / Treble)', bands: CAR_BMT, max: null, unit: 'step',
    src: 'https://ownersmanual.kia.com/ivi/ccNC_Lite/AV/EUR/English/Settings_sound.html' },
  ford: { name: 'Ford SYNC', path: 'Settings › Sound › Bass / Midrange / Treble', bands: CAR_BMT, max: null, unit: 'step',
    src: 'https://www.ford.com/support/how-tos/sync/sync-4/sync-4-settings-overview' },
  renault: { name: 'Renault OpenR Link / Easy Link', path: 'Settings › Audio › Bass / Medium / Treble', bands: CAR_BMT, max: null, unit: 'step',
    note: 'If you see Arkamys presets, pick Manual first.',
    src: 'https://ie.e-guide.renault.com/eng/openR-link/Audio-settings' },
  stellantis: { name: 'Peugeot / Citroën / Opel touchscreen', path: 'Settings › Audio settings › Tone (Bass / Treble)', bands: CAR_BT, max: null, unit: 'step',
    note: 'Set Ambience to None first: picking an ambience resets bass and treble.',
    src: 'https://www.manualslib.com/manual/1215413/Peugeot-208.html?page=266' },
  mercedes: { name: 'Mercedes-Benz MBUX', path: 'Sound › Equalizer › Treble / Mid / Bass', bands: CAR_BMT, max: null, unit: 'step',
    src: 'https://manualslib.com/manual/2035384/Mercedes-Benz-Glc-Series.html?page=281' },
  audi: { name: 'Audi MMI', path: 'Menu › Sound › Treble / Bass', bands: CAR_BT, max: null, unit: 'step',
    note: 'Settings apply to the audio source that is playing.',
    src: 'https://www.manualesaudi.com/AudiA4/A42017/en_GB/ba/page_00636.htm' },
  bmw: { name: 'BMW iDrive', path: 'Settings › General settings › Sound › Treble / Bass', bands: CAR_BT, max: null, unit: 'step',
    note: 'Leave the separate Equalizer flat so it does not stack with these.',
    src: 'https://www.manualslib.com/manual/2307796/Bmw-X3-2021.html?page=34' },
  volvo: { name: 'Volvo infotainment', path: 'Settings › Sound › Tone › Bass / Treble', bands: CAR_BT, max: null, unit: 'step',
    src: 'https://volvocars.com/ie/support/car/xc40/article/d4d7195c8551aaaec0a801517a2e7b9d' },
  vw: { name: 'Volkswagen infotainment', path: 'Settings › Sound › Tone (Bass / Mid / Treble)', bands: CAR_BMT, max: null, unit: 'step',
    note: 'If there is an Equalizer preset, set it to Neutral first.' },
  fiat: { name: 'Fiat Uconnect', path: 'Settings › Audio › Equalizer (Bass / Mid / Treble)', bands: CAR_BMT, max: null, unit: 'step' },
  tesla: { name: 'Tesla audio', path: 'Media player › Audio settings › Tone',
    bands: [{ label: 'Bass', freq: 80 }, { label: 'Bass/Mid', freq: 250 }, { label: 'Mid', freq: 1000 }, { label: 'Mid/Treble', freq: 3500 }, { label: 'Treble', freq: 10000 }],
    max: null, unit: 'dB', src: 'https://tesla.relayto.com/e/tesla-model-3-owner-s-manual-qyx4ldbb/fCUY44OL88' }
};
const CAR_EQ_OF = {
  toyota_jbl: 'toyota', honda_std: 'honda', mazda_bose: 'mazda',
  hyundai_std: 'hyundai_kia', kia_std: 'hyundai_kia', ford_bo: 'ford', renault_fiat: 'renault',
  peugeot_focal: 'stellantis', citroen_opel: 'stellantis', opel_std: 'stellantis',
  merc_burm: 'mercedes', merc_std: 'mercedes', audi_bo: 'audi', bmw_hk: 'bmw', mini_hk: 'bmw',
  volvo_bw: 'volvo', tesla_audio: 'tesla',
  hyundai_i20: 'hyundai_kia', hyundai_tucson: 'hyundai_kia', kia_ceed: 'hyundai_kia', kia_sportage: 'hyundai_kia',
  renault_clio: 'renault', renault_megane: 'renault', ford_focus: 'ford', ford_courier: 'ford',
  peugeot_208: 'stellantis', opel_corsa: 'stellantis',
  vw_beats: 'vw', vw_polo: 'vw', vw_golf: 'vw', skoda_canton: 'vw', seat_cupra: 'vw',
  fiat_std: 'fiat', fiat_egea: 'fiat', fiat_500: 'fiat'
};
// Türkçe arayüz için araç menü adları (menüler Türkçe araçlarda bu adlarla görünür)
const CAR_BAND_TR = { 'Bass': 'Bas', 'Mid': 'Orta', 'Treble': 'Tiz', 'Bass/Mid': 'Bas/Orta', 'Mid/Treble': 'Orta/Tiz' };
const CAR_EQ_TR = {
  generic: { name: 'Araç ses ayarları', path: 'Ayarlar › Ses › Ton (Bas / Orta / Tiz)' },
  toyota: { path: 'Audio › Ses › Bas / Orta / Tiz', note: 'Eski Toyota sistemleri −5 ile +5 arası kullanır; yeniler daha geniş olabilir.' },
  honda: { path: 'Menü › Ses Ayarları › Bas / Orta / Tiz' },
  mazda: { path: 'Ayarlar › Ses Ayarları › Bas / Tiz', note: 'Önce Ekolayzer hazır ayarını Düz (Flat) yap.' },
  hyundai_kia: { name: 'Hyundai / Kia multimedya', path: 'Kurulum › Ses › Ton (Bas / Orta / Tiz)' },
  ford: { path: 'Ayarlar › Ses › Bas / Orta / Tiz' },
  renault: { path: 'Ayarlar › Ses › Bas / Orta / Tiz', note: 'Arkamys hazır ayarları görürsen önce Manuel seç.' },
  stellantis: { name: 'Peugeot / Citroën / Opel dokunmatik ekran', path: 'Ayarlar › Ses ayarları › Ton (Bas / Tiz)', note: 'Önce Ambiyans ayarını Yok yap: ambiyans seçmek bas ve tizi sıfırlar.' },
  mercedes: { path: 'Ses › Ekolayzer › Tiz / Orta / Bas' },
  audi: { path: 'Menü › Ses › Tiz / Bas', note: 'Ayarlar o an çalan ses kaynağına uygulanır.' },
  bmw: { path: 'Ayarlar › Genel ayarlar › Ses › Tiz / Bas', note: 'Ayrı Ekolayzeri düz bırak ki bunlarla üst üste binmesin.' },
  volvo: { path: 'Ayarlar › Ses › Ton › Bas / Tiz' },
  vw: { name: 'Volkswagen multimedya', path: 'Ayarlar › Ses › Ton (Bas / Orta / Tiz)', note: 'Ekolayzer hazır ayarı varsa önce Nötr yap.' },
  fiat: { path: 'Ayarlar › Ses › Ekolayzer (Bas / Orta / Tiz)' },
  tesla: { name: 'Tesla ses', path: 'Medya oynatıcı › Ses ayarları › Ton' }
};
function carEqFor(dev) {
  const key = (dev && CAR_EQ_OF[dev.id]) || 'generic';
  const prof = CAR_EQ[key] || CAR_EQ.generic;
  if (typeof getLang !== 'function' || getLang() !== 'tr') return prof;
  // Kopya döndür; ama "genel profil mi?" kontrolleri için base referansı koru
  const tr = CAR_EQ_TR[key] || {};
  return Object.assign({}, prof, tr, {
    base: prof,
    bands: prof.bands.map(b => Object.assign({}, b, { label: CAR_BAND_TR[b.label] || b.label, key: b.label }))
  });
}

// ---------- İşletme ses sistemlerinin kendi kontrolleri ----------
// Alanlar CAR_EQ ile aynı. panel: etiketler cihazın üstünde İngilizce basılı (BASS, TREBLE), çevrilmez.
// Aralıklar bu sınıftaki yaygın cihazların kılavuzlarından (amfi ±10 dB, mikser kanalı ±15 dB, Sonos −10…+10).
const VENUE_EQ = {
  amp: { name: 'Mixer amplifier', path: 'Front panel › BASS / TREBLE knobs', panel: true,
    bands: [{ label: 'BASS', freq: 100 }, { label: 'TREBLE', freq: 10000 }], max: 10, unit: 'dB',
    note: "Most knobs are marked −10 … +10 dB. If yours has no marks, straight up (12 o'clock) is 0." },
  mixer: { name: 'Mixer channel EQ', path: 'Music channel › LOW / MID / HIGH', panel: true,
    bands: [{ label: 'LOW', freq: 80 }, { label: 'MID', freq: 2500 }, { label: 'HIGH', freq: 12000 }], max: 15, unit: 'dB',
    note: 'Use the channel the music plays through; leave the microphone channels as they are.' },
  sonos: { name: 'Sonos app', path: 'Settings › (your room) › Sound › EQ › Bass / Treble',
    bands: [{ label: 'Bass', freq: 100 }, { label: 'Treble', freq: 10000 }], max: 10, unit: 'step',
    note: 'If Trueplay is available, run it first, then set these.' },
  app: { name: 'Speaker app EQ', path: 'Speaker app › EQ › Bass / Mid / Treble', bands: CAR_BMT, max: null, unit: 'step' },
  geq: { name: 'Graphic EQ / DSP', path: 'EQ page › one fader per band', panel: true,
    bands: [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000].map(f => ({ label: f >= 1000 ? f / 1000 + ' kHz' : f + ' Hz', freq: f })),
    max: 12, unit: 'dB', note: 'On a 15 or 31-band EQ, set the bands in between to match their neighbours.' }
};
const VENUE_EQ_OF = { venue_ceiling: 'amp', venue_wall: 'amp', venue_sonos: 'sonos', venue_pa: 'mixer', venue_party: 'app', venue_dsp: 'geq' };
const VENUE_EQ_TR = {
  amp: { name: 'Mikser amfi', path: 'Ön panel › BASS / TREBLE düğmeleri',
    note: 'Düğmelerin çoğunda −10 … +10 dB yazar. Seninkinde yazı yoksa tam yukarı (saat 12) 0 demektir.' },
  mixer: { name: 'Mikser kanal EQ', path: 'Müzik kanalı › LOW / MID / HIGH',
    note: 'Müziğin çaldığı kanalı ayarla; mikrofon kanallarına dokunma.' },
  sonos: { name: 'Sonos uygulaması', path: 'Ayarlar › (oda) › Ses › EQ › Bas / Tiz',
    note: 'Trueplay varsa önce onu çalıştır, sonra bu değerleri ver.' },
  app: { name: 'Hoparlör uygulaması EQ', path: 'Hoparlör uygulaması › EQ › Bas / Orta / Tiz' },
  geq: { name: 'Grafik EQ / DSP', path: 'EQ sayfası › her bant için bir kaydırıcı',
    note: '15 ya da 31 bantlı EQ\'da aradaki bantları komşularına göre ayarla.' }
};
function venueEqFor(dev) {
  const key = (dev && VENUE_EQ_OF[dev.id]) || 'amp';
  const prof = VENUE_EQ[key];
  const bands = prof.bands.map(b => Object.assign({}, b, { key: b.label }));
  if (getLang() !== 'tr') return Object.assign({}, prof, { base: prof, bands });
  return Object.assign({}, prof, VENUE_EQ_TR[key], {
    base: prof,
    bands: prof.panel ? bands : bands.map(b => Object.assign(b, { label: CAR_BAND_TR[b.label] || b.label }))
  });
}
