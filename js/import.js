// VibEQ — şarkı içe aktarma: liste yapıştır ya da ListenBrainz.
// Kaynaktan gelen ad/sanatçı korunur; kapak ve tür bilgisi şarkı aramasından (iTunes, gerekirse Deezer) alınır.

const importDialog = $('importDialog');
const importStatus = $('importStatus');

function setImportStatus(msg, isError) {
  importStatus.textContent = msg || '';
  importStatus.classList.toggle('error', !!isError);
}

// [{ artist, title }] -> uygulamanın şarkı biçimi (kapak + tür şarkı aramasından)
async function resolveSong(artist, title) {
  // Liste ve ListenBrainz metni sınırsız; link ve kayıttaki gibi 120 karakterle sınırla
  title = cleanLine(title, 120);
  artist = cleanLine(artist, 120);
  const text = `${artist} ${title}`.trim();
  let hit = null;
  try { [hit] = await findSongs(text, 1); } catch (e) { /* çevrimdışı: yalnızca kaynak bilgisiyle devam */ }
  return {
    id: Date.now() + Math.random(), title, artist,
    artwork: hit ? hit.artwork : '',
    genreKey: hit ? hit.genreKey : genreKeyFor('', text)
  };
}

async function importSongList(list) {
  const items = list.filter(x => x && cleanLine(x.title, 120)).slice(0, 5);
  if (!items.length) { setImportStatus(t('imp.none'), true); return false; }
  // Mevcut liste silinmez: yeni şarkılar boş yerlere eklenir (en fazla 5, tekrarlar atlanır)
  if (selectedSongs.length >= 5) { setImportStatus(t('imp.full'), true); return false; }
  setImportStatus(t('imp.working'));
  const songs = await Promise.all(items.map(x => resolveSong(x.artist || '', x.title)));
  let added = 0;
  songs.forEach(s => { if (addSongToDNA(s, { batch: true, silent: true })) added++; });
  if (!added) { setImportStatus(t('imp.nothingNew'), true); return false; }
  renderSelectedSongs();
  updateDNAFromSelected();
  setImportStatus('');
  const skipped = songs.length - added;
  toast(skipped ? t('imp.donePartial', { n: added, m: skipped }) : (added === 1 ? t('imp.doneOne') : t('imp.done', { n: added })));
  return true;
}

// "Sanatçı - Şarkı" satırlarını ayrıştır
function parsePastedList(text) {
  return text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 5).map(line => {
    const m = line.split(/\s+[-–—]\s+/);
    if (m.length >= 2) return { artist: m[0].trim(), title: m.slice(1).join(' - ').trim() };
    return { artist: '', title: line };
  });
}

async function fetchJson(url, opts) {
  const res = await fetch(url, opts);
  if (res.status === 204) return null;
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

async function importFromListenBrainz(user) {
  const u = encodeURIComponent(user.trim());
  const data = await fetchJson(`https://api.listenbrainz.org/1/stats/user/${u}/recordings?count=5&range=all_time`);
  const recs = data && data.payload && data.payload.recordings;
  if (!recs || !recs.length) throw new Error(t('imp.userNotFound'));
  return recs.map(r => ({ artist: r.artist_name, title: r.track_name }));
}

// ---------- Arayüz ----------
function openTab(name) {
  document.querySelectorAll('#importTabs .cat-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.import-pane').forEach(p => { p.hidden = p.dataset.pane !== name; });
  setImportStatus('');
}

async function runImport(kind) {
  setImportStatus(t('imp.working'));
  try {
    let list;
    if (kind === 'paste') list = parsePastedList($('importPaste').value);
    else if (kind === 'lb') list = await importFromListenBrainz($('importLb').value);
    if (!list || !list.length) { setImportStatus(t('imp.none'), true); return; }
    if (await importSongList(list)) importDialog.close();
  } catch (e) {
    setImportStatus(t('imp.error', { e: e.message }), true);
  }
}

function bindImportUi() {
  $('importBtn').addEventListener('click', () => { setImportStatus(''); importDialog.showModal(); });
  $('importClose').addEventListener('click', () => importDialog.close());
  importDialog.addEventListener('click', (e) => { if (e.target === importDialog) importDialog.close(); });
  document.querySelectorAll('#importTabs .cat-tab').forEach(b => b.addEventListener('click', () => openTab(b.dataset.tab)));
  document.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', () => runImport(b.dataset.run)));
}
