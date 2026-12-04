// VibEQ — Paylaş ekranındaki "ses yükseltme önerileri" kartı.
// Linkler Amazon aramasına gider; config.js'te affiliateTag doluysa linke eklenir.
const SHOP_ITEMS = {
  headphone: [['shop.hp1', 'wireless over-ear headphones'], ['shop.hp2', 'in-ear monitors IEM'], ['shop.hp3', 'usb c dac headphone amp']],
  car: [['shop.car1', 'car component speakers'], ['shop.car2', 'compact powered car subwoofer'], ['shop.car3', 'car bluetooth audio receiver']],
  phone: [['shop.ph1', 'wireless earbuds'], ['shop.ph2', 'portable bluetooth speaker'], ['shop.hp3', 'usb c dac headphone amp']],
  speaker: [['shop.sp1', 'bookshelf speakers'], ['shop.sp2', 'speaker isolation pads'], ['shop.ph2', 'portable bluetooth speaker']],
  laptop: [['shop.lp1', 'usb desktop speakers'], ['shop.hp3', 'usb c dac headphone amp'], ['shop.hp1', 'wireless over-ear headphones']]
};

function shopLink(query) {
  const cfg = window.VIBEEQ_CONFIG || {};
  const u = new URL('https://' + (cfg.shopDomain || 'www.amazon.com') + '/s');
  u.searchParams.set('k', query);
  if (cfg.affiliateTag) u.searchParams.set('tag', cfg.affiliateTag);
  return u.toString();
}

function renderShop() {
  const box = document.getElementById('shopCard');
  if (!box) return;
  const cat = (typeof selectedDevice !== 'undefined' && selectedDevice && selectedDevice.cat) || 'headphone';
  const list = document.getElementById('shopList');
  list.textContent = '';
  document.getElementById('shopTitle').textContent = t('shop.title.' + cat);
  (SHOP_ITEMS[cat] || SHOP_ITEMS.headphone).forEach(([key, q]) => {
    const a = document.createElement('a');
    a.className = 'shop-item';
    a.href = shopLink(q);
    a.target = '_blank';
    a.rel = 'sponsored noopener';
    a.innerHTML = '<b></b><span></span>';
    a.querySelector('b').textContent = t(key);
    a.querySelector('span').textContent = t(key + '.why');
    a.addEventListener('click', () => { if (typeof trackEvent === 'function') trackEvent('shop-' + cat); });
    list.appendChild(a);
  });
}

