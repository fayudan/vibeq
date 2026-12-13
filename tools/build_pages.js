#!/usr/bin/env node
// VibEQ — cihaza özel arama sayfaları (/eq/<cihaz>/ ve /en/eq/<cihaz>/) ve site haritası.
// Değerler sitenin kendi EQ motoruyla hesaplanır (data/devices.js, data/measured.js, js/eqfit.js,
// js/venue.js ve js/app.js'teki yardımcılar), yani sayfadaki sayılar araçtaki "Dengeli profil" ile aynıdır.
// Cihaz listesi ya da EQ hesabı değişince yeniden çalıştır:  node tools/build_pages.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://vibeqaudio.com';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---------- Sitenin kodunu tarayıcı olmadan çalıştır ----------
const noop = () => {};
const ctx = {
  console, Math, Object, Array, Number, String, JSON,
  localStorage: { getItem: () => null, setItem: noop },
  navigator: { languages: ['en'] },
  document: { documentElement: {}, querySelectorAll: () => [], querySelector: () => null, getElementById: () => null },
  $: () => ({}),
};
ctx.window = ctx;
vm.createContext(ctx);
const run = (code, name) => vm.runInContext(code, ctx, { filename: name });

// app.js tarayıcıya bağlı; yalnızca gereken saf parçaları alınır (kopyalanmaz, kaynaktan okunur)
function grab(src, head) {
  const i = src.indexOf(head);
  if (i < 0) throw new Error('app.js içinde bulunamadı: ' + head);
  let depth = 0, j = src.indexOf('{', i);
  for (; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}' && --depth === 0) break;
  }
  return src.slice(i, j + 1) + (head.startsWith('const') ? ';' : '');
}

run(read('js/i18n.js'), 'i18n.js');
run(read('data/devices.js'), 'devices.js');
run(read('data/measured.js'), 'measured.js');
const app = read('js/app.js');
run(['function isKey', 'function clamp', 'function round05', 'const FREQUENCIES', 'const PLATFORMS',
  'function applyMeasured', 'function deviceName', 'function hwValue', 'function formatHw',
  'function getIosApplePresetRecommendation'].map(h => h === 'const FREQUENCIES'
    ? app.slice(app.indexOf(h), app.indexOf(';', app.indexOf(h)) + 1) : grab(app, h)).join('\n'), 'app.js (parçalar)');
run(read('js/eqfit.js'), 'eqfit.js');
run(read('js/venue.js'), 'venue.js');
run('var activePresetKey = "auto"; applyMeasured();', 'init');

// Bir cihaz için araçtaki varsayılan öneri: şarkısız (dengeli), ince ayarsız
const compute = run(`(function (dev, lang) {
  setLang(lang);
  const round = (g) => round05(g);
  if (dev.cat === 'car' || dev.cat === 'venue') {
    const prof = dev.cat === 'venue' ? venueEqFor(dev) : carEqFor(dev);
    const bands = prof.bands;
    const hw = (venue) => {
      const { target } = buildTarget(dev, venue ? venueGenreOffsets() : [0, 0, 0, 0, 0], {}, venue);
      return fitBandsToTarget(target, bands).map(g => formatHw(hwValue(g, prof), prof));
    };
    if (dev.cat === 'car') return { kind: 'hw', prof, labels: bands.map(b => b.label), values: hw(null) };
    const rows = VENUE_OPTIONS.time.map(time => ({
      time: t('venue.time.' + time), level: VENUE_LEVEL[time],
      values: hw(Object.assign({}, VENUE_DEFAULT, { time }))
    }));
    return { kind: 'venue', prof, labels: bands.map(b => b.label), rows };
  }
  const { target, raw5 } = buildTarget(dev, [0, 0, 0, 0, 0], {}, null);
  const fit = (p) => ({ name: p === 'ytmusic' ? t('plat.name.ytmusic') : PLATFORMS[p].name,
    labels: PLATFORMS[p].bands.map(b => b.label), values: fitBandsToTarget(target, PLATFORMS[p].bands).map(round) });
  return { kind: 'app', plats: { spotify: fit('spotify'), ytmusic: fit('ytmusic'), apple: fit('apple') },
    ios: getIosApplePresetRecommendation(raw5) };
})`, 'compute');
const T = run('(function (lang, k, v) { setLang(lang); return t(k, v); })', 't');
const P = run('(function (lang, o, f) { setLang(lang); return pick(o, f); })', 'pick');
const NAME = run('(function (lang, d) { setLang(lang); return deviceName(d); })', 'name');
const devices = run('DEVICES_DB', 'db').filter(d => !d.id.startsWith('generic'));

// ---------- Yardımcılar ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const fmtDb = (g) => (g > 0 ? '+' : '') + g;
const b64url = (s) => Buffer.from(s).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function slugify(s) {
  return s.toLowerCase().replace(/[ıİ]/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/^(.{0,60})-.*$/, (m, h) => m.length > 60 ? h : m); // en fazla 60 karakter, kelime ortasında kesmeden
}
const slugs = new Map();
devices.forEach(d => {
  let s = slugify(NAME('en', d));
  if ([...slugs.values()].includes(s)) s += '-' + slugify(d.id);
  slugs.set(d.id, s);
});
const pageUrl = (lang, d) => `${SITE}${lang === 'en' ? '/en' : ''}/eq/${slugs.get(d.id)}/`;
const indexUrl = (lang) => `${SITE}${lang === 'en' ? '/en' : ''}/eq/`;
// Araçta bu cihazı seçili açan link (şarkılar ve diğer ayarlar korunur; js/app.js › restoreState)
const appLink = (d) => `/#s=${b64url(JSON.stringify({ v: 1, d: { i: d.id } }))}`;

const L = {
  tr: {
    titleApp: '{d} EQ Ayarı: Spotify, YouTube Music, Apple Music',
    titleCar: '{d} Ses Ayarı: Bas, Orta, Tiz',
    titleVenue: '{d} Ses Ayarı: Kafe ve Restoran',
    descApp: '{d} için önerilen ekolayzır değerleri: Spotify, YouTube Music / Android ve Apple Music. Ücretsiz, kendi müziğine göre ayarlayabilirsin.',
    descCar: '{d} için önerilen bas, orta ve tiz değerleri, aracın kendi ses menüsüne göre. Ücretsiz, kendi müziğine göre ayarlayabilirsin.',
    descVenue: '{d} için kafe ve restoran ses ayarı: günün saatine göre düğme değerleri ve hedef ses seviyesi.',
    char: 'Ses karakteri: {c}.',
    measured: 'Değerler ölçüme dayanıyor ({src}).',
    estimated: 'Bu cihaz için ölçüm yok; değerler tahmini, kulağına göre ince ayar yap.',
    intro: 'Aşağıdaki değerler VibEQ\'nun bu cihaz için önerdiği dengeli başlangıç ayarıdır. Sevdiğin şarkıları eklersen ayar müziğine göre değişir.',
    introVenue: 'Aşağıdaki değerler kafe konsepti ve orta büyüklükte bir salon için başlangıç ayarıdır. Mekânının türünü ve odayı anlatırsan ayar ona göre değişir.',
    how: 'Nasıl uygulanır',
    ios: 'iPhone\'da Apple Music\'te kaydırıcı yok: **Ayarlar › Müzik › Ekolayzer** menüsünde **{x}** hazır ayarını seç.',
    carPath: 'Menü: **{p}**',
    carScale: 'Değerler cihazın kendi ölçeğinde ({s}).',
    carScaleUnknown: 'Bu sistemin ölçeği doğrulanmadı; değerler −5…+5 ölçeğine göre.',
    time: 'Saat', level: 'Hedef ses',
    cta: 'Kendi müziğine göre ayarla', ctaVenue: 'Mekânına göre ayarla',
    ctaNote: 'Ücretsiz, hesap gerekmez. Ayarı canlı dinleyip karşılaştırabilirsin.',
    related: 'Diğer modeller', all: 'Tüm cihazlar',
    indexTitle: 'Cihaza özel EQ ayarları', indexDesc: 'Kulaklık, araç, telefon, hoparlör, laptop ve işletme ses sistemleri için önerilen ekolayzır değerleri.',
    venueCat: 'İşletme ses sistemleri',
    other: 'English',
  },
  en: {
    titleApp: '{d} EQ Settings: Spotify, YouTube Music, Apple Music',
    titleCar: '{d} Sound Settings: Bass, Mid, Treble',
    titleVenue: '{d} Sound Settings for Cafés and Restaurants',
    descApp: 'Recommended equalizer values for {d} on Spotify, YouTube Music / Android and Apple Music. Free, and you can tune them to your own music.',
    descCar: 'Recommended bass, mid and treble values for {d}, in the car\'s own sound menu. Free, and you can tune them to your own music.',
    descVenue: 'Café and restaurant sound settings for {d}: control values for each time of day and a target volume.',
    char: 'Sound character: {c}.',
    measured: 'Values are based on measurements ({src}).',
    estimated: 'No measurement exists for this device, so the values are estimated: fine-tune by ear.',
    intro: 'These are VibEQ\'s balanced starting values for this device. Add the songs you love and the setting adapts to your music.',
    introVenue: 'These are starting values for a café in a medium-sized room. Tell us what kind of place it is and about the room and the setting adapts.',
    how: 'How to apply',
    ios: 'Apple Music on iPhone has no sliders: pick the **{x}** preset in **Settings › Music › EQ**.',
    carPath: 'Menu: **{p}**',
    carScale: 'Values use the system\'s own scale ({s}).',
    carScaleUnknown: 'This system\'s scale is not confirmed; values assume −5…+5.',
    time: 'Time', level: 'Target volume',
    cta: 'Tune it to your music', ctaVenue: 'Tune it to your venue',
    ctaNote: 'Free, no account. Listen to the setting live and compare.',
    related: 'More models', all: 'All devices',
    indexTitle: 'EQ settings by device', indexDesc: 'Recommended equalizer values for headphones, cars, phones, speakers, laptops and business sound systems.',
    venueCat: 'Business sound systems',
    other: 'Türkçe',
  }
};
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const catName = (lang, cat) => cat === 'venue' ? L[lang].venueCat : T(lang, 'cat.' + cat);

function table(labels, rows, head) {
  return `<div class="tbl"><table><thead><tr>${head ? `<th>${esc(head)}</th>` : ''}${labels.map(l => `<th>${esc(l)}</th>`).join('')}</tr></thead>
<tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 && head ? ' class="rh"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function layout(lang, { title, desc, url, alt, body }) {
  const altLang = lang === 'tr' ? 'en' : 'tr';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://gc.zgo.at; style-src 'self'; img-src 'self' data:; connect-src 'self' https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src 'none'">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${esc(title)} | VibEQ</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#0b0d14">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="${lang}" href="${url}">
  <link rel="alternate" hreflang="${altLang}" href="${alt}">
  <link rel="alternate" hreflang="x-default" href="${lang === 'en' ? url : alt}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}/og-image.png">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="VibEQ">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/pages.css">
</head>
<body>
  <header class="top"><a class="brand" href="/">VibEQ</a><a class="lang" href="${alt}" hreflang="${altLang}">${L[lang].other}</a></header>
  <main>
${body}
  </main>
  <footer><p>${esc(T(lang, 'foot.accuracy'))}</p><p>${esc(T(lang, 'foot.notAffiliated'))}</p></footer>
  <script src="/js/config.js"></script>
  <script src="/js/analytics.js"></script>
</body>
</html>
`;
}

function devicePage(lang, d) {
  const l = L[lang], name = NAME(lang, d), r = compute(d, lang);
  const kind = d.cat === 'venue' ? 'Venue' : d.cat === 'car' ? 'Car' : 'App';
  const title = fill(l['title' + kind], { d: name }), desc = fill(l['desc' + kind], { d: name });
  let values = '';
  if (r.kind === 'app') {
    const p = r.plats;
    values = `<h2>${esc(p.spotify.name)}</h2>${table(p.spotify.labels, [p.spotify.values.map(fmtDb)])}
<ol class="steps">${['s1', 's2', 's3'].map(s => `<li>${bold(T(lang, 'apply.spotify.' + s))}</li>`).join('')}</ol>
<h2>${esc(p.ytmusic.name)}</h2>${table(p.ytmusic.labels, [p.ytmusic.values.map(fmtDb)])}
<ol class="steps">${['s1', 's2', 's3'].map(s => `<li>${bold(T(lang, 'apply.ytmusic.' + s))}</li>`).join('')}</ol>
<h2>${esc(p.apple.name)} (Mac)</h2>${table(p.apple.labels, [p.apple.values.map(fmtDb)])}
<ol class="steps">${['s1', 's2'].map(s => `<li>${bold(T(lang, 'apply.apple.' + s))}</li>`).join('')}</ol>
<p class="note">${bold(fill(l.ios, { x: r.ios }))}</p>`;
  } else {
    const prof = r.prof;
    const scale = prof.unit === 'dB' ? `±${prof.max || 12} dB` : `−${prof.max}…+${prof.max}`;
    values = `<h2>${esc(prof.name)}</h2>
<p>${bold(fill(l.carPath, { p: prof.path }))}</p>
${r.kind === 'hw' ? table(r.labels, [r.values]) : table(r.labels, r.rows.map(x => [x.time, ...x.values, `${x.level[0]}–${x.level[1]} dBA`]), l.time).replace('</tr></thead>', `<th>${esc(l.level)}</th></tr></thead>`)}
<p class="note">${esc(prof.max ? fill(l.carScale, { s: scale }) : l.carScaleUnknown)}${prof.note ? ' ' + esc(prof.note) : ''}</p>`;
  }
  const same = devices.filter(x => x.cat === d.cat && x.id !== d.id);
  const body = `<nav class="crumbs"><a href="${indexUrl(lang).replace(SITE, '')}">${esc(l.all)}</a> › ${esc(catName(lang, d.cat))}</nav>
<h1>${esc(title)}</h1>
<p class="lead">${esc(d.cat === 'venue' ? l.introVenue : l.intro)}</p>
<p class="meta">${esc(fill(l.char, { c: P(lang, d, 'char') }))} ${esc(d.measured ? fill(l.measured, { src: d.measured }) : l.estimated)}</p>
${values}
<div class="cta"><a class="btn" href="${appLink(d)}">${esc(d.cat === 'venue' ? l.ctaVenue : l.cta)}</a><p>${esc(l.ctaNote)}</p></div>
<h2>${esc(l.related)}</h2>
<ul class="links">${same.map(x => `<li><a href="${pageUrl(lang, x).replace(SITE, '')}">${esc(NAME(lang, x))}</a></li>`).join('')}</ul>`;
  return layout(lang, { title, desc, url: pageUrl(lang, d), alt: pageUrl(lang === 'tr' ? 'en' : 'tr', d), body });
}

function indexPage(lang) {
  const l = L[lang];
  const cats = ['headphone', 'car', 'phone', 'speaker', 'laptop', 'venue'];
  const body = `<h1>${esc(l.indexTitle)}</h1><p class="lead">${esc(l.indexDesc)}</p>
${cats.map(c => `<h2>${esc(catName(lang, c))}</h2><ul class="links">${devices.filter(d => d.cat === c)
    .map(d => `<li><a href="${pageUrl(lang, d).replace(SITE, '')}">${esc(NAME(lang, d))}</a></li>`).join('')}</ul>`).join('\n')}`;
  return layout(lang, { title: l.indexTitle, desc: l.indexDesc, url: indexUrl(lang), alt: indexUrl(lang === 'tr' ? 'en' : 'tr'), body });
}

// ---------- Yaz ----------
for (const dir of ['eq', 'en']) fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true }); // eski / silinmiş cihaz sayfaları kalmasın
const write = (url, html) => {
  const f = path.join(ROOT, url.replace(SITE, ''), 'index.html');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
};
const urls = [SITE + '/'];
for (const lang of ['tr', 'en']) {
  write(indexUrl(lang), indexPage(lang)); urls.push(indexUrl(lang));
  devices.forEach(d => { write(pageUrl(lang, d), devicePage(lang, d)); urls.push(pageUrl(lang, d)); });
}
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`${devices.length} cihaz × 2 dil + 2 dizin = ${urls.length - 1} sayfa; sitemap.xml güncellendi`);
