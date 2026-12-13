// VibEQ — hedef eğriden EQ kaydırıcı değerlerini hesaplayan motor.
//
// Neden: Uygulamaların ekolayzır bantları birbirine taşar. Yan yana iki banda +3 dB verince
// aradaki frekans +3 değil +4–5 dB yükselir. Bu yüzden hedef eğriyi bant frekanslarında
// "okuyup" kaydırıcılara yazmak duyulan eğriyi hedeften saptırır.
// Burada her bandın gerçek filtre tepkisi (canlı dinlemede kullanılan Web Audio
// biquad filtreleriyle aynı tür ve Q) hesaplanır ve kaydırıcı değerleri, TOPLAM tepki
// hedef eğriye en yakın olacak şekilde en küçük kareler yöntemiyle bulunur.

const FIT_SR = 48000;
const FIT_MIN_F = 25, FIT_MAX_F = 16000, FIT_POINTS = 64;
// Hesap ızgarası: log-frekansta eşit aralıklı noktalar
const FIT_GRID = Array.from({ length: FIT_POINTS }, (_, i) =>
  FIT_MIN_F * Math.pow(FIT_MAX_F / FIT_MIN_F, i / (FIT_POINTS - 1)));
// Kulağın en hassas olduğu ve ölçümlerin en güvenilir olduğu bölgeye daha çok ağırlık
const FIT_WEIGHT = FIT_GRID.map(f => (f < 40 ? 0.4 : f > 10000 ? 0.3 : 1));

// Tür zevki cihaz düzeltmesinin üstüne daha hafif bir katman olarak eklenir
const GENRE_WEIGHT = 0.6, GENRE_LIMIT = 4;
// Sonuç eğride tek bir bölgenin aşırı yükselmesini önle
const TARGET_MAX_BOOST = 9;

// Canlı dinleme ile aynı filtre yapısı (app.js › buildAudioFilters)
function bandFilterSpec(bands, idx) {
  if (idx === 0) return { type: 'lowshelf', f: bands[idx].freq };
  if (idx === bands.length - 1) return { type: 'highshelf', f: bands[idx].freq };
  return { type: 'peaking', f: bands[idx].freq, q: bands.length === 10 ? 1.4 : 1.1 };
}

// RBJ "Audio EQ Cookbook" biquad katsayıları → f frekansında dB tepki
function biquadDb(spec, gainDb, f) {
  if (!gainDb) return 0;
  const A = Math.pow(10, gainDb / 40);
  const w0 = 2 * Math.PI * Math.min(spec.f, FIT_SR / 2 - 100) / FIT_SR;
  const cw = Math.cos(w0), sw = Math.sin(w0);
  let b0, b1, b2, a0, a1, a2;
  if (spec.type === 'peaking') {
    const alpha = sw / (2 * spec.q);
    b0 = 1 + alpha * A; b1 = -2 * cw; b2 = 1 - alpha * A;
    a0 = 1 + alpha / A; a1 = -2 * cw; a2 = 1 - alpha / A;
  } else {
    // Web Audio raf filtreleri S = 1 eğimini kullanır
    const alpha = sw / 2 * Math.sqrt(2);
    const k = 2 * Math.sqrt(A) * alpha;
    if (spec.type === 'lowshelf') {
      b0 = A * ((A + 1) - (A - 1) * cw + k); b1 = 2 * A * ((A - 1) - (A + 1) * cw); b2 = A * ((A + 1) - (A - 1) * cw - k);
      a0 = (A + 1) + (A - 1) * cw + k; a1 = -2 * ((A - 1) + (A + 1) * cw); a2 = (A + 1) + (A - 1) * cw - k;
    } else {
      b0 = A * ((A + 1) + (A - 1) * cw + k); b1 = -2 * A * ((A - 1) + (A + 1) * cw); b2 = A * ((A + 1) + (A - 1) * cw - k);
      a0 = (A + 1) - (A - 1) * cw + k; a1 = 2 * ((A - 1) - (A + 1) * cw); a2 = (A + 1) - (A - 1) * cw - k;
    }
  }
  const w = 2 * Math.PI * f / FIT_SR;
  const c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
  const nr = b0 + b1 * c1 + b2 * c2, ni = -(b1 * s1 + b2 * s2);
  const dr = a0 + a1 * c1 + a2 * c2, di = -(a1 * s1 + a2 * s2);
  return 10 * Math.log10((nr * nr + ni * ni) / (dr * dr + di * di));
}

// Verilen kaydırıcı değerlerinin toplam (duyulan) tepkisi, ızgara üzerinde
function bandsResponse(bands, gains, grid = FIT_GRID) {
  const specs = bands.map((_, i) => bandFilterSpec(bands, i));
  return grid.map(f => specs.reduce((s, sp, i) => s + biquadDb(sp, gains[i] || 0, f), 0));
}

// Log-frekansta doğrusal ara değer: points = [[Hz, dB], ...] (artan sırada)
function interpCurve(points, f) {
  if (f <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (f >= last[0]) return last[1];
  let i = 0;
  while (f > points[i + 1][0]) i++;
  const t = Math.log(f / points[i][0]) / Math.log(points[i + 1][0] / points[i][0]);
  return points[i][1] + (points[i + 1][1] - points[i][1]) * t;
}

// Küçük doğrusal sistem: M x = v (Gauss eliminasyonu, kısmi pivot)
function solveLinear(M, v) {
  const n = v.length, a = M.map((r, i) => r.concat([v[i]]));
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    if (Math.abs(a[c][c]) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = a[r][c] / a[c][c];
      for (let j = c; j <= n; j++) a[r][j] -= k * a[c][j];
    }
  }
  return a.map((r, i) => (Math.abs(r[i]) < 1e-12 ? 0 : r[n] / r[i]));
}

// Hedef eğriye (ızgaradaki dB değerleri) en yakın kaydırıcı değerleri.
// Gauss–Newton: her adımda 1 dB'lik bant tepkileriyle doğrusallaştırıp düzeltme çöz.
function fitBandsToTarget(target, bands, opts = {}) {
  const n = bands.length, limit = opts.limit || 12, lambda = opts.lambda == null ? 0.03 : opts.lambda;
  // 12 kHz üstündeki bantlar (ölçümlerin en az güvenilir olduğu "hava" bölgesi) ±4 dB ile sınırlı
  const lim = bands.map(b => (b.freq >= 12000 ? Math.min(4, limit) : limit));
  const specs = bands.map((_, i) => bandFilterSpec(bands, i));
  // Başlangıç: hedefi bant frekanslarında oku
  let g = bands.map((b, i) => clamp(interpCurve(FIT_GRID.map((f, j) => [f, target[j]]), b.freq), -lim[i], lim[i]));
  for (let iter = 0; iter < 8; iter++) {
    const cur = bandsResponse(bands, g);
    // Jacobian: her bandın mevcut kazanç etrafındaki 1 dB'lik değişimi
    const J = FIT_GRID.map((f, j) => specs.map((sp, k) => biquadDb(sp, g[k] + 0.5, f) - biquadDb(sp, g[k] - 0.5, f)));
    const AtA = Array.from({ length: n }, () => new Array(n).fill(0));
    const Atr = new Array(n).fill(0);
    FIT_GRID.forEach((_, j) => {
      const w = FIT_WEIGHT[j], r = target[j] - cur[j];
      for (let a = 0; a < n; a++) {
        Atr[a] += w * J[j][a] * r;
        for (let b = 0; b < n; b++) AtA[a][b] += w * J[j][a] * J[j][b];
      }
    });
    for (let a = 0; a < n; a++) AtA[a][a] += lambda * FIT_POINTS;
    const step = solveLinear(AtA, Atr);
    let moved = 0;
    g = g.map((v, i) => { const nv = clamp(v + step[i], -lim[i], lim[i]); moved += Math.abs(nv - v); return nv; });
    if (moved < 0.01) break;
  }
  return g.map((v, i) => clamp(round05(v), -lim[i], lim[i]));
}

// ---------- Hedef eğri ----------
// Cihaz düzeltmesi: ölçümlü cihazlarda 10 noktalı eğri, diğerlerinde 5 referans nokta
function deviceCurvePoints(dev) {
  if (dev && Array.isArray(dev.curve) && dev.curve.length >= 5) return dev.curve;
  const o = (dev && dev.offsets) || [0, 0, 0, 0, 0];
  return FREQUENCIES.map((f, i) => [f, o[i] || 0]);
}

// Kulakla ince ayar (kalibrasyon) eğrisi: bas / vokal / tiz cevapları (−2..+2 adım)
function calibCurvePoints(c) {
  c = c || {};
  const b = (c.bass || 0) * 1.5, m = (c.mid || 0) * 1.25, tr = (c.treble || 0) * 1.5;
  return [[25, b], [120, b], [350, b * 0.3], [800, m * 0.4], [1800, m], [3500, m * 0.6 + tr * 0.3], [7000, tr], [18000, tr]];
}

// Mekân düzeltmesi (işletme modu): oda akustiği + ortam. Kurallar:
//  - sert yüzeyler (cam, beton, fayans) tizi ve 250 Hz uğultusunu yansıtır → kıs; yumuşak yüzeyler tizi yutar → hafif artır
//  - büyük mekân / yüksek tavan bası toplar ve yankıyı uzatır → bas ve en üst tiz kısılır
//  - açık alanda (teras) yansıma yok, bas kaybolur → bas artırılır; yüzey ve tavan etkisizdir
//  - yemek saatlerinde konuşma bandı (1–3 kHz) geri çekilir: müzik sohbeti bastırmaz; bar/gece daha canlı
//  - loudness telafisi (ISO 226 eşit yükseklik eğrileri): müzik ~80 dB'de dinlenecek gibi karışır; kısık
//    çalınınca kulak basa (ve biraz en üst tize) duyarlılığını hızla kaybeder. Hedef seviye ne kadar
//    düşükse o kadar telafi edilir. Kısmi telafi: 63 Hz'te tam telafi ~0,25 dB/dB, burada 0,15 dB/dB.
const VENUE_TIME = {
  breakfast: { low: 0, speech: -2.5, high: 0 },
  lunch: { low: 0, speech: -2, high: 0 },
  dinner: { low: 0, speech: -2, high: 0 },
  bar: { low: 1, speech: 0, high: 1 }
};
// Arka plan müziği için hedef ses seviyesi (dBA, müşteri masasında oturarak ölçülür).
// Bar dahil hepsi, çalışanlar için yasal alt eylem değerinin (8 saatte 80 dBA) altında kalır.
const VENUE_LEVEL = { breakfast: [55, 60], lunch: [60, 65], dinner: [58, 63], bar: [70, 78] };
const LOUDNESS_REF = 80, LOUDNESS_LOW = 0.15, LOUDNESS_HIGH = 0.05;
function venueCurvePoints(v) {
  const out = v.space === 'out';
  const hard = !out && v.surf === 'hard', soft = !out && v.surf === 'soft';
  const big = v.size === 'l', high = !out && v.ceil === 'high';
  const time = isKey(VENUE_TIME, v.time) ? v.time : 'dinner';
  const tm = VENUE_TIME[time];
  const quiet = Math.max(0, LOUDNESS_REF - (VENUE_LEVEL[time][0] + VENUE_LEVEL[time][1]) / 2);
  const low = (out ? 2 : 0) + (big ? -2 : 0) + (high ? -1 : 0) + tm.low + quiet * LOUDNESS_LOW;
  const lowMid = (out ? 1 : 0) + (hard ? -1.5 : 0) + (big ? -1 : 0) + quiet * LOUDNESS_LOW * 0.5;
  const pres = (hard ? -1.5 : 0) + (soft ? 1 : 0);
  const top = (hard ? -2.5 : 0) + (soft ? 1.5 : 0) + (high ? -1 : 0) + tm.high + quiet * LOUDNESS_HIGH;
  return [[40, low], [100, low], [250, lowMid], [500, tm.speech * 0.3], [1000, tm.speech * 0.6], [2000, tm.speech],
    [3000, tm.speech * 0.8 + pres * 0.3], [5000, pres], [10000, top], [16000, top]];
}

// Hedef eğri (ızgarada dB). shift: ortalamayı yukarı taşımamak için uygulanan aşağı kaydırma.
// venue: işletme modunda mekân ayarları (yoksa null)
function buildTarget(dev, genre5, calib, venue) {
  const devPts = deviceCurvePoints(dev);
  const genrePts = FREQUENCIES.map((f, i) => [f, clamp((genre5 && genre5[i]) || 0, -GENRE_LIMIT, GENRE_LIMIT) * GENRE_WEIGHT]);
  const calPts = calibCurvePoints(calib);
  const venPts = venue ? venueCurvePoints(venue) : [[1000, 0]];
  const raw = FIT_GRID.map(f => interpCurve(devPts, f) + interpCurve(genrePts, f) + interpCurve(calPts, f) + interpCurve(venPts, f));
  // Ortalama artıdaysa eğriyi o kadar aşağı kaydır (ses seviyesi yükselmesin, bozulma olmasın)
  let sw = 0, s = 0;
  FIT_GRID.forEach((f, j) => { if (f >= 40 && f <= 12000) { s += raw[j]; sw++; } });
  const shift = Math.max(0, s / sw);
  // Derin bası çalamayan cihazda (data/devices.js › noDeepBass) 90 Hz altı son eğride hiç artırılmaz
  const noSub = noDeepBass(dev);
  const target = raw.map((v, j) => Math.min(noSub && FIT_GRID[j] < 90 ? 0 : TARGET_MAX_BOOST, v - shift));
  return { target, shift, raw5: FREQUENCIES.map(f => interpCurve(FIT_GRID.map((x, j) => [x, raw[j]]), f)) };
}

// İnce ayar değişikliğinin (before → after) kaydırıcı karşılığı; elle düzenlenmiş eğriye eklenir
function calibDeltaGains(before, after, bands) {
  const pb = calibCurvePoints(before), pa = calibCurvePoints(after);
  return fitBandsToTarget(FIT_GRID.map(f => interpCurve(pa, f) - interpCurve(pb, f)), bands);
}

// 5 noktalı bir eğriyi (hazır ayarlar) hedef ızgaraya çevir
function target5(g5) {
  const pts = FREQUENCIES.map((f, i) => [f, g5[i] || 0]);
  return FIT_GRID.map(f => interpCurve(pts, f));
}
