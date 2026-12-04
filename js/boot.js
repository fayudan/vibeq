// VibEQ — başlatma. Tüm betikler yüklendikten sonra çalışır.
(function boot() {
  loadCustomDevices();
  initApp();
  bindProfileUi();
  bindShareUi();
  bindImportUi();

  // Öncelik: paylaşım linki > Spotify dönüşü > son kullanılan durum
  let start = 'welcome';
  const shared = readShareHash();
  if (shared && restoreState(shared, 'link')) {
    toast(t('link.loaded'));
    start = 'eq';
  } else if (new URLSearchParams(location.search).has('code') || new URLSearchParams(location.search).has('error')) {
    handleSpotifyCallback();
    start = 'music';
  } else {
    const last = lsGet(LS.last, null);
    if (last) restoreState(last, 'own');
  }

  // Vibe eşleşmesi linki (#m= davet, #v= sonuç); kullanıcının kendi profili korunur
  initMatch();
  bindStoryUi();
  bindApplyUi();

  // Adım adım akış: eşleşme linki varsa eşleşme ekranıyla açılır
  initWizard(matchMode ? 'match' : start);

  renderProfiles();
})();
