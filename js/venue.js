// VibEQ — işletme modu (kafe, restoran, bar): mekân soruları, hedef ses seviyesi, personel kartı.
// Mekân ayarları EQ hedefine eklenir (js/eqfit.js › venueCurvePoints) ve ayar linkiyle birlikte taşınır.

// Konsept: o tür mekânlarda yaygın çalınan müziğin tür karışımı (oranlar; tahmindir, ölçüm değil).
// Tür katmanı hafif olduğu için (en fazla ~2,5 dB) yanlış bir tahminin etkisi küçüktür.
const VENUE_CONCEPTS = {
  cafe: { acoustic: 0.6, pop: 0.4 },
  restaurant: { pop: 0.5, acoustic: 0.5 },
  fine: { acoustic: 0.5, classical: 0.5 },
  lounge: { edm: 0.5, acoustic: 0.3, pop: 0.2 },
  bar: { pop: 0.4, rock: 0.3, edm: 0.3 },
  fast: { pop: 0.7, hiphop: 0.3 }
};
const VENUE_OPTIONS = {
  concept: Object.keys(VENUE_CONCEPTS),
  size: ['s', 'm', 'l'],
  ceil: ['low', 'normal', 'high'],
  surf: ['hard', 'mixed', 'soft'],
  space: ['in', 'out'],
  time: ['breakfast', 'lunch', 'dinner', 'bar']
};
const VENUE_DEFAULT = { concept: 'cafe', size: 'm', ceil: 'normal', surf: 'mixed', space: 'in', time: 'dinner' };
const VENUE_SELECTS = ['size', 'ceil', 'surf', 'space', 'time'];
let venueSettings = Object.assign({}, VENUE_DEFAULT);

// Linkten / son durumdan gelen değerler yalnızca tanımlı seçeneklerden olabilir; geri kalanı varsayılan
function setVenueSettings(v) {
  const next = {};
  Object.keys(VENUE_OPTIONS).forEach(k => {
    next[k] = VENUE_OPTIONS[k].includes(v && v[k]) ? v[k] : VENUE_DEFAULT[k];
  });
  venueSettings = next;
  renderVenue();
}

// İşletme yolunda şarkı yerine konseptin tür karışımı kullanılır (5 referans frekansta dB)
function venueGenreOffsets() {
  const mix = VENUE_CONCEPTS[venueSettings.concept];
  return FREQUENCIES.map((_, i) => Object.keys(mix).reduce((s, k) => s + GENRE_OFFSETS[k].offsets[i] * mix[k], 0));
}
function venueConceptName() { return t('venue.concept.' + venueSettings.concept); }

function renderVenue() {
  $('venueConcepts').innerHTML = VENUE_OPTIONS.concept.map(k => {
    const on = venueSettings.concept === k;
    return `<button type="button" class="venue-concept${on ? ' active' : ''}" role="radio" aria-checked="${on}" data-concept="${k}">
      <b>${escapeHtml(t('venue.concept.' + k))}</b><span>${escapeHtml(t('venue.concept.' + k + '.music'))}</span></button>`;
  }).join('');
  $('venueGrid').innerHTML = VENUE_SELECTS.map(k => `<label class="venue-q"><span>${escapeHtml(t('venue.q.' + k))}</span>
    <select class="text-input" data-venue="${k}">${VENUE_OPTIONS[k].map(o =>
      `<option value="${o}"${venueSettings[k] === o ? ' selected' : ''}>${escapeHtml(t(`venue.${k}.${o}`))}</option>`).join('')}</select></label>`).join('');
  const [lo, hi] = VENUE_LEVEL[venueSettings.time];
  $('venueLevel').innerHTML = $('venueLevelEq').innerHTML = applyBold(t('venue.level', { lo, hi }));
}

// Kartta her ortam için cihazın kendi kontrollerindeki değerler (otomatik öneri; elle düzenleme kartı değiştirmez)
function venueCardRows() {
  const prof = PLATFORMS.hw.prof, bands = PLATFORMS.hw.bands;
  return VENUE_OPTIONS.time.map(time => {
    const { target } = buildTarget(selectedDevice, venueGenreOffsets(), getCalib(), Object.assign({}, venueSettings, { time }));
    return { time, values: fitBandsToTarget(target, bands).map(g => formatHw(hwValue(g, prof), prof)) };
  });
}

// Yazdırılabilir personel kartı: ekranda gizli, yalnızca yazdırırken görünür (css/style.css › @media print)
function printVenueCard() {
  trackEvent('venue-card');
  const prof = PLATFORMS.hw.prof, bands = PLATFORMS.hw.bands;
  const room = [venueConceptName()].concat(['size', 'ceil', 'surf', 'space'].map(k => t(`venue.${k}.${venueSettings[k]}`))).join(' · ');
  const rows = venueCardRows().map(r => {
    const [lo, hi] = VENUE_LEVEL[r.time];
    return `<tr${r.time === venueSettings.time ? ' class="now"' : ''}><th scope="row">${escapeHtml(t('venue.time.' + r.time))}</th>`
      + r.values.map(v => `<td>${escapeHtml(v)}</td>`).join('') + `<td>${lo}–${hi} dBA</td></tr>`;
  }).join('');
  const card = $('venueCard');
  card.innerHTML = `
    <header class="vc-head">
      <div><h1>${escapeHtml(t('venue.card.title'))}</h1>
        <p class="vc-dev">${escapeHtml(deviceName(selectedDevice))} · ${escapeHtml(prof.name)}</p>
        <p class="vc-room">${escapeHtml(room)}</p></div>
      <canvas class="vc-qr" width="240" height="240"></canvas>
    </header>
    <p class="vc-path">${applyBold(t('venue.card.path', { path: prof.path }))}</p>
    <table class="vc-table">
      <thead><tr><th scope="col">${escapeHtml(t('venue.card.time'))}</th>${bands.map(b => `<th scope="col">${escapeHtml(b.label)}</th>`).join('')}<th scope="col">${escapeHtml(t('venue.card.level'))}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <ul class="vc-notes">${['n1', 'n2', 'n3', 'n4'].map(n => `<li>${applyBold(t('venue.card.' + n))}</li>`).join('')}</ul>
    <p class="vc-foot">vibeqaudio.com</p>`;
  drawQr(card.querySelector('.vc-qr').getContext('2d'), 'https://vibeqaudio.com', 0, 0, 240);
  window.print();
}

// Mekân cevabı değişince otomatik profil yeniden hesaplanır (cevaplar profilin parçası)
function setVenueOption(k, v) {
  if (!isKey(VENUE_OPTIONS, k)) return;
  trackEvent('venue-' + k);
  setVenueSettings(Object.assign({}, venueSettings, { [k]: v }));
  recalculateEQ();
  onStateChanged();
}

function bindVenueUi() {
  $('venueGrid').addEventListener('change', (e) => setVenueOption(e.target.dataset.venue, e.target.value));
  $('venueConcepts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-concept]');
    if (b) setVenueOption('concept', b.dataset.concept);
  });
  $('venuePrintBtn').addEventListener('click', printVenueCard);
}
