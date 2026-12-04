// VibEQ — şarkı içe aktarma: liste yapıştır, ListenBrainz, Last.fm, Spotify (PKCE).
// Kaynaktan gelen ad/sanatçı korunur; kapak ve tür bilgisi iTunes aramasından alınır.

const importDialog = $('importDialog');
const importStatus = $('importStatus');

function setImportStatus(msg, isError) {
  importStatus.textContent = msg || '';
  importStatus.classList.toggle('error', !!isError);
}

// [{ artist, title }] -> uygulamanın şarkı biçimi (kapak + tür iTunes'tan)
async function resolveSong(artist, title) {
  const base = { id: Date.now() + Math.random(), title, artist, artwork: '', genreKey: mapItunesGenreToKey('', `${artist} ${title}`) };
  try {
    const data = await searchItunesJSONP(`${artist} ${title}`.trim(), 1);
    const it = data.results && data.results[0];
    if (it) {
      base.artwork = it.artworkUrl60 || it.artworkUrl100 || '';
      base.genreKey = mapItunesGenreToKey(it.primaryGenreName, `${artist} ${title}`);
    }
  } catch (e) { /* çevrimdışı: yalnızca kaynak bilgisiyle devam */ }
  return base;
}

async function importSongList(list) {
  const items = list.filter(x => x && x.title).slice(0, 5);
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

async function importFromLastFm(user) {
  const key = (window.VIBEEQ_CONFIG || {}).lastfmApiKey;
  const u = encodeURIComponent(user.trim());
  const data = await fetchJson(`https://ws.audioscrobbler.com/2.0/?method=user.gettoptracks&user=${u}&api_key=${encodeURIComponent(key)}&period=12month&limit=5&format=json`);
  const tr = data && data.toptracks && data.toptracks.track;
  if (!tr || !tr.length) throw new Error(t('imp.userNotFound'));
  return tr.map(x => ({ artist: x.artist && x.artist.name, title: x.name }));
}

// ---------- Spotify (PKCE, istemci tarafı; gizli anahtar gerekmez) ----------
function spotifyRedirectUri() { return location.origin + location.pathname; }

function randomString(len) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const arr = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(arr, b => chars[b % chars.length]).join('');
}

async function sha256Base64Url(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  let bin = '';
  new Uint8Array(buf).forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function spotifyLogin() {
  const clientId = (window.VIBEEQ_CONFIG || {}).spotifyClientId;
  if (!clientId) return;
  const verifier = randomString(96);
  const state = randomString(16);
  try {
    sessionStorage.setItem('vibeeq.sp.verifier', verifier);
    sessionStorage.setItem('vibeeq.sp.state', state);
    // Giriş sonrası aynı durumla dönebilmek için mevcut durumu sakla
    sessionStorage.setItem('vibeeq.sp.return', JSON.stringify(captureState()));
  } catch (e) {}
  const challenge = await sha256Base64Url(verifier);
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: spotifyRedirectUri(),
    code_challenge_method: 'S256',
    code_challenge: challenge,
    scope: 'user-top-read',
    state
  });
  location.href = 'https://accounts.spotify.com/authorize?' + params.toString();
}

// Sayfa Spotify'dan ?code=... ile döndüyse şarkıları çek
async function handleSpotifyCallback() {
  const qs = new URLSearchParams(location.search);
  const code = qs.get('code');
  if (!code && !qs.get('error')) return false;

  const clean = () => history.replaceState(null, '', location.pathname + location.hash);
  const clientId = (window.VIBEEQ_CONFIG || {}).spotifyClientId;
  let verifier = null, expected = null, ret = null;
  try {
    verifier = sessionStorage.getItem('vibeeq.sp.verifier');
    expected = sessionStorage.getItem('vibeeq.sp.state');
    ret = JSON.parse(sessionStorage.getItem('vibeeq.sp.return') || 'null');
    ['verifier', 'state', 'return'].forEach(k => sessionStorage.removeItem('vibeeq.sp.' + k));
  } catch (e) {}
  const okState = expected && qs.get('state') === expected;
  clean();
  if (!code || !clientId || !verifier || !okState) { toast(t('imp.spError')); return false; }

  try {
    if (ret) restoreState(ret, 'own');
    const tok = await fetchJson('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId, grant_type: 'authorization_code', code,
        redirect_uri: spotifyRedirectUri(), code_verifier: verifier
      })
    });
    const top = await fetchJson('https://api.spotify.com/v1/me/top/tracks?limit=5&time_range=medium_term', {
      headers: { Authorization: 'Bearer ' + tok.access_token }
    });
    const items = (top && top.items) || [];
    if (!items.length) { toast(t('imp.none')); return false; }
    await importSongList(items.map(x => ({ artist: x.artists && x.artists[0] && x.artists[0].name, title: x.name })));
    return true;
  } catch (e) {
    toast(t('imp.error', { e: e.message }));
    return false;
  }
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
    else if (kind === 'lfm') list = await importFromLastFm($('importLfm').value);
    if (!list || !list.length) { setImportStatus(t('imp.none'), true); return; }
    if (await importSongList(list)) importDialog.close();
  } catch (e) {
    setImportStatus(t('imp.error', { e: e.message }), true);
  }
}

function bindImportUi() {
  const cfg = window.VIBEEQ_CONFIG || {};
  $('tabLfm').hidden = !cfg.lastfmApiKey;
  $('tabSp').hidden = !cfg.spotifyClientId;

  $('importBtn').addEventListener('click', () => { setImportStatus(''); importDialog.showModal(); });
  $('importClose').addEventListener('click', () => importDialog.close());
  importDialog.addEventListener('click', (e) => { if (e.target === importDialog) importDialog.close(); });
  document.querySelectorAll('#importTabs .cat-tab').forEach(b => b.addEventListener('click', () => openTab(b.dataset.tab)));
  document.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', () => runImport(b.dataset.run)));
  $('spotifyLoginBtn').addEventListener('click', spotifyLogin);
}
