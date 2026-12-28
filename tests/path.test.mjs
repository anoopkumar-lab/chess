// Every puzzle on the Puzzle Path must be playable and must fit the level it is in.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { loadEngine, Game } from '../js/chess.js'; import { STAGES, LEVELS, RUN, TEST_N, choose, starsOf } from '../js/path-plan.js'; import { lessonById } from '../js/lessons/index.js';
const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 1), D = JSON.parse(fs.readFileSync(new URL('../data/path.json', import.meta.url))), PIECE = { queenmate: 'q', rookmate: 'r', bishopmate: 'b', knightmate: 'n', pawnmate: 'p', knightfork: 'n' };
const ids = new Set();
for (const l of LEVELS) test(`path level ${l.no}, ${l.name}`, () => {
  assert.ok(lessonById(l.lesson), 'lesson exists'); assert.ok(D[l.id].p.length >= 20, 'enough puzzles to replay'); assert.ok(D[l.id].t.length >= 2, 'has test puzzles'); let last = 0;
  for (const line of D[l.id].p) assert.ok(+line.split('|')[3] >= last && (last = +line.split('|')[3]), 'easy to hard');
  for (const line of [...D[l.id].p, ...D[l.id].t]) {
    const [id, fen, mv, r] = line.split('|'); assert.ok(!ids.has(id), id + ' used twice'); ids.add(id); assert.ok(+r >= l.from && +r <= l.to, 'rating in range');
    const g = new Game(core, { fen: fen + ' 0 1' }), m = mv.split(' '); m.forEach((u, i) => { if (i === 1 && l.id === 'escape') assert.ok(g.inCheck(), id + ' starts in check'); const h = g.move(u); assert.ok(h, `${id}: ${u}`); if (i === 1 && PIECE[l.id]) assert.equal(h.piece.type, PIECE[l.id], id); });
    if (/mate$/.test(l.id) || ['quick1', 'two', 'three', 'giveup', 'smother', 'corridor', 'bishops', 'backrow'].includes(l.id)) assert.equal(g.status().reason, 'checkmate', id);
  }
});
test('choosing and scoring', () => {
  assert.deepEqual([6, 7, 8, 9, 10].map(starsOf), [0, 1, 1, 2, 3]); const L = D.fork?.p || D.knightfork.p, a = choose(L, []), key = (x) => x.split('|')[0]; assert.equal(new Set(a).size, RUN);
  const seen = a.map(key), b = choose(L, seen); assert.equal(b.filter((x) => seen.includes(key(x))).length, 0, 'second run is all new'); const c = choose(L, [...seen, ...b.map(key)]); assert.equal(new Set(c).size, RUN);
  for (const s of STAGES) assert.ok(s.levels.flatMap((l) => D[l.id].t).length >= TEST_N, s.name);
});
