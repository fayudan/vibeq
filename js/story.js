// VibEQ — 9:16 hikâye kartları (1080×1920 PNG) ve tam ekran izleyici.
// Kartlar o anki profili gösterir: giriş, Müzik DNA, Top 5, ses eğrisi, ses kişiliği,
// (eşleşme linkinden gelindiyse) eşleşme ve kapanış.

const STORY_W = 1080, STORY_H = 1920, STORY_P = 72;
const STORY_FONT = CARD_FONT, STORY_MONO = CARD_MONO; // share.js'teki kart paleti ve fontları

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
// Tüm kartlar aynı koyu zeminde; renk yalnızca içerikte (eğri, DNA çubukları, tek vurgu).
function storyCanvas() {
  const c = document.createElement('canvas');
  c.width = STORY_W; c.height = STORY_H;
  const ctx = c.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CARD.bg; ctx.fillRect(0, 0, STORY_W, STORY_H);
  return [c, ctx];
}

function storyBrand(ctx) {
  drawLogo(ctx, STORY_P, 96, 60);
  ctx.fillStyle = CARD.text; ctx.font = `600 48px ${STORY_FONT}`;
  ctx.fillText('vibeq', STORY_P + 76, 144);
}

// Üstteki küçük mono başlık
function storyKicker(ctx, text) {
  storyText(ctx, text, STORY_P, 330, 40, 400, CARD.muted, IW, STORY_MONO);
}

function storyText(ctx, text, x, y, size, weight, color, maxW, family = STORY_FONT) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`;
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

// Etiket: köşeleri yumuşak dikdörtgen (hap değil); dolgulu ya da ince kenarlı
function storyTag(ctx, text, x, y, h, { bg = CARD.raised, fg = CARD.text, stroke = null, size = 38, weight = 500, family = STORY_FONT } = {}) {
  ctx.font = `${weight} ${size}px ${family}`;
  const padX = h * 0.4, w = ctx.measureText(text).width + padX * 2, r = 20;
  if (bg) { ctx.fillStyle = bg; roundRect(ctx, x, y, w, h, r); ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r - 1); ctx.stroke(); }
  ctx.fillStyle = fg; ctx.fillText(text, x + padX, y + h / 2 + size * 0.35);
  return w;
}

const IW = STORY_W - STORY_P * 2;
const BOTTOM = STORY_H - STORY_P - 24;

// ---------- Kartlar ----------
function storyIntro() {
  const [c, ctx] = storyCanvas();
  storyBrand(ctx);

  // Altta logo çubuklarının büyük hali: bir VU göstergesi gibi
  const barTop = BOTTOM - 450, gap = 24, bw = (IW - gap * 3) / 4;
  ctx.fillStyle = CARD.accent;
  [0.55, 1, 0.75, 0.45].forEach((h, i) => {
    roundRect(ctx, STORY_P + i * (bw + gap), BOTTOM - 450 * h, bw, 450 * h, 16); ctx.fill();
  });

  const n = selectedSongs.length, g = dnaState ? dnaState.genres.length : 0;
  const tag = n ? t('story.introPill', { s: n, g }) : t('story.introPillEmpty');
  const tagY = barTop - 96 - 80;
  storyTag(ctx, tag, STORY_P, tagY, 80, { size: 34, weight: 400, family: STORY_MONO, fg: CARD.text2 });

  const title = storyLines(ctx, t('story.introTitle'), 200, 500, IW, 3);
  const topY = storyLinesUp(ctx, title, STORY_P, tagY - 72, 196, 200, 500, CARD.text);
  const pre = storyLines(ctx, t('story.introPre', { dev: deviceName(selectedDevice) }), 50, 400, IW, 2);
  storyLinesUp(ctx, pre, STORY_P, topY - 40, 62, 50, 400, CARD.text2);
  return c;
}

function storyDna() {
  const [c, ctx] = storyCanvas();
  storyBrand(ctx);
  const genres = dnaState.genres;
  storyKicker(ctx, t('story.dnaKicker'));
  ctx.font = `500 260px ${STORY_FONT}`;
  let headSize = 260;
  const head = shortGenre(genres[0].key);
  while (headSize > 120 && ctx.measureText(head).width > IW) { headSize -= 12; ctx.font = `500 ${headSize}px ${STORY_FONT}`; }
  storyText(ctx, head, STORY_P - 6, 330 + headSize * 0.95, headSize, 500, CARD.text);
  const sub = storyLines(ctx, genres.length > 1 ? t('story.dnaMixed') : t('story.dnaSingle'), 56, 400, IW, 2);
  ctx.fillStyle = CARD.text2;
  sub.forEach((l, i) => ctx.fillText(l, STORY_P, 330 + headSize * 0.95 + 96 + i * 70));

  // Türler: her biri kendi renginde, ekranın tek renkli anı
  const rowH = 156;
  genres.slice(0, 6).forEach((g, i, arr) => {
    const y = BOTTOM - (arr.length - i) * rowH + 20;
    storyText(ctx, genreName(g.key), STORY_P, y + 44, 44, 500, CARD.text, IW - 180);
    const p = fmtPct(g.pct);
    ctx.font = `400 40px ${STORY_MONO}`;
    ctx.fillStyle = CARD.text2; ctx.fillText(p, STORY_P + IW - ctx.measureText(p).width, y + 44);
    ctx.fillStyle = CARD.raised; roundRect(ctx, STORY_P, y + 72, IW, 32, 8); ctx.fill();
    ctx.fillStyle = GENRE_OFFSETS[g.key].color;
    roundRect(ctx, STORY_P, y + 72, Math.max(32, IW * g.pct / 100), 32, 8); ctx.fill();
  });
  return c;
}

function storyTop5() {
  const [c, ctx] = storyCanvas();
  storyBrand(ctx);
  const songs = selectedSongs.slice(0, 5);
  storyKicker(ctx, t('story.topKicker', { n: songs.length }));
  const head = storyLines(ctx, t('story.topTitle'), 128, 500, IW, 2);
  ctx.fillStyle = CARD.text;
  head.forEach((l, i) => ctx.fillText(l, STORY_P, 470 + i * 132));

  const rowH = 200;
  songs.forEach((s, i) => {
    const y = BOTTOM - (songs.length - i) * rowH + 150;
    if (i) { ctx.fillStyle = CARD.line2; ctx.fillRect(STORY_P, y - 132, IW, 2); }
    storyText(ctx, String(i + 1).padStart(2, '0'), STORY_P, y - 40, 44, 400, CARD.muted, 0, STORY_MONO);
    storyText(ctx, s.title, STORY_P + 120, y - 40, 60, 500, CARD.text, IW - 120);
    storyText(ctx, s.artist || t('song.manualArtist'), STORY_P + 120, y + 20, 42, 400, CARD.text2, IW - 120);
  });
  return c;
}

function storyCurve() {
  const [c, ctx] = storyCanvas();
  storyBrand(ctx);
  storyKicker(ctx, t('story.curveKicker'));
  const head = storyLines(ctx, storyCurveLine(), 128, 500, IW, 3);
  ctx.fillStyle = CARD.text;
  head.forEach((l, i) => ctx.fillText(l, STORY_P, 470 + i * 132));

  // Eğri, koyu bir sahnenin içinde
  const boxTop = 960, boxH = 800;
  drawPanel(ctx, STORY_P, boxTop, IW, boxH, 40, CARD.deep);
  const bands = PLATFORMS[currentPlatform].bands;
  const x0 = STORY_P + 48, w = IW - 96;
  const top = boxTop + 150, bottom = boxTop + boxH - 230, mid = (top + bottom) / 2;
  const pts = curvePoints(currentGains, x0, w, top, bottom);
  ctx.strokeStyle = CARD.line2; ctx.lineWidth = 3; ctx.setLineDash([4, 16]);
  ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x0 + w, mid); ctx.stroke(); ctx.setLineDash([]);
  const many = bands.length > 6;
  drawEqLine(ctx, pts, x0, x0 + w, CARD.accent, 10, many ? 13 : 18);
  ctx.textAlign = 'center';
  pts.forEach((p, i) => {
    const g = currentGains[i] || 0;
    ctx.fillStyle = dbColor(g); ctx.font = `500 ${many ? 28 : 36}px ${STORY_MONO}`;
    ctx.fillText(fmtDb(g), p.x, p.y + (g >= 0 ? -44 : 74));
    ctx.fillStyle = CARD.muted; ctx.font = `400 ${many ? 26 : 32}px ${STORY_MONO}`;
    ctx.fillText(shortFreq(bands[i].freq), p.x, boxTop + boxH - 150);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = CARD.line2; ctx.fillRect(x0, boxTop + boxH - 112, w, 2);
  storyText(ctx, t('story.curvePill', { p: platformName(currentPlatform), n: bands.length }), x0, boxTop + boxH - 52, 34, 400, CARD.text2, w, STORY_MONO);
  return c;
}

function storyPersonaCard() {
  const [c, ctx] = storyCanvas();
  storyBrand(ctx);
  storyKicker(ctx, t('story.personaKicker'));
  const key = storyPersona();

  // Altta: rozetler, açıklama, ad (alttan yukarı)
  const chips = [];
  if (dnaState && dnaState.genres.length) {
    chips.push(t('story.genreCount', { n: dnaState.genres.length }));
    chips.push(shortGenre(dnaState.genres[0].key));
  }
  chips.push(platformName(currentPlatform).split(' / ')[0]);
  let cx = STORY_P;
  const chipY = BOTTOM - 80;
  chips.forEach(ch => { cx += storyTag(ctx, ch, cx, chipY, 80, { bg: null, stroke: CARD.line2, fg: CARD.text2, size: 36, weight: 400 }) + 16; });

  const desc = storyLines(ctx, t(`persona.${key}.desc`), 56, 400, IW, 4);
  const descTop = storyLinesUp(ctx, desc, STORY_P, chipY - 72, 76, 56, 400, CARD.text2);
  // Uzun adlar ("Main Character") kesilmesin: her kelime ve en fazla 3 satır sığana kadar küçült
  const nameText = t(`persona.${key}.name`);
  let nameSize = 240, name;
  for (;;) {
    name = storyLines(ctx, nameText, nameSize, 500, IW, 99);
    const widest = Math.max(...name.map(l => ctx.measureText(l).width));
    if ((widest <= IW && name.length <= 3) || nameSize <= 120) break;
    nameSize -= 8;
  }
  name = name.slice(0, 3);
  storyLinesUp(ctx, name, STORY_P - 6, descTop - 96, Math.round(nameSize * 0.92), nameSize, 500, CARD.accent);
  return c;
}

function storyMatch() {
  const [a, b] = matchPeople();
  const r = computeMatch(a, b);
  const [nameA, nameB] = matchNames(a, b);
  const [c, ctx] = storyCanvas();
  storyBrand(ctx);
  storyKicker(ctx, t('match.kickerResult'));
  storyText(ctx, fmtPct(r.pct), STORY_P - 10, 660, 320, 500, CARD.accent, 0, STORY_MONO);
  storyText(ctx, t('match.tier.' + matchTier(r.pct)), STORY_P, 810, 104, 500, CARD.text, IW);
  storyText(ctx, `${nameA} × ${nameB}`, STORY_P, 900, 50, 400, CARD.text2, IW);

  const boxTop = BOTTOM - 520;
  drawPanel(ctx, STORY_P, boxTop, IW, 520, 40, CARD.deep);
  const x0 = STORY_P + 48, w = IW - 96, top = boxTop + 70, bottom = boxTop + 360;
  ctx.strokeStyle = CARD.line2; ctx.lineWidth = 3; ctx.setLineDash([4, 16]);
  ctx.beginPath(); ctx.moveTo(x0, (top + bottom) / 2); ctx.lineTo(x0 + w, (top + bottom) / 2); ctx.stroke(); ctx.setLineDash([]);
  [[r.A, MATCH_COLORS.a], [r.B, MATCH_COLORS.b]].forEach(([st, col]) => {
    drawEqLine(ctx, curvePoints(st.curve, x0, w, top, bottom, MATCH_CURVE_RANGE), x0, x0 + w, col, 10, 0);
  });
  let lx = x0;
  [[nameA, MATCH_COLORS.a], [nameB, MATCH_COLORS.b]].forEach(([n, col]) => {
    ctx.fillStyle = col; roundRect(ctx, lx, boxTop + 430, 42, 8, 4); ctx.fill();
    ctx.fillStyle = CARD.text2; ctx.font = `400 38px ${STORY_FONT}`;
    const label = fitText(ctx, n, w / 2 - 80);
    ctx.fillText(label, lx + 60, boxTop + 446);
    lx += 60 + ctx.measureText(label).width + 48;
  });
  return c;
}

function storyOutro() {
  const [c, ctx] = storyCanvas();
  storyBrand(ctx);

  // Altta düz "Arkadaşınla eşleş" kartı
  const ph = 200, py = BOTTOM - ph;
  drawPanel(ctx, STORY_P, py, IW, ph, 40);
  drawLogo(ctx, STORY_P + 48, py + ph / 2 - 36, 72);
  storyText(ctx, t('match.invite'), STORY_P + 152, py + ph / 2 + 16, 46, 500, CARD.text, IW - 200);

  // Adres: kartın tek vurgusu
  const hostY = py - 104 - 96;
  storyTag(ctx, shareHost(), STORY_P, hostY, 104, { bg: CARD.accent, fg: CARD.onAccent, size: 48, weight: 500, family: STORY_MONO });
  const desc = storyLines(ctx, t('story.outroDesc'), 56, 400, IW, 3);
  const descTop = storyLinesUp(ctx, desc, STORY_P, hostY - 80, 76, 56, 400, CARD.text2);
  const head = storyLines(ctx, t('story.outroTitle'), 200, 500, IW, 3);
  storyLinesUp(ctx, head, STORY_P - 6, descTop - 88, 192, 200, 500, CARD.text);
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
  if (matchMode && computeMatch(...matchPeople())) {
    list.push({ key: 'match', alt: () => t('match.kickerResult'), render: storyMatch });
  }
  list.push({ key: 'outro', alt: () => t('story.outroTitle'), render: storyOutro });
  return list;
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
  trackEvent('stories-open');
  storyClearCache();
  storySlides = buildStorySlides();
  const dlg = $('storyDialog');
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  $('storyImg').removeAttribute('src');
  await loadCardFonts();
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
  trackEvent('stories-share-all');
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
