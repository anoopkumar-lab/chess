// Fixed-node self-play on every core. Writes quiet positions for tools/tune.mjs.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import { loadEngine, Game, Core } from '../js/chess.js';
const [,, games = 20000, nodes = 5000, threads = 14] = process.argv.map((v) => +v || 0);
if (isMainThread) {
  const out = fs.createWriteStream(new URL('./out/positions.txt', import.meta.url));
  let done = 0, pos = 0; const t = Date.now(), res = [0, 0, 0];
  for (let i = 0; i < threads; i++) new Worker(new URL(import.meta.url), { workerData: { id: i, n: Math.ceil(games / threads), nodes } }).on('message', (m) => {
    done++; pos += m.lines.length; res[m.r * 2]++; out.write(m.lines.join('\n') + '\n');
    if (done % 1000 === 0) console.log(done, pos, res, ((Date.now() - t) / 1000 | 0) + 's');
  });
} else {
  const { id, n, nodes } = workerData;
  let s = 12345 + id * 7919; const rnd = (k) => (s = (s * 48271) % 2147483647) % k;
  const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 17), x = core.x;
  for (let g = 0; g < n; g++) {
    core.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); x.clearTT();
    let ok = true;
    for (let i = 0, k = 8 + rnd(3); i < k; i++) { const l = core.legal(); if (!l.length) { ok = false; break; } x.make(l[rnd(l.length)]); }
    if (!ok || !core.legal().length) { g--; continue; }
    x.go(9, 1e9, 1e9, 0); if (Math.abs(x.lastScore()) > 140) { g--; continue; }
    const lines = []; let r = 0.5, adj = 0;
    for (let ply = 0; ply < 300; ply++) {
      const l = core.legal(); const stm = x.side();
      if (!l.length) { r = x.inCheck() ? (stm ? 1 : 0) : 0.5; break; }
      if (x.insufficient() || x.repetitions() >= 1 || x.halfmove() >= 100) break;
      const m = x.go(60, 1e9, 1e9, nodes), sc = stm ? -x.lastScore() : x.lastScore();
      if (!x.inCheck() && !((m >> 12) & 12) && Math.abs(sc) < 1200) lines.push(fenOf(core) + ';' + sc);
      adj = Math.abs(sc) > 1500 ? adj + 1 : 0; if (adj >= 4) { r = sc > 0 ? 1 : 0; break; }
      x.make(m);
    }
    parentPort.postMessage({ r, lines: lines.map((v) => v + ';' + r) });
  }
}
function fenOf(core) {
  const b = core.boardArr; let o = '';
  for (let r = 7; r >= 0; r--) { let e = 0; for (let f = 0; f < 8; f++) { const p = b[r * 8 + f]; if (p === 12) e++; else { if (e) o += e; e = 0; o += 'PNBRQKpnbrqk'[p]; } } if (e) o += e; if (r) o += '/'; }
  return o + (core.x.side() ? ' b' : ' w') + ' - - 0 1';
}
