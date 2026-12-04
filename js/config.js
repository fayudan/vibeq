// VibEQ yapılandırma. Boş bırakılan servisler arayüzde otomatik gizlenir.
window.VIBEEQ_CONFIG = {
  lastfmApiKey: "",      // https://www.last.fm/api/account/create adresinden ücretsiz alınır
  spotifyClientId: "",   // https://developer.spotify.com/dashboard (Redirect URI = sitenin adresi)
  affiliateTag: "vibeq09-20",       // Amazon Associates takip kodu (ör. "vibeq-20"). Boşsa linkler normal arama linki olur.
  shopDomain: "www.amazon.com", // Varsayılan mağaza
  affiliateTagTR: "",               // Amazon.com.tr ortaklık kodu. Doluysa Türkiye'deki ziyaretçiler amazon.com.tr'ye gider; boşken herkes amazon.com'a gider.
  goatcounterCode: "vibeq"    // GoatCounter site kodu (ör. "vibeq" → vibeq.goatcounter.com). Boşsa sayım yapılmaz.
};
