// VibEQ — Vibe eşleşmesi (sunucusuz, link tabanlı).
//   #m=<davet> : arkadaşın profili gelir. Açan kişinin kendi ayarları korunur;
//                kendi cihazını ve şarkılarını seçtikçe uyum skoru canlı hesaplanır.
//   #v=<sonuç> : iki profil birden; linki açan herkes aynı sonucu görür.
// Linkte yalnızca takma ad, cihaz adı ve şarkılar (ad, sanatçı, tür) bulunur.

const MATCH_NICK_KEY = 'vibeeq.nick';
const MATCH_REF_LABELS = ['60 Hz', '230 Hz', '910 Hz', '3.6 kHz', '14 kHz'];
const MATCH_CURVE_RANGE = 6;
const MATCH_COLORS = { a: '#FF5CA8', b: '#B8F2FF' };

let matchMode = null; // null | 'invite' | 'result'
let matchA = null;    // { n, dn, s: [{ t, a, g }] }
let matchB = null;    // yalnızca 'result' modunda

function fmtPct(p) { return p + '%'; }

function getNick() {
  try { return (localStorage.getItem(MATCH_NICK_KEY) || '').trim().slice(0, 20); } catch (e) { return ''; }
}
function setNick(v) {
  try { localStorage.setItem(MATCH_NICK_KEY, String(v || '').trim().slice(0, 20)); } catch (e) {}
}

// Linkten gelen profili doğrula ve kırp
function cleanProfile(p) {
  if (!p || typeof p !== 'object' || !Array.isArray(p.s)) return null;
  const s = p.s.slice(0, 5)
    .filter(x => x && typeof x.t === 'string' && x.t.trim() && GENRE_OFFSETS[x.g])
    .map(x => ({ t: x.t.slice(0, 120), a: String(x.a || '').slice(0, 120), g: x.g }));
  return { n: String(p.n || '').trim().slice(0, 20), dn: String(p.dn || '').slice(0, 60), s };
}

function myProfile() {
  return {
    n: getNick(),
    dn: deviceName(selectedDevice),
    s: selectedSongs.map(x => ({ t: x.title, a: x.artist || '', g: x.genreKey }))
  };
}

function matchPeople() {
  return matchMode === 'invite' ? [matchA, myProfile()] : [matchA, matchB];
}

function matchNames(a, b) {
  if (matchMode === 'invite') return [a.n || t('match.friend'), b.n || t('match.you')];
  return [a.n || t('match.p1'), b.n || t('match.p2')];
}

// ---------- Skor ----------
// Tür dağılımı + türlerden gelen 5 noktalı tat eğrisi (cihazdan bağımsız)
function profileStats(p) {
  const counts = {};
  p.s.forEach(x => { counts[x.g] = (counts[x.g] || 0) + 1; });
  const total = p.s.length || 1;
  const genres = Object.keys(counts)
    .map(k => ({ key: k, r: counts[k] / total, pct: Math.round(counts[k] / total * 100) }))
    .sort((x, y) => y.r - x.r);
  const curve = [0, 0, 0, 0, 0];
  genres.forEach(g => GENRE_OFFSETS[g.key].offsets.forEach((v, i) => { curve[i] += v * g.r; }));
  return { genres, curve };
}

const normKey = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

// %60 Müzik DNA örtüşmesi + %25 tat eğrisi benzerliği + %15 ortak sanatçı/şarkı
function computeMatch(a, b) {
  if (!a || !b || !a.s.length || !b.s.length) return null;
  const A = profileStats(a), B = profileStats(b);
  const rA = {}, rB = {};
  A.genres.forEach(g => { rA[g.key] = g.r; });
  B.genres.forEach(g => { rB[g.key] = g.r; });

  let dna = 0;
  Object.keys(GENRE_OFFSETS).forEach(k => { dna += Math.min(rA[k] || 0, rB[k] || 0); });

  const meanDiff = A.curve.reduce((sum, v, i) => sum + Math.abs(v - B.curve[i]), 0) / A.curve.length;
  const curve = Math.max(0, 1 - meanDiff / 3);

  const artistsA = new Map();
  a.s.forEach(x => { const k = normKey(x.a); if (k) artistsA.set(k, x.a); });
  const shared = [];
  const seen = new Set();
  b.s.forEach(x => {
    const k = normKey(x.a);
    if (k && artistsA.has(k) && !seen.has(k)) { seen.add(k); shared.push(artistsA.get(k)); }
  });
  const songsA = new Set(a.s.map(x => normKey(x.t) + '|' + normKey(x.a)));
  const sharedSongs = b.s.filter(x => songsA.has(normKey(x.t) + '|' + normKey(x.a))).length;
  const common = Math.min(1, (shared.length + sharedSongs) / 3);

  return {
    pct: Math.round(100 * (0.6 * dna + 0.25 * curve + 0.15 * common)),
    dna: Math.round(dna * 100),
    curve: Math.round(curve * 100),
    common: Math.round(common * 100),
    shared, A, B
  };
}

function matchTier(p) { return p >= 85 ? 'soul' : p >= 70 ? 'freq' : p >= 50 ? 'ok' : 'opp'; }

// ---------- Linkler ----------
function baseUrl() { return location.href.split('#')[0]; }

function inviteUrl() {
  return baseUrl() + '#m=' + b64urlEncode(JSON.stringify(Object.assign({ v: 1 }, myProfile())));
}

function resultUrl() {
  const [a, b] = matchPeople();
  return baseUrl() + '#v=' + b64urlEncode(JSON.stringify({ v: 1, a, b }));
}

function readMatchHash() {
  const h = location.hash || '';
  let m = /[#&]m=([A-Za-z0-9_-]+)/.exec(h);
  if (m) {
    try {
      const a = cleanProfile(JSON.parse(b64urlDecode(m[1])));
      if (a && a.s.length) return { mode: 'invite', a };
    } catch (e) {}
    return { mode: 'bad' };
  }
  m = /[#&]v=([A-Za-z0-9_-]+)/.exec(h);
  if (m) {
    try {
      const o = JSON.parse(b64urlDecode(m[1]));
      const a = cleanProfile(o && o.a), b = cleanProfile(o && o.b);
      if (a && b && a.s.length && b.s.length) return { mode: 'result', a, b };
    } catch (e) {}
    return { mode: 'bad' };
  }
  return null;
}

// ---------- Arayüz ----------
function renderMatchPerson(el, name, p, side) {
  const st = profileStats(p);
  const color = MATCH_COLORS[side];
  const bars = st.genres.map(g =>
    `<span style="width:${g.pct}%;background:${GENRE_OFFSETS[g.key].color}"></span>`).join('');
  const tags = st.genres.map(g =>
    `<span><i style="background:${GENRE_OFFSETS[g.key].color}"></i>${escapeHtml(genreName(g.key))} ${escapeHtml(fmtPct(g.pct))}</span>`).join('');
  const songs = p.s.length
    ? p.s.map(x => `<li>${escapeHtml(x.a ? `${x.t}, ${x.a}` : x.t)}</li>`).join('')
    : `<li class="mp-empty">${escapeHtml(t('match.noSongs'))}</li>`;
  el.innerHTML = `
    <div class="mp-name"><i style="background:${color}"></i>${escapeHtml(name)}</div>
    <div class="mp-dev">${escapeHtml(p.dn)}</div>
    <div class="mp-bars">${bars}</div>
    <div class="mp-tags">${tags}</div>
    <ol class="mp-songs">${songs}</ol>`;
}

function renderMatchCurve(svg, statsA, statsB) {
  const W = 600, top = 26, bottom = 164;
  const mid = (top + bottom) / 2;
  const line = (st, cls) => {
    if (!st) return '';
    const pts = curvePoints(st.curve, 0, W, top, bottom, MATCH_CURVE_RANGE);
    return `<path class="${cls}" d="${curveLineD(pts, 0, W)}"/>`
      + pts.map(p => `<circle class="${cls}-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6"/>`).join('');
  };
  const labels = MATCH_REF_LABELS.map((l, i) =>
    `<text x="${(W * (i + 0.5) / 5).toFixed(1)}" y="198">${l}</text>`).join('');
  svg.innerHTML = `<line class="mc-zero" x1="0" x2="${W}" y1="${mid}" y2="${mid}"/>`
    + line(statsA, 'mc-a') + line(statsB, 'mc-b') + `<g class="mc-labels">${labels}</g>`;
}

function renderMatch() {
  const sec = $('match');
  if (!sec) return;
  sec.hidden = !matchMode;
  if (!matchMode) return;

  const [a, b] = matchPeople();
  const [nameA, nameB] = matchNames(a, b);
  const r = computeMatch(a, b);

  $('matchKicker').textContent = matchMode === 'invite'
    ? t('match.kickerInvite', { n: nameA })
    : t('match.kickerResult');
  $('matchPct').textContent = r ? fmtPct(r.pct) : '—';
  $('matchLabel').textContent = r ? t('match.tier.' + matchTier(r.pct)) : t('match.waiting');
  $('matchBreakdown').textContent = r
    ? t('match.breakdown', { d: fmtPct(r.dna), c: fmtPct(r.curve), s: fmtPct(r.common) })
    : '';
  $('matchVs').textContent = `${nameA} × ${nameB}`;

  renderMatchPerson($('matchPersonA'), nameA, a, 'a');
  renderMatchPerson($('matchPersonB'), nameB, b, 'b');
  renderMatchCurve($('matchCurve'), a.s.length ? profileStats(a) : null, b.s.length ? profileStats(b) : null);
  $('matchLegendA').textContent = nameA;
  $('matchLegendB').textContent = nameB;

  const box = $('matchShared');
  box.innerHTML = r && r.shared.length
    ? r.shared.map(x => `<span class="match-chip">${escapeHtml(x)}</span>`).join('')
    : `<span class="match-none">${escapeHtml(t('match.noShared'))}</span>`;

  const invite = matchMode === 'invite';
  $('matchNickRow').hidden = !invite;
  $('matchHint').hidden = !invite;
  $('matchEditLink').hidden = !invite;
  $('matchShareBtn').disabled = !r;
  $('matchCardBtn').disabled = !r;
}

function enterMatch(info, scroll) {
  if (!info) return;
  if (info.mode === 'bad') { toast(t('match.bad')); return; }
  matchMode = info.mode;
  trackEvent(info.mode === 'invite' ? 'match-invite-opened' : 'match-result-opened');
  matchA = info.a;
  matchB = info.mode === 'result' ? info.b : null;
  const nick = $('matchNick');
  if (nick) nick.value = getNick();
  renderMatch();
  if (scroll && typeof wizGo === 'function') wizGo('match');
}

function closeMatch() {
  matchMode = null; matchA = null; matchB = null;
  try { history.replaceState(null, '', baseUrl()); } catch (e) {}
  renderMatch();
}

// ---------- Davet penceresi ----------
function openInviteDialog() {
  if (!selectedSongs.length) {
    toast(t('match.needSongs'));
    if (typeof wizGo === 'function') wizGo('music');
    return;
  }
  const dlg = $('matchDialog');
  $('matchDlgNick').value = getNick();
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
}

function copyInvite() {
  if (typeof trackEvent === 'function') trackEvent('match-invite');
  setNick($('matchDlgNick').value);
  if ($('matchNick')) $('matchNick').value = getNick();
  copyText(inviteUrl()).then((ok) => {
    if (ok) toast(t('match.copied'));
    $('matchDialog').close();
  });
  queueVisuals();
}

function copyResult() {
  if (typeof trackEvent === 'function') trackEvent('match-result-link');
  if (!computeMatch(...matchPeople())) return;
  copyText(resultUrl()).then(ok => { if (ok) toast(t('match.resultCopied')); });
}

async function shareMatchCard() {
  if (typeof trackEvent === 'function') trackEvent('match-card');
  const [a, b] = matchPeople();
  const r = computeMatch(a, b);
  if (!r) return;
  const btn = $('matchCardBtn');
  btn.disabled = true;
  toast(t('act.cardMaking'));
  try {
    const [nameA, nameB] = matchNames(a, b);
    const canvas = await renderMatchCard(a, b, nameA, nameB, r);
    await deliverCanvas(canvas, 'vibeq-match.png',
      t('match.shareText', { a: nameA, b: nameB, p: fmtPct(r.pct) }), resultUrl());
  } finally {
    btn.disabled = false;
  }
}

// ---------- Sonuç kartı (1080×1350 PNG) ----------
async function renderMatchCard(a, b, nameA, nameB, r) {
  const FONT = '"Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", sans-serif';
  try {
    await Promise.all([document.fonts.load(`800 200px ${FONT}`), document.fonts.load(`500 28px ${FONT}`)]);
  } catch (e) {}

  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CARD.violet; ctx.fillRect(0, 0, W, H);

  drawLogo(ctx, 72, 66, 52);
  ctx.fillStyle = '#fff'; ctx.font = `800 52px ${FONT}`;
  ctx.fillText('vibeq', 140, 112);

  // Skor
  ctx.fillStyle = CARD.lilac; ctx.font = `600 32px ${FONT}`;
  ctx.fillText(t('match.kickerResult'), 72, 220);
  ctx.fillStyle = CARD.lemon; ctx.font = `800 230px ${FONT}`;
  ctx.fillText(fmtPct(r.pct), 64, 430);
  ctx.fillStyle = '#fff'; ctx.font = `800 70px ${FONT}`;
  ctx.fillText(fitText(ctx, t('match.tier.' + matchTier(r.pct)), W - 144), 72, 520);
  ctx.fillStyle = CARD.lilac; ctx.font = `500 34px ${FONT}`;
  ctx.fillText(fitText(ctx, `${nameA} × ${nameB}`, W - 144), 72, 576);

  // Eğik mürekkep kart
  const CX = 96, CY = 640, CW = W - 192, CH = 560, R = 44, P = 48;
  ctx.save();
  ctx.translate(CX + CW / 2, CY + CH / 2);
  ctx.rotate(-2 * Math.PI / 180);
  ctx.translate(-CW / 2, -CH / 2);
  ctx.fillStyle = CARD.pink; roundRect(ctx, 16, 16, CW, CH, R); ctx.fill();
  ctx.fillStyle = CARD.ink; roundRect(ctx, 0, 0, CW, CH, R); ctx.fill();
  const IW = CW - P * 2;

  // İki kişinin DNA çubukları
  [[nameA, r.A, 'a'], [nameB, r.B, 'b']].forEach(([name, st, side], row) => {
    const y = P + 34 + row * 92;
    ctx.fillStyle = MATCH_COLORS[side];
    ctx.beginPath(); ctx.arc(P + 9, y - 10, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 30px ${FONT}`;
    ctx.fillText(fitText(ctx, name, IW - 40), P + 30, y);
    const by = y + 18, bh = 20;
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(ctx, P, by, IW, bh, 10); ctx.fill();
    ctx.save(); roundRect(ctx, P, by, IW, bh, 10); ctx.clip();
    let bx = P;
    st.genres.forEach(g => { ctx.fillStyle = GENRE_OFFSETS[g.key].color; ctx.fillRect(bx, by, IW * g.r, bh); bx += IW * g.r; });
    ctx.restore();
  });

  // Üst üste iki tat eğrisi
  const top = P + 230, bottom = P + 360;
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]);
  ctx.beginPath(); ctx.moveTo(P, (top + bottom) / 2); ctx.lineTo(P + IW, (top + bottom) / 2); ctx.stroke();
  ctx.setLineDash([]);
  [[r.A, 'a'], [r.B, 'b']].forEach(([st, side]) => {
    const pts = curvePoints(st.curve, P, IW, top, bottom, MATCH_CURVE_RANGE);
    ctx.save();
    ctx.shadowColor = MATCH_COLORS[side]; ctx.shadowBlur = 16;
    ctx.strokeStyle = MATCH_COLORS[side]; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(curveLineD(pts, P, P + IW)));
    ctx.restore();
  });

  // Ortak sanatçılar + kırılım
  ctx.fillStyle = CARD.lemon; ctx.font = `700 24px ${FONT}`;
  ctx.fillText(t('match.shared'), P, CH - P - 52);
  ctx.fillStyle = '#fff'; ctx.font = `500 28px ${FONT}`;
  ctx.fillText(fitText(ctx, r.shared.length ? r.shared.join(', ') : t('match.noShared'), IW), P, CH - P - 14);
  ctx.restore();

  ctx.fillStyle = '#fff'; ctx.font = `700 26px ${FONT}`;
  ctx.fillText(shareHost(), 72, H - 64);
  ctx.fillStyle = CARD.lilac; ctx.font = `500 26px ${FONT}`;
  const bd = t('match.breakdown', { d: fmtPct(r.dna), c: fmtPct(r.curve), s: fmtPct(r.common) });
  ctx.fillText(bd, W - 72 - ctx.measureText(bd).width, H - 64);
  return c;
}

// ---------- Başlatma ----------
function initMatch() {
  if ($('heroMatchBtn')) $('heroMatchBtn').addEventListener('click', openInviteDialog);
  $('matchInviteBtn').addEventListener('click', openInviteDialog);
  $('matchDlgCopy').addEventListener('click', copyInvite);
  $('matchDlgClose').addEventListener('click', () => $('matchDialog').close());
  $('matchDlgNick').addEventListener('keydown', (e) => { if (e.key === 'Enter') copyInvite(); });
  $('matchNick').addEventListener('input', (e) => { setNick(e.target.value); queueVisuals(); });
  $('matchShareBtn').addEventListener('click', copyResult);
  $('matchCardBtn').addEventListener('click', shareMatchCard);
  $('matchCloseBtn').addEventListener('click', closeMatch);

  // Yalnızca eşleşme linkleri moda girer; #cihaz gibi gezinme bağlantıları dokunmaz
  window.addEventListener('hashchange', () => enterMatch(readMatchHash(), true));
  enterMatch(readMatchHash(), false); // açılış ekranını initWizard seçer
}
