// VibEQ — küçük QR kod üretici (harici kütüphane yok; CSP gereği).
// Yalnızca QR sürüm 2 (25×25), hata düzeltme M, bayt modu: en fazla 26 karakter.
// "https://vibeqaudio.com" (22 bayt) için yeterli. qrMatrix(text) -> boolean[25][25] (true = siyah)
function qrMatrix(text) {
  const SIZE = 25, DATA_CW = 28, ECC_CW = 16, MASK = 0;
  const bytes = Array.from(new TextEncoder().encode(text));
  if (bytes.length > 26) throw new Error('QR: text too long');

  // Veri bitleri: mod (0100) + uzunluk (8 bit) + baytlar + sonlandırıcı + dolgu
  const bits = [];
  const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8));
  put(0, Math.min(4, DATA_CW * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; data.length < DATA_CW; p ^= 1) data.push(p ? 0x11 : 0xEC);

  // Reed–Solomon hata düzeltme kodları (GF(256), 0x11D)
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const div = new Array(ECC_CW).fill(0); div[ECC_CW - 1] = 1;
  for (let i = 0, root = 1; i < ECC_CW; i++, root = mul(root, 2)) {
    for (let j = 0; j < ECC_CW; j++) { div[j] = mul(div[j], root); if (j + 1 < ECC_CW) div[j] ^= div[j + 1]; }
  }
  const ecc = new Array(ECC_CW).fill(0);
  data.forEach(b => {
    const f = b ^ ecc.shift(); ecc.push(0);
    for (let i = 0; i < ECC_CW; i++) ecc[i] ^= mul(div[i], f);
  });
  const all = data.concat(ecc);

  // Sabit desenler
  const m = Array.from({ length: SIZE }, () => new Array(SIZE).fill(false));
  const fn = Array.from({ length: SIZE }, () => new Array(SIZE).fill(false));
  const set = (x, y, v) => { m[y][x] = v; fn[y][x] = true; };
  for (let i = 0; i < SIZE; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
      if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) set(x, y, d !== 2 && d !== 4);
    }
  };
  finder(3, 3); finder(SIZE - 4, 3); finder(3, SIZE - 4);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(18 + dx, 18 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);

  // Biçim bilgisi (M = 00, maske 0)
  const fmtData = (0 << 3) | MASK;
  let rem = fmtData;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const fmt = ((fmtData << 10) | rem) ^ 0x5412;
  const fb = (i) => ((fmt >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) set(8, i, fb(i));
  set(8, 7, fb(6)); set(8, 8, fb(7)); set(7, 8, fb(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, fb(i));
  for (let i = 0; i < 8; i++) set(SIZE - 1 - i, 8, fb(i));
  for (let i = 8; i < 15; i++) set(8, SIZE - 15 + i, fb(i));
  set(8, SIZE - 8, true); // karanlık modül

  // Veriyi zikzak yerleştir
  let k = 0;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < SIZE; v++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? SIZE - 1 - v : v;
      if (fn[y][x]) continue;
      if (k < all.length * 8) m[y][x] = ((all[k >>> 3] >>> (7 - (k & 7))) & 1) === 1;
      k++;
    }
  }
  // Maske 0: (x + y) çiftse ters çevir
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (!fn[y][x] && (x + y) % 2 === 0) m[y][x] = !m[y][x];
  return m;
}

// QR'ı (x, y) sol üst köşeye, beyaz zeminli (sessiz alanlı) kare olarak çizer
function drawQr(ctx, text, x, y, size) {
  let m;
  try { m = qrMatrix(text); } catch (e) { return; }
  const quiet = 2, n = m.length + quiet * 2, cell = size / n;
  ctx.fillStyle = '#fff'; roundRect(ctx, x, y, size, size, cell * 1.5); ctx.fill();
  ctx.fillStyle = '#0b0d14';
  m.forEach((row, r) => row.forEach((on, c) => {
    if (on) ctx.fillRect(Math.floor(x + (c + quiet) * cell), Math.floor(y + (r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
  }));
}
