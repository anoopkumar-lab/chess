// How accurate is each strength? Bots of equal rating play, and the games are graded exactly as the app's review does it.
// usage: node tools/accuracy.mjs games-per-level threads > tools/out/accuracy.json
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs';
import { loadEngine, Game } from '../js/chess.js'; import { botMove, analyse } from '../js/brain.js'; import { gradeGame, byArea, AREAS } from '../js/report.js'; import { buildBook } from '../js/openings.js';
const LV = [200, 500, 800, 1100, 1400, 1700, 2000, 2300, 2600, 3000];
if (isMainThread) {
  const [, , n = 12, th = 14] = process.argv, jobs = LV.flatMap((r) => Array.from({ length: +n }, (_, i) => ({ r, i }))), out = []; let live = +th;
  for (let t = 0; t < th; t++) { const w = new Worker(new URL(import.meta.url), { workerData: t }), give = () => { const j = jobs.pop(); if (j) w.postMessage(j); else { w.terminate(); if (!--live) done(); } }; w.on('message', (m) => { if (m) out.push(...m); give(); }); w.on('error', (e) => { console.error(e); give(); }); }
  function done() { const mean = (a) => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null, sd = (a) => { const m = mean(a); return a.length ? +Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length).toFixed(1) : null; };
    for (const r of LV) { const g = out.filter((x) => x.r === r), row = { r, n: g.length, acc: mean(g.map((x) => x.acc)), sd: sd(g.map((x) => x.acc)) }; for (const a of AREAS) { const v = g.filter((x) => x.area[a].n >= 4).map((x) => x.area[a].acc); row[a] = mean(v); row[a + 'N'] = v.length; } console.log(JSON.stringify(row)); } }
} else {
  const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 19); buildBook(Game, core); parentPort.postMessage(null);
  parentPort.on('message', ({ r }) => {
    const g = new Game(core, {}); let bad = 0; while (!g.status().over && g.ply < 160) { g.sync ? g.sync() : g.use(); core.load(g.startFen, g.variant); for (const h of g.history) core.x.make(h.m); const m = g.ply < 2 ? (() => { const l = g.legal(); return l[Math.floor(Math.random() * l.length)].m; })() : botMove(core, r, {}, { seed: Math.random() * 1e6 | 0, maxMs: 250 }).m; g.use(); if (!g.move(g.legal().find((v) => v.m === m))) break; const s = Math.abs(core.x.lastScore()); bad = s > 1500 ? bad + 1 : 0; if (bad > 14) break; }
    const total = g.ply + 1, ms = Math.max(90, Math.min(260, 16000 / total)), ev = [];
    for (let i = 0; i < total; i++) { const st = i === g.ply && g.status(); if (st?.over) { ev.push({ s: st.winner ? (st.winner === 'w' ? 31000 : -31000) : 0, best: '' }); break; } core.load(g.startFen, g.variant); for (const h of g.history.slice(0, i)) core.x.make(h.m); const L = analyse(core, { depth: 16, ms })[0], t = g.fens[i].split(' ')[1] === 'w' ? 1 : -1; ev.push({ s: L ? L.score * t : 0, best: L?.uci || '' }); }
    const q = gradeGame(g, ev); parentPort.postMessage(['w', 'b'].map((c) => ({ r, acc: q[c], area: byArea(g, ev, q.moves, c) })));
  });
}
