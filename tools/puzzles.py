"""Select puzzles from the Lichess puzzle database (CC0) into small files the app loads on demand.
usage: python -I tools/puzzles.py <lichess_db_puzzle.csv.zst> <out dir>"""
import csv, heapq, io, json, os, sys, zlib
from compression import zstd
src, out = sys.argv[1], sys.argv[2]
PER_BAND, PER_THEME = 1000, 240
SKIP = {'short','long','oneMove','crushing','advantage','middlegame','opening','endgame','mate','masterVsMaster','superGM'}
bands, themes, total = {}, {}, 0
def push(h, n, key, row):
    if len(h) < n: heapq.heappush(h, (key, row))
    elif key > h[0][0]: heapq.heapreplace(h, (key, row))
with zstd.open(src, 'rb') as f:
    for r in csv.DictReader(io.TextIOWrapper(f, encoding='utf-8', newline='')):
        total += 1
        rating, rd, pop, plays = int(r['Rating']), int(r['RatingDeviation']), int(r['Popularity']), int(r['NbPlays'])
        band = max(4, min(28, rating // 100))
        hard = rating >= 2400
        if rd > (105 if hard else 85) or pop < (80 if hard else 90) or plays < (120 if hard else 600): continue
        t = r['Themes'].split()
        jitter = (zlib.crc32(r['PuzzleId'].encode()) & 0xffff) / 65536
        key = jitter + (pop - 90) / 25          # mostly random, tilted towards well-liked puzzles
        if 'mateIn1' in t: key -= 0.35 if rating < 900 else 0.7
        row = '|'.join([r['PuzzleId'], ' '.join(r['FEN'].split()[:4]), r['Moves'], str(rating), ' '.join(x for x in t if x not in ('short','long','oneMove'))])
        push(bands.setdefault(band, []), PER_BAND, key, row)
        for x in t:
            if x in SKIP: continue
            sub = min(5, max(0, (rating - 600) // 300))   # spread every theme over six difficulty steps
            push(themes.setdefault(x, {}).setdefault(sub, []), PER_THEME // 6, key, row)
os.makedirs(out, exist_ok=True)
idx = {'bands': {}, 'themes': {}, 'source': 'Lichess puzzle database, CC0', 'scanned': total}
rate = lambda row: int(row.split('|')[3])
def save(name, rows):
    rows = sorted(rows, key=rate); open(os.path.join(out, name), 'w', encoding='utf-8', newline='\n').write(json.dumps(rows, separators=(',', ':'), ensure_ascii=False)); return len(rows)
for b, h in sorted(bands.items()): idx['bands'][b] = save(f'b{b}.json', [x[1] for x in h])
for t, subs in sorted(themes.items()):
    rows = [x[1] for h in subs.values() for x in h]
    if len(rows) >= 12: idx['themes'][t] = save(f't-{t}.json', rows)
json.dump(idx, open(os.path.join(out, 'index.json'), 'w'), separators=(',', ':'))
print(total, 'scanned', sum(idx['bands'].values()), 'in bands', idx)
