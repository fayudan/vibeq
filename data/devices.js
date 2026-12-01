// VibeEQ cihaz veritabanı.
// offsets = [60 Hz, 230 Hz, 910 Hz, 3.6 kHz, 14 kHz] için dB düzeltme değerleri.
// (Pozitif = o bölgeyi cihaz zayıf veriyor, EQ'da yükselt. Negatif = cihaz zaten vurguluyor, kıs.)
// Değerler cihazların bilinen karakterine dayalı YAKLAŞIK değerlerdir, ölçüm değildir.
// Katkı vermek için: aşağıdaki listeye d(...) satırı eklemen yeterli.
//   d(id, kategori, marka, model, karakter (TR), karakter (EN), offsets)
// Kategoriler: headphone | car | phone | speaker | laptop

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
d('bmw_hk', 'car', 'BMW', 'Harman Kardon / Standart', 'Net sahne, derin alt bas', 'Clear stage, deep sub-bass', [3.0, -1.0, 0.5, 2.0, 2.5]);
d('merc_burm', 'car', 'Mercedes-Benz', 'Burmester Ses Sistemi', 'Kristal tiz, lüks denge', 'Crystal treble, refined balance', [3.5, 0.0, 0.0, 1.0, 1.5]);
d('audi_bo', 'car', 'Audi', 'Bang & Olufsen / Standart', 'Yüksek detay, keskin tiz', 'High detail, sharp treble', [3.5, -0.5, 0.5, 1.5, 1.5]);
d('vw_beats', 'car', 'Volkswagen / Skoda', 'Beats / Canton / Standart', 'Sıcak mid, yol gürültüsü telafisi', 'Warm mids, road-noise compensation', [4.0, -1.5, 0.5, 2.5, 2.5]);
d('seat_cupra', 'car', 'Seat / Cupra', 'Sennheiser / Beats / Standart', 'Dengeli, hafif parlak', 'Balanced, slightly bright', [3.5, -1.0, 0.5, 2.0, 2.0]);
d('toyota_jbl', 'car', 'Toyota / Honda', 'JBL / Standart Sistem', 'Orta frekans ağırlıklı', 'Mid-frequency heavy', [4.5, -1.0, -0.5, 2.5, 3.0]);
d('lexus_ml', 'car', 'Lexus', 'Mark Levinson / Standart', 'Geniş sahne, düzgün bas', 'Wide stage, smooth bass', [2.5, 0.0, 0.5, 1.0, 1.5]);
d('nissan_mazda', 'car', 'Nissan / Mazda / Suzuki', 'Bose / Standart', 'Dolgun mid, zayıf alt bas', 'Full mids, weak low end', [4.5, -1.0, 0.0, 2.0, 3.0]);
d('renault_fiat', 'car', 'Renault / Fiat / Peugeot', 'Focal / Arkamys / Standart', 'Zayıf sub-bas telafisi', 'Compensates weak sub-bass', [5.0, -1.5, 0.0, 2.5, 3.5]);
d('citroen_opel', 'car', 'Citroën / Opel / Dacia', 'Standart / Bluetooth Radyo', 'Dar bant, bas ve tiz eksik', 'Narrow band, bass and treble lacking', [5.5, -1.0, 0.0, 3.0, 4.0]);
d('volvo_bw', 'car', 'Volvo', 'Bowers & Wilkins', 'Stüdyo kalitesi, geniş dinamik', 'Studio quality, wide dynamics', [2.5, 0.0, 0.5, 1.0, 1.5]);
d('tesla_audio', 'car', 'Tesla', 'Premium Immersive Audio', 'Güçlü sub, çevresel ses', 'Strong sub, immersive', [2.0, -0.5, 0.5, 1.5, 2.0]);
d('togg_meridian', 'car', 'Togg', 'Meridian Ses Sistemi', 'Temiz vokal, dengeli bas', 'Clean vocals, balanced bass', [3.0, 0.0, 0.5, 1.5, 2.0]);
d('ford_bo', 'car', 'Ford / Hyundai / Kia', 'B&O / Bose / Standart', 'Yol sesi için bas+tiz', 'Bass+treble for road noise', [4.0, -1.0, 0.5, 2.0, 2.5]);
d('porsche_jlr', 'car', 'Porsche / Land Rover / Jaguar', 'Burmester / Bose / Meridian', 'Hassas, geniş sahne', 'Refined, wide stage', [2.5, 0.0, 0.5, 1.0, 1.5]);
d('mini_hk', 'car', 'Mini', 'Harman Kardon / Standart', 'Canlı bas, parlak tiz', 'Lively bass, bright treble', [3.0, -0.5, 0.5, 2.0, 2.5]);
d('chinese_ev', 'car', 'MG / BYD / Chery / Geely', 'Standart / Dynaudio', 'Bas yüklü, boğuk orta', 'Bass-heavy, muddy mids', [1.5, -1.5, 0.5, 2.0, 2.5]);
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
  merc_burm: 'Burmester Sound System', audi_bo: 'Bang & Olufsen / Standard', bmw_hk: 'Harman Kardon / Standard',
  vw_beats: 'Beats / Canton / Standard', seat_cupra: 'Sennheiser / Beats / Standard', toyota_jbl: 'JBL / Standard System',
  lexus_ml: 'Mark Levinson / Standard', nissan_mazda: 'Bose / Standard', renault_fiat: 'Focal / Arkamys / Standard',
  citroen_opel: 'Standard / Bluetooth Radio', togg_meridian: 'Meridian Sound System', ford_bo: 'B&O / Bose / Standard',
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
