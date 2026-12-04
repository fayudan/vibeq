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

// Linke kapak görseli URL'leri girmez (link kısa kalsın)
function buildShareUrl() {
  const st = captureState();
  st.s = st.s.map(({ t, a, g }) => ({ t, a, g }));
  return location.href.split('#')[0] + '#s=' + b64urlEncode(JSON.stringify(st));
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
  if (typeof trackEvent === 'function') trackEvent('copy-link');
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

// Kart renkleri (css/style.css ile aynı palet)
const CARD = {
  violet: '#5B2BFF', pink: '#FF5CA8', tangerine: '#FF7A1A', ice: '#B8F2FF',
  ink: '#14072E', lemon: '#E8FF5A', lilac: '#D9CFFF', mute: '#B8A8F0'
};

function drawLogo(ctx, x, y, s) {
  // 4 çubuklu VibEQ logosu (favicon.svg ile aynı oranlar), (x, y) sol üst
  const k = s / 30;
  [[2, 12, 5, 14, CARD.lemon], [10, 4, 5, 22, CARD.pink], [18, 9, 5, 17, CARD.tangerine], [26, 15, 3, 11, CARD.ice]]
    .forEach(([bx, by, bw, bh, col]) => {
      ctx.fillStyle = col;
      roundRect(ctx, x + bx * k, y + by * k, bw * k, bh * k, (bw * k) / 2);
      ctx.fill();
    });
}

async function renderShareCard() {
  const FONT = '"Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", sans-serif';
  try {
    await Promise.all([
      document.fonts.load(`800 64px ${FONT}`),
      document.fonts.load(`600 28px ${FONT}`),
      document.fonts.load(`400 24px ${FONT}`)
    ]);
  } catch (e) {}

  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  // Zemin: voltaj moru
  ctx.fillStyle = CARD.violet; ctx.fillRect(0, 0, W, H);

  // Üst: logo
  drawLogo(ctx, 72, 66, 52);
  ctx.fillStyle = '#fff'; ctx.font = `800 52px ${FONT}`;
  ctx.fillText('vibeq', 140, 112);

  // Eğik mürekkep kart + pembe gölge
  const CX = 96, CY = 176, CW = W - 192, CH = 1000, R = 48, P = 56;
  ctx.save();
  ctx.translate(CX + CW / 2, CY + CH / 2);
  ctx.rotate(-2.5 * Math.PI / 180);
  ctx.translate(-CW / 2, -CH / 2);
  ctx.fillStyle = CARD.pink; roundRect(ctx, 18, 18, CW, CH, R); ctx.fill();
  ctx.fillStyle = CARD.ink; roundRect(ctx, 0, 0, CW, CH, R); ctx.fill();

  const IW = CW - P * 2;
  let y = P + 58;

  // Cihaz
  ctx.fillStyle = '#fff'; ctx.font = `800 64px ${FONT}`;
  wrapLines(ctx, deviceName(selectedDevice), IW, 2).forEach((l, i) => {
    if (i) y += 68;
    ctx.fillText(l, P, y);
  });

  // DNA
  y += 50;
  ctx.fillStyle = CARD.lilac; ctx.font = `500 30px ${FONT}`;
  ctx.fillText(fitText(ctx, dnaLabel(), IW), P, y);

  const barY = y + 24, barH = 22;
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(ctx, P, barY, IW, barH, 11); ctx.fill();
  if (dnaState && dnaState.genres.length) {
    ctx.save();
    roundRect(ctx, P, barY, IW, barH, 11); ctx.clip();
    let bx = P;
    dnaState.genres.forEach(g => {
      const w = IW * g.pct / 100;
      ctx.fillStyle = GENRE_OFFSETS[g.key].color;
      ctx.fillRect(bx, barY, w, barH);
      bx += w;
    });
    ctx.restore();
    let tx = P; const ty = barY + barH + 38;
    ctx.font = `600 22px ${FONT}`;
    dnaState.genres.forEach(g => {
      const label = `${genreName(g.key)} ${g.pct}%`;
      if (tx + ctx.measureText(label).width > P + IW) return;
      ctx.fillStyle = GENRE_OFFSETS[g.key].color;
      ctx.fillText(label, tx, ty);
      tx += ctx.measureText(label).width + 30;
    });
    y = ty + 18;
  } else {
    y = barY + barH + 18;
  }

  // Neon EQ eğrisi (sayfadaki eğriyle aynı yerleşim: eşit aralıklı bantlar)
  const chartTop = y + 28, chartH = 270, labelH = 36;
  const top = chartTop + 34, bottom = chartTop + chartH - labelH - 18;
  const pts = curvePoints(currentGains, P, IW, top, bottom);
  const midY = (top + bottom) / 2;

  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]);
  ctx.beginPath(); ctx.moveTo(P, midY); ctx.lineTo(P + IW, midY); ctx.stroke();
  ctx.setLineDash([]);

  const curve = new Path2D(curveLineD(pts, P, P + IW));
  ctx.save();
  ctx.shadowColor = CARD.lemon; ctx.shadowBlur = 22;
  ctx.strokeStyle = CARD.lemon; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(curve);
  ctx.restore();

  const bands = PLATFORMS[currentPlatform].bands;
  const small = bands.length > 6;
  ctx.textAlign = 'center';
  pts.forEach((p, i) => {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, small ? 7 : 9, 0, Math.PI * 2); ctx.fill();
    const g = currentGains[i] || 0;
    ctx.font = `700 ${small ? 19 : 24}px ${FONT}`;
    ctx.fillText((g > 0 ? '+' : '') + g, p.x, p.y + (g >= 0 ? -20 : 38));
    ctx.fillStyle = CARD.mute; ctx.font = `500 ${small ? 17 : 20}px ${FONT}`;
    ctx.fillText(bands[i].label, p.x, chartTop + chartH - 6);
  });
  ctx.textAlign = 'left';

  // Platform
  y = chartTop + chartH + 48;
  ctx.fillStyle = CARD.lemon; ctx.font = `700 24px ${FONT}`;
  ctx.fillText(platformName(currentPlatform), P, y);

  // Şarkılar
  const songs = selectedSongs.slice(0, 5);
  songs.forEach((s, i) => {
    y += 46;
    if (y > CH - P + 10) return;
    ctx.fillStyle = CARD.pink; ctx.font = `800 26px ${FONT}`;
    ctx.fillText(String(i + 1), P, y);
    ctx.fillStyle = '#fff'; ctx.font = `500 28px ${FONT}`;
    const label = s.artist ? `${s.title}, ${s.artist}` : s.title;
    ctx.fillText(fitText(ctx, label, IW - 48), P + 44, y);
  });
  ctx.restore();

  // Alt bilgi (mor zemin üzerinde)
  ctx.fillStyle = '#fff'; ctx.font = `700 26px ${FONT}`;
  ctx.fillText(shareHost(), 72, H - 64);
  ctx.fillStyle = CARD.lilac; ctx.font = `500 26px ${FONT}`;
  // Sağ altta vibeqaudio.com'a giden küçük QR
  const QR = 124;
  if (typeof drawQr === 'function') drawQr(ctx, 'https://vibeqaudio.com', W - 72 - QR, H - 26 - QR, QR);
  const tag = fitText(ctx, t('card.tagline'), W - 72 - QR - 28 - 72 - 300);
  ctx.fillText(tag, W - 72 - QR - 28 - ctx.measureText(tag).width, H - 64);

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
  if (typeof trackEvent === 'function') trackEvent('card-download');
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
  if ($('liveCardBtn')) $('liveCardBtn').addEventListener('click', shareCard);
}
