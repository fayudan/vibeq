// VibEQ — başlatma. Tüm betikler yüklendikten sonra çalışır.
(function boot() {
  loadCustomDevices();
  initApp();
  bindImportUi();
  bindVenueUi();

  // Öncelik: ayar linki > son kullanılan durum
  let start = 'welcome';
  const shared = readShareHash();
  if (shared && restoreState(shared, 'link')) {
    toast(t('link.loaded'));
    start = 'eq';
    // Link bir kez uygulanır: adres çubuğunda kalırsa sayfa yenilenince kullanıcının
    // sonradan yaptığı değişiklikler linkteki hâline geri döner. Son durum olarak kaydedilir ki
    // yenileyince link ayarı kaybolmasın.
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    onStateChanged();
  } else {
    const last = lsGet(LS.last, null);
    if (last) restoreState(last, 'own');
  }

  bindApplyUi();

  initHeroUnit();
  initWizard(start);
})();
