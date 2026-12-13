// VibEQ — çekirdek: cihaz listesi, Müzik DNA, EQ motoru, canlı test, A/B.
// Kaydetme (storage.js), paylaşma (share.js) ve içe aktarma (import.js) bu dosyadaki
// captureState() / restoreState() ve yardımcıları kullanır.

// ==========================================
// 0. Yardımcılar
// ==========================================
// Cihaz/tür/hazır ayar eğrilerinin tanımlandığı 5 referans frekans.
// Platform bantlarına (5 / 6 / 10) logaritmik ara değerleme ile dönüştürülür.
const FREQUENCIES = [60, 230, 910, 3600, 14000];

const $ = (id) => document.getElementById(id);

// innerHTML'e giden kullanıcı / API metinleri için kaçış
function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Dışarıdan gelen ad (link, kayıt, arama sonucu, içe aktarma) tek satır ve sınırlı uzunlukta olur.
// Satır sonu kalırsa ad, indirilen Equalizer APO dosyasına yeni bir komut satırı olarak girebilir
// (ör. "Preamp: +30 dB"); kontrol karakterleri boşluğa çevrilir.
function cleanLine(s, max) {
  return String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ').trim().slice(0, max);
}

// Linkten / kayıttan gelen bir adın tablonun kendi öğesi olup olmadığı.
// obj[key] yetmez: "constructor", "toString" gibi her nesnede bulunan yerleşik adlar da dolu döner.
function isKey(obj, key) { return typeof key === 'string' && Object.hasOwn(obj, key); }

function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }
function round05(v) { return Math.round(v * 2) / 2; }
function formatDb(val) {
  const r = round05(val);
  return (r > 0 ? '+' : '') + r + ' dB';
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

// ==========================================
// 1. Durum
// ==========================================
let customDevices = [];            // kullanıcının tanımladığı cihazlar (storage.js kaydeder)
let selectedDevice = DEVICES_DB[0];
let currentCat = 'all';
let selectedSongs = [];            // { id, title, artist, artwork, genreKey }
let dnaState = null;               // { genres: [{key, pct}], total }
let userDnaOffsets = [0, 0, 0, 0, 0]; // Şarkı yok: tür katmanı yok, cihaz düzeltmesi (Harman hedefi) tek başına
let isBypassed = false;
let currentGains = [0, 0, 0, 0, 0];
let currentPlatform = 'spotify';
let activePresetKey = 'auto';      // 'auto' | hazır ayar anahtarı | '' (elle ince ayar)
let lastShift = 0;
let lastIosPreset = '';         // iPhone için önerilen hazır ayar (apply.js gösterir)
let abSlots = { A: null, B: null };
let abActive = null;

// Ölçüme dayalı verisi olan cihazların ofsetlerini güncelle (data/measured.js)
function applyMeasured() {
  let n = 0;
  DEVICES_DB.forEach(dv => {
    const m = MEASURED[dv.id];
    if (m && Array.isArray(m.o) && m.o.length === 5 && m.o.every(Number.isFinite)) {
      dv.offsets = m.o; dv.measured = m.src || 'AutoEq'; n++;
      // 10 noktalı ayrıntılı eğri varsa EQ hesabı onu kullanır (js/eqfit.js)
      if (Array.isArray(m.c) && m.c.length >= 8 && m.c.every(p => Array.isArray(p) && p.every(Number.isFinite))) dv.curve = m.c;
    }
  });
  // Alt bilgideki AutoEq notu yalnızca gerçekten ölçüme dayalı cihaz varsa görünür
  $('autoeqNote').hidden = n === 0;
  $('autoeqSep').hidden = n === 0;
}

function getAllDevices() { return DEVICES_DB.concat(customDevices); }
// Dar ekranda 10 bant sığsın diye birimsiz kısa etiket: 125, 1k, 16k
function shortFreq(f) { return f < 1000 ? String(f) : (f / 1000) + 'k'; }
function deviceName(d) { return `${pick(d, 'brand')} ${pick(d, 'model')}`.trim(); }
function deviceChar(d) { return d.custom ? t('custom.char') : pick(d, 'char'); }
function genreName(key) { return pick(isKey(GENRE_OFFSETS, key) ? GENRE_OFFSETS[key] : GENRE_OFFSETS.pop, 'name'); }

// ==========================================
// 2. Cihaz Listesi Render & Filtreleme
// ==========================================
const deviceListEl = $('deviceList');
const brandSearchEl = $('brandSearch');

function renderDevices() {
  const q = brandSearchEl.value.toLowerCase().trim();
  const filtered = getAllDevices().filter(d => {
    // İşletme yolunda yalnızca işletme sistemleri, kişisel yolda yalnızca kişisel cihazlar
    const venue = isVenueMode();
    const matchCat = (d.cat === 'venue') === venue && (venue || currentCat === 'all' || d.cat === currentCat);
    const hay = `${d.brand} ${d.brandEn || ''} ${d.model} ${d.modelEn || ''} ${d.char || ''} ${d.charEn || ''}`.toLowerCase();
    return matchCat && (!q || hay.includes(q));
  });

  $('deviceCountLabel').textContent = t('dev.count', { n: filtered.length });
  deviceListEl.innerHTML = '';

  if (!filtered.length) {
    const none = document.createElement('div');
    none.className = 'device-none';
    none.textContent = t('dev.none');
    deviceListEl.appendChild(none);
    return;
  }

  filtered.forEach(d => {
    const wrap = document.createElement('div');
    wrap.className = 'device-wrap';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'device-item' + (d.id === selectedDevice.id ? ' active' : '');
    btn.setAttribute('aria-pressed', d.id === selectedDevice.id ? 'true' : 'false');
    const badges = (d.measured ? `<span class="device-badge" title="${escapeHtml(t('measured.tip') + ': ' + d.measured)}">${escapeHtml(t('measured.badge'))}</span>` : '')
      + (d.custom ? `<span class="device-badge custom">${escapeHtml(t('custom.tag'))}</span>` : '');
    btn.innerHTML = `
      <span class="device-brand">${escapeHtml(pick(d, 'brand'))}${badges}</span>
      <span class="device-model">${escapeHtml(pick(d, 'model'))}</span>
      <span class="device-char">${escapeHtml(deviceChar(d))}</span>
    `;
    // Analitik yalnızca kullanıcının kendi seçiminde sayılır (kodun yaptığı seçimlerde değil)
    btn.addEventListener('click', () => { trackEvent('device-' + d.cat); selectDevice(d); });
    wrap.appendChild(btn);

    if (d.custom) {
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'device-remove';
      rm.textContent = '×';
      rm.title = t('custom.remove');
      rm.setAttribute('aria-label', t('custom.remove'));
      rm.addEventListener('click', (e) => { e.stopPropagation(); removeCustomDevice(d.id); });
      wrap.appendChild(rm);
    }
    deviceListEl.appendChild(wrap);
  });
}

function selectDevice(d) {
  selectedDevice = d;
  rememberFlowDevice(d);
  applyHwMode();
  renderDevices();
  recalculateEQ();
  renderCalib();
  onStateChanged();
}

function removeCustomDevice(id) {
  customDevices = customDevices.filter(d => d.id !== id);
  if (selectedDevice.id === id) { selectedDevice = DEVICES_DB[0]; applyHwMode(); }
  saveCustomDevices();
  renderDevices();
  recalculateEQ();
}

// --- Özel cihaz: kullanıcı "şu bölgeyi fazla/az veriyor" der, biz tersini hesaplarız ---
const GENERIC_BY_CAT = { headphone: 'generic_hp', car: 'generic_car', phone: 'generic_phone', speaker: 'generic_bt_spk', laptop: 'generic_laptop' };

function buildCustomDevice(name, cat, bass, mid, treble) {
  const base = (DEVICES_DB.find(x => x.id === GENERIC_BY_CAT[cat]) || DEVICES_DB[0]).offsets;
  const offsets = [
    base[0] - bass,
    base[1] - bass * 0.4 - mid * 0.3,
    base[2] - mid,
    base[3] - treble * 0.8 - mid * 0.2,
    base[4] - treble
  ].map(v => clamp(round05(v), -9, 9));
  const clean = cleanLine(name, 40) || t('custom.defaultName');
  const id = 'custom_' + Math.abs(hashStr(clean + cat + offsets.join(','))).toString(36);
  return { id, cat, brand: '', model: clean, char: '', charEn: '', offsets, custom: true };
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}

// temp: linkten / son durumdan gelen cihaz yalnızca bu oturumda listede durur, kaydedilmez
// (açan kişinin kayıtlı cihazları başkasının linkiyle değişmesin). Profil kaydedilince kalıcı olur.
function addCustomDevice(dev, { select = true, temp = false } = {}) {
  const existing = customDevices.find(x => x.id === dev.id);
  if (existing) { if (!temp) existing.temp = false; }
  else customDevices.push(Object.assign(dev, { temp }));
  saveCustomDevices();
  if (select) selectDevice(existing || dev); else renderDevices();
}

function bindCustomDeviceForm() {
  [['customBass', 'customBassOut'], ['customMid', 'customMidOut'], ['customTreble', 'customTrebleOut']].forEach(([i, o]) => {
    const input = $(i), out = $(o);
    const upd = () => { const v = parseFloat(input.value); out.textContent = (v > 0 ? '+' : '') + v; };
    input.addEventListener('input', upd); upd();
  });
  $('customAddBtn').addEventListener('click', () => {
    const dev = buildCustomDevice(
      $('customName').value, $('customCat').value,
      parseFloat($('customBass').value), parseFloat($('customMid').value), parseFloat($('customTreble').value)
    );
    trackEvent('device-' + dev.cat);
    addCustomDevice(dev);
    $('customName').value = '';
    $('customDevice').open = false;
    toast(t('custom.added'));
  });
}

// ==========================================
// 3. Canlı Şarkı Seçici (Autocomplete) & Müzik DNA
// ==========================================
// ---------- Şarkı arama ----------
// Her kaynak aynı biçimde sonuç döndürür: { title, artist, artwork, artworkLarge, genreKey, preview }.
// Önce Apple iTunes (Türkiye + ABD mağazası); eksik kalırsa Deezer (Cloudflare Worker üzerinden, worker/).

// Tek bir iTunes mağazasında arama. Sonuç dizisini döndürür; yalnızca ağ hatası / zaman aşımında hata fırlatır.
// Apple'ın arama servisi CORS'a izin verir; JSONP gerekmez (JSONP, itunes.apple.com'a sayfada kod çalıştırma izni demekti).
async function searchItunesStore(term, limit, country) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&entity=song&limit=${limit}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    return (data && Array.isArray(data.results)) ? data.results.map(itunesResult) : [];
  } finally {
    clearTimeout(timer);
  }
}

// Aynı şarkı (sanatçı + ad) bir kez; listeler sırayla harmanlanır
function mergeSongResults(lists, limit) {
  const seen = new Set(), out = [];
  const key = r => `${r.artist}|${r.title}`.toLocaleLowerCase('tr');
  for (let i = 0; out.length < limit && lists.some(l => i < l.length); i++) {
    for (const l of lists) {
      const r = l[i];
      if (!r || seen.has(key(r)) || out.length >= limit) continue;
      seen.add(key(r));
      out.push(r);
    }
  }
  return out;
}

// iTunes araması: ülke verilmezse Apple yalnızca ABD kataloğuna bakar ve yalnızca Türkiye
// mağazasındaki şarkılar hiç çıkmaz. Bu yüzden Türkiye ve ABD mağazalarında birlikte aranır
// Sıra arayüz dilinden bağımsız sabittir: aynı arama herkese aynı şarkıyı (ve türü, yani EQ'yu) verir.
// Yalnızca iki mağaza da ulaşılamazsa hata fırlatır.
const ITUNES_STORES = ['tr', 'us'];
async function searchItunes(term, limit) {
  const settled = await Promise.allSettled(ITUNES_STORES.map(c => searchItunesStore(term, limit, c)));
  const lists = settled.filter(r => r.status === 'fulfilled').map(r => r.value);
  if (!lists.length) throw settled[0].reason;
  return mergeSongResults(lists, limit);
}

// Deezer araması (worker/deezer-search.js). Deezer tarayıcıdan doğrudan okunamadığı için
// js/config.js › deezerProxy'deki Worker'a gidilir; adres boşsa Deezer kullanılmaz.
async function searchDeezer(term, limit) {
  const base = ((window.VIBEEQ_CONFIG || {}).deezerProxy || '').replace(/\/+$/, '');
  if (!base) throw new Error('Deezer kapalı');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`${base}/search?q=${encodeURIComponent(term)}&limit=${limit}`,
      { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    return (data && Array.isArray(data.results)) ? data.results.map(deezerResult) : [];
  } finally {
    clearTimeout(timer);
  }
}

// Şarkı araması: önce iTunes; sonuç az kalırsa (ya da iTunes'a ulaşılamazsa) Deezer ile tamamlanır.
// Deezer yalnızca gerektiğinde sorulur (Worker ve Deezer kotası boşa harcanmasın).
// Yalnızca hiçbir kaynağa ulaşılamazsa hata fırlatır.
async function findSongs(term, limit = 6) {
  let apple = null, deezer = null;
  try { apple = await searchItunes(term, limit); } catch (e) { /* aşağıda Deezer denenir */ }
  if (!apple || apple.length < limit) {
    try { deezer = await searchDeezer(term, limit); } catch (e) { /* Deezer kapalı ya da ulaşılamıyor */ }
  }
  if (!apple && !deezer) throw new Error('Network error');
  return mergeSongResults([[...(apple || []), ...(deezer || [])]], limit);
}

// Kaynağın tür adı (iTunes ya da Deezer, İngilizce) + sanatçı adı ipuçları → VibEQ tür anahtarı.
// Sıra önemli: daha özel eşleşmeler önce gelir ("indie pop" rock değil pop, "k-pop" pop).
const GENRE_RULES = [
  ['classical', ['classical', 'klasik', 'soundtrack', 'film', 'score', 'opera', 'instrumental', 'new age', 'ambient']],
  ['edm', ['electronic', 'electronica', 'dance', 'house', 'techno', 'trance', 'dubstep', 'edm', 'drum', 'bass music', 'electro']],
  ['hiphop', ['hip-hop', 'hip hop', 'rap', 'trap', 'drill', 'reggaeton', 'urbano', 'latin urban', 'afrobeats', 'grime']],
  // "Alternative" tek başına rock sayılmaz (Billie Eilish, Coldplay gibi vokal ağırlıklı sanatçılar da bu etiketi taşır)
  ['rock', ['metal', 'hard rock', 'punk', 'grunge', 'rock', 'indie rock', 'emo', 'hardcore']],
  ['acoustic', ['jazz', 'blues', 'acoustic', 'singer/songwriter', 'singer', 'folk', 'country', 'halk', 'türk sanat', 'turkish classical', 'arabesk', 'fantezi', 'bossa', 'lounge', 'easy listening', 'world', 'worldwide']],
  // R&B/Soul vokal odaklıdır: hip-hop'un bas ağırlıklı eğrisi yerine pop/vokal
  ['pop', ['pop', 'k-pop', 'j-pop', 'türkçe pop', 'turkish pop', 'r&b', 'rnb', 'soul', 'alternative', 'latin', 'disco', 'funk']]
];
const ARTIST_HINTS = [
  ['hiphop', ['travis', 'kendrick', 'ezhel', 'motive', 'sagopa', 'ceza', 'uzi', 'lvbel', 'drake', 'eminem', 'cakal', 'çakal', 'blok3', 'semicenk', 'ufo361']],
  ['rock', ['arctic', 'duman', 'mor ve ötesi', 'metallica', 'manga', 'şebnem ferah', 'teoman', 'linkin', 'nirvana', 'ac/dc']],
  ['edm', ['daft punk', 'fred again', 'tiesto', 'tiësto', 'avicii', 'calvin harris', 'david guetta', 'skrillex', 'martin garrix']],
  ['acoustic', ['sezen', 'cem adrian', 'zeki müren', 'müslüm', 'neşet ertaş', 'barış manço', 'norah jones', 'ed sheeran']],
  ['classical', ['ludovico', 'mozart', 'hans zimmer', 'beethoven', 'chopin', 'bach', 'yiruma']]
];
function genreKeyFor(rawGenre, text) {
  const g = (rawGenre || '').toLowerCase();
  const x = (text || '').toLowerCase();
  for (const [key, words] of ARTIST_HINTS) if (words.some(w => x.includes(w))) return key;
  if (g.includes('indie pop') || g.includes('k-pop') || g.includes('j-pop')) return 'pop';
  for (const [key, words] of GENRE_RULES) if (words.some(w => g.includes(w))) return key;
  return 'pop';
}

// Kaynak sonuçlarını ortak biçime çevir
function songResult(title, artist, artwork, artworkLarge, rawGenre, preview) {
  title = cleanLine(title, 120);
  artist = cleanLine(artist, 120);
  return {
    title, artist,
    artwork: isTrustedArtwork(artwork) ? artwork : '',
    artworkLarge: isTrustedArtwork(artworkLarge) ? artworkLarge : '',
    genreKey: genreKeyFor(rawGenre, `${artist} ${title}`),
    preview: typeof preview === 'string' && /^https:\/\//.test(preview) ? preview : ''
  };
}
function itunesResult(x) {
  return songResult(x.trackName, x.artistName, x.artworkUrl60 || x.artworkUrl100, x.artworkUrl100 || x.artworkUrl60, x.primaryGenreName, x.previewUrl);
}
function deezerResult(x) {
  return songResult(x.title, x.artist, x.artwork, x.artworkLarge, x.genre, x.preview);
}

const dnaSongInput = $('dnaSongInput');
const acDropdown = $('acDropdown');
const selectedSongsList = $('selectedSongsList');
let acTimer = null;
let acFirst = null; // Enter ile seçilecek ilk öneri

function closeAc() { acDropdown.classList.remove('open'); acFirst = null; }

dnaSongInput.addEventListener('input', () => {
  const q = dnaSongInput.value.trim();
  clearTimeout(acTimer);
  acFirst = null; // eski önerinin Enter ile yanlışlıkla eklenmesin

  if (q.length < 2) { acDropdown.innerHTML = ''; closeAc(); return; }

  acTimer = setTimeout(async () => {
    acDropdown.classList.add('open');
    acDropdown.innerHTML = `<div class="ac-note">${escapeHtml(t('song.searching'))}</div>`;

    let results;
    try {
      results = await findSongs(q, 6);
    } catch (err) {
      results = null; // ağ yok
    }
    if (dnaSongInput.value.trim() !== q) return; // bu arada başka bir şey yazıldı

    if (!results) {
      renderManualOption(q, t('song.manualOffline', { q }), t('song.offline'));
      return;
    }
    if (!results.length) {
      renderManualOption(q, t('song.manual', { q }), t('song.notFound'));
      return;
    }

    acDropdown.innerHTML = '';
    results.forEach((r, i) => {
      const song = { id: Date.now() + i, title: r.title, artist: r.artist, artwork: r.artwork, genreKey: r.genreKey };
      const pickIt = () => { addSongToDNA(song); dnaSongInput.value = ''; closeAc(); };
      if (!acFirst) acFirst = pickIt;
      const row = document.createElement('div');
      row.className = 'ac-item';
      row.innerHTML = `
        <img src="${escapeHtml(song.artwork)}" alt="">
        <div class="ac-meta">
          <strong>${escapeHtml(song.title)}</strong>
          <span>${escapeHtml(song.artist)}</span>
        </div>
        <span class="ac-genre">${escapeHtml(genreName(song.genreKey))}</span>
      `;
      row.addEventListener('click', pickIt);
      acDropdown.appendChild(row);
    });
  }, 280);
});

dnaSongInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && acFirst) { e.preventDefault(); acFirst(); }
  if (e.key === 'Escape') closeAc();
});

// Katalogda bulunamayan / çevrimdışı durumda "manuel ekle" satırı.
// Metin textContent ile yazılır; tırnak içeren adlar da çalışır.
function renderManualOption(text, label, sub) {
  acDropdown.innerHTML = '';
  const row = document.createElement('div');
  row.className = 'ac-item';
  row.innerHTML = '<div class="ac-meta"><strong></strong><span></span></div><span class="ac-genre"></span>';
  row.querySelector('strong').textContent = label;
  row.querySelector('.ac-meta span').textContent = sub;
  row.querySelector('.ac-genre').textContent = t('song.add');
  const add = () => addManualSong(text);
  acFirst = add;
  row.addEventListener('click', add);
  acDropdown.appendChild(row);
}

// Dışarı tıklayınca dropdown'ı kapat
document.addEventListener('click', (e) => {
  if (!$('autocompleteWrap').contains(e.target)) closeAc();
});

function addManualSong(text) {
  addSongToDNA({
    id: Date.now(),
    title: cleanLine(text, 120),
    artist: '',
    artwork: '',
    genreKey: genreKeyFor('', text)
  });
  dnaSongInput.value = '';
  closeAc();
}

// Şarkı ekler. Eklendiyse true döner.
function addSongToDNA(song, opts = {}) {
  if (selectedSongs.length >= 5) {
    if (!opts.silent) toast(t('song.max'));
    return false;
  }
  if (selectedSongs.some(s => s.title === song.title && s.artist === song.artist)) return false;
  selectedSongs.push(song);
  if (!opts.batch) { renderSelectedSongs(); updateDNAFromSelected(); }
  return true;
}

function removeSong(idx) {
  selectedSongs.splice(idx, 1);
  renderSelectedSongs();
  updateDNAFromSelected();
}

function renderSelectedSongs() {
  queueVisuals();
  $('songCountBadge').textContent = `(${selectedSongs.length}/5)`;
  if (!selectedSongs.length) {
    selectedSongsList.innerHTML = `<div class="empty-songs-hint">${escapeHtml(t('song.empty'))}</div>`;
    return;
  }

  selectedSongsList.innerHTML = '';
  selectedSongs.forEach((s, idx) => {
    const chip = document.createElement('div');
    chip.className = 'selected-song-chip';
    const imgHtml = s.artwork ? `<img src="${escapeHtml(s.artwork)}" alt="">` : '<div class="chip-noimg">#</div>';
    const artist = s.artist || t('song.manualArtist');
    chip.innerHTML = `
      ${imgHtml}
      <div class="selected-song-info">
        <strong>${idx + 1}. ${escapeHtml(s.title)}</strong>
        <span>${escapeHtml(artist)} • ${escapeHtml(genreName(s.genreKey))}</span>
      </div>
      <button class="remove-song-btn" type="button" title="${escapeHtml(t('song.remove'))}" aria-label="${escapeHtml(t('song.remove'))}">×</button>
    `;
    chip.querySelector('.remove-song-btn').addEventListener('click', () => removeSong(idx));
    selectedSongsList.appendChild(chip);
  });
}

const EXAMPLE_SONGS = [
  { title: 'Blinding Lights', artist: 'The Weeknd', genreKey: 'pop' },
  { title: 'FE!N', artist: 'Travis Scott', genreKey: 'hiphop' },
  { title: 'Instant Crush', artist: 'Daft Punk', genreKey: 'edm' },
  { title: 'Do I Wanna Know?', artist: 'Arctic Monkeys', genreKey: 'rock' },
  { title: 'Kuzu Kuzu', artist: 'Tarkan', genreKey: 'pop' }
];

// Örnekler yalnızca boş yerlere eklenir; kullanıcının seçtiği şarkılar silinmez
function fillExampleSongs() {
  if (selectedSongs.length >= 5) { toast(t('song.max')); return; }
  EXAMPLE_SONGS.forEach((x, i) => addSongToDNA({ id: Date.now() + i, artwork: '', ...x }, { batch: true, silent: true }));
  renderSelectedSongs();
  updateDNAFromSelected();
}

function clearSongs() {
  selectedSongs = [];
  renderSelectedSongs();
  updateDNAFromSelected();
}

function dnaLabel() {
  if (!dnaState || !dnaState.genres.length) return t('dna.balanced');
  const top = genreName(dnaState.genres[0].key);
  return dnaState.genres.length > 1 ? t('dna.mixed', { g: top }) : t('dna.single', { g: top });
}

function renderDNA() {
  queueVisuals();
  const dnaResult = $('dnaResult');
  if (!dnaState || !dnaState.genres.length) { dnaResult.classList.remove('visible'); return; }

  $('dnaHeadline').textContent = dnaLabel();
  $('dnaMatchCount').textContent = t('dna.count', { n: dnaState.total });

  $('dnaBars').innerHTML = dnaState.genres.map(g =>
    `<div style="width:${g.pct}%;background:${GENRE_OFFSETS[g.key].color};" title="${escapeHtml(genreName(g.key))} ${g.pct}%"></div>`
  ).join('');

  $('dnaTags').innerHTML = dnaState.genres.map(g => {
    const c = GENRE_OFFSETS[g.key].color;
    return `<span class="dna-tag" style="border-color:${c}55;color:${c};">${escapeHtml(genreName(g.key))} ${g.pct}%</span>`;
  }).join('');

  dnaResult.classList.add('visible');
}

// quiet: durumu kaydetmeden hesapla (restoreState kendi kaydını yapar)
function updateDNAFromSelected({ quiet = false } = {}) {
  if (!selectedSongs.length) {
    dnaState = null;
    userDnaOffsets = [0, 0, 0, 0, 0];
    renderDNA();
    recalculateEQ();
    if (!quiet) onStateChanged();
    return;
  }

  const genreCounts = {};
  Object.keys(GENRE_OFFSETS).forEach(k => { genreCounts[k] = 0; });
  selectedSongs.forEach(s => { genreCounts[s.genreKey]++; });

  const total = selectedSongs.length;
  const weighted = [0, 0, 0, 0, 0];
  const genres = [];

  Object.keys(genreCounts).forEach(k => {
    const count = genreCounts[k];
    if (!count) return;
    const ratio = count / total;
    genres.push({ key: k, pct: Math.round(ratio * 100) });
    GENRE_OFFSETS[k].offsets.forEach((val, idx) => { weighted[idx] += val * ratio; });
  });

  genres.sort((a, b) => b.pct - a.pct);
  userDnaOffsets = weighted;
  dnaState = { genres, total };

  renderDNA();
  recalculateEQ();
  if (!quiet) onStateChanged();
}

// ==========================================
// 4. Web Audio API & Çoklu Platform EQ Motoru
// ==========================================
const PLATFORMS = {
  spotify: {
    name: 'Spotify',
    // Spotify'ın yerleşik ekolayzırı 6 sabit banttır.
    bands: [
      { freq: 60, label: '60 Hz', desc: 'band.sub' },
      { freq: 150, label: '150 Hz', desc: 'band.kick' },
      { freq: 400, label: '400 Hz', desc: 'band.lowmid' },
      { freq: 1000, label: '1 kHz', desc: 'band.vocal' },
      { freq: 2400, label: '2.4 kHz', desc: 'band.clarity' },
      { freq: 15000, label: '15 kHz', desc: 'band.air' }
    ]
  },
  ytmusic: {
    name: 'YouTube Music / Android',
    // YouTube Music'in kendi EQ'su yok; Android'de telefonun sistem ekolayzırını açar.
    bands: [
      { freq: 60, label: '60 Hz', desc: 'band.sub' },
      { freq: 230, label: '230 Hz', desc: 'band.body' },
      { freq: 910, label: '910 Hz', desc: 'band.vox' },
      { freq: 3600, label: '3.6 kHz', desc: 'band.bright' },
      { freq: 14000, label: '14 kHz', desc: 'band.treble' }
    ]
  },
  apple: {
    name: 'Apple Music',
    bands: [
      { freq: 32, label: '32 Hz', desc: 'band.sub2' },
      { freq: 64, label: '64 Hz', desc: 'band.bass' },
      { freq: 125, label: '125 Hz', desc: 'band.upbass' },
      { freq: 250, label: '250 Hz', desc: 'band.lowmid' },
      { freq: 500, label: '500 Hz', desc: 'band.body' },
      { freq: 1000, label: '1 kHz', desc: 'band.mid' },
      { freq: 2000, label: '2 kHz', desc: 'band.presence' },
      { freq: 4000, label: '4 kHz', desc: 'band.clarity' },
      { freq: 8000, label: '8 kHz', desc: 'band.bright' },
      { freq: 16000, label: '16 kHz', desc: 'band.air2' }
    ]
  }
};

function platformName(p) { return p === 'ytmusic' ? t('plat.name.ytmusic') : PLATFORMS[p].name; }

// ---------- Kendi kontrolleri olan cihazlar: araba ve işletme ----------
// Araba ya da işletme ses sistemi seçilince müzik uygulaması sekmeleri gizlenir; EQ cihazın kendi
// kontrollerine göre kurulur (data/devices.js içindeki CAR_EQ / VENUE_EQ): bantlar = cihazın düğmeleri.
let lastAppPlatform = 'spotify';
function isVenueMode() { return !!selectedDevice && selectedDevice.cat === 'venue'; }
function isHwMode() { return !!selectedDevice && (selectedDevice.cat === 'car' || isVenueMode()); }

function syncHwPlatform() {
  const prof = isVenueMode() ? venueEqFor(selectedDevice) : carEqFor(selectedDevice);
  PLATFORMS.hw = { name: prof.name, prof, bands: prof.bands.map(b => ({ freq: b.freq, label: b.label, key: b.key || b.label, desc: '' })) };
}
syncHwPlatform();

function applyHwMode() {
  const hw = isHwMode();
  document.body.classList.toggle('hw-mode', hw);
  document.body.classList.toggle('venue-mode', isVenueMode());
  if (hw) {
    if (currentPlatform !== 'hw') lastAppPlatform = currentPlatform;
    syncHwPlatform();
    setPlatformUI('hw');
  } else if (currentPlatform === 'hw') {
    setPlatformUI(lastAppPlatform || 'spotify');
  }
  buildAudioFilters();
}

// Cihazın kendi ekranında / düğmesinde gösterilecek değer. Kademeli sistemlerde ±10 dB, cihazın tam
// aralığına (doğrulanmadıysa ±5) eşlenir; dB gösteren sistemlerde dB olarak kalır (aralığı biliniyorsa onunla sınırlı).
function hwValue(db, prof) {
  if (prof.unit === 'dB') { const m = prof.max || 12; return clamp(round05(db), -m, m); }
  const max = prof.max || 5;
  return clamp(Math.round((db / 10) * max), -max, max);
}
function formatHw(v, prof) {
  const s = (v > 0 ? '+' : '') + v;
  return prof.unit === 'dB' ? s + ' dB' : s;
}

let audioCtx = null;
const audioEl = new Audio();
audioEl.crossOrigin = 'anonymous';
let sourceNode = null;
let eqFilters = [];
let masterGain = null;
let preampGain = null;
let analyser = null;
let masterVolume = 0.8;
let isMutedMaster = false;

function buildAudioFilters() {
  if (!audioCtx || !sourceNode) return;
  try { sourceNode.disconnect(); } catch (e) {}
  eqFilters.forEach(f => { try { f.disconnect(); } catch (e) {} });

  const bands = PLATFORMS[currentPlatform].bands;
  eqFilters = bands.map((b, idx) => {
    const filter = audioCtx.createBiquadFilter();
    if (idx === 0) filter.type = 'lowshelf';
    else if (idx === bands.length - 1) filter.type = 'highshelf';
    else { filter.type = 'peaking'; filter.Q.value = bands.length === 10 ? 1.4 : 1.1; }
    filter.frequency.value = b.freq;
    filter.gain.value = isBypassed ? 0 : (currentGains[idx] || 0);
    return filter;
  });

  let prev = sourceNode;
  eqFilters.forEach(f => { prev.connect(f); prev = f; });
  prev.connect(preampGain);
  updatePreamp();
}

// Ön kazanç (preamp): en yüksek artı bant kadar sesi kısar, böylece
// EQ yükseltmeleri canlı testte bozulmaya (clipping) yol açmaz.
function updatePreamp() {
  if (!preampGain) return;
  const maxBoost = isBypassed ? 0 : Math.max(0, ...currentGains);
  preampGain.gain.value = Math.pow(10, -maxBoost / 20);
}

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  sourceNode = audioCtx.createMediaElementSource(audioEl);

  masterGain = audioCtx.createGain();
  masterGain.gain.value = isMutedMaster ? 0 : masterVolume;

  preampGain = audioCtx.createGain();
  preampGain.connect(masterGain);

  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 128;

  masterGain.connect(analyser);
  analyser.connect(audioCtx.destination);

  buildAudioFilters();
  drawVisualizer();
}

const volumeSlider = $('volumeSlider');
const volPct = $('volPct');
const volIconBtn = $('volIconBtn');

function applyMasterVolume() {
  const effectiveVol = isMutedMaster ? 0 : masterVolume;
  if (masterGain) masterGain.gain.value = effectiveVol;
  volPct.textContent = Math.round(effectiveVol * 100) + '%';
  volIconBtn.textContent = effectiveVol === 0 ? t('test.mute') : t('test.vol');
}

volumeSlider.addEventListener('input', (e) => {
  masterVolume = parseInt(e.target.value, 10) / 100;
  isMutedMaster = masterVolume === 0;
  applyMasterVolume();
});

function toggleMuteMaster() {
  isMutedMaster = !isMutedMaster;
  if (!isMutedMaster && masterVolume === 0) {
    masterVolume = 0.8;
    volumeSlider.value = 80;
  }
  applyMasterVolume();
}

function syncAudioFilters() {
  if (!eqFilters.length) return;
  eqFilters.forEach((f, idx) => {
    f.gain.value = isBypassed ? 0 : (currentGains[idx] || 0);
  });
  updatePreamp();
}

const EQ_PRESETS = {
  balanced: { gains: [0, 0, 0, 0, 0] },
  bass:     { gains: [8, 4, 0, 1, 1.5] },
  vocal:    { gains: [-2, 1, 5, 4, 1] },
  treble:   { gains: [1, 0, 1, 5, 7] },
  night:    { gains: [-3, 1, 2, -1, -3] }
};

// 5 referans frekanstaki eğriyi platformun bantlarına taşır
// (logaritmik frekans ekseninde doğrusal ara değerleme; uçlarda sabit).

function getIosApplePresetRecommendation(gains5) {
  if (activePresetKey !== 'auto' && EQ_PRESETS[activePresetKey]) {
    return t(`preset.${activePresetKey}.ios`);
  }
  const [sub, lowMid, mid, highMid, high] = gains5;
  if (sub >= 4.5 && high >= 2.5) return t('ios.edmHiphop');
  if (sub >= 4.0) return t('ios.bass');
  if (mid >= 2.5 && highMid >= 2.5) return t('ios.vocal');
  if (high >= 3.5 && lowMid < 0) return t('ios.rock');
  if (sub <= -2.0 && mid >= 1.5) return t('ios.night');
  if (lowMid >= 1.0 && mid >= 1.0) return t('ios.acoustic');
  return t('ios.pop');
}

function renderEqBands() {
  const grid = $('eqGrid');
  const bands = PLATFORMS[currentPlatform].bands;
  grid.classList.toggle('ten-bands', bands.length === 10);
  grid.style.setProperty('--bands', bands.length);
  focusBand = -1; // kaydırıcılar yeniden oluşturulurken odak kaybolur
  pickedBand = -1; // bant düzeni değişti; tablodaki seçim geçersiz
  grid.innerHTML = '';

  bands.forEach((b, i) => {
    const div = document.createElement('div');
    div.className = 'eq-band';
    const desc = t(b.desc);
    div.innerHTML = `
      <div class="eq-db" id="db${i}">0 dB</div>
      <div class="slider-box"><input type="range" id="slider${i}" min="-12" max="12" step="0.5" value="0" aria-label="${escapeHtml(b.label + ' ' + desc)}"></div>
      <button type="button" class="eq-freq" data-band="${i}" aria-label="${escapeHtml(t('bands.what', { b: b.label }))}"><strong><span class="lbl-full">${b.label}</span><span class="lbl-short" aria-hidden="true">${shortFreq(b.freq)}</span></strong><span>${escapeHtml(desc)}</span></button>
    `;
    grid.appendChild(div);

    // Kaydırıcılar görünmez ama klavye/ekran okuyucu için duruyor;
    // sürüklenebilir eğri de aynı setBandGain() yolunu kullanır.
    const slider = div.querySelector(`#slider${i}`);
    slider.addEventListener('input', (e) => setBandGain(i, e.target.value));
    slider.addEventListener('focus', () => { focusBand = i; queueVisuals(); });
    slider.addEventListener('blur', () => { if (focusBand === i) focusBand = -1; queueVisuals(); });
    // Bant adına dokununca "bu bant ne işe yarar" tablosunda o satır açılır (js/bands.js)
    div.querySelector('.eq-freq').addEventListener('click', () => { pickBand(i); });
  });
  queueVisuals();
}

// Elle değiştirilmiş eğriyi uygular; hazır ayar seçimi kalkar (setBandGain ve ince ayar ortak yolu)
function setManualGains(gains) {
  markEdited();
  setActivePresetBtn('');
  activePresetKey = '';
  currentGains = gains.map(v => clamp(round05(Number(v) || 0), -12, 12));
  refreshProfileText();
  updateSlidersUI();
  syncAudioFilters();
  onStateChanged();
}

// Tek bir bandın kazancını elle değiştirir (kaydırıcı, sürükleme ve klavye ortak yolu)
function setBandGain(i, val) {
  if (i < 0 || i >= currentGains.length) return;
  const g = currentGains.slice();
  g[i] = val;
  setManualGains(g);
}

// ==========================================
// 4b. Sürüklenebilir EQ eğrisi + canlı paylaşım kartı
// ==========================================
const EQ_RANGE = 12;
const CURVE_PAD = 30;
const eqCurveEl = $('eqCurve');
let dragBand = -1;
let focusBand = -1;
let pickedBand = -1; // bant rehberinde seçili bant (js/bands.js)

// Noktalardan yumuşak (Catmull-Rom → Bezier) SVG yol tanımı.
// share.js'deki PNG kartı da aynı tanımı Path2D ile çizer.
function smoothPathD(pts) {
  if (!pts.length) return '';
  const f = (n) => Math.round(n * 10) / 10;
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

// Bantları eşit aralıklı sütunların ortasına yerleştirir (eqGrid sütunlarıyla hizalı).
function curvePoints(gains, x0, w, top, bottom, range = EQ_RANGE) {
  const n = gains.length || 1, mid = (top + bottom) / 2, half = (bottom - top) / 2;
  return gains.map((g, i) => ({
    x: x0 + w * (i + 0.5) / n,
    y: mid - (clamp(g || 0, -range, range) / range) * half
  }));
}

// Uçlara yatay uzantı ekleyerek eğri yolunu döndürür
function curveLineD(pts, x0, x1) {
  if (!pts.length) return '';
  return smoothPathD([{ x: x0, y: pts[0].y }, ...pts, { x: x1, y: pts[pts.length - 1].y }]);
}

function renderEqCurve() {
  const svg = eqCurveEl;
  if (!svg) return;
  const w = Math.max(200, svg.clientWidth || 600), h = Math.max(160, svg.clientHeight || 260);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const top = CURVE_PAD, bottom = h - CURVE_PAD, mid = h / 2;
  const pts = curvePoints(currentGains, 0, w, top, bottom);
  const d = curveLineD(pts, 0, w);
  const lines = [top, mid, bottom].map(y => `<line x1="0" x2="${w}" y1="${y}" y2="${y}"/>`).join('');
  const r = Math.max(6, Math.min(11, w / (pts.length || 1) / 3.2));
  const dots = pts.map((p, i) => {
    const cls = 'eq-handle' + (i === dragBand ? ' drag' : '') + (i === focusBand || i === pickedBand ? ' focus' : '');
    return `<circle class="${cls}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r.toFixed(1)}"/>`;
  }).join('');
  svg.classList.toggle('bypassed', isBypassed);
  svg.classList.toggle('dragging', dragBand >= 0);
  svg.innerHTML = `<g class="eq-gridlines">${lines}</g>`
    + `<text class="eq-axis" x="12" y="${top - 10}">+12</text>`
    + `<text class="eq-axis" x="12" y="${bottom + 20}">−12</text>`
    + `<path class="eq-line" d="${d}"/>${dots}`;
}

function curveBandAt(e) {
  const r = eqCurveEl.getBoundingClientRect();
  const n = currentGains.length;
  return clamp(Math.floor(((e.clientX - r.left) / r.width) * n), 0, n - 1);
}

function curveGainAt(e) {
  const r = eqCurveEl.getBoundingClientRect();
  const half = (r.height - CURVE_PAD * 2) / 2;
  const y = e.clientY - r.top;
  return clamp(round05(((r.height / 2 - y) / half) * EQ_RANGE), -EQ_RANGE, EQ_RANGE);
}

function bindEqCurve() {
  if (!eqCurveEl) return;
  eqCurveEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragBand = curveBandAt(e);
    try { eqCurveEl.setPointerCapture(e.pointerId); } catch (err) {}
    setBandGain(dragBand, curveGainAt(e));
  });
  eqCurveEl.addEventListener('pointermove', (e) => {
    if (dragBand < 0) return;
    const v = curveGainAt(e);
    if (v !== currentGains[dragBand]) setBandGain(dragBand, v);
  });
  const end = () => { if (dragBand < 0) return; dragBand = -1; queueVisuals(); };
  eqCurveEl.addEventListener('pointerup', end);
  eqCurveEl.addEventListener('pointercancel', end);
  eqCurveEl.addEventListener('lostpointercapture', end);
  window.addEventListener('resize', queueVisuals);
}

// Paylaşım kartı ve canlı kart için alt bilgi adresi
function shareHost() {
  return location.protocol === 'file:' ? 'VibEQ' : (location.host + location.pathname).replace(/\/$/, '');
}

// Sağdaki canlı kart: mevcut durumun küçük bir kopyası
function renderLiveCard() {
  // Marka küçük üst satırda, model başlıkta: uzun adlar başlığı kötü kırmasın
  $('lcBrand').textContent = pick(selectedDevice, 'brand');
  $('lcDevice').textContent = pick(selectedDevice, 'model');
  $('lcDna').textContent = dnaLabel();
  const genres = dnaState ? dnaState.genres : [];
  $('lcBars').innerHTML = genres.map(g =>
    `<span style="width:${g.pct}%;background:${GENRE_OFFSETS[g.key].color}"></span>`).join('');
  $('lcTags').innerHTML = genres.map(g =>
    `<span><i style="background:${GENRE_OFFSETS[g.key].color}"></i>${escapeHtml(genreName(g.key))} ${g.pct}%</span>`).join('');

  const svg = $('lcCurve');
  const W = 300, top = 14, bottom = 96;
  const pts = curvePoints(currentGains, 0, W, top, bottom);
  svg.innerHTML = `<line class="lc-zero" x1="0" x2="${W}" y1="55" y2="55"/>`
    + `<path class="lc-line" d="${curveLineD(pts, 0, W)}"/>`
    + pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4"/>`).join('');
  svg.classList.toggle('bypassed', isBypassed);
  $('lcPlatform').textContent = platformName(currentPlatform);

  const list = $('lcSongs');
  if (!selectedSongs.length) {
    list.innerHTML = `<li class="lc-empty">${escapeHtml(t('card.noSongs'))}</li>`;
  } else {
    list.innerHTML = selectedSongs.slice(0, 5).map(s =>
      `<li>${escapeHtml(s.artist ? `${s.title}, ${s.artist}` : s.title)}</li>`).join('');
  }
  $('lcFoot').textContent = shareHost();
}

let visualsQueued = false;
function queueVisuals() {
  if (visualsQueued) return;
  visualsQueued = true;
  requestAnimationFrame(() => {
    visualsQueued = false;
    renderEqCurve();
    renderLiveCard();
    renderMatch();
    renderWizard();
    renderApplyGuide();
    renderBandGuide();
  });
}

// Elle bir değişiklik yapıldığında A/B vurgusunu ve başlık geçersiz kılmayı temizle
function markEdited() {
  abActive = null;
  updateAbUi();
}

function setPlatformUI(plat) {
  currentPlatform = plat;
  document.querySelectorAll('#platformTabs .platform-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.platform === plat);
  });
  $('recipeHeading').textContent = t('recipe.heading', { p: platformName(plat) });
  renderEqBands();
}

function selectPlatform(plat) {
  setPlatformUI(plat);
  if (activePresetKey && activePresetKey !== 'auto') {
    applyEqPreset(activePresetKey);
  } else {
    recalculateEQ();
  }
  buildAudioFilters();
  onStateChanged();
}

function setActivePresetBtn(key) {
  document.querySelectorAll('#eqPresets .eq-preset-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.preset === key);
  });
}

function applyEqPreset(key) {
  markEdited();
  activePresetKey = key;
  setActivePresetBtn(key);
  if (key === 'auto') { recalculateEQ(); return; }
  const p = EQ_PRESETS[key];
  if (!p) return;

  const base5 = [...p.gains];
  currentGains = fitBandsToTarget(target5(base5), PLATFORMS[currentPlatform].bands);
  refreshProfileText();
  updateSlidersUI(base5);
  syncAudioFilters();
  onStateChanged();
}

function recalculateEQ() {
  markEdited();
  activePresetKey = 'auto';
  setActivePresetBtn('auto');
  // Hedef eğri = cihaz düzeltmesi + (hafifletilmiş) tür zevki + kulakla ince ayar.
  // Ortalaması artıdaysa aşağı kaydırılır: biçim aynı kalır, ses seviyesi yükselmez.
  // Kaydırıcılar, bantların örtüşmesi hesaba katılarak hedefe en yakın duyulan eğriyi
  // verecek şekilde hesaplanır (js/eqfit.js).
  // İşletme yolunda şarkı yerine mekân konseptinin tipik müziği; oda ve saat de hesaba girer
  const venue = isVenueMode();
  const { target, shift, raw5 } = buildTarget(selectedDevice, venue ? venueGenreOffsets() : userDnaOffsets, getCalib(), venue ? venueSettings : null);
  lastShift = shift;
  currentGains = fitBandsToTarget(target, PLATFORMS[currentPlatform].bands);
  refreshProfileText();
  // iOS hazır ayar önerisi eğrinin biçimine bakar; kaydırılmamış değerle hesaplanır
  updateSlidersUI(raw5);
  syncAudioFilters();
}

// Başlık ve not metnini mevcut duruma göre (ve seçili dile göre) yeniden yazar
function refreshProfileText() {
  const dev = deviceName(selectedDevice);
  let title, note;
  if (activePresetKey === 'auto') {
    title = `${dev} + ${isVenueMode() ? venueConceptName() : dnaLabel()}`;
    note = t('eq.noteAuto', { c: deviceChar(selectedDevice) });
    if (lastShift >= 0.5) note += t('eq.noteShift', { n: round05(lastShift) });
    if (isVenueMode()) note += t('eq.noteVenue');
    note += selectedDevice.measured ? t('eq.noteMeasured', { src: selectedDevice.measured }) : t('eq.noteEstimated');
  } else if (activePresetKey) {
    title = `${dev} — ${t(`preset.${activePresetKey}.label`)}`;
    note = t(`preset.${activePresetKey}.note`);
  } else {
    title = t('eq.custom', { dev });
    note = t('eq.note');
  }
  if (abActive) title = `${abActive}: ${title}`;
  $('profileTitle').textContent = title;
  $('profileNote').textContent = note;
  queueVisuals();
}

function updateSlidersUI(base5ForIos) {
  const bands = PLATFORMS[currentPlatform].bands;
  const parts = [];
  currentGains.forEach((val, i) => {
    const slider = $(`slider${i}`);
    const badge = $(`db${i}`);
    if (!slider || !badge) return;
    slider.value = val;
    badge.textContent = formatDb(val);
    badge.classList.remove('neg', 'zero');
    if (val < 0) badge.classList.add('neg');
    else if (val === 0) badge.classList.add('zero');
    if (currentPlatform === 'hw') {
      const prof = PLATFORMS.hw.prof;
      parts.push(`${bands[i].label}: ${formatHw(hwValue(val, prof), prof)}`);
    } else {
      parts.push(`${bands[i].label.replace(' ', '')}: ${formatDb(val)}`);
    }
  });
  $('recipeText').textContent = parts.join('  |  ');

  const iosHintEl = $('iosPresetHint');
  if (currentPlatform === 'apple') {
    const ref5 = base5ForIos || [currentGains[1] || 0, currentGains[3] || 0, currentGains[5] || 0, currentGains[7] || 0, currentGains[9] || 0];
    iosHintEl.style.display = 'block';
    lastIosPreset = getIosApplePresetRecommendation(ref5);
    iosHintEl.textContent = t('recipe.ios', { x: lastIosPreset });
  } else {
    iosHintEl.style.display = 'none';
  }
  queueVisuals();
}

function renderBypassBtn() {
  const btn = $('bypassBtn');
  btn.classList.toggle('bypassed', isBypassed);
  btn.textContent = isBypassed ? t('eq.off') : t('eq.on');
  btn.setAttribute('aria-pressed', isBypassed ? 'true' : 'false');
  queueVisuals();
}

function toggleBypass() {
  isBypassed = !isBypassed;
  renderBypassBtn();
  syncAudioFilters();
}

function copyRecipe() {
  trackEvent('copy-values');
  const title = $('profileTitle').textContent;
  const heading = $('recipeHeading').textContent;
  const values = $('recipeText').textContent;
  const iosHint = $('iosPresetHint');
  let text = `${title}\n${heading}: ${values}`;
  if (iosHint && iosHint.style.display !== 'none') text += `\n${iosHint.textContent}`;
  copyText(text).then((ok) => {
    if (!ok) return;
    const btn = $('copyBtn');
    btn.textContent = t('recipe.copied');
    setTimeout(() => { btn.textContent = t('recipe.copy'); }, 1800);
  });
}

// Pano: modern API → olmazsa eski yöntem → o da olmazsa metni elle kopyalamak için göster.
// Asla hata fırlatmaz: kopyalandıysa true, kullanıcıya elle kopyalatıldıysa false döner.
// (Instagram / TikTok gibi uygulama içi tarayıcılar panoya yazmayı sık sık reddeder.)
function copyText(text) {
  const legacy = () => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  };
  const manual = () => {
    try { window.prompt(t('copy.manual'), text); } catch (e) {}
    return false;
  };
  const viaApi = (navigator.clipboard && window.isSecureContext)
    ? navigator.clipboard.writeText(text).then(() => true, () => false)
    : Promise.resolve(false);
  return viaApi.then(ok => ok || legacy() || manual());
}

// ==========================================
// 5. A/B Karşılaştırma
// ==========================================
function currentShortLabel() {
  const p = activePresetKey === 'auto' ? t('preset.auto')
    : activePresetKey ? t(`preset.${activePresetKey}`) : t('custom.tag');
  return `${platformName(currentPlatform).split(' / ')[0]} · ${p}`;
}

function saveAbSlot(slot) {
  abSlots[slot] = {
    platform: currentPlatform,
    gains: [...currentGains],
    preset: activePresetKey,
    short: currentShortLabel()
  };
  abActive = slot;
  updateAbUi();
  toast(t('ab.savedTo', { s: slot }));
}

function applyAbSlot(slot) {
  const s = abSlots[slot];
  if (!s) { if (!abSlots.A || !abSlots.B) toast(t('ab.needBoth')); return; }
  // Cihaz kontrolleri ile müzik uygulaması arasında, ayrıca cihazdan cihaza (2, 3 ya da 5 kontrol) bant düzeni farklı; karışmasın
  if ((s.platform === 'hw') !== isHwMode() || s.gains.length !== PLATFORMS[s.platform].bands.length) {
    toast(t('ab.modeMismatch')); return;
  }
  if (s.platform !== currentPlatform) { setPlatformUI(s.platform); buildAudioFilters(); }
  activePresetKey = s.preset;
  setActivePresetBtn(s.preset);
  currentGains = [...s.gains];
  abActive = slot;
  refreshProfileText();
  updateSlidersUI();
  syncAudioFilters();
  updateAbUi();
}

function updateAbUi() {
  ['A', 'B'].forEach(slot => {
    const btn = $('abSlot' + slot);
    if (!btn) return;
    btn.classList.toggle('active', abActive === slot);
    btn.classList.toggle('filled', !!abSlots[slot]);
    btn.setAttribute('aria-pressed', abActive === slot ? 'true' : 'false');
    $('abLabel' + slot).textContent = abSlots[slot] ? abSlots[slot].short : t('ab.empty');
  });
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
  // Yalnızca A/B'nin anlamlı olduğu adımlarda ve açık pencere yokken (yoksa her "a" tuşu uyarı gösterir)
  if (!['eq', 'listen'].includes(document.body.dataset.screen) || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  if (k === 'a' || k === 'b') applyAbSlot(k.toUpperCase());
});

// ==========================================
// 6. Canlı Test (Arama)
// ==========================================
const searchInput = $('searchInput');
const searchResults = $('searchResults');
const playBtn = $('playBtn');
const trackTitleEl = $('trackTitle');
const trackStatusEl = $('trackStatus');

let trackInfo = { kind: 'none', raw: '', preview: false };
let statusKey = 'test.hint';

function renderTrackTexts() {
  let title;
  if (trackInfo.kind === 'none') title = t('test.none');
  else title = trackInfo.raw + (trackInfo.preview ? ' ' + t('test.preview') : '');
  trackTitleEl.textContent = title;
  trackStatusEl.textContent = t(statusKey);
}

function setStatus(key) { statusKey = key; trackStatusEl.textContent = t(key); }

searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') searchSongs(); });

async function searchSongs() {
  const q = searchInput.value.trim();
  if (!q) return;
  searchResults.style.display = 'grid';
  searchResults.innerHTML = `<div class="result-note">${escapeHtml(t('test.searching'))}</div>`;
  let results;
  try {
    results = await findSongs(q, 6);
  } catch (err) {
    results = null; // ağ yok
  }
  if (searchInput.value.trim() !== q) return; // bu arada başka bir arama yazıldı

  if (!results) {
    searchResults.innerHTML = `<div class="result-note error">${escapeHtml(t('test.connErr'))}</div>`;
    return;
  }
  // Yalnızca önizlemesi olan sonuçlar çalınabilir
  const playable = results.filter(r => r.preview);
  if (!playable.length) {
    searchResults.innerHTML = `<div class="result-note">${escapeHtml(t('test.noResult'))}</div>`;
    return;
  }
  searchResults.innerHTML = '';
  playable.forEach(r => {
    const div = document.createElement('div');
    div.className = 'search-item';
    div.tabIndex = 0;
    div.innerHTML = `<img src="${escapeHtml(r.artworkLarge)}" alt=""><div class="search-meta"><strong>${escapeHtml(r.title)}</strong><span>${escapeHtml(r.artist)}</span></div>`;
    const go = () => loadTrackUrl(r.preview, `${r.artist} - ${r.title}`, true);
    div.addEventListener('click', go);
    div.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    searchResults.appendChild(div);
  });
}

function loadTrackUrl(url, title, isPreview) {
  initAudio();
  audioEl.src = url;
  trackInfo = { kind: 'track', raw: title, preview: !!isPreview };
  statusKey = 'test.loading';
  renderTrackTexts();
  playBtn.disabled = false;
  audioEl.load();
  playAudio();
}

playBtn.addEventListener('click', () => {
  if (!audioCtx) initAudio();
  // audioEl.paused, play()/pause() çağrıldığı anda güncellenir; art arda tıklamada da doğru karar verir
  if (audioEl.paused) playAudio(); else pauseAudio();
});

// Çalma durumu ses öğesinin kendi olaylarından okunur; böylece eski bir play() sonucu durumu bozamaz.
function playAudio() {
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  // AbortError: araya yeni parça ya da duraklatma girdi, hata değil
  audioEl.play().catch(e => { if (e.name !== 'AbortError') setStatus('test.failed'); });
}

function pauseAudio() { audioEl.pause(); }

function setPlayingUi(playing, statusKeyName) {
  playBtn.textContent = playing ? '❚❚' : '▶';
  setStatus(statusKeyName);
}
audioEl.addEventListener('playing', () => setPlayingUi(true, 'test.playing'));
audioEl.addEventListener('pause', () => { if (!audioEl.ended) setPlayingUi(false, 'test.paused'); });
audioEl.addEventListener('ended', () => setPlayingUi(false, 'test.ended'));

const canvas = $('visualizer'), canvasCtx = canvas.getContext('2d');
function drawVisualizer() {
  requestAnimationFrame(drawVisualizer);
  // Tuval yalnızca Dinle adımında görünür; başka adımlarda her karede boşuna çizilmesin
  if (!analyser || document.body.dataset.screen !== 'listen') return;
  const len = analyser.frequencyBinCount, data = new Uint8Array(len);
  analyser.getByteFrequencyData(data);
  // Boyut yalnızca değiştiğinde ayarlanır (her karede ayarlamak tuvali sıfırlar ve yavaştır)
  const w = Math.round(canvas.clientWidth * window.devicePixelRatio);
  const hgt = Math.round(canvas.clientHeight * window.devicePixelRatio);
  if (canvas.width !== w || canvas.height !== hgt) { canvas.width = w; canvas.height = hgt; }
  canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
  const barW = (canvas.width / len) * 1.8;
  canvasCtx.fillStyle = '#E8FF5A';
  let x = 0;
  for (let i = 0; i < len; i++) {
    const h = (data[i] / 255) * canvas.height;
    canvasCtx.fillRect(x, canvas.height - h, Math.max(2, barW - 2), h);
    x += barW;
  }
}

// ==========================================
// 7. Durum yakalama / geri yükleme (kaydet, paylaş, geri yükle için ortak)
// ==========================================
function captureState() {
  const st = {
    v: 1,
    d: selectedDevice.custom
      ? { n: selectedDevice.model, k: selectedDevice.cat, o: selectedDevice.offsets }
      : { i: selectedDevice.id },
    s: selectedSongs.map(s => ({ t: s.title, a: s.artist, g: s.genreKey, w: s.artwork || '' })),
    p: currentPlatform,
    k: activePresetKey
  };
  if (activePresetKey === '') st.g = [...currentGains];
  // Kulakla ince ayar: link/profil açıldığında aynı EQ çıksın
  const c = calibToArr();
  if (c) st.c = c;
  if (isVenueMode()) st.v = Object.assign({}, venueSettings);
  return st;
}

// Kapak resmi yalnızca arama kaynaklarının resim sunucularından olabilir (Apple, Deezer);
// yoksa link / kayıt hazırlayan kişi kendi sunucusuna istek attırıp açanın IP'sini görebilirdi.
function isTrustedArtwork(u) {
  return typeof u === 'string' && u.length < 500
    && /^https:\/\/(?:[a-z0-9-]+\.mzstatic\.com|cdn-images\.dzcdn\.net)\//i.test(u);
}

// source: 'link' (paylaşım linki), 'own' (son durum), boş = kayıtlı profil
function restoreState(st, source) {
  if (!st || typeof st !== 'object') return false;

  // Cihaz
  if (st.d && st.d.i) {
    const dev = DEVICES_DB.find(x => x.id === st.d.i) || customDevices.find(x => x.id === st.d.i);
    if (dev) selectedDevice = dev;
  } else if (st.d && Array.isArray(st.d.o) && st.d.o.length === 5) {
    const cat = isKey(GENERIC_BY_CAT, st.d.k) ? st.d.k : 'headphone';
    const offsets = st.d.o.map(v => clamp(round05(Number(v) || 0), -9, 9));
    const name = cleanLine(st.d.n, 40) || t('custom.defaultName');
    const id = 'custom_' + Math.abs(hashStr(name + cat + offsets.join(','))).toString(36);
    const dev = { id, cat, brand: '', model: name, char: '', charEn: '', offsets, custom: true };
    addCustomDevice(dev, { select: false, temp: !!source });
    selectedDevice = customDevices.find(x => x.id === id) || dev;
  }
  applyHwMode();

  // Kulakla ince ayar (v1 linklerinde yoksa: profil/linkte "ayar yok" demektir).
  // Link: yalnızca bu oturumda görünür, açan kişinin kayıtlı ince ayarı silinmez / ezilmez.
  // Son durum: ince ayar zaten kendi kaydında duruyor, dokunulmaz.
  // Mekân ayarları (yalnızca geçerli seçenekler; eksikler varsayılan)
  if (st.v && typeof st.v === 'object') setVenueSettings(st.v);

  if (source !== 'own') setCalibFor(selectedDevice && selectedDevice.id, Array.isArray(st.c) ? st.c : null, source === 'link');

  // Şarkılar (en fazla 5, türler doğrulanır)
  if (Array.isArray(st.s)) {
    selectedSongs = st.s.slice(0, 5)
      .filter(s => s && typeof s.t === 'string' && cleanLine(s.t, 120) && isKey(GENRE_OFFSETS, s.g))
      .map((s, i) => ({ id: Date.now() + i, title: cleanLine(s.t, 120), artist: cleanLine(s.a, 120), artwork: isTrustedArtwork(s.w) ? s.w : '', genreKey: s.g }));
  }
  renderSelectedSongs();

  // DNA'yı güncelle (EQ'yu da hesaplar)
  updateDNAFromSelected({ quiet: true });

  // Platform + ayar
  let plat = isKey(PLATFORMS, st.p) ? st.p : currentPlatform;
  if (isHwMode()) plat = 'hw';
  else if (plat === 'hw') plat = lastAppPlatform || 'spotify';
  setPlatformUI(plat);
  if (st.k === '' && Array.isArray(st.g) && st.g.length === PLATFORMS[plat].bands.length) {
    markEdited();
    activePresetKey = '';
    setActivePresetBtn('');
    currentGains = st.g.map(v => clamp(round05(Number(v) || 0), -12, 12));
    refreshProfileText();
    updateSlidersUI();
    syncAudioFilters();
  } else if (isKey(EQ_PRESETS, st.k)) {
    applyEqPreset(st.k);
  } else {
    recalculateEQ();
  }
  buildAudioFilters();
  renderDevices();
  return true;
}

// ==========================================
// 8. Dil değişimi ve başlatma
// ==========================================
function renderAll() {
  renderDevices();
  renderEqBands();
  $('recipeHeading').textContent = t('recipe.heading', { p: platformName(currentPlatform) });
  refreshProfileText();
  updateSlidersUI();
  renderSelectedSongs();
  renderDNA();
  renderBypassBtn();
  renderTrackTexts();
  applyMasterVolume();
  updateAbUi();
  const lb = $('langBtn');
  if (lb) lb.textContent = t('lang.switch');
  renderProfiles();
  renderCalib();
  renderVenue();
  // Dil değişince diğer modüllerin metinlerini de yenile
  renderBandGuide();
  renderApplyGuide();
  renderShop();
  renderWizard();
  renderProfileScreen();
  document.querySelectorAll('[data-steps]').forEach(ol => { ol.innerHTML = applySteps('apply.' + ol.dataset.steps); });
}

window.onLangChange = () => { syncHwPlatform(); renderAll(); };

function bindEvents() {
  bindCalib();
  const lb = $('langBtn');
  if (lb) {
    lb.textContent = t('lang.switch');
    lb.addEventListener('click', () => {
      setLang(getLang() === 'tr' ? 'en' : 'tr');
      trackEvent('lang-' + getLang());
    });
  }

  document.querySelectorAll('#catTabs .cat-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#catTabs .cat-tab').forEach(x => x.classList.remove('active'));
      tab.classList.add('active');
      currentCat = tab.dataset.cat;
      renderDevices();
    });
  });
  brandSearchEl.addEventListener('input', renderDevices);

  $('exampleBtn').addEventListener('click', fillExampleSongs);
  $('clearSongsBtn').addEventListener('click', clearSongs);

  $('bypassBtn').addEventListener('click', toggleBypass);
  $('copyBtn').addEventListener('click', copyRecipe);

  document.querySelectorAll('#platformTabs .platform-btn').forEach(b => {
    b.addEventListener('click', () => selectPlatform(b.dataset.platform));
  });
  document.querySelectorAll('#eqPresets .eq-preset-btn').forEach(b => {
    b.addEventListener('click', () => applyEqPreset(b.dataset.preset));
  });

  $('searchBtn').addEventListener('click', searchSongs);
  volIconBtn.addEventListener('click', toggleMuteMaster);

  $('abSlotA').addEventListener('click', () => (abSlots.A ? applyAbSlot('A') : saveAbSlot('A')));
  $('abSlotB').addEventListener('click', () => (abSlots.B ? applyAbSlot('B') : saveAbSlot('B')));
  $('abSaveA').addEventListener('click', () => saveAbSlot('A'));
  $('abSaveB').addEventListener('click', () => saveAbSlot('B'));


  bindCustomDeviceForm();
  bindEqCurve();
}

function initApp() {
  applyMeasured();
  applyI18n();
  bindEvents();
  setPlatformUI(currentPlatform);
  renderDevices();
  renderSelectedSongs();
  recalculateEQ();
  renderAll();
}
