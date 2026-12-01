// VibeEQ — başlatma. Tüm betikler yüklendikten sonra çalışır.
(function boot() {
  loadCustomDevices();
  initApp();
  bindProfileUi();
  bindShareUi();
  bindImportUi();

  // Öncelik: paylaşım linki > Spotify dönüşü > son kullanılan durum
  const shared = readShareHash();
  if (shared && restoreState(shared)) {
    toast(t('link.loaded'));
  } else if (new URLSearchParams(location.search).has('code') || new URLSearchParams(location.search).has('error')) {
    handleSpotifyCallback();
  } else {
    const last = lsGet(LS.last, null);
    if (last) restoreState(last);
  }

  // Vibe eşleşmesi linki (#m= davet, #v= sonuç); kullanıcının kendi profili korunur
  initMatch();
  bindStoryUi();

  renderProfiles();
})();
