// Engine A vs engine B: node tools/match.mjs a.wasm b.wasm games nodes threads
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import { loadEngine } from '../js/chess.js';
if (isMainThread) {
  const [,, a, b, games = 400, nodes = 20000, threads = 14] = process.argv; let W = 0, D = 0, L = 0;
  for (let i = 0; i < threads; i++) new Worker(new URL(import.meta.url), { workerData: { a, b, id: i, n: Math.ceil(games / threads / 2), nodes: +nodes } }).on('message', (r) => { r === 1 ? W++ : r === 0 ? L++ : D++; });
  process.on('exit', () => { const n = W + D + L, s = (W + D / 2) / n; const e = (q) => -400 * Math.log10(1 / q - 1), se = Math.sqrt(s * (1 - s) / n); console.log(`A +${W} =${D} -${L}  Elo ${e(s).toFixed(0)} (${e(s - 1.96 * se).toFixed(0)}..${e(s + 1.96 * se).toFixed(0)})`); });
} else {
  const { a, b, id, n, nodes } = workerData; let s = 777 + id * 104729; const rnd = (k) => (s = (s * 48271) % 2147483647) % k;
  const E = [await loadEngine(fs.readFileSync(a), 18), await loadEngine(fs.readFileSync(b), 18)];
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  for (let g = 0; g < n; g++) {
    const op = []; E[0].load(START);
    for (let i = 0; i < 8; i++) { const l = E[0].legal(); if (!l.length) break; const m = l[rnd(l.length)]; op.push(m); E[0].x.make(m); }
    if (op.length < 8 || !E[0].legal().length) { g--; continue; }
    E[0].x.go(8, 1e9, 1e9, 0); if (Math.abs(E[0].x.lastScore()) > 130) { g--; continue; }
    for (const aw of [0, 1]) {
      for (const e of E) { e.load(START); e.x.clearTT(); for (const m of op) e.x.make(m); }
      let r = 0.5, adj = 0;
      for (let ply = 0; ply < 300; ply++) {
        const x = E[0].x, stm = x.side(); if (!E[0].legal().length) { r = x.inCheck() ? (stm ? 1 : 0) : 0.5; break; }
        if (x.insufficient() || x.repetitions() >= 2 || x.halfmove() >= 100) break;
        const e = E[stm ^ aw], m = e.x.go(60, 1e9, 1e9, nodes), sc = stm ? -e.x.lastScore() : e.x.lastScore();
        adj = Math.abs(sc) > 1200 ? adj + 1 : 0; if (adj >= 5) { r = sc > 0 ? 1 : 0; break; }
        for (const q of E) q.x.make(m);
      }
      parentPort.postMessage(aw ? 1 - r : r);
    }
  }
}
