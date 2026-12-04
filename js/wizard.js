// VibEQ — adım adım akış: Hoş geldin → Cihaz → Müzik → Profil → EQ → Dinle → Paylaş.
// Ekranlar [data-screen] ile seçilir; tarayıcının geri tuşu bir önceki adıma döner.
// Eşleşme ekranı (#m= / #v= linkleri) adımların dışında ayrı bir ekrandır.

const WIZ_STEPS = ['device', 'music', 'profile', 'eq', 'listen', 'share'];
let wizScreen = 'welcome';
let wizMax = -1; // ulaşılan en ileri adım (üstteki adımlara yalnızca buraya kadar atlanır)

function wizIndex(name) { return WIZ_STEPS.indexOf(name); }

function wizGo(name, opts = {}) {
  if (name === 'match' && (typeof matchMode === 'undefined' || !matchMode)) name = 'device';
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
  if (name === 'share' && typeof renderShop === 'function') renderShop();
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
  if (idx === WIZ_STEPS.length - 1) { wizGo('device'); return; } // Paylaş → baştan başla (veriler kalır)
  wizGo(WIZ_STEPS[idx + 1]);
}

function wizBack() {
  const idx = wizIndex(wizScreen);
  wizGo(idx <= 0 ? 'welcome' : WIZ_STEPS[idx - 1]);
}

function renderProfileScreen() {
  const key = storyPersona();
  $('profPersona').textContent = t(`persona.${key}.name`);
  $('profPersonaDesc').textContent = t(`persona.${key}.desc`);
}

// Her durum değişikliğinde (queueVisuals) çağrılır; ucuz tutuldu
function renderWizard() {
  const idx = wizIndex(wizScreen);
  document.querySelectorAll('#wizSteps [data-step]').forEach(b => {
    const i = wizIndex(b.dataset.step);
    b.classList.toggle('current', i === idx);
    b.classList.toggle('done', i <= wizMax && i !== idx);
    b.disabled = i > wizMax;
    if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });

  const inSteps = idx >= 0;
  $('wizNav').hidden = !inSteps;
  if (inSteps) {
    $('wizCount').textContent = t('wiz.count', { i: idx + 1, n: WIZ_STEPS.length });
    $('wizNext').textContent = idx === WIZ_STEPS.length - 1 ? t('wiz.restart') : t('wiz.next');
    if (wizScreen !== 'music' || selectedSongs.length) $('wizSkip').hidden = true;
  }

  if (wizScreen === 'profile') renderProfileScreen();
  // Hoş geldin ekranındaki "Kaldığın yerden devam et": şarkı eklenip geri dönülünce de görünsün
  if (wizScreen === 'welcome') $('wizResume').hidden = !selectedSongs.length;

  const pill = $('matchPill');
  const r = (typeof matchMode !== 'undefined' && matchMode) ? computeMatch(...matchPeople()) : null;
  pill.hidden = !matchMode || wizScreen === 'match';
  if (matchMode) pill.textContent = r ? t('match.pill', { p: fmtPct(r.pct) }) : t('match.pillWaiting');
}

function initWizard(start) {
  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); wizGo(go.dataset.go); }
  });
  document.querySelectorAll('#wizSteps [data-step]').forEach(b =>
    b.addEventListener('click', () => wizGo(b.dataset.step)));
  $('wizHome').addEventListener('click', () => wizGo('welcome'));
  $('wizNext').addEventListener('click', wizNext);
  $('wizBack').addEventListener('click', wizBack);
  $('wizSkip').addEventListener('click', () => wizGo('profile'));
  $('matchCloseBtn').addEventListener('click', () => wizGo(wizMax >= 0 ? WIZ_STEPS[Math.max(0, wizMax)] : 'welcome'));

  window.addEventListener('popstate', (e) => {
    const name = e.state && e.state.wiz;
    if (name) wizGo(name, { push: false });
  });

  // Daha önce ayar yapılmışsa "Kaldığın yerden devam et"
  $('wizResume').hidden = !selectedSongs.length;

  // Paylaşım linkiyle ya da kaldığı yerden gelen biri önceki adımlara da atlayabilsin
  const sIdx = wizIndex(start);
  if (sIdx > 0 || (start === 'match' && selectedSongs.length)) wizMax = Math.max(sIdx, selectedSongs.length ? 3 : 0);
  try { history.replaceState({ wiz: start }, ''); } catch (e) {}
  wizGo(start, { push: false, focus: false });
}
