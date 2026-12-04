#!/usr/bin/env python3
"""
AutoEq (oratory1990 / crinacle / HypetheSonics / Rtings) ölçümlerinden data/measured.js üretir.

Kullanım (iki yol):
  # 1) İnternet erişimi varsa doğrudan GitHub'dan:
  python3 tools/build_measured.py

  # 2) Yerel AutoEq klonundan (önce yalnızca gerekli klasörleri çek):
  python3 tools/build_measured.py --list > /tmp/dirs.txt      # çekilecek klasörler
  git clone --depth 1 --filter=blob:none --sparse https://github.com/jaakkopasanen/autoeq AutoEq
  (cd AutoEq && git sparse-checkout set --no-cone /results/INDEX.md $(sed 's#^#/#;s#$#/#' /tmp/dirs.txt))
  python3 tools/build_measured.py --local AutoEq

Nasıl çalışır:
  1. results/INDEX.md'den QUERIES'teki her cihaz için ilk eşleşen modeli bulur
     (kaynak önceliği: oratory1990 > crinacle > HypetheSonics > Rtings).
  2. O modelin "FixedBandEQ.txt" dosyasındaki 10 bantlı düzeltmeyi (AutoEq'in Harman hedefine
     göre hesaplanmış) okur.
  3. Ölçüm ayrıntılarına aşırı uymamak için YUMUŞATIR (komşu bantlarla ağırlıklı ortalama),
     10 kHz üstünü (kulaklık ölçümlerinin güvenilmediği bölge) yarıya indirir, genel olarak
     0.7 ile ölçekler ve ±6 dB'ye sınırlar. Sonuç VibEQ'nun 5 referans frekansına
     (60 / 230 / 910 / 3600 / 14000 Hz) log-frekansta ara değerlenir.

AutoEq MIT lisanslıdır: https://github.com/jaakkopasanen/AutoEq
Not: Değerler "Harman hedefine yaklaştırma" düzeltmesidir; tarafsız (flat) bir ölçü değildir.
"""
import json, math, re, sys, urllib.parse, urllib.request
from pathlib import Path

BASE = 'https://raw.githubusercontent.com/jaakkopasanen/AutoEq/master/results/'
REF = [60, 230, 910, 3600, 14000]
SOURCE_RANK = {'oratory1990': 0, 'crinacle': 1, 'HypetheSonics': 2, 'Rtings': 3}
SCALE, TREBLE_DAMP, LIMIT = 0.7, 0.5, 6.0

# cihaz id -> aranacak model adları (öncelik sırasıyla; büyük/küçük harf önemsiz)
QUERIES = {
    'airpods_pro': ['Apple AirPods Pro 2', 'Apple AirPods Pro'],
    'airpods_23': ['Apple AirPods 2', 'Apple AirPods 3'],
    'airpods_max': ['Apple AirPods Max'],
    'earpods': ['Apple EarPods'],
    'beats_pro': ['Beats Studio Pro', 'Beats Fit Pro'],
    'beats_buds': ['Beats Studio Buds', 'Beats Studio Buds +'],
    'sony_xm5': ['Sony WH-1000XM5', 'Sony WH-1000XM4'],
    'sony_wf': ['Sony WF-1000XM5', 'Sony WF-1000XM4'],
    'sony_budget': ['Sony WH-CH720N', 'Sony WH-CH520', 'Sony LinkBuds S'],
    'sony_7506': ['Sony MDR-7506'],
    'bose_qc': ['Bose QuietComfort 45', 'Bose QuietComfort'],
    'bose_buds': ['Bose QuietComfort Earbuds II', 'Bose QuietComfort Earbuds'],
    'sennheiser_m4': ['Sennheiser Momentum 4 Wireless', 'Sennheiser Momentum 3 Wireless'],
    'sennheiser_tw': ['Sennheiser Momentum True Wireless 3', 'Sennheiser Momentum True Wireless 2', 'Sennheiser CX Plus True Wireless'],
    'sennheiser_hd6': ['Sennheiser HD 560S', 'Sennheiser HD 600', 'Sennheiser HD 650'],
    'samsung_buds': ['Samsung Galaxy Buds2 Pro', 'Samsung Galaxy Buds Pro'],
    'samsung_buds_fe': ['Samsung Galaxy Buds FE'],
    'jbl_hp': ['JBL Tune 760NC', 'JBL Live 650BTNC', 'JBL Live 400BT'],
    'jbl_quantum': ['JBL Quantum 400', 'JBL Quantum 800'],
    'anker_q45': ['Anker Soundcore Space Q45', 'Anker Soundcore Life Q30', 'Anker Soundcore Liberty 2 Pro'],
    'marshall_hp': ['Marshall Major IV', 'Marshall MID ANC', 'Marshall Major II'],
    'huawei_buds': ['Huawei Freebuds Pro 2', 'Huawei Freebuds 4i'],
    'nothing_ear': ['Nothing ear (2)', 'Nothing ear (1)', 'Nothing ear (a)'],
    'oneplus_buds': ['OnePlus Buds Pro 2', 'OnePlus Buds Pro'],
    'jabra_elite': ['Jabra Elite 10', 'Jabra Elite 85t'],
    'skullcandy': ['Skullcandy Crusher Evo', 'Skullcandy Crusher'],
    'at_m50x': ['Audio-Technica ATH-M50x'],
    'beyer_dt': ['Beyerdynamic DT 770 Pro', 'Beyerdynamic DT 990 Pro'],
    'akg_k': ['AKG K371', 'AKG K702'],
    'gaming_hp': ['Razer BlackShark V2 Pro', 'HyperX Cloud II', 'HyperX Cloud Alpha'],
}


def parse_index(text):
    """INDEX.md satırı: - [Ad](./kaynak/ölçüm düzeneği/Ad) by Kaynak on Düzenek"""
    items = []
    for m in re.finditer(r'^- \[(.+?)\]\((\./[^)]+(?:\([^)]*\)[^)]*)*)\) by (.+?)(?: on .*)?$', text, re.M):
        name, path, src = m.group(1), m.group(2), m.group(3).strip()
        items.append({'name': name, 'path': urllib.parse.unquote(path[2:]), 'src': src})
    return items


def best_match(index, queries):
    for q in queries:
        cands = [i for i in index if i['name'].lower() == q.lower() and i['src'] in SOURCE_RANK]
        if cands:
            return min(cands, key=lambda i: SOURCE_RANK[i['src']])
    return None


def parse_fixed_band(text):
    pts = [(float(f), float(g)) for f, g in re.findall(r'Fc\s+([\d.]+)\s*Hz\s+Gain\s+(-?[\d.]+)\s*dB', text)]
    return sorted(pts)


def smooth(pts):
    g = [p[1] for p in pts]
    out = []
    for i in range(len(g)):
        a, b, c = g[max(i - 1, 0)], g[i], g[min(i + 1, len(g) - 1)]
        out.append(0.25 * a + 0.5 * b + 0.25 * c)
    return [(pts[i][0], out[i]) for i in range(len(pts))]


def interp_log(pts, f):
    xs = [math.log(p[0]) for p in pts]
    x = math.log(f)
    if x <= xs[0]:
        return pts[0][1]
    if x >= xs[-1]:
        return pts[-1][1]
    i = max(j for j in range(len(xs) - 1) if xs[j] <= x)
    t = (x - xs[i]) / (xs[i + 1] - xs[i])
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t


def to_offsets(pts):
    sm = smooth(pts)
    vals = []
    for f in REF:
        v = interp_log(sm, f) * SCALE
        if f > 10000:
            v *= TREBLE_DAMP
        vals.append(max(-LIMIT, min(LIMIT, round(v * 2) / 2)))
    return vals


# 10 noktalı ayrıntılı eğri (EQ hesabında kullanılır): daha hafif yumuşatma ve ölçekleme
CURVE_SCALE, CURVE_TREBLE_DAMP, CURVE_LIMIT = 0.85, 0.6, 8.0


def to_curve(pts):
    g = [p[1] for p in pts]
    out = []
    for i, (f, _) in enumerate(pts):
        a, b, c = g[max(i - 1, 0)], g[i], g[min(i + 1, len(g) - 1)]
        v = (0.15 * a + 0.7 * b + 0.15 * c) * CURVE_SCALE
        if f > 10000:
            v *= CURVE_TREBLE_DAMP
        out.append([round(f), max(-CURVE_LIMIT, min(CURVE_LIMIT, round(v * 2) / 2))])
    return out


def rel_dir(m):
    return 'results/' + m['path']


def plan(index):
    plans = {}
    for dev_id, queries in QUERIES.items():
        m = best_match(index, queries)
        if m:
            plans[dev_id] = m
    return plans


def read_local(root, m):
    p = Path(root) / 'results' / m['path'] / (m['name'] + ' FixedBandEQ.txt')
    return p.read_text(encoding='utf-8')


def read_remote(m):
    url = BASE + urllib.parse.quote(m['path']) + '/' + urllib.parse.quote(m['name'] + ' FixedBandEQ.txt')
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read().decode('utf-8', 'replace')


def main():
    args = sys.argv[1:]
    local = args[args.index('--local') + 1] if '--local' in args else None
    if local:
        index_text = (Path(local) / 'results' / 'INDEX.md').read_text(encoding='utf-8')
    else:
        with urllib.request.urlopen(BASE + 'INDEX.md', timeout=30) as r:
            index_text = r.read().decode('utf-8', 'replace')
    index = parse_index(index_text)
    plans = plan(index)

    if '--list' in args:
        for m in plans.values():
            print(rel_dir(m))
        return

    out, skipped = {}, [d for d in QUERIES if d not in plans]
    for dev_id, m in plans.items():
        try:
            pts = parse_fixed_band(read_local(local, m) if local else read_remote(m))
        except Exception as e:
            print(f'  {dev_id}: okunamadı ({e})', file=sys.stderr)
            skipped.append(dev_id)
            continue
        if len(pts) < 8:
            skipped.append(dev_id)
            continue
        out[dev_id] = {'o': to_offsets(pts), 'c': to_curve(pts), 'src': f"AutoEq / {m['src']}: {m['name']}"}
        print(f"  {dev_id:15} {m['name']} ({m['src']}) -> {out[dev_id]['o']}", file=sys.stderr)

    body = json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('},"', '},\n  "')
    Path(__file__).resolve().parent.parent.joinpath('data', 'measured.js').write_text(
        '// AutoEq ölçümlerinden otomatik üretildi (tools/build_measured.py). Elle düzenleme.\n'
        '// o = [60, 230, 910, 3600, 14000 Hz] için yumuşatılmış dB düzeltmesi (özet; kartlar/eşleşme için)\n'
        '// c = [[Hz, dB], ...] 10 noktalı ayrıntılı düzeltme (EQ hesabı bunu kullanır); src = kaynak model.\n'
        f'const MEASURED = {body};\n', encoding='utf-8')
    print(f'Yazıldı: {len(out)} cihaz; ölçümü bulunamayan: {len(skipped)} {skipped}', file=sys.stderr)


if __name__ == '__main__':
    main()
