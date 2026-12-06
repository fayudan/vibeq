// VibEQ yapılandırma. Boş bırakılan servisler kullanılmaz.
window.VIBEEQ_CONFIG = {
  affiliateTag: "vibeq09-20",       // Amazon Associates takip kodu (ör. "vibeq-20"). Boşsa linkler normal arama linki olur.
  shopDomain: "www.amazon.com", // Varsayılan mağaza
  affiliateTagTR: "",               // Amazon.com.tr ortaklık kodu. Doluysa Türkiye'deki ziyaretçiler amazon.com.tr'ye gider; boşken herkes amazon.com'a gider.
  goatcounterCode: "vibeq",   // GoatCounter site kodu (ör. "vibeq" → vibeq.goatcounter.com). Boşsa sayım yapılmaz.
  deezerProxy: "https://vibeq-search.vibeq.workers.dev"  // Deezer araması için Cloudflare Worker (worker/deezer-search.js). Boşsa yalnızca iTunes kullanılır.
                               // Değişirse index.html CSP'sinin connect-src kısmı da güncellenmeli.
};
