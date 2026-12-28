"""Collect easy, well-tested puzzles for the Puzzle Path from the Lichess puzzle database (CC0). tools/path.mjs then sorts them into levels.
usage: python -I tools/path-candidates.py <lichess_db_puzzle.csv.zst> <out.json>"""
import csv, heapq, io, json, sys, zlib
from compression import zstd
WANT = {'mateIn1': 2500, 'mateIn2': 500, 'mateIn3': 300, 'hangingPiece': 400, 'fork': 600, 'pin': 900, 'skewer': 300, 'discoveredAttack': 300, 'discoveredCheck': 300, 'doubleCheck': 300, 'trappedPiece': 300, 'backRankMate': 200, 'capturingDefender': 200, 'intermezzo': 200, 'promotion': 300, 'underPromotion': 300, 'enPassant': 300, 'castling': 300, 'equality': 900, 'defensiveMove': 900, 'pawnEndgame': 300, 'rookEndgame': 300, 'queenEndgame': 300, 'smotheredMate': 150, 'arabianMate': 150, 'anastasiaMate': 150, 'hookMate': 150, 'operaMate': 150, 'bodenMate': 150, 'sacrifice': 300, 'deflection': 300, 'attraction': 200}
H = {}
with zstd.open(sys.argv[1], 'rb') as f:
    for r in csv.DictReader(io.TextIOWrapper(f, encoding='utf-8', newline='')):
        rating = int(r['Rating'])
        if rating > 1500: continue
        t = r['Themes'].split(); rare = 'equality' in t or 'castling' in t or 'underPromotion' in t
        if int(r['RatingDeviation']) > (110 if rare else 88) or int(r['Popularity']) < (75 if rare else 90) or int(r['NbPlays']) < (100 if rare else 500): continue
        key = (zlib.crc32(b'p' + r['PuzzleId'].encode()) & 0xffff) / 65536 + (int(r['Popularity']) - 90) / 20
        row = '|'.join([r['PuzzleId'], ' '.join(r['FEN'].split()[:4]), r['Moves'], str(rating), ' '.join(x for x in t if x not in ('short', 'long', 'oneMove'))])
        for x in t:
            if x in WANT:
                h = H.setdefault((x, rating // 100), [])
                if len(h) < WANT[x]: heapq.heappush(h, (key, row))
                elif key > h[0][0]: heapq.heapreplace(h, (key, row))
rows = {row: k for h in H.values() for k, row in h}
json.dump([x for x, _ in sorted(rows.items(), key=lambda a: -a[1])], open(sys.argv[2], 'w', encoding='utf-8'))
print(len(rows)); print({x: sum(len(h) for (a, b), h in H.items() if a == x) for x in WANT})
