import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadEngine, Game, chess960Fen } from '../js/chess.js';
const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 16);
const P = [
  ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 5, 4865609],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 4, 4085603],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 6, 11030083],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 4, 422333],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 4, 2103487],
  ['r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', 4, 3894594],
];
for (const [fen, d, n] of P) test('perft ' + fen, () => { core.load(fen); core.owner = null; const t = performance.now(); assert.equal(Number(core.x.perft(d, 1)), n); console.log(Math.round(n / (performance.now() - t) / 1000) + ' Mnps'); });
for (const [fen, d, n] of [
  ['bqnb1rkr/pp3ppp/3ppn2/2p5/5P2/P2P4/NPP1P1PP/BQ1BNRKR w HFhf - 2 9', 4, 326672],
  ['2nnrbkr/p1qppppp/8/1ppb4/6PP/3PP3/PPP2P2/BQNNRBKR w HEhe - 1 9', 4, 667366],
  ['qbbnnrkr/2pp2pp/p7/1p2pp2/8/P3PP2/1PPP1KPP/QBBNNR1R w hf - 0 9', 4, 382958],
]) test('chess960 perft ' + fen, () => { core.load(fen, 'chess960'); core.owner = null; assert.equal(Number(core.x.perft(d, 1)), n); });
test('960 start positions', () => {
  assert.match(chess960Fen(518), /^rnbqkbnr\//);
  const all = new Set(); for (let i = 0; i < 960; i++) all.add(chess960Fen(i)); assert.equal(all.size, 960);
  for (let i = 0; i < 960; i += 37) { const g = new Game(core, { variant: 'chess960', fen: chess960Fen(i) }); assert.equal(g.fen(), chess960Fen(i)); }
});
test('SAN, results and PGN', () => {
  let g = new Game(core);
  for (const m of ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']) assert.ok(g.move(m), m);
  assert.deepEqual(g.status(), { over: true, winner: 'w', reason: 'checkmate' });
  assert.equal(g.history.at(-1).san, 'Qxf7#');
  const h = Game.fromPgn(core, g.pgn({ Result: '1-0' })); assert.equal(h.fen(), g.fen());
  g = new Game(core); for (const m of 'Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8'.split(' ')) g.move(m);
  assert.equal(g.status().reason, 'threefold repetition');
  g = new Game(core, { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1' }); assert.equal(g.status().reason, 'stalemate');
  g = new Game(core, { fen: '3k4/P7/8/8/8/8/8/3K4 w - - 0 1' }); assert.ok(g.move(48, 56, 'n')); assert.equal(g.history[0].san, 'a8=N');
  while (g.undo()); assert.equal(g.fen(), '3k4/P7/8/8/8/8/8/3K4 w - - 0 1');
});
test('variants end correctly', () => {
  let g = new Game(core, { variant: 'koth', fen: '7k/8/8/8/8/4K3/8/8 w - - 0 1' }); g.move('Kd4'); assert.equal(g.status().winner, 'w');
  g = new Game(core, { variant: 'threecheck' });
  for (const m of 'e4 e5 Bc4 Nc6 Bxf7+ Kxf7 Qh5+ Ke7 Qe8+'.split(' ')) assert.ok(g.move(m), m);
  assert.equal(g.status().reason, 'three checks');
  while (g.undo()); assert.equal(core.x.checksBy(0), 0);
});
test('undo restores hash and evaluation', () => {
  let r = 7; const rnd = (n) => (r = (r * 16807) % 2147483647) % n;
  for (const variant of ['standard', 'chess960', 'threecheck', 'koth']) for (let k = 0; k < 15; k++) {
    const g = new Game(core, { variant, ...(variant === 'chess960' ? { fen: chess960Fen(rnd(960)) } : {}) });
    const keys = [];
    for (let i = 0; i < 120 && !g.status().over; i++) { keys.push([core.x.hashKey(), core.x.evaluate()]); const l = g.legal(); g.move(l[rnd(l.length)]); }
    const f = g.fen(), ev = core.x.evaluate(); const q = new Game(core, { variant, fen: f });
    assert.equal(core.x.evaluate(), ev, f);
    while (g.undo()) { const e = keys.pop(); assert.equal(core.x.hashKey(), e[0]); assert.equal(core.x.evaluate(), e[1]); }
  }
});
