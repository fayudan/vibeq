// VibEQ — kulakla ince ayar (kişisel kalibrasyon).
// Aynı cihaz farklı kulaklarda farklı duyulur. Kullanıcı EQ'lu dinlerken "bas az / tam / fazla"
// gibi 3 soruya cevap verir; cevaplar hedef eğriye küçük bir düzeltme olarak eklenir
// (js/eqfit.js › calibCurvePoints). Cevaplar cihaz başına yalnızca bu tarayıcıda saklanır.
const CALIB_KEY = 'vibeeq.calib';
const CALIB_ROWS = ['bass', 'mid', 'treble'];
let calibStore = {};
try { calibStore = JSON.parse(localStorage.getItem(CALIB_KEY) || '{}') || {}; } catch (e) { calibStore = {}; }

function calibId() { return (typeof selectedDevice !== 'undefined' && selectedDevice && selectedDevice.id) || 'none'; }
function getCalib() { return calibStore[calibId()] || {}; }

function setCalib(row, step) {
  const c = Object.assign({}, getCalib());
  // Cevap birikir: "bas az" iki kez = iki adım; −2..+2 arası
  c[row] = clamp((c[row] || 0) + step, -2, 2);
  if (!step) c[row] = 0;
  calibStore[calibId()] = c;
  try { localStorage.setItem(CALIB_KEY, JSON.stringify(calibStore)); } catch (e) {}
  if (typeof trackEvent === 'function') trackEvent('calib-' + row);
  applyEqPreset('auto');
  renderCalib();
  if (typeof onStateChanged === 'function') onStateChanged();
}

function resetCalib() {
  delete calibStore[calibId()];
  try { localStorage.setItem(CALIB_KEY, JSON.stringify(calibStore)); } catch (e) {}
  applyEqPreset('auto');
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

// Link ya da profilden gelen ince ayarı ilgili cihaz için uygula (değerler doğrulanır)
function setCalibFor(devId, arr) {
  if (!devId) return;
  if (!Array.isArray(arr)) { delete calibStore[devId]; }
  else {
    const c = {};
    CALIB_ROWS.forEach((r, i) => { const v = clamp(Math.round(Number(arr[i]) || 0), -2, 2); if (v) c[r] = v; });
    if (Object.keys(c).length) calibStore[devId] = c; else delete calibStore[devId];
  }
  try { localStorage.setItem(CALIB_KEY, JSON.stringify(calibStore)); } catch (e) {}
  renderCalib();
}
