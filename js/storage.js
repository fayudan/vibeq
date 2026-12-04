// VibEQ — tarayıcıda saklama: profiller, özel cihazlar, son durum.
// Her şey yalnızca bu tarayıcının localStorage'ında durur; sunucuya hiçbir şey gitmez.

const LS = {
  profiles: 'vibeeq.profiles',
  custom: 'vibeeq.customDevices',
  last: 'vibeeq.last'
};
const MAX_PROFILES = 20;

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
      && GENERIC_BY_CAT[x.cat] && Array.isArray(x.offsets) && x.offsets.length === 5 && x.offsets.every(Number.isFinite))
    .slice(0, 30)
    .map(x => ({ id: x.id, cat: x.cat, brand: '', model: x.model.slice(0, 40), char: '', charEn: '', offsets: x.offsets, custom: true }));
}

function saveCustomDevices() {
  lsSet(LS.custom, customDevices.map(({ id, cat, model, offsets }) => ({ id, cat, model, offsets })));
}

// ---------- Profiller ----------
function getProfiles() {
  const arr = lsGet(LS.profiles, []);
  return Array.isArray(arr) ? arr.filter(p => p && p.id && p.state) : [];
}

function saveProfile(name) {
  if (typeof trackEvent === 'function') trackEvent('profile-save');
  const list = getProfiles();
  if (list.length >= MAX_PROFILES) { toast(t('prof.limit')); return false; }
  const state = captureState();
  const clean = (name || '').trim().slice(0, 40) || deviceName(selectedDevice);
  list.unshift({ id: 'p' + Date.now().toString(36), name: clean, ts: Date.now(), state });
  // Özel cihazın kendisi de profille birlikte saklansın
  if (selectedDevice.custom) saveCustomDevices();
  if (lsSet(LS.profiles, list)) {
    renderProfiles();
    toast(t('prof.saved'));
    return true;
  }
  // Tarayıcı hafızası dolu ya da gizli sekmede kayıt engelli
  toast(t('prof.saveFailed'));
  return false;
}

function loadProfile(id) {
  const p = getProfiles().find(x => x.id === id);
  if (!p) return;
  restoreState(p.state);
  toast(t('prof.loaded'));
  if (typeof wizGo === 'function') wizGo('eq'); else window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteProfile(id) {
  if (!window.confirm(t('prof.confirmDelete'))) return;
  lsSet(LS.profiles, getProfiles().filter(x => x.id !== id));
  renderProfiles();
  toast(t('prof.deleted'));
}

function profileSubtitle(p) {
  const st = p.state || {};
  let dev = '';
  if (st.d && st.d.i) {
    const d = DEVICES_DB.find(x => x.id === st.d.i) || customDevices.find(x => x.id === st.d.i);
    dev = d ? deviceName(d) : '';
  } else if (st.d && st.d.n) {
    dev = st.d.n;
  }
  const n = Array.isArray(st.s) ? st.s.length : 0;
  const plat = PLATFORMS[st.p] ? platformName(st.p).split(' / ')[0] : '';
  return [dev, plat, n ? t('prof.songs', { n }) : ''].filter(Boolean).join(' · ');
}

function renderProfiles() {
  const box = $('profileList');
  if (!box) return;
  const list = getProfiles();
  box.innerHTML = '';
  if (!list.length) {
    const e = document.createElement('div');
    e.className = 'profile-empty';
    e.textContent = t('prof.empty');
    box.appendChild(e);
    return;
  }
  list.forEach(p => {
    const row = document.createElement('div');
    row.className = 'profile-item';
    row.innerHTML = '<div class="profile-meta"><strong></strong><span></span></div>';
    row.querySelector('strong').textContent = p.name;
    row.querySelector('span').textContent = profileSubtitle(p);

    const load = document.createElement('button');
    load.type = 'button'; load.className = 'btn-accent btn-small'; load.textContent = t('prof.load');
    load.addEventListener('click', () => loadProfile(p.id));

    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn-ghost btn-small'; del.textContent = t('prof.delete');
    del.addEventListener('click', () => deleteProfile(p.id));

    row.appendChild(load);
    row.appendChild(del);
    box.appendChild(row);
  });
}

// ---------- Son durumu otomatik hatırla ----------
let saveTimer = null;
function onStateChanged() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { lsSet(LS.last, captureState()); }, 400);
}

function bindProfileUi() {
  const nameInput = $('profileName');
  const doSave = () => { if (saveProfile(nameInput.value)) nameInput.value = ''; };
  $('profileSaveBtn').addEventListener('click', doSave);
  nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSave(); });
  // Üstteki "Profili Kaydet" düğmesi: ada odaklanır, ad boşsa cihaz adıyla kaydeder
  $('saveProfileBtn').addEventListener('click', () => saveProfile(nameInput.value) && (nameInput.value = ''));
}
