// VibeEQ — paylaşım: link (URL hash) ve görsel kart (canvas → PNG).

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
  const url = buildShareUrl();
  copyText(url).then(() => toast(t('act.linkCopied')));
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

async function renderShareCard() {
  try { await document.fonts.load('700 40px Inter'); await document.fonts.load('600 20px "IBM Plex Mono"'); } catch (e) {}

  const W = 1080, H = 1350, P = 72;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const SANS = 'Inter, -apple-system, "Segoe UI", sans-serif';
  const MONO = '"IBM Plex Mono", ui-monospace, monospace';

  // Zemin
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#14161A'); bg.addColorStop(1, '#0C0D10');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#262A33'; ctx.lineWidth = 2;
  roundRect(ctx, 24, 24, W - 48, H - 48, 28); ctx.stroke();

  // Başlık satırı
  ctx.fillStyle = '#D97736'; ctx.font = `700 30px ${MONO}`; ctx.textBaseline = 'alphabetic';
  ctx.fillText('VibeEQ', P, 120);
  ctx.fillStyle = '#8E94A0'; ctx.font = `600 22px ${MONO}`;
  ctx.fillText('/ ACOUSTIC LAB', P + 130, 120);

  // Cihaz
  ctx.fillStyle = '#F3F4F6'; ctx.font = `800 62px ${SANS}`;
  const devLines = wrapLines(ctx, deviceName(selectedDevice), W - P * 2, 2);
  let y = 215;
  devLines.forEach(l => { ctx.fillText(l, P, y); y += 72; });

  // DNA
  ctx.fillStyle = '#8E94A0'; ctx.font = `600 30px ${SANS}`;
  ctx.fillText(fitText(ctx, dnaLabel(), W - P * 2), P, y + 4);
  y += 38;

  const barY = y + 8, barH = 22, barW = W - P * 2;
  ctx.fillStyle = '#1C1F26'; roundRect(ctx, P, barY, barW, barH, 11); ctx.fill();
  if (dnaState && dnaState.genres.length) {
    ctx.save();
    roundRect(ctx, P, barY, barW, barH, 11); ctx.clip();
    let bx = P;
    dnaState.genres.forEach(g => {
      const w = barW * g.pct / 100;
      ctx.fillStyle = GENRE_OFFSETS[g.key].color;
      ctx.fillRect(bx, barY, w, barH);
      bx += w;
    });
    ctx.restore();
    let tx = P; const ty = barY + barH + 38;
    ctx.font = `600 22px ${SANS}`;
    dnaState.genres.forEach(g => {
      const label = `${genreName(g.key)} ${g.pct}%`;
      ctx.fillStyle = GENRE_OFFSETS[g.key].color;
      ctx.fillText(label, tx, ty);
      tx += ctx.measureText(label).width + 34;
    });
    y = ty + 36;
  } else {
    y = barY + barH + 40;
  }

  // EQ eğrisi
  const chartX = P, chartW = W - P * 2, chartTop = y + 20, chartH = 380;
  ctx.fillStyle = '#14161A'; roundRect(ctx, chartX, chartTop, chartW, chartH, 18); ctx.fill();
  ctx.strokeStyle = '#262A33'; ctx.lineWidth = 2; roundRect(ctx, chartX, chartTop, chartW, chartH, 18); ctx.stroke();

  const innerX = chartX + 36, innerW = chartW - 72, innerTop = chartTop + 50, innerH = chartH - 110;
  const midY = innerTop + innerH / 2;
  const range = 12;
  const fx = (f) => innerX + innerW * (Math.log(f / 20) / Math.log(20000 / 20));
  const gy = (g) => midY - (g / range) * (innerH / 2);

  ctx.strokeStyle = '#262A33'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]);
  [-range, -range / 2, 0, range / 2, range].forEach(g => {
    ctx.beginPath(); ctx.moveTo(innerX, gy(g)); ctx.lineTo(innerX + innerW, gy(g)); ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.fillStyle = '#5C626E'; ctx.font = `500 18px ${MONO}`;
  ctx.fillText('+12', innerX, gy(range) - 6);
  ctx.fillText('0 dB', innerX, gy(0) - 6);

  const bands = PLATFORMS[currentPlatform].bands;
  const pts = [{ x: innerX, y: gy(currentGains[0]) }]
    .concat(bands.map((b, i) => ({ x: fx(b.freq), y: gy(currentGains[i] || 0) })))
    .concat([{ x: innerX + innerW, y: gy(currentGains[bands.length - 1] || 0) }]);

  const path = new Path2D();
  path.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6, cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6, cp2y = p2.y - (p3.y - p1.y) / 6;
    path.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
  }
  const area = new Path2D(path);
  area.lineTo(innerX + innerW, midY); area.lineTo(innerX, midY); area.closePath();
  const ag = ctx.createLinearGradient(0, innerTop, 0, innerTop + innerH);
  ag.addColorStop(0, 'rgba(217,119,54,0.38)'); ag.addColorStop(0.5, 'rgba(217,119,54,0.04)'); ag.addColorStop(1, 'rgba(217,119,54,0.30)');
  ctx.fillStyle = ag; ctx.fill(area);
  ctx.strokeStyle = '#D97736'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(path);

  ctx.font = `600 19px ${MONO}`; ctx.textAlign = 'center';
  bands.forEach((b, i) => {
    const px = fx(b.freq), py = gy(currentGains[i] || 0);
    ctx.fillStyle = '#F3F4F6'; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8E94A0';
    ctx.fillText(b.label.replace(' ', ''), px, chartTop + chartH - 20);
    ctx.fillStyle = '#F3F4F6';
    const g = currentGains[i] || 0;
    ctx.fillText((g > 0 ? '+' : '') + g, px, py + (g >= 0 ? -18 : 32));
  });
  ctx.textAlign = 'left';

  // Platform
  y = chartTop + chartH + 54;
  ctx.fillStyle = '#8E94A0'; ctx.font = `600 22px ${MONO}`;
  ctx.fillText(platformName(currentPlatform).toUpperCase(), P, y);
  y += 22;

  // Şarkılar
  ctx.font = `600 28px ${SANS}`;
  const songs = selectedSongs.slice(0, 5);
  songs.forEach((s, i) => {
    y += 46;
    ctx.fillStyle = '#D97736'; ctx.font = `700 24px ${MONO}`;
    ctx.fillText(String(i + 1), P, y);
    ctx.fillStyle = '#F3F4F6'; ctx.font = `600 28px ${SANS}`;
    const label = s.artist ? `${s.title} — ${s.artist}` : s.title;
    ctx.fillText(fitText(ctx, label, W - P * 2 - 50), P + 44, y);
  });

  // Alt bilgi
  ctx.fillStyle = '#5C626E'; ctx.font = `600 22px ${MONO}`;
  const host = location.protocol === 'file:' ? 'VibeEQ' : (location.host + location.pathname).replace(/\/$/, '');
  ctx.fillText(host, P, H - 78);
  ctx.fillStyle = '#8E94A0'; ctx.font = `500 22px ${SANS}`;
  const tag = getLang() === 'tr' ? 'Cihazın + 5 şarkın = sana özel EQ' : 'Your device + 5 songs = your EQ';
  const tw = ctx.measureText(tag).width;
  ctx.fillText(tag, W - P - tw, H - 78);

  return c;
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

async function shareCard() {
  const btn = $('shareCardBtn');
  btn.disabled = true;
  toast(t('act.cardMaking'));
  try {
    const canvas = await renderShareCard();
    const blob = await canvasToBlob(canvas);
    if (!blob) return;
    const file = new File([blob], 'vibeeq.png', { type: 'image/png' });
    const isTouch = navigator.maxTouchPoints > 0;
    if (isTouch && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: t('act.shareText', { dev: deviceName(selectedDevice) }), url: buildShareUrl() });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return; // kullanıcı vazgeçti
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vibeeq-' + selectedDevice.id + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(t('act.cardDone'));
  } finally {
    btn.disabled = false;
  }
}

function bindShareUi() {
  $('copyLinkBtn').addEventListener('click', copyShareLink);
  $('shareCardBtn').addEventListener('click', shareCard);
}
