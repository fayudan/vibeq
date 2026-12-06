// VibEQ — Deezer şarkı araması için Cloudflare Worker (ikinci kaynak).
//
// Neden ayrı bir sunucu: Deezer'ın API'si tarayıcıdan doğrudan okunmaya izin vermiyor (CORS yok);
// tek yol JSONP olurdu, bu da Deezer'a sayfada kod çalıştırma izni vermek demek. Worker, Deezer'ı
// sunucu tarafında sorgular, her şarkıya albümünün türünü ekler ve sonucu yalnızca VibEQ'ya açar.
//
// İstek:  GET /search?q=<metin>&limit=<1..10>
// Cevap:  { results: [{ id, title, artist, artwork, artworkLarge, genre, preview }] }
//         genre: Deezer'ın İngilizce tür adı (ör. "Pop", "Rap/Hip Hop"); bilinmiyorsa "".
//
// Kurulum: Cloudflare paneli › Workers & Pages › Create › Worker › bu dosyanın içeriğini yapıştır › Deploy.
// Çıkan adres (ör. https://vibeq-search.<hesap>.workers.dev) js/config.js › deezerProxy'ye ve
// index.html CSP'sinin connect-src kısmına yazılır.

const ALLOWED_ORIGINS = [
  'https://vibeqaudio.com',
  'http://localhost:8767',
  'http://127.0.0.1:8767'
];
const MAX_QUERY = 100;
const MAX_LIMIT = 10;
// Albüm türleri bir hafta önbellekte tutulur (kullanıcıdan gelen bilgi içermez).
// Aramalar hiç saklanmaz: arama metni yalnızca Deezer'a iletilir. Worker kayıt (log) da yazmaz.
const ALBUM_TTL = 60 * 60 * 24 * 7;

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const cors = ALLOWED_ORIGINS.includes(origin)
      ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' }
      : { 'Vary': 'Origin' };

    const url = new URL(request.url);
    if (request.method !== 'GET' || url.pathname !== '/search') {
      return json({ error: 'not_found' }, 404, cors);
    }
    const q = (url.searchParams.get('q') || '').trim();
    const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(url.searchParams.get('limit'), 10) || 6));
    if (!q || q.length > MAX_QUERY) return json({ error: 'bad_query' }, 400, cors);

    try {
      const search = await deezer(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=${limit}`);
      const tracks = Array.isArray(search.data) ? search.data.filter(x => x && x.type === 'track' && x.readable !== false) : [];
      const albumIds = [...new Set(tracks.map(x => x.album && x.album.id).filter(Boolean))];
      const genres = new Map(await Promise.all(albumIds.map(async id => {
        try {
          const album = await deezerCached(`https://api.deezer.com/album/${id}`, ALBUM_TTL, ctx);
          const g = album.genres && Array.isArray(album.genres.data) && album.genres.data[0];
          return [id, (g && g.name) || ''];
        } catch (e) { return [id, '']; }
      })));
      const results = tracks.map(x => ({
        id: x.id,
        title: String(x.title || ''),
        artist: String((x.artist && x.artist.name) || ''),
        artwork: (x.album && x.album.cover_small) || '',
        artworkLarge: (x.album && x.album.cover_medium) || '',
        genre: genres.get(x.album && x.album.id) || '',
        preview: x.preview || ''
      }));
      return json({ results }, 200, Object.assign({ 'Cache-Control': 'no-store' }, cors));
    } catch (e) {
      return json({ error: 'upstream' }, 502, cors);
    }
  }
};

// Deezer isteği. Kota dolunca Deezer 200 + {error} döner; o da hata sayılır.
async function deezer(apiUrl) {
  // Accept-Language: tür adları sunucunun ülkesine göre değil, hep İngilizce gelsin
  const res = await fetch(apiUrl, { headers: { 'Accept-Language': 'en' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  if (data && data.error) throw new Error('Deezer ' + (data.error.code || ''));
  return data;
}

// Aynı istek, Cloudflare önbelleğinde ttl saniye saklanarak (yalnızca albüm bilgisi için)
async function deezerCached(apiUrl, ttl, ctx) {
  const cache = caches.default;
  const key = new Request(apiUrl);
  const hit = await cache.match(key);
  if (hit) return hit.json();
  const data = await deezer(apiUrl);
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${ttl}` }
  })));
  return data;
}

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }, headers)
  });
}
