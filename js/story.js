// VibEQ — 9:16 hikâye kartları (1080×1920 PNG) ve tam ekran izleyici.
// Kartlar o anki profili gösterir: giriş, Müzik DNA, Top 5, ses eğrisi, ses kişiliği,
// (eşleşme linkinden gelindiyse) eşleşme ve kapanış.

const STORY_W = 1080, STORY_H = 1920, STORY_P = 72;
const STORY_FONT = '"Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", sans-serif';
// DNA kartında çubuk renkleri pembe zemin üzerinde okunacak sırayla
const STORY_DNA_COLORS = ['#14072E', '#5B2BFF', '#FFFFFF', '#E8FF5A', '#FF7A1A', '#B8F2FF'];

let storySlides = [];   // [{ key, alt, render }]
let storyCanvases = []; // önbellek (izleyici her açılışta sıfırlanır)
let storyUrls = [];
let storyIndex = 0;

// ---------- Hesaplar ----------
// Ses kişiliği (sosyal medya dili): tür dağılımı + tat eğrisi (+ gece modu).
// Sıra önemli: ilk eşleşen kural kazanır.
function storyPersona() {
  if (activePresetKey === 'night') return 'night';
  const genres = dnaState ? dnaState.genres : [];
  if (!genres.length) return 'nofilter';
  const r = {};
  genres.forEach(g => { r[g.key] = g.pct / 100; });
  const top = genres[0].key;
  if (genres.length >= 4) return 'hopper';
  if ((r.edm || 0) >= 0.4 || (top === 'edm') || ((r.edm || 0) > 0 && (r.edm || 0) + (r.hiphop || 0) >= 0.6)) return 'party';
  if (top === 'hiphop' || userDnaOffsets[0] >= 3.5) return 'bass';
  if (top === 'rock') return 'headbanger';
  if (top === 'classical') return 'cinema';
  if (top === 'acoustic') return 'soft';
  if (top === 'pop') return 'main';
  return 'nofilter';
}

// Ses eğrisi kartının başlığı: bas ve orta bölgenin ortalamasına göre
function storyCurveLine() {
  const bands = PLATFORMS[currentPlatform].bands;
  const avg = (fn) => {
    const v = bands.map((b, i) => [b, currentGains[i] || 0]).filter(([b]) => fn(b.freq)).map(([, g]) => g);
    return v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0;
  };
  const low = avg(f => f < 200), mid = avg(f => f >= 200 && f <= 2000);
  const a = low >= 1.5 ? 'story.bass.full' : low <= -1.5 ? 'story.bass.light' : 'story.bass.even';
  const b = mid >= 1 ? 'story.mid.bright' : mid <= -1 ? 'story.mid.soft' : 'story.mid.natural';
  return t('story.curveLine', { a: t(a), b: t(b) });
}

function shortGenre(key) { return genreName(key).split(' / ')[0].split('/')[0].trim(); }

// ---------- Çizim yardımcıları ----------
function storyCanvas(bg) {
  const c = document.createElement('canvas');
  c.width = STORY_W; c.height = STORY_H;
  const ctx = c.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = bg; ctx.fillRect(0, 0, STORY_W, STORY_H);
  ctx.storyBg = bg;
  return [c, ctx];
}

function storyBrand(ctx, color) {
  // Logo çubukları; zeminle aynı renkteki çubuk kaybolmasın diye ink ile çizilir
  const k = 66 / 30;
  [[2, 12, 5, 14, CARD.lemon], [10, 4, 5, 22, CARD.pink], [18, 9, 5, 17, CARD.tangerine], [26, 15, 3, 11, CARD.ice]]
    .forEach(([bx, by, bw, bh, col]) => {
      ctx.fillStyle = col === ctx.storyBg ? CARD.ink : col;
      roundRect(ctx, STORY_P + bx * k, 96 + by * k, bw * k, bh * k, (bw * k) / 2);
      ctx.fill();
    });
  ctx.fillStyle = color; ctx.font = `800 54px ${STORY_FONT}`;
  ctx.fillText('vibeq', STORY_P + 84, 150);
}

function storyText(ctx, text, x, y, size, weight, color, maxW) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${STORY_FONT}`;
  ctx.fillText(maxW ? fitText(ctx, text, maxW) : text, x, y);
}

// Satırları alttan yukarı yerleştirmek için: verilen taban çizgisinden yukarı doğru çizer,
// en üst satırın üst kenarını döndürür.
function storyLinesUp(ctx, lines, x, lastBaseline, lineH, size, weight, color) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${STORY_FONT}`;
  lines.forEach((l, i) => ctx.fillText(l, x, lastBaseline - (lines.length - 1 - i) * lineH));
  return lastBaseline - (lines.length - 1) * lineH - size * 0.8;
}

function storyLines(ctx, text, size, weight, maxW, maxLines) {
  ctx.font = `${weight} ${size}px ${STORY_FONT}`;
  return wrapLines(ctx, text, maxW, maxLines);
}

function storyPill(ctx, text, x, y, h, bg, fg, size, weight = 700, stroke) {
  ctx.font = `${weight} ${size}px ${STORY_FONT}`;
  const w = ctx.measureText(text).width + h * 0.9;
  ctx.fillStyle = bg; roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.fillStyle = fg; ctx.fillText(text, x + h * 0.45, y + h / 2 + size * 0.35);
  return w;
}

const IW = STORY_W - STORY_P * 2;
const BOTTOM = STORY_H - STORY_P - 24;

// ---------- Kartlar ----------
function storyIntro() {
  const [c, ctx] = storyCanvas(CARD.violet);
  storyBrand(ctx, '#fff');

  // Altta logo çubuklarının büyük hali
  const barTop = BOTTOM - 450, gap = 30, bw = (IW - gap * 3) / 4;
  [[0.55, CARD.lemon], [1, CARD.pink], [0.75, CARD.tangerine], [0.45, CARD.ice]].forEach(([h, col], i) => {
    ctx.fillStyle = col;
    roundRect(ctx, STORY_P + i * (bw + gap), BOTTOM - 450 * h, bw, 450 * h, 42); ctx.fill();
  });

  const n = selectedSongs.length, g = dnaState ? dnaState.genres.length : 0;
  const pill = n ? t('story.introPill', { s: n, g }) : t('story.introPillEmpty');
  const pillY = barTop - 108 - 84;
  storyPill(ctx, pill, STORY_P, pillY, 84, CARD.lemon, CARD.ink, 42);

  const title = storyLines(ctx, t('story.introTitle'), 228, 800, IW, 3);
  const topY = storyLinesUp(ctx, title, STORY_P, pillY - 70, 205, 228, 800, '#fff');
  const pre = storyLines(ctx, t('story.introPre', { dev: deviceName(selectedDevice) }), 54, 600, IW, 2);
  storyLinesUp(ctx, pre, STORY_P, topY - 40, 64, 54, 600, CARD.lilac);
  return c;
}

function storyDna() {
  const [c, ctx] = storyCanvas(CARD.pink);
  storyBrand(ctx, CARD.ink);
  const genres = dnaState.genres;
  storyText(ctx, t('story.dnaKicker'), STORY_P, 330, 54, 700, CARD.ink);
  ctx.font = `800 288px ${STORY_FONT}`;
  let headSize = 288;
  const head = shortGenre(genres[0].key);
  while (headSize > 120 && ctx.measureText(head).width > IW) { headSize -= 12; ctx.font = `800 ${headSize}px ${STORY_FONT}`; }
  storyText(ctx, head, STORY_P - 6, 330 + headSize * 0.92, headSize, 800, CARD.ink);
  const sub = storyLines(ctx, genres.length > 1 ? t('story.dnaMixed') : t('story.dnaSingle'), 66, 600, IW, 2);
  ctx.fillStyle = CARD.ink;
  sub.forEach((l, i) => ctx.fillText(l, STORY_P, 330 + headSize * 0.92 + 96 + i * 76));

  const rowH = 156;
  genres.slice(0, 6).forEach((g, i, arr) => {
    const y = BOTTOM - (arr.length - i) * rowH + 20;
    storyText(ctx, genreName(g.key), STORY_P, y + 44, 45, 700, CARD.ink, IW - 160);
    ctx.font = `700 45px ${STORY_FONT}`;
    const p = fmtPct(g.pct);
    ctx.fillText(p, STORY_P + IW - ctx.measureText(p).width, y + 44);
    ctx.fillStyle = 'rgba(20,7,46,0.15)'; roundRect(ctx, STORY_P, y + 68, IW, 48, 24); ctx.fill();
    ctx.fillStyle = STORY_DNA_COLORS[i % STORY_DNA_COLORS.length];
    roundRect(ctx, STORY_P, y + 68, Math.max(48, IW * g.pct / 100), 48, 24); ctx.fill();
  });
  return c;
}

function storyTop5() {
  const [c, ctx] = storyCanvas(CARD.tangerine);
  storyBrand(ctx, CARD.ink);
  const songs = selectedSongs.slice(0, 5);
  storyText(ctx, t('story.topKicker', { n: songs.length }), STORY_P, 330, 54, 700, CARD.ink);
  const head = storyLines(ctx, t('story.topTitle'), 138, 800, IW, 2);
  ctx.fillStyle = CARD.ink;
  head.forEach((l, i) => ctx.fillText(l, STORY_P, 470 + i * 132));

  const rowH = 200;
  songs.forEach((s, i) => {
    const y = BOTTOM - (songs.length - i) * rowH + 150;
    storyText(ctx, String(i + 1), STORY_P, y + 8, 156, 800, CARD.ink);
    storyText(ctx, s.title, STORY_P + 130, y - 40, 63, 800, CARD.ink, IW - 130);
    storyText(ctx, s.artist || t('song.manualArtist'), STORY_P + 130, y + 16, 45, 500, CARD.ink, IW - 130);
  });
  return c;
}

function storyCurve() {
  const [c, ctx] = storyCanvas(CARD.ink);
  storyBrand(ctx, '#fff');
  storyText(ctx, t('story.curveKicker'), STORY_P, 330, 54, 700, CARD.lilac);
  const head = storyLines(ctx, storyCurveLine(), 138, 800, IW, 3);
  ctx.fillStyle = '#fff';
  head.forEach((l, i) => ctx.fillText(l, STORY_P, 470 + i * 132));

  const bands = PLATFORMS[currentPlatform].bands;
  const top = 1060, bottom = 1560, mid = (top + bottom) / 2;
  const pts = curvePoints(currentGains, STORY_P, IW, top, bottom);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 3; ctx.setLineDash([15, 24]);
  ctx.beginPath(); ctx.moveTo(STORY_P, mid); ctx.lineTo(STORY_P + IW, mid); ctx.stroke(); ctx.setLineDash([]);
  const path = new Path2D(curveLineD(pts, STORY_P, STORY_P + IW));
  ctx.save();
  ctx.shadowColor = CARD.lemon; ctx.shadowBlur = 40;
  ctx.strokeStyle = CARD.lemon; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(path);
  ctx.restore();
  const many = bands.length > 6;
  ctx.textAlign = 'center';
  pts.forEach((p, i) => {
    const g = currentGains[i] || 0;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, many ? 14 : 21, 0, Math.PI * 2); ctx.fill();
    ctx.font = `700 ${many ? 30 : 39}px ${STORY_FONT}`;
    ctx.fillText((g > 0 ? '+' : '') + g, p.x, p.y + (g >= 0 ? -42 : 72));
    ctx.fillStyle = CARD.mute; ctx.font = `500 ${many ? 26 : 36}px ${STORY_FONT}`;
    ctx.fillText(bands[i].label.replace(' ', many ? '' : ' '), p.x, 1690);
  });
  ctx.textAlign = 'left';
  storyPill(ctx, t('story.curvePill', { p: platformName(currentPlatform), n: bands.length }), STORY_P, BOTTOM - 84, 84, CARD.lemon, CARD.ink, 42);
  return c;
}

function storyPersonaCard() {
  const [c, ctx] = storyCanvas(CARD.lemon);
  storyBrand(ctx, CARD.ink);
  storyText(ctx, t('story.personaKicker'), STORY_P, 330, 54, 700, CARD.ink);
  const key = storyPersona();

  // Altta: rozetler, açıklama, ad (alttan yukarı)
  const chips = [];
  if (dnaState && dnaState.genres.length) {
    chips.push(t('story.genreCount', { n: dnaState.genres.length }));
    chips.push(shortGenre(dnaState.genres[0].key));
  }
  chips.push(platformName(currentPlatform).split(' / ')[0]);
  let cx = STORY_P;
  const chipY = BOTTOM - 84;
  chips.forEach(ch => { cx += storyPill(ctx, ch, cx, chipY, 84, 'rgba(0,0,0,0)', CARD.ink, 40, 700, CARD.ink) + 24; });

  const desc = storyLines(ctx, t(`persona.${key}.desc`), 60, 500, IW, 4);
  const descTop = storyLinesUp(ctx, desc, STORY_P, chipY - 72, 80, 60, 500, CARD.ink);
  // Uzun adlar ("Main Character") kesilmesin: her kelime ve en fazla 3 satır sığana kadar küçült
  const nameText = t(`persona.${key}.name`);
  let nameSize = 258, name;
  for (;;) {
    name = storyLines(ctx, nameText, nameSize, 800, IW, 99);
    const widest = Math.max(...name.map(l => ctx.measureText(l).width));
    if ((widest <= IW && name.length <= 3) || nameSize <= 120) break;
    nameSize -= 8;
  }
  name = name.slice(0, 3);
  storyLinesUp(ctx, name, STORY_P - 6, descTop - 70, Math.round(nameSize * 0.86), nameSize, 800, CARD.violet);
  return c;
}

function storyMatch() {
  const [a, b] = matchPeople();
  const r = computeMatch(a, b);
  const [nameA, nameB] = matchNames(a, b);
  const [c, ctx] = storyCanvas(CARD.ice);
  storyBrand(ctx, CARD.ink);
  storyText(ctx, t('match.kickerResult'), STORY_P, 330, 54, 700, CARD.ink);
  storyText(ctx, fmtPct(r.pct), STORY_P - 10, 680, 360, 800, CARD.violet);
  storyText(ctx, t('match.tier.' + matchTier(r.pct)), STORY_P, 820, 114, 800, CARD.ink, IW);
  storyText(ctx, `${nameA} × ${nameB}`, STORY_P, 910, 54, 600, CARD.ink, IW);

  const boxTop = BOTTOM - 520;
  ctx.fillStyle = CARD.ink; roundRect(ctx, STORY_P, boxTop, IW, 520, 66); ctx.fill();
  const x0 = STORY_P + 48, w = IW - 96, top = boxTop + 70, bottom = boxTop + 360;
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 3; ctx.setLineDash([12, 18]);
  ctx.beginPath(); ctx.moveTo(x0, (top + bottom) / 2); ctx.lineTo(x0 + w, (top + bottom) / 2); ctx.stroke(); ctx.setLineDash([]);
  [[r.A, MATCH_COLORS.a], [r.B, MATCH_COLORS.b]].forEach(([st, col]) => {
    const pts = curvePoints(st.curve, x0, w, top, bottom, MATCH_CURVE_RANGE);
    ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 24;
    ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(curveLineD(pts, x0, x0 + w))); ctx.restore();
  });
  let lx = x0;
  [[nameA, MATCH_COLORS.a], [nameB, MATCH_COLORS.b]].forEach(([n, col]) => {
    ctx.fillStyle = col; roundRect(ctx, lx, boxTop + 430, 42, 12, 6); ctx.fill();
    ctx.fillStyle = CARD.lilac; ctx.font = `500 39px ${STORY_FONT}`;
    const label = fitText(ctx, n, w / 2 - 80);
    ctx.fillText(label, lx + 60, boxTop + 448);
    lx += 60 + ctx.measureText(label).width + 48;
  });
  return c;
}

function storyOutro() {
  const [c, ctx] = storyCanvas(CARD.violet);
  storyBrand(ctx, '#fff');

  // Altta eğik "Arkadaşınla eşleş" kartı
  const ph = 210, py = BOTTOM - ph - 20;
  ctx.save();
  ctx.translate(STORY_P + IW / 2, py + ph / 2); ctx.rotate(-3 * Math.PI / 180); ctx.translate(-IW / 2, -ph / 2);
  ctx.fillStyle = CARD.pink; roundRect(ctx, 24, 24, IW, ph, 60); ctx.fill();
  ctx.fillStyle = CARD.ink; roundRect(ctx, 0, 0, IW, ph, 60); ctx.fill();
  drawLogo(ctx, 54, ph / 2 - 39, 78);
  storyText(ctx, t('match.invite'), 162, ph / 2 + 17, 48, 700, '#fff', IW - 200);
  ctx.restore();

  const hostY = py - 108 - 108;
  storyPill(ctx, shareHost(), STORY_P, hostY, 108, CARD.lemon, CARD.ink, 54, 800);
  const desc = storyLines(ctx, t('story.outroDesc'), 60, 500, IW, 3);
  const descTop = storyLinesUp(ctx, desc, STORY_P, hostY - 84, 80, 60, 500, CARD.lilac);
  const head = storyLines(ctx, t('story.outroTitle'), 220, 800, IW, 3);
  storyLinesUp(ctx, head, STORY_P - 6, descTop - 60, 196, 220, 800, '#fff');
  return c;
}

// ---------- Kart listesi ----------
function buildStorySlides() {
  const list = [{ key: 'intro', alt: () => t('story.introTitle'), render: storyIntro }];
  if (selectedSongs.length && dnaState && dnaState.genres.length) {
    list.push({ key: 'dna', alt: () => t('story.dnaKicker'), render: storyDna });
    list.push({ key: 'top', alt: () => t('story.topTitle'), render: storyTop5 });
  }
  list.push({ key: 'curve', alt: () => t('story.curveKicker'), render: storyCurve });
  list.push({ key: 'persona', alt: () => t('story.personaKicker') + ': ' + t(`persona.${storyPersona()}.name`), render: storyPersonaCard });
  if (typeof matchMode !== 'undefined' && matchMode && computeMatch(...matchPeople())) {
    list.push({ key: 'match', alt: () => t('match.kickerResult'), render: storyMatch });
  }
  list.push({ key: 'outro', alt: () => t('story.outroTitle'), render: storyOutro });
  return list;
}

async function storyFontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`800 228px ${STORY_FONT}`),
      document.fonts.load(`700 54px ${STORY_FONT}`),
      document.fonts.load(`500 45px ${STORY_FONT}`)
    ]);
  } catch (e) {}
}

function storyGetCanvas(i) {
  if (!storyCanvases[i]) storyCanvases[i] = storySlides[i].render();
  return storyCanvases[i];
}

function storyClearCache() {
  storyUrls.forEach(u => u && URL.revokeObjectURL(u));
  storyCanvases = []; storyUrls = [];
}

// ---------- İzleyici ----------
async function showStory(i) {
  storyIndex = clamp(i, 0, storySlides.length - 1);
  const n = storySlides.length;
  $('storyProgress').innerHTML = storySlides.map((_, k) =>
    `<span class="${k <= storyIndex ? 'on' : ''}"></span>`).join('');
  $('storyCount').textContent = t('story.count', { i: storyIndex + 1, n });
  $('storyPrev').disabled = storyIndex === 0;
  $('storyNext').disabled = storyIndex === n - 1;

  const want = storyIndex;
  if (!storyUrls[want]) {
    const blob = await canvasToBlob(storyGetCanvas(want));
    storyUrls[want] = blob ? URL.createObjectURL(blob) : '';
  }
  if (want !== storyIndex) return; // bu arada başka karta geçildi
  const img = $('storyImg');
  img.src = storyUrls[want];
  img.alt = storySlides[want].alt();
}

async function openStories() {
  if (typeof trackEvent === 'function') trackEvent('stories-open');
  storyClearCache();
  storySlides = buildStorySlides();
  const dlg = $('storyDialog');
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  $('storyImg').removeAttribute('src');
  await storyFontsReady();
  showStory(0);
}

function closeStories() {
  const dlg = $('storyDialog');
  if (dlg.open) dlg.close();
}

async function downloadStory() {
  const i = storyIndex;
  await deliverCanvas(storyGetCanvas(i), `vibeq-story-${i + 1}.png`, t('story.shareText'), buildShareUrl());
}

async function shareAllStories() {
  if (typeof trackEvent === 'function') trackEvent('stories-share-all');
  const btn = $('storyShareAll');
  btn.disabled = true;
  toast(t('story.making'));
  try {
    const blobs = [];
    for (let i = 0; i < storySlides.length; i++) blobs.push(await canvasToBlob(storyGetCanvas(i)));
    const files = blobs.filter(Boolean).map((b, i) => new File([b], `vibeq-story-${i + 1}.png`, { type: 'image/png' }));
    const isTouch = navigator.maxTouchPoints > 0;
    if (isTouch && navigator.canShare && navigator.canShare({ files })) {
      try { await navigator.share({ files, text: t('story.shareText') }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    // Masaüstü: sırayla indir (tarayıcı birden çok indirme için izin isteyebilir)
    for (let i = 0; i < files.length; i++) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(files[i]);
      a.download = files[i].name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      await new Promise(r => setTimeout(r, 350));
    }
    toast(t('story.allDone', { n: files.length }));
  } finally {
    btn.disabled = false;
  }
}

function bindStoryUi() {
  ['storyOpenBtn', 'storyRailBtn'].forEach(id => { if ($(id)) $(id).addEventListener('click', openStories); });
  $('storyClose').addEventListener('click', closeStories);
  $('storyPrev').addEventListener('click', () => showStory(storyIndex - 1));
  $('storyNext').addEventListener('click', () => showStory(storyIndex + 1));
  $('storyDownload').addEventListener('click', downloadStory);
  $('storyShareAll').addEventListener('click', shareAllStories);

  const dlg = $('storyDialog');
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); showStory(storyIndex + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); showStory(storyIndex - 1); }
    e.stopPropagation(); // A/B kısayolları izleyici açıkken çalışmasın
  });
  dlg.addEventListener('close', storyClearCache);

  // Kaydırma (dokunmatik ve fare)
  const stage = $('storyStage');
  let sx = null;
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 40) showStory(storyIndex + (dx < 0 ? 1 : -1));
  });
}
