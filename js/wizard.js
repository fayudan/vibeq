// VibEQ — adım adım akış. İki ayrı yol var:
//  - kişisel: Hoş geldin → Cihaz → Müzik → Profil → EQ → Dinle → Paylaş
//  - işletme (kafe, restoran, bar): Hoş geldin → Ses sistemi → Mekân → EQ + personel kartı
// Hangi yolda olunduğu seçili cihazdan anlaşılır (isVenueMode). Her yolun son cihazı ayrı hatırlanır,
// böylece iki yol birbirinin cihazını ezmez; şarkılar işletme yolunda kullanılmaz ama silinmez.
// Ekranlar [data-screen] ile seçilir; tarayıcının geri tuşu bir önceki adıma döner.
// Eşleşme ekranı (#m= / #v= linkleri) adımların dışında ayrı bir ekrandır.

const PERSONAL_STEPS = ['device', 'music', 'profile', 'eq', 'listen', 'share'];
const VENUE_STEPS = ['device', 'venue', 'eq'];
const FLOW_KEY = 'vibeeq.flowDev';
let wizScreen = 'welcome';
let wizMax = -1; // ulaşılan en ileri adım (üstteki adımlara yalnızca buraya kadar atlanır)

function wizSteps() { return isVenueMode() ? VENUE_STEPS : PERSONAL_STEPS; }
function wizIndex(name) { return wizSteps().indexOf(name); }

// Seçilen cihazı kendi yolu için hatırla (kişisel / işletme)
function rememberFlowDevice(d) {
  const m = lsGet(FLOW_KEY, {});
  const map = m && typeof m === 'object' ? m : {};
  map[d.cat === 'venue' ? 'venue' : 'personal'] = d.id;
  lsSet(FLOW_KEY, map);
}

// Diğer yola geçerken o yolun son cihazına (yoksa varsayılanına) dön; ilerleme o yol için baştan sayılır
function switchFlow(flow) {
  const venue = flow === 'venue';
  if (isVenueMode() === venue) return;
  const m = lsGet(FLOW_KEY, {}) || {};
  const fits = d => (d.cat === 'venue') === venue;
  const all = getAllDevices();
  const dev = all.find(d => d.id === m[flow] && fits(d)) || (venue ? DEVICES_DB.find(d => d.id === 'generic_venue') : DEVICES_DB[0]);
  selectDevice(dev);
  wizMax = 0;
}

function wizGo(name, opts = {}) {
  if (name === 'match' && !matchMode) name = 'device';
  // Diğer yolun adımı istendiyse (ör. eşleşmeden "şarkılarımı düzenle") o yola geç
  if (name === 'venue') switchFlow('venue');
  else if (PERSONAL_STEPS.includes(name) && !VENUE_STEPS.includes(name)) switchFlow('personal');
  const idx = wizIndex(name);
  if (idx > wizMax) wizMax = idx;
  // Aynı ekranı tekrar saymamak için yalnızca ekran değişince
  if (name !== wizScreen || opts.push === false) trackEvent('step-' + name);
  wizScreen = name;

  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('is-active', s.dataset.screen === name));
  document.body.dataset.screen = name;
  if (opts.push !== false) { try { history.pushState({ wiz: name }, ''); } catch (e) {} }
  window.scrollTo(0, 0);

  renderWizard();
  if (name === 'share') renderShop();
  queueVisuals(); // gizliyken genişliği 0 olan EQ eğrisi yeniden çizilsin

  if (opts.focus !== false) {
    const h = document.querySelector(`.screen[data-screen="${name}"] h1, .screen[data-screen="${name}"] h2`);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
}

function wizNext() {
  const idx = wizIndex(wizScreen);
  if (wizScreen === 'music' && !selectedSongs.length) {
    toast(t('wiz.needSong'));
    $('wizSkip').hidden = false;
    return;
  }
  const steps = wizSteps();
  if (idx === steps.length - 1) { wizGo('device'); return; } // son adım → baştan başla (veriler kalır)
  wizGo(steps[idx + 1]);
}

function wizBack() {
  const idx = wizIndex(wizScreen);
  wizGo(idx <= 0 ? 'welcome' : wizSteps()[idx - 1]);
}

function renderProfileScreen() {
  const key = storyPersona();
  $('profPersona').textContent = t(`persona.${key}.name`);
  $('profPersonaDesc').textContent = t(`persona.${key}.desc`);
}

// Her durum değişikliğinde (queueVisuals) çağrılır; ucuz tutuldu
function renderWizard() {
  const idx = wizIndex(wizScreen);
  const steps = wizSteps();
  document.querySelectorAll('#wizSteps [data-step]').forEach(b => {
    const i = wizIndex(b.dataset.step);
    b.hidden = i < 0; // diğer yolun adımı
    b.querySelector('b').textContent = i + 1;
    b.classList.toggle('current', i === idx);
    b.classList.toggle('done', i <= wizMax && i !== idx);
    b.disabled = i > wizMax;
    if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });

  const inSteps = idx >= 0;
  $('wizNav').hidden = !inSteps;
  if (inSteps) {
    $('wizCount').textContent = t('wiz.count', { i: idx + 1, n: steps.length });
    $('wizNext').textContent = idx === steps.length - 1 ? t('wiz.restart') : t('wiz.next');
    if (wizScreen !== 'music' || selectedSongs.length) $('wizSkip').hidden = true;
  }

  if (wizScreen === 'profile') renderProfileScreen();
  // Hoş geldin ekranındaki "Kaldığın yerden devam et": şarkı varsa görünür
  $('wizResume').hidden = !selectedSongs.length;

  const pill = $('matchPill');
  const r = (matchMode) ? computeMatch(...matchPeople()) : null;
  pill.hidden = !matchMode || wizScreen === 'match';
  if (matchMode) pill.textContent = r ? t('match.pill', { p: fmtPct(r.pct) }) : t('match.pillWaiting');
}

function initWizard(start) {
  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (!go) return;
    e.preventDefault();
    // Karşılama ekranındaki iki giriş: kişisel ya da işletme yolu
    if (go.dataset.flow === 'personal' || go.dataset.flow === 'venue') switchFlow(go.dataset.flow);
    wizGo(go.dataset.go);
  });
  document.querySelectorAll('#wizSteps [data-step]').forEach(b =>
    b.addEventListener('click', () => wizGo(b.dataset.step)));
  $('wizHome').addEventListener('click', () => wizGo('welcome'));
  $('wizNext').addEventListener('click', wizNext);
  $('wizBack').addEventListener('click', wizBack);
  $('wizSkip').addEventListener('click', () => wizGo('profile'));
  $('matchCloseBtn').addEventListener('click', () => wizGo(wizMax >= 0 ? wizSteps()[Math.max(0, wizMax)] : 'welcome'));

  window.addEventListener('popstate', (e) => {
    const name = e.state && e.state.wiz;
    if (name) wizGo(name, { push: false });
  });

  // Paylaşım linkiyle ya da kaldığı yerden gelen biri önceki adımlara da atlayabilsin
  const sIdx = wizIndex(start);
  if (sIdx > 0 || (start === 'match' && selectedSongs.length)) wizMax = Math.max(sIdx, selectedSongs.length ? 3 : 0);
  try { history.replaceState({ wiz: start }, ''); } catch (e) {}
  wizGo(start, { push: false, focus: false });
}

// Karşılama ekranındaki örnek EQ ünitesi: üç örnek profil, tuşlarla geçiş.
// Yalnızca vitrin; uygulamanın EQ durumuna dokunmaz.
const UNIT_PRESETS = [
  { device: 'AirPods Pro 2', app: 'Spotify',          gains: [4.5, 4, 2.5, 0.5, -1, -1.5, 0, 1.5, 2, 1] },
  { device: 'Sony WH-1000XM5', app: 'Apple Music',    gains: [-1, -1.5, -2, -1, 0.5, 2.5, 3.5, 3, 1.5, 0.5] },
  { device: 'Toyota · JBL', app: 'Bass · Mid · Treble', gains: [3, 3, 2, 0, -1, -1, 0, 1.5, 3, 3.5] }
];

function initHeroUnit() {
  const faders = $('unitFaders');
  faders.innerHTML = UNIT_PRESETS[0].gains.map(() =>
    '<div class="uf"><div class="uf-track"><i class="uf-cap"></i></div><b></b></div>').join('');

  // Sınırlar ±6 dB; eğri 10 noktadan geçen yumuşak bir çizgi
  const y = g => 70 - g * (50 / 6);
  const path = pts => pts.reduce((d, p, i, a) => {
    if (!i) return `M${p[0]},${p[1]}`;
    const q = a[i - 1], mx = (q[0] + p[0]) / 2;
    return `${d} C${mx},${q[1]} ${mx},${p[1]} ${p[0]},${p[1]}`;
  }, '');

  function show(i) {
    const p = UNIT_PRESETS[i];
    const pts = p.gains.map((g, k) => [20 + k * 40, y(g)]);
    const line = path([[0, pts[0][1]], ...pts, [400, pts[pts.length - 1][1]]]);
    $('unitLine').setAttribute('d', line);
    $('unitFill').setAttribute('d', `${line} L400,140 L0,140 Z`);
    $('unitDevice').textContent = p.device;
    $('unitApp').textContent = p.app;
    faders.querySelectorAll('.uf').forEach((f, k) => {
      const g = p.gains[k];
      f.querySelector('.uf-cap').style.top = `${50 - g * (50 / 6)}%`;
      const v = f.querySelector('b');
      v.textContent = (g > 0 ? '+' : '') + g;
      v.className = g > 0 ? 'pos' : g < 0 ? 'neg' : '';
    });
    document.querySelectorAll('.unit-key').forEach(k => k.classList.toggle('on', +k.dataset.unit === i));
  }
  document.querySelectorAll('.unit-key').forEach(k => k.addEventListener('click', () => show(+k.dataset.unit)));
  show(0);

  // Sayılar cihaz veritabanından
  const count = cat => DEVICES_DB.filter(d => d.cat === cat).length;
  $('statAll').textContent = DEVICES_DB.length;
  $('statCar').textContent = count('car');
  $('statHp').textContent = count('headphone');
}
