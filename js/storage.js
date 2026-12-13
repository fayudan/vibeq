// VibEQ — tarayıcıda saklama: özel cihazlar ve son durum.
// Her şey yalnızca bu tarayıcının localStorage'ında durur; sunucuya hiçbir şey gitmez.

const LS = {
  custom: 'vibeeq.customDevices',
  last: 'vibeeq.last'
};

function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) { return fallback; }
}

function lsSet(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
}

// ---------- Özel cihazlar ----------
function loadCustomDevices() {
  const arr = lsGet(LS.custom, []);
  customDevices = (Array.isArray(arr) ? arr : [])
    .filter(x => x && typeof x.id === 'string' && typeof x.model === 'string'
      && isKey(GENERIC_BY_CAT, x.cat) && Array.isArray(x.offsets) && x.offsets.length === 5 && x.offsets.every(Number.isFinite))
    .slice(0, 30)
    .map(x => ({ id: x.id, cat: x.cat, brand: '', model: cleanLine(x.model, 40), char: '', charEn: '', offsets: x.offsets.map(v => clamp(v, -9, 9)), custom: true }));
}

function saveCustomDevices() {
  lsSet(LS.custom, customDevices.filter(d => !d.temp).map(({ id, cat, model, offsets }) => ({ id, cat, model, offsets })));
}

// ---------- Son durumu otomatik hatırla ----------
let saveTimer = null;
function onStateChanged() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { lsSet(LS.last, captureState()); }, 400);
}
