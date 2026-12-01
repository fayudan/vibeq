// VibeEQ — 16 yaş onayı. İlk girişte sorulur; "evet" cevabı yalnızca bu tarayıcıda saklanır.
// "Hayır" saklanmaz: yanlışlıkla basan kişi "Geri dön" ile tekrar seçebilir.
(function ageGate() {
  const KEY = 'vibeeq.age16';
  const dlg = document.getElementById('ageGate');
  if (!dlg) return;

  let confirmed = false;
  try { confirmed = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (confirmed) return;

  const ask = document.getElementById('ageAsk');
  const blocked = document.getElementById('ageBlocked');
  const show = (isBlocked) => { ask.hidden = isBlocked; blocked.hidden = !isBlocked; };

  const open = () => {
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
    else dlg.setAttribute('open', '');
  };

  // Esc ile kapatılamaz; onay gelmeden kapanırsa yeniden açılır
  dlg.addEventListener('cancel', (e) => e.preventDefault());
  dlg.addEventListener('close', () => { if (!confirmed) open(); });

  document.getElementById('ageYes').addEventListener('click', () => {
    confirmed = true;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    dlg.close();
  });
  document.getElementById('ageNo').addEventListener('click', () => show(true));
  document.getElementById('ageBack').addEventListener('click', () => show(false));
  document.getElementById('ageLang').addEventListener('click', () => setLang(getLang() === 'tr' ? 'en' : 'tr'));

  show(false);
  open();
})();
