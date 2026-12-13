// VibEQ — kulakla ince ayar (kişisel kalibrasyon).
// Aynı cihaz farklı kulaklarda farklı duyulur. Kullanıcı EQ'lu dinlerken "bas az / tam / fazla"
// gibi 3 soruya cevap verir; cevaplar hedef eğriye küçük bir düzeltme olarak eklenir
// (js/eqfit.js › calibCurvePoints). Cevaplar cihaz başına yalnızca bu tarayıcıda saklanır.
const CALIB_KEY = 'vibeeq.calib';
const CALIB_ROWS = ['bass', 'mid', 'treble'];
// Adım aralıkları (bir adım ≈ 1,5 dB; js/eqfit.js › calibCurvePoints). Harman tercih araştırmasında
// dinleyicilerin bir kısmı hedeften 4–6 dB fazla bas, bir kısmı daha az bas ve biraz fazla tiz istiyor:
// bas −3…+6 dB, tiz −4,5…+3 dB, vokal ±3 dB.
const CALIB_RANGE = { bass: [-2, 4], mid: [-2, 2], treble: [-3, 2] };
// Hızlı başlangıç: Harman araştırmasındaki üç dinleyici grubu (çoğunluk hedefi, fazla bas, az bas + net tiz)
const CALIB_PRESETS = { harman: {}, bassy: { bass: 3 }, light: { bass: -2, treble: 1 } };
function clampCalib(row, v) { return clamp(Math.round(Number(v) || 0), CALIB_RANGE[row][0], CALIB_RANGE[row][1]); }
function loadCalibStore() {
  try { return JSON.parse(localStorage.getItem(CALIB_KEY) || '{}') || {}; } catch (e) { return {}; }
}
let calibStore = loadCalibStore();

// Paylaşım linkiyle gelen ince ayar, açan kişinin kayıtlı ayarlarının üzerine yazılmaz:
// kullanıcı ince ayara kendisi dokunana (ya da kendi profilini yükleyene) kadar değişiklikler
// yalnızca bellekte kalır. Kayda dönerken diskteki gerçek kayıttan devam edilir.
let calibSaving = true;
function resumeCalibSaving() {
  if (calibSaving) return;
  calibStore = loadCalibStore();
  calibSaving = true;
}
function saveCalibStore() {
  if (!calibSaving) return;
  try { localStorage.setItem(CALIB_KEY, JSON.stringify(calibStore)); } catch (e) {}
}

function calibId() { return (selectedDevice && selectedDevice.id) || 'none'; }
function getCalib() { return calibStore[calibId()] || {}; }

// İnce ayar değişince EQ: otomatik profildeyse hedef yeniden hesaplanır (ince ayar hedefin içinde);
// elle düzenlenmiş eğri ya da hazır ayar varsa yalnızca ince ayarın farkı onun üstüne eklenir.
function applyCalibToEq(before, after) {
  if (activePresetKey === 'auto') {
    recalculateEQ();
    onStateChanged();
    return;
  }
  const delta = calibDeltaGains(before, after, PLATFORMS[currentPlatform].bands);
  setManualGains(currentGains.map((g, i) => g + delta[i]));
}

function setCalib(row, step) {
  const before = getCalib();
  const c = Object.assign({}, before);
  // Cevap birikir: "bas az" iki kez = iki adım; satırın aralığıyla sınırlı (CALIB_RANGE)
  c[row] = step ? clampCalib(row, (c[row] || 0) + step) : 0;
  trackEvent('calib-' + row);
  saveCalib(before, c);
}

// Hızlı başlangıç: o grubun tercihini tek dokunuşla uygular (mevcut ince ayarın yerine geçer)
function applyCalibPreset(key) {
  trackEvent('calib-preset-' + key);
  saveCalib(getCalib(), Object.assign({}, CALIB_PRESETS[key]));
}

function saveCalib(before, c) {
  resumeCalibSaving(); // kullanıcı kendisi ayarladı: artık kaydedilir
  calibStore[calibId()] = c;
  saveCalibStore();
  applyCalibToEq(before, c);
  renderCalib();
}

function calibPresetOf(c) {
  return Object.keys(CALIB_PRESETS).find(k => CALIB_ROWS.every(r => (CALIB_PRESETS[k][r] || 0) === (c[r] || 0))) || '';
}

function resetCalib() {
  const before = getCalib();
  delete calibStore[calibId()];
  saveCalibStore();
  applyCalibToEq(before, {});
  renderCalib();
}

function renderCalib() {
  const box = document.getElementById('calibRows');
  const c = getCalib();
  const preset = calibPresetOf(c);
  document.getElementById('calibPresets').innerHTML = Object.keys(CALIB_PRESETS).map(k =>
    `<button type="button" class="eq-preset-btn${k === preset ? ' active' : ''}" data-calib-preset="${k}" title="${escapeHtml(t('calib.p.' + k + '.tip'))}">${escapeHtml(t('calib.p.' + k))}</button>`).join('');
  box.innerHTML = CALIB_ROWS.map(r => {
    const v = c[r] || 0;
    const state = v ? t('calib.state', { n: (v > 0 ? '+' : '') + v }) : '';
    return `<div class="calib-row">
      <span class="calib-q">${escapeHtml(t('calib.q.' + r))} <em>${escapeHtml(state)}</em></span>
      <span class="calib-btns">
        <button type="button" data-calib="${r}" data-step="1">${escapeHtml(t('calib.less'))}</button>
        <button type="button" data-calib="${r}" data-step="0" class="${v ? '' : 'on'}">${escapeHtml(t('calib.ok'))}</button>
        <button type="button" data-calib="${r}" data-step="-1">${escapeHtml(t('calib.more'))}</button>
      </span>
    </div>`;
  }).join('');
  document.getElementById('calibReset').hidden = !CALIB_ROWS.some(r => c[r]);
}

function bindCalib() {
  const box = document.getElementById('calibRows');
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-calib]');
    if (b) setCalib(b.dataset.calib, parseInt(b.dataset.step, 10));
  });
  document.getElementById('calibPresets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-calib-preset]');
    if (b && isKey(CALIB_PRESETS, b.dataset.calibPreset)) applyCalibPreset(b.dataset.calibPreset);
  });
  document.getElementById('calibReset').addEventListener('click', resetCalib);
  renderCalib();
}

// Paylaşım linki / profil için kısa biçim: [bas, vokal, tiz]; hiç ayar yoksa null
function calibToArr(c) {
  c = c || getCalib();
  const a = CALIB_ROWS.map(r => c[r] || 0);
  return a.some(v => v) ? a : null;
}

// Link ya da profilden gelen ince ayarı ilgili cihaz için uygula (değerler doğrulanır).
// fromLink: paylaşım linki; ayar yalnızca bellekte tutulur (bkz. calibSaving).
function setCalibFor(devId, arr, fromLink) {
  if (!devId) return;
  const c = {};
  if (Array.isArray(arr)) {
    CALIB_ROWS.forEach((r, i) => { const v = clampCalib(r, arr[i]); if (v) c[r] = v; });
  }
  if (fromLink) calibSaving = false; else resumeCalibSaving();
  if (Object.keys(c).length) calibStore[devId] = c; else delete calibStore[devId];
  saveCalibStore();
  renderCalib();
}
