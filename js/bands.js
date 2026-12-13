// VibEQ — "What does each band do?" rehberi.
// Seçili platformun (ya da arabanın) bantları frekans bölgelerine ayrılır; her bölge için
// "ne duyarsın / fazlaysa / azsa" satırı ve bantların gerçek adlarıyla hızlı çözümler gösterilir.
// Eğrinin altındaki bant adına dokununca o satır vurgulanır (pickedBand app.js'de).

// Bölgeler: [anahtar, üst sınır Hz, merkez Hz]. Merkez, hızlı çözümde bölgeyi temsil edecek
// bandı seçerken kullanılır (ör. Apple'da 32 ve 64 Hz varsa 60 Hz'e en yakını: 64 Hz).
const BAND_ZONES = [
  ['sub', 100, 60], ['bass', 200, 150], ['lowmid', 600, 400], ['mid', 1500, 1000],
  ['presence', 5000, 2500], ['brilliance', 11000, 8000], ['air', Infinity, 14000]
];
// Araba kontrolleri ada göre eşlenir (Tesla'nın ara bantları uygulama bölgelerini kullanır)
const CAR_ZONE_BY_LABEL = { 'Bass': 'carBass', 'Mid': 'carMid', 'Treble': 'carTreble', 'Bass/Mid': 'lowmid', 'Mid/Treble': 'presence' };
const ZONE_CENTER = { sub: 60, bass: 150, lowmid: 400, mid: 1000, presence: 2500, brilliance: 8000, air: 14000, carBass: 100, carMid: 1000, carTreble: 10000 };

const APP_FIXES = [
  { k: 'muddy', act: 'lower', zones: ['bass', 'lowmid'] },
  { k: 'far', act: 'raise', zones: ['mid', 'presence'] },
  { k: 'harsh', act: 'lower', zones: ['presence', 'air'] },
  { k: 'flat', act: 'raiseV', zones: ['sub', 'air'] }
];
// İşletmede kontroller frekansa göre bölgelere ayrılır (BASS 100 Hz → bas, TREBLE 10 kHz → parlaklık)
const VENUE_FIXES = [
  { k: 'boomy', act: 'lower', zones: ['sub', 'bass'] },
  { k: 'harshRoom', act: 'lower', zones: ['presence', 'brilliance', 'air'] },
  { k: 'talk', act: 'lower', zones: ['mid', 'presence'] }
];
const CAR_FIXES = [
  { k: 'road', act: 'raise', zones: ['carBass', 'carTreble'] },
  { k: 'rattle', act: 'lower', zones: ['carBass'] },
  { k: 'farCar', act: 'raise', zones: ['carMid'] }
];

function bandZone(band) {
  if (currentPlatform === 'hw' && !isVenueMode()) return CAR_ZONE_BY_LABEL[band.key || band.label] || 'carMid';
  return BAND_ZONES.find(([, top]) => band.freq < top)[0];
}

// Bölgeyi temsil eden bant: o bölgedeki bantlardan merkeze (log ölçekte) en yakını
function bandForZone(zone) {
  const bands = PLATFORMS[currentPlatform].bands;
  let best = null, bestD = Infinity;
  bands.forEach(b => {
    if (bandZone(b) !== zone) return;
    const dist = Math.abs(Math.log(b.freq / ZONE_CENTER[zone]));
    if (dist < bestD) { bestD = dist; best = b; }
  });
  return best;
}

function renderBandGuide() {
  const table = $('bandTable');
  if (!table) return;
  const hw = currentPlatform === 'hw';
  const car = hw && !isVenueMode();
  const bands = PLATFORMS[currentPlatform].bands;

  $('bandFold').querySelector('summary').textContent = hw ? t('bands.titleCar') : t('bands.title');

  const head = `<div class="band-head"><span>${escapeHtml(hw ? t('bands.col.control') : t('bands.col.band'))}</span><span>${escapeHtml(t('bands.col.hear'))}</span><span>${escapeHtml(t('bands.col.much'))}</span><span>${escapeHtml(t('bands.col.little'))}</span></div>`;
  const rows = bands.map((b, i) => {
    const z = bandZone(b);
    // Arabada bölge adı yerine yaklaşık frekans aralığı daha anlamlı
    const sub = car ? t(`bands.z.${z}.range`) : t(`bands.z.${z}.name`);
    return `<div class="band-row${i === pickedBand ? ' picked' : ''}" id="bandRow${i}">
      <div class="br-band"><b>${escapeHtml(b.label)}</b><span>${escapeHtml(sub)}</span></div>
      <div class="br-cell" data-l="${escapeHtml(t('bands.col.hear'))}">${escapeHtml(t(`bands.z.${z}.hear`))}</div>
      <div class="br-cell" data-l="${escapeHtml(t('bands.col.much'))}">${escapeHtml(t(`bands.z.${z}.much`))}</div>
      <div class="br-cell" data-l="${escapeHtml(t('bands.col.little'))}">${escapeHtml(t(`bands.z.${z}.little`))}</div>
    </div>`;
  }).join('');
  table.innerHTML = head + rows;

  // Hızlı çözümler: bölgeleri o platformun gerçek bant adlarına çevir. Bölgelerden en az
  // birinde bant varsa gösterilir (YouTube'da 100–200 Hz yok: "muddy" yalnızca 230 Hz der)
  const fixes = (car ? CAR_FIXES : hw ? VENUE_FIXES : APP_FIXES).map(f => {
    const labels = [...new Set(f.zones.map(bandForZone).filter(Boolean).map(b => b.label))];
    if (!labels.length) return '';
    return `<div class="fix-card"><b>${escapeHtml(t('bands.fix.' + f.k))}</b><span>→ ${escapeHtml(t('bands.act.' + f.act, { b: labels.join(t('bands.and')) }))}</span></div>`;
  }).join('');
  $('bandFixes').innerHTML = fixes;

  document.querySelectorAll('#eqGrid .eq-freq').forEach(el => {
    el.classList.toggle('picked', Number(el.dataset.band) === pickedBand);
  });
}

function pickBand(i) {
  pickedBand = pickedBand === i ? -1 : i; // aynı banda tekrar dokununca seçimi kaldır
  const fold = $('bandFold');
  if (pickedBand >= 0 && !fold.open) fold.open = true;
  renderBandGuide();
  queueVisuals(); // eğrideki noktayı da vurgula
  if (pickedBand >= 0) {
    const row = $('bandRow' + pickedBand);
    if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}
