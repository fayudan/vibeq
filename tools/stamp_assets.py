#!/usr/bin/env python3
"""index.html'deki yerel CSS/JS bağlantılarına dosya içeriğinin kısa özetini ekler (?v=abc12345).

GitHub Pages dosyaları tarayıcıda 10 dakika saklatıyor. Dosya adı aynı kalırsa siteye daha önce
giren biri yeni HTML'i eski CSS/JS ile görür. Özet yalnızca dosya değişince değişir, böylece
tarayıcı sadece değişen dosyayı yeniden indirir.

Her PR'dan önce çalıştır:  python3 tools/stamp_assets.py
Kontrol (değişiklik yapmaz, damga eskiyse 1 ile çıkar):  python3 tools/stamp_assets.py --check
"""
import hashlib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / 'index.html'
# src="js/app.js" / href="css/style.css" (varsa eski ?v= ile birlikte)
ASSET = re.compile(r'((?:src|href)=")((?:js|css|data)/[\w.-]+\.(?:js|css))(?:\?v=[0-9a-f]*)?(")')


def stamp(m):
    path = ROOT / m.group(2)
    digest = hashlib.sha1(path.read_bytes()).hexdigest()[:8]
    return f'{m.group(1)}{m.group(2)}?v={digest}{m.group(3)}'


def main():
    html = INDEX.read_text(encoding='utf-8')
    new = ASSET.sub(stamp, html)
    if '--check' in sys.argv:
        if new != html:
            print('index.html damgaları eski: python3 tools/stamp_assets.py çalıştır')
            return 1
        print('Damgalar güncel')
        return 0
    if new != html:
        INDEX.write_text(new, encoding='utf-8')
        print('index.html güncellendi')
    else:
        print('Değişiklik yok')
    return 0


if __name__ == '__main__':
    sys.exit(main())
