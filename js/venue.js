// VibEQ — işletme modu (kafe, restoran, bar): mekân soruları, hedef ses seviyesi, personel kartı.
// Mekân ayarları EQ hedefine eklenir (js/eqfit.js › venueCurvePoints) ve link / profille birlikte taşınır.

const VENUE_OPTIONS = {
  size: ['s', 'm', 'l'],
  ceil: ['low', 'normal', 'high'],
  surf: ['hard', 'mixed', 'soft'],
  space: ['in', 'out'],
  time: ['breakfast', 'lunch', 'dinner', 'bar']
};
const VENUE_DEFAULT = { size: 'm', ceil: 'normal', surf: 'mixed', space: 'in', time: 'dinner' };
// Arka plan müziği için hedef ses seviyesi (dBA, müşteri masasında oturarak ölçülür).
// Bar dahil hepsi, çalışanlar için yasal alt eylem değerinin (8 saatte 80 dBA) altında kalır.
const VENUE_LEVEL = { breakfast: [55, 60], lunch: [60, 65], dinner: [58, 63], bar: [70, 78] };
let venueSettings = Object.assign({}, VENUE_DEFAULT);

// Linkten / profilden gelen değerler yalnızca tanımlı seçeneklerden olabilir; geri kalanı varsayılan
function setVenueSettings(v) {
  const next = {};
  Object.keys(VENUE_OPTIONS).forEach(k => {
    next[k] = VENUE_OPTIONS[k].includes(v && v[k]) ? v[k] : VENUE_DEFAULT[k];
  });
  venueSettings = next;
  renderVenue();
}

function renderVenue() {
  $('venueGrid').innerHTML = Object.keys(VENUE_OPTIONS).map(k => `<label class="venue-q"><span>${escapeHtml(t('venue.q.' + k))}</span>
    <select class="text-input" data-venue="${k}">${VENUE_OPTIONS[k].map(o =>
      `<option value="${o}"${venueSettings[k] === o ? ' selected' : ''}>${escapeHtml(t(`venue.${k}.${o}`))}</option>`).join('')}</select></label>`).join('');
  const [lo, hi] = VENUE_LEVEL[venueSettings.time];
  $('venueLevel').innerHTML = applyBold(t('venue.level', { lo, hi }));
}

// Kartta her ortam için cihazın kendi kontrollerindeki değerler (otomatik öneri; elle düzenleme kartı değiştirmez)
function venueCardRows() {
  const prof = PLATFORMS.hw.prof, bands = PLATFORMS.hw.bands;
  return VENUE_OPTIONS.time.map(time => {
    const { target } = buildTarget(selectedDevice, userDnaOffsets, getCalib(), Object.assign({}, venueSettings, { time }));
    return { time, values: fitBandsToTarget(target, bands).map(g => formatHw(hwValue(g, prof), prof)) };
  });
}

// Yazdırılabilir personel kartı: ekranda gizli, yalnızca yazdırırken görünür (css/style.css › @media print)
function printVenueCard() {
  trackEvent('venue-card');
  const prof = PLATFORMS.hw.prof, bands = PLATFORMS.hw.bands;
  const room = ['size', 'ceil', 'surf', 'space'].map(k => t(`venue.${k}.${venueSettings[k]}`)).join(' · ');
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
        <p class="vc-room">${escapeHtml(room)} · ${escapeHtml(dnaLabel())}</p></div>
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

function bindVenueUi() {
  // Mekân cevabı değişince otomatik profil yeniden hesaplanır (cevaplar profilin parçası)
  $('venueGrid').addEventListener('change', (e) => {
    const k = e.target.dataset.venue;
    if (!isKey(VENUE_OPTIONS, k)) return;
    trackEvent('venue-' + k);
    setVenueSettings(Object.assign({}, venueSettings, { [k]: e.target.value }));
    recalculateEQ();
    onStateChanged();
  });
  $('venuePrintBtn').addEventListener('click', printVenueCard);
}
