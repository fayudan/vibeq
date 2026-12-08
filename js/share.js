// VibEQ — paylaşım: link (URL hash) ve görsel kart (canvas → PNG).

// ---------- Link ----------
function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s) {
  const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

// Paylaşılan linklerin tabanı: sayfa adresi, sorgu dizesi olmadan. Ziyaretçinin geldiği
// reklam / takip parametreleri (fbclid, utm_...) paylaştığı linke taşınmasın.
function pageUrl() { return location.href.split(/[?#]/)[0]; }

// Linke kapak görseli URL'leri girmez (link kısa kalsın)
function buildShareUrl() {
  const st = captureState();
  st.s = st.s.map(({ t, a, g }) => ({ t, a, g }));
  return pageUrl() + '#s=' + b64urlEncode(JSON.stringify(st));
}

function readShareHash() {
  const m = /[#&]s=([A-Za-z0-9_-]+)/.exec(location.hash || '');
  if (!m) return null;
  try {
    const st = JSON.parse(b64urlDecode(m[1]));
    return st && typeof st === 'object' ? st : null;
  } catch (e) { return null; }
}

function copyShareLink() {
  trackEvent('copy-link');
  const url = buildShareUrl();
  copyText(url).then(ok => { if (ok) toast(t('act.linkCopied')); });
}

// ---------- Görsel kart ----------
function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width <= maxWidth || !line) { line = test; }
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = last + '…';
  }
  return lines;
}

function fitText(ctx, text, maxWidth) {
  let s = String(text);
  if (ctx.measureText(s).width <= maxWidth) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxWidth) s = s.slice(0, -1);
  return s + '…';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Kart renkleri (css/style.css ile aynı gece stüdyosu paleti).
// Zemin ve yüzeyler sakin; renk yalnızca eğride, DNA çubuklarında ve tek vurguda.
const CARD = {
  deep: '#07080d', bg: '#0b0d14', card: '#11141c', raised: '#1a1e28',
  line: 'rgba(238,240,245,0.08)', line2: 'rgba(238,240,245,0.16)',
  text: '#eef0f5', text2: '#a3a9b8', muted: '#7a8296',
  accent: '#E8FF5A', onAccent: '#0b0d14', cut: '#FF5CA8', seriesB: '#B8F2FF'
};
const CARD_FONT = '"Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", sans-serif';
const CARD_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

async function loadCardFonts() {
  try {
    await Promise.all([
      document.fonts.load(`500 64px ${CARD_FONT}`),
      document.fonts.load(`400 28px ${CARD_FONT}`),
      document.fonts.load(`400 24px ${CARD_MONO}`),
      document.fonts.load(`500 24px ${CARD_MONO}`)
    ]);
  } catch (e) {}
}

function drawLogo(ctx, x, y, s) {
  // 4 çubuklu VibEQ logosu (favicon.svg ile aynı oranlar), tek renk; (x, y) sol üst
  const k = s / 30;
  ctx.fillStyle = CARD.accent;
  [[2, 12, 5, 14], [10, 4, 5, 22], [18, 9, 5, 17], [26, 15, 3, 11]].forEach(([bx, by, bw, bh]) => {
    roundRect(ctx, x + bx * k, y + by * k, bw * k, bh * k, 1.5 * k);
    ctx.fill();
  });
}

// Logo + kelime marka, sol üstte
function drawBrand(ctx, x, y, s) {
  drawLogo(ctx, x, y, s);
  ctx.fillStyle = CARD.text; ctx.font = `600 ${Math.round(s * 0.8)}px ${CARD_FONT}`;
  ctx.fillText('vibeq', x + s * 1.2, y + s * 0.8);
}

// Kart yüzeyi: bir kademe açık zemin + ince kenar, gölgesiz ve düz
function drawPanel(ctx, x, y, w, h, r, fill = CARD.card) {
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = CARD.line2; ctx.lineWidth = 2; roundRect(ctx, x + 1, y + 1, w - 2, h - 2, r - 1); ctx.stroke();
}

// Yatay ince çizgi
function drawHairline(ctx, x, y, w) {
  ctx.fillStyle = CARD.line2; ctx.fillRect(x, Math.round(y), w, 2);
}

// Tür çubukları: aralarında küçük boşluk, her tür kendi renginde
function drawGenreBars(ctx, genres, x, y, w, h, frac) {
  ctx.fillStyle = CARD.raised; roundRect(ctx, x, y, w, h, Math.min(8, h / 2)); ctx.fill();
  const gap = 4, n = genres.length;
  if (!n) return;
  ctx.save(); roundRect(ctx, x, y, w, h, Math.min(8, h / 2)); ctx.clip();
  const usable = w - gap * (n - 1);
  let bx = x;
  genres.forEach(g => {
    const bw = usable * frac(g);
    ctx.fillStyle = GENRE_OFFSETS[g.key].color;
    ctx.fillRect(bx, y, bw, h);
    bx += bw + gap;
  });
  ctx.restore();
}

// EQ eğrisi: düz vurgu çizgisi, koyu dolgulu noktalar; parıltı yok
function drawEqLine(ctx, pts, x0, x1, color, width, dotR) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(curveLineD(pts, x0, x1)));
  if (!dotR) return;
  pts.forEach(p => {
    ctx.fillStyle = CARD.card; ctx.beginPath(); ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, width * 0.6); ctx.stroke();
  });
}

function dbColor(g) { return g > 0 ? CARD.accent : g < 0 ? CARD.cut : CARD.muted; }
function fmtDb(g) { return (g > 0 ? '+' : '') + g; }

async function renderShareCard() {
  await loadCardFonts();

  const W = 1080, H = 1350, M = 72;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = CARD.bg; ctx.fillRect(0, 0, W, H);
  drawBrand(ctx, M, 64, 48);

  // Kart: düz, gölgesiz yüzey
  const CX = M, CY = 160, CW = W - M * 2, CH = 1000, P = 56;
  drawPanel(ctx, CX, CY, CW, CH, 40);
  const L = CX + P, IW = CW - P * 2;
  let y = CY + P + 24;

  // Marka (mono, sakin) + model (başlık)
  const brand = pick(selectedDevice, 'brand');
  if (brand) {
    ctx.fillStyle = CARD.muted; ctx.font = `400 24px ${CARD_MONO}`;
    ctx.fillText(fitText(ctx, brand, IW), L, y);
    y += 64;
  } else {
    y += 32;
  }
  ctx.fillStyle = CARD.text; ctx.font = `500 60px ${CARD_FONT}`;
  wrapLines(ctx, pick(selectedDevice, 'model'), IW, 2).forEach((l, i) => {
    if (i) y += 68;
    ctx.fillText(l, L, y);
  });

  // Müzik DNA
  y += 48;
  ctx.fillStyle = CARD.text2; ctx.font = `400 28px ${CARD_FONT}`;
  ctx.fillText(fitText(ctx, dnaLabel(), IW), L, y);
  const genres = dnaState ? dnaState.genres : [];
  const barY = y + 24, barH = 16;
  drawGenreBars(ctx, genres, L, barY, IW, barH, g => g.pct / 100);
  y = barY + barH;
  if (genres.length) {
    // Etiketler sığmazsa ikinci satıra iner (en fazla iki satır)
    let tx = L, ty = y + 40, line = 0;
    ctx.font = `400 21px ${CARD_MONO}`;
    genres.forEach(g => {
      const label = `${genreName(g.key)} ${g.pct}%`;
      const w = 22 + ctx.measureText(label).width;
      if (tx + w > L + IW && tx > L) { if (line === 1) return; line = 1; tx = L; ty += 36; }
      ctx.fillStyle = GENRE_OFFSETS[g.key].color; roundRect(ctx, tx, ty - 13, 12, 12, 3); ctx.fill();
      ctx.fillStyle = CARD.text2; ctx.fillText(label, tx + 22, ty);
      tx += w + 28;
    });
    y = ty;
  }

  // EQ eğrisi: üstte ve altta ince çizgi arasında, mono dB okumaları
  const chartTop = y + 32, chartH = 300, labelH = 40;
  drawHairline(ctx, L, chartTop, IW);
  const top = chartTop + 64, bottom = chartTop + chartH - labelH - 40;
  const pts = curvePoints(currentGains, L, IW, top, bottom);
  const midY = (top + bottom) / 2;
  ctx.strokeStyle = CARD.line2; ctx.lineWidth = 2; ctx.setLineDash([3, 10]);
  ctx.beginPath(); ctx.moveTo(L, midY); ctx.lineTo(L + IW, midY); ctx.stroke();
  ctx.setLineDash([]);

  const bands = PLATFORMS[currentPlatform].bands;
  const small = bands.length > 6;
  drawEqLine(ctx, pts, L, L + IW, CARD.accent, 5, small ? 7 : 9);
  ctx.textAlign = 'center';
  pts.forEach((p, i) => {
    const g = currentGains[i] || 0;
    ctx.fillStyle = dbColor(g); ctx.font = `500 ${small ? 18 : 22}px ${CARD_MONO}`;
    ctx.fillText(fmtDb(g), p.x, p.y + (g >= 0 ? -24 : 42));
    ctx.fillStyle = CARD.muted; ctx.font = `400 ${small ? 16 : 19}px ${CARD_MONO}`;
    ctx.fillText(small ? shortFreq(bands[i].freq) : bands[i].label, p.x, chartTop + chartH - 16);
  });
  ctx.textAlign = 'left';
  drawHairline(ctx, L, chartTop + chartH, IW);

  // Platform + şarkılar
  y = chartTop + chartH + 52;
  ctx.fillStyle = CARD.muted; ctx.font = `400 22px ${CARD_MONO}`;
  ctx.fillText(platformName(currentPlatform), L, y);
  selectedSongs.slice(0, 5).forEach((s, i) => {
    y += 48;
    if (y > CY + CH - P + 10) return;
    ctx.fillStyle = CARD.muted; ctx.font = `400 22px ${CARD_MONO}`;
    ctx.fillText(String(i + 1), L, y);
    ctx.fillStyle = CARD.text; ctx.font = `400 28px ${CARD_FONT}`;
    const label = s.artist ? `${s.title}, ${s.artist}` : s.title;
    ctx.fillText(fitText(ctx, label, IW - 44), L + 40, y);
  });

  // Alt bilgi: adres, slogan, QR
  const QR = 112, fy = H - 72;
  ctx.fillStyle = CARD.text2; ctx.font = `400 24px ${CARD_MONO}`;
  ctx.fillText(shareHost(), M, fy);
  drawQr(ctx, 'https://vibeqaudio.com', W - M - QR, H - 40 - QR, QR);
  ctx.fillStyle = CARD.muted; ctx.font = `400 24px ${CARD_FONT}`;
  const tag = fitText(ctx, t('card.tagline'), W - M - QR - 32 - M - 320);
  ctx.fillText(tag, W - M - QR - 32 - ctx.measureText(tag).width, fy);

  return c;
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// Canvas'ı paylaşır (dokunmatik cihazda paylaşım menüsü) ya da PNG olarak indirir
async function deliverCanvas(canvas, fileName, shareText, url) {
  const blob = await canvasToBlob(canvas);
  if (!blob) return;
  const file = new File([blob], fileName, { type: 'image/png' });
  const isTouch = navigator.maxTouchPoints > 0;
  if (isTouch && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: shareText, url });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return; // kullanıcı vazgeçti
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(t('act.cardDone'));
}

async function shareCard() {
  trackEvent('card-download');
  const btn = $('shareCardBtn');
  btn.disabled = true;
  toast(t('act.cardMaking'));
  try {
    const canvas = await renderShareCard();
    await deliverCanvas(canvas, 'vibeq-' + selectedDevice.id + '.png',
      t('act.shareText', { dev: deviceName(selectedDevice) }), buildShareUrl());
  } finally {
    btn.disabled = false;
  }
}

function bindShareUi() {
  $('copyLinkBtn').addEventListener('click', copyShareLink);
  $('shareCardBtn').addEventListener('click', shareCard);
}
