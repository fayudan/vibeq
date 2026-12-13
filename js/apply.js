// VibEQ — EQ ayarını kullanıcının müzik uygulamasına taşıma rehberi.
//  - Platforma göre adımlar + uygulamanın kaydırıcılarını taklit eden çizim
//  - iPhone için tek hazır ayar önerisi (Apple Music seçiliyken)
//  - "Send to my phone": paylaşım linkini telefona gönder
//  - Gelişmiş: cihaz geneli EQ için GraphicEQ dosyası (Wavelet / Equalizer APO)

// **kalın** işaretlerini <b> yapar; önce kaçış uygulanır
function applyBold(s) {
  return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}

function applySteps(prefix) {
  return [1, 2, 3]
    .map(i => `${prefix}.s${i}`)
    .map(k => [k, t(k)])
    .filter(([k, v]) => v !== k)
    .map(([, v]) => `<li><span>${applyBold(v)}</span></li>`)
    .join('');
}

function renderApplySliders() {
  const bands = PLATFORMS[currentPlatform].bands;
  const prof = currentPlatform === 'hw' ? PLATFORMS.hw.prof : null;
  const box = $('applySliders');
  box.style.setProperty('--n', bands.length);
  box.classList.toggle('many', bands.length > 6);
  box.innerHTML = bands.map((b, i) => {
    const db = currentGains[i] || 0;
    // Araba / işletme sisteminde cihazın kendi birimi (kademe ya da dB), uygulamalarda dB
    const v = prof ? hwValue(db, prof) : round05(db);
    const range = prof ? (prof.max || (prof.unit === 'dB' ? 12 : 5)) : 12;
    const label = prof ? formatHw(v, prof).replace(' dB', '') : `${v > 0 ? '+' : ''}${v}`;
    const cls = v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero';
    const top = 50 - (clamp(v, -range, range) / range) * 50;
    return `<div class="as-col">
      <span class="as-val ${cls}">${label}</span>
      <span class="as-track"><span class="as-zero"></span><span class="as-knob" style="top:${top}%"></span></span>
      <span class="as-label">${escapeHtml(b.label)}</span>
    </div>`;
  }).join('');
}

// Araba ya da işletme ses sisteminin kendi kontrolleri için tarif
function renderHwGuide() {
  const prof = PLATFORMS.hw.prof;
  const venue = isVenueMode();
  if (venue) {
    $('recipeHeading').textContent = t('apply.heading.venue', { sys: prof.name });
    $('applySteps').innerHTML = [t('apply.venue.s1', { path: prof.path }), t('apply.venue.s2'), t('apply.venue.s3')]
      .map(v => `<li><span>${applyBold(v)}</span></li>`).join('');
  } else {
    const brand = selectedDevice.custom || selectedDevice.brand === 'Genel' ? t('apply.car.yourCar') : pick(selectedDevice, 'brand');
    $('recipeHeading').textContent = t('apply.heading.car', { car: brand });
    $('applySteps').innerHTML = [t('apply.car.s1', { path: prof.path }), t('apply.car.s2'), t('apply.car.s3')]
      .map(v => `<li><span>${applyBold(v)}</span></li>`).join('');
  }
  const notes = [];
  if (prof.note) notes.push(prof.note);
  if (prof.unit === 'dB') notes.push(t(venue ? 'apply.venue.unitDb' : 'apply.car.unitDb'));
  else if (prof.max) notes.push(t('apply.car.scaleKnown', { max: prof.max }));
  else notes.push(t('apply.car.scaleUnknown'));
  if (!venue && (prof.base || prof) === CAR_EQ.generic) notes.push(t('apply.car.generic'));
  $('carNote').textContent = notes.join(' ');
}

// Her durum değişikliğinde (queueVisuals) çağrılır
function renderApplyGuide() {
  if (!$('applyBox')) return;
  const plat = currentPlatform;
  const hw = plat === 'hw';
  $('carNote').hidden = !hw;
  if (hw) renderHwGuide();
  else {
    $('recipeHeading').textContent = t('apply.heading.' + plat);
    $('applySteps').innerHTML = applySteps('apply.' + plat);
  }
  renderApplySliders();

  const ios = plat === 'apple';
  $('iosBox').hidden = !ios;
  if (ios) $('iosPick').textContent = lastIosPreset || t('ios.pop');

  if ($('advFold').open) $('apoText').textContent = apoFileText();
}

// ---------- Cihaz geneli EQ: GraphicEQ ----------
// Platform bantlarındaki eğriyi 20 Hz–20 kHz arasında 31 noktaya taşır
// (logaritmik frekansta doğrusal ara değer; uçlarda sabit). Bozulma olmasın diye
// en yüksek nokta 0 dB olacak şekilde aşağı kaydırılır.
function graphicEqPoints() {
  const bands = PLATFORMS[currentPlatform].bands;
  const lf = bands.map(b => Math.log(b.freq));
  const g = bands.map((_, i) => currentGains[i] || 0);
  const N = 31;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const f = 20 * Math.pow(1000, i / (N - 1));
    const x = Math.log(f);
    let v;
    if (x <= lf[0]) v = g[0];
    else if (x >= lf[lf.length - 1]) v = g[g.length - 1];
    else {
      let k = 0;
      while (x > lf[k + 1]) k++;
      v = g[k] + (g[k + 1] - g[k]) * ((x - lf[k]) / (lf[k + 1] - lf[k]));
    }
    pts.push([Math.round(f), v]);
  }
  const max = Math.max(0, ...pts.map(p => p[1]));
  return pts.map(([f, v]) => [f, Math.round((v - max) * 10) / 10]);
}

function graphicEqLine() {
  return 'GraphicEQ: ' + graphicEqPoints().map(([f, v]) => `${f} ${v}`).join('; ');
}

function apoFileText() {
  return `# VibEQ: ${deviceName(selectedDevice)} + ${dnaLabel()} (${platformName(currentPlatform)})\n${graphicEqLine()}\n`;
}

function downloadText(fileName, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(t('apply.downloaded', { f: fileName }));
}

async function sendToPhone() {
  trackEvent('send-to-phone');
  const url = buildShareUrl();
  if (navigator.share) {
    try { await navigator.share({ url, text: t('apply.sendText') }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  copyText(url).then(ok => { if (ok) toast(t('apply.linkCopied')); });
}

function openAdvTab(name) {
  document.querySelectorAll('#advTabs [data-adv]').forEach(b => b.classList.toggle('active', b.dataset.adv === name));
  document.querySelectorAll('[data-adv-pane]').forEach(p => { p.hidden = p.dataset.advPane !== name; });
}

function bindApplyUi() {
  if (!$('applyBox')) return;
  document.querySelectorAll('[data-steps]').forEach(ol => { ol.innerHTML = applySteps('apply.' + ol.dataset.steps); });
  $('sendPhoneBtn').addEventListener('click', sendToPhone);
  document.querySelectorAll('#advTabs [data-adv]').forEach(b => b.addEventListener('click', () => openAdvTab(b.dataset.adv)));
  $('advFold').addEventListener('toggle', () => { if ($('advFold').open) $('apoText').textContent = apoFileText(); });
  // Wavelet dosya adını gösterim adı olarak kullanır
  $('dlWaveletBtn').addEventListener('click', () => { trackEvent('wavelet-download'); downloadText('VibEQ.txt', graphicEqLine() + '\n'); });
  $('dlApoBtn').addEventListener('click', () => { trackEvent('apo-download'); downloadText('VibEQ.txt', apoFileText()); });
  $('copyApoBtn').addEventListener('click', () => {
    copyText(apoFileText()).then((ok) => {
      if (!ok) return;
      const btn = $('copyApoBtn');
      btn.textContent = t('apply.textCopied');
      setTimeout(() => { btn.textContent = t('apply.copyText'); }, 1800);
    });
  });
  renderApplyGuide();
}
