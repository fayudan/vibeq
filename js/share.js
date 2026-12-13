// VibEQ — ayar linki (URL hash): "Telefonuma gönder" ve link açıldığında durumu geri yükleme.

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

// Yuvarlak köşeli dikdörtgen yolu (qr.js › drawQr kullanır)
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
