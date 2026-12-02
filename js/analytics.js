// VibEQ — anonim, çerezsiz kullanım sayımı (GoatCounter).
// js/config.js içinde goatcounterCode boşsa hiçbir şey yüklenmez ve hiçbir şey gönderilmez.
// Gönderilen: sayfa yolu (adres çubuğundaki # kısmı, yani paylaşım ve eşleşme verisi GİTMEZ),
// tarayıcı türü, ekran boyutu, ülke ve aşağıdaki olay adları. Çerez ya da kişisel veri yok.
(function () {
  const code = ((window.VIBEEQ_CONFIG || {}).goatcounterCode || '').trim();
  const queue = [];

  // Olay say: ad sabit metin olmalı (ör. 'step-eq'), içine kullanıcı verisi konmaz
  window.trackEvent = function (name) {
    if (!code) return;
    const ev = { path: String(name).replace(/^\/+/, ''), title: String(name), event: true };
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      try { window.goatcounter.count(ev); } catch (e) {}
    } else {
      queue.push(ev); // betik henüz yüklenmedi
    }
  };

  if (!code || !/^[a-z0-9-]+$/i.test(code) || location.protocol === 'file:') return;

  const s = document.createElement('script');
  s.async = true;
  // Sabit sürüm + bütünlük kontrolü: dosya değişirse tarayıcı çalıştırmaz.
  // GoatCounter yeni sürüm çıkarırsa: curl -s https://gc.zgo.at/count.vN.js | openssl dgst -sha384 -binary | openssl base64 -A
  s.src = 'https://gc.zgo.at/count.v4.js';
  s.integrity = 'sha384-nRw6qfbWyJha9LhsOtSb2YJDyZdKvvCFh0fJYlkquSFjUxp9FVNugbfy8q1jdxI+';
  s.crossOrigin = 'anonymous';
  s.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  s.addEventListener('load', () => {
    queue.splice(0).forEach(ev => { try { window.goatcounter.count(ev); } catch (e) {} });
  });
  document.head.appendChild(s);
})();
