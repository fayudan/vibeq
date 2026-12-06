// VibEQ — kulakla ince ayar (kişisel kalibrasyon).
// Aynı cihaz farklı kulaklarda farklı duyulur. Kullanıcı EQ'lu dinlerken "bas az / tam / fazla"
// gibi 3 soruya cevap verir; cevaplar hedef eğriye küçük bir düzeltme olarak eklenir
// (js/eqfit.js › calibCurvePoints). Cevaplar cihaz başına yalnızca bu tarayıcıda saklanır.
const CALIB_KEY = 'vibeeq.calib';
const CALIB_ROWS = ['bass', 'mid', 'treble'];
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
  // Cevap birikir: "bas az" iki kez = iki adım; −2..+2 arası
  c[row] = clamp((c[row] || 0) + step, -2, 2);
  if (!step) c[row] = 0;
  resumeCalibSaving(); // kullanıcı kendisi ayarladı: artık kaydedilir
  calibStore[calibId()] = c;
  saveCalibStore();
  trackEvent('calib-' + row);
  applyCalibToEq(before, c);
  renderCalib();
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
  if (!box) return;
  const c = getCalib();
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
  if (!box) return;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-calib]');
    if (b) setCalib(b.dataset.calib, parseInt(b.dataset.step, 10));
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
    CALIB_ROWS.forEach((r, i) => { const v = clamp(Math.round(Number(arr[i]) || 0), -2, 2); if (v) c[r] = v; });
  }
  if (fromLink) calibSaving = false; else resumeCalibSaving();
  if (Object.keys(c).length) calibStore[devId] = c; else delete calibStore[devId];
  saveCalibStore();
  renderCalib();
}
