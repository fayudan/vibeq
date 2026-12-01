#!/usr/bin/env python3
"""
AutoEq (oratory1990 / crinacle vb.) ölçümlerinden data/measured.js üretir.

Çalıştırmak için internet erişimi gerekir (raw.githubusercontent.com):
    python3 tools/build_measured.py

Nasıl çalışır:
  1. AutoEq'in results/INDEX.md dosyasını indirir.
  2. QUERIES içindeki her cihaz için en uygun ölçümü bulur (oratory1990 > crinacle > diğerleri).
  3. O ölçümün "FixedBandEQ.txt" dosyasındaki 10 bantlı düzeltmeyi okur.
  4. Bunu VibeEQ'nun 5 referans frekansına (60/230/910/3600/14000 Hz) log-frekansta
     ara değerleyerek offsets olarak yazar.

AutoEq verisi MIT lisanslıdır: https://github.com/jaakkopasanen/AutoEq
"""
import json, math, re, sys, urllib.parse, urllib.request
from pathlib import Path

BASE = 'https://raw.githubusercontent.com/jaakkopasanen/AutoEq/master/results/'
REF = [60, 230, 910, 3600, 14000]
SOURCE_RANK = {'oratory1990': 0, 'crinacle': 1, 'Rtings': 2, 'Innerfidelity': 3, 'Headphone.com Legacy': 4}

# cihaz id -> aranacak model adları (öncelik sırasıyla). Eşleşmeyen cihazlar atlanır.
QUERIES = {
    'airpods_pro': ['Apple AirPods Pro 2', 'Apple AirPods Pro'],
    'airpods_23': ['Apple AirPods 2', 'Apple AirPods'],
    'airpods_max': ['Apple AirPods Max'],
    'earpods': ['Apple EarPods'],
    'sony_xm5': ['Sony WH-1000XM5', 'Sony WH-1000XM4'],
    'sony_wf': ['Sony WF-1000XM5', 'Sony WF-1000XM4'],
    'sony_7506': ['Sony MDR-7506'],
    'bose_qc': ['Bose QuietComfort Ultra', 'Bose QuietComfort 45'],
    'sennheiser_m4': ['Sennheiser Momentum 4', 'Sennheiser HD 599'],
    'sennheiser_hd6': ['Sennheiser HD 560S', 'Sennheiser HD 650'],
    'samsung_buds': ['Samsung Galaxy Buds2 Pro', 'Samsung Galaxy Buds Pro'],
    'jbl_hp': ['JBL Tune 760NC', 'JBL Live 650BTNC'],
    'anker_q45': ['Anker Soundcore Space Q45', 'Anker Soundcore Life Q30'],
    'marshall_hp': ['Marshall Major IV', 'Marshall Monitor II ANC'],
    'beats_pro': ['Beats Studio Pro', 'Beats Fit Pro'],
    'beats_buds': ['Beats Studio Buds'],
    'nothing_ear': ['Nothing Ear (1)', 'Nothing Ear (2)'],
    'jabra_elite': ['Jabra Elite 85t', 'Jabra Elite 75t'],
    'at_m50x': ['Audio-Technica ATH-M50x'],
    'beyer_dt': ['Beyerdynamic DT 770 Pro', 'Beyerdynamic DT 990 Pro'],
    'akg_k': ['AKG K371', 'AKG K702'],
}

def fetch(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read().decode('utf-8', 'replace')

def parse_index(text):
    """INDEX.md satırı: - [Ad](./kaynak/tür/Ad) by Kaynak on Hedef"""
    items = []
    for m in re.finditer(r'\[([^\]]+)\]\(([^)]+)\)\s+by\s+(.+?)(?:\s+on\s+|$)', text, re.M):
        name, path, src = m.group(1), m.group(2), m.group(3).strip()
        items.append({'name': name, 'path': urllib.parse.unquote(path.lstrip('./')), 'src': src})
    return items

def best_match(index, queries):
    for q in queries:
        cands = [i for i in index if i['name'].lower() == q.lower()]
        if cands:
            return min(cands, key=lambda i: SOURCE_RANK.get(i['src'], 9))
    return None

def parse_fixed_band(text):
    pts = [(float(f), float(g)) for f, g in re.findall(r'Fc\s+([\d.]+)\s*Hz\s+Gain\s+(-?[\d.]+)\s*dB', text)]
    return sorted(pts)

def interp_log(pts, f):
    xs = [math.log(p[0]) for p in pts]; x = math.log(f)
    if x <= xs[0]: return pts[0][1]
    if x >= xs[-1]: return pts[-1][1]
    i = max(j for j in range(len(xs) - 1) if xs[j] <= x)
    t = (x - xs[i]) / (xs[i + 1] - xs[i])
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t

def to_offsets(pts):
    return [max(-9.0, min(9.0, round(interp_log(pts, f) * 2) / 2)) for f in REF]

def main():
    index = parse_index(fetch(BASE + 'INDEX.md'))
    print(f'INDEX: {len(index)} ölçüm', file=sys.stderr)
    out, skipped = {}, []
    for dev_id, queries in QUERIES.items():
        m = best_match(index, queries)
        if not m:
            skipped.append(dev_id); continue
        url = BASE + urllib.parse.quote(m['path']) + '/' + urllib.parse.quote(m['name'] + ' FixedBandEQ.txt')
        try:
            pts = parse_fixed_band(fetch(url))
        except Exception as e:
            print(f'  {dev_id}: indirilemedi ({e})', file=sys.stderr); skipped.append(dev_id); continue
        if len(pts) < 5:
            skipped.append(dev_id); continue
        out[dev_id] = {'o': to_offsets(pts), 'src': f"AutoEq / {m['src']}"}
        print(f"  {dev_id}: {m['name']} ({m['src']}) -> {out[dev_id]['o']}", file=sys.stderr)
    body = json.dumps(out, ensure_ascii=False, indent=2)
    Path(__file__).resolve().parent.parent.joinpath('data', 'measured.js').write_text(
        '// AutoEq / oratory1990 ölçümlerinden otomatik üretildi (tools/build_measured.py). Elle düzenleme.\n'
        f'const MEASURED = {body};\n', encoding='utf-8')
    print(f'Yazıldı: {len(out)} cihaz, atlanan: {len(skipped)} {skipped}', file=sys.stderr)

if __name__ == '__main__':
    main()
