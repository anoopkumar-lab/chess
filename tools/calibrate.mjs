// Measure ladder rows. node tools/calibrate.mjs games "sf:1400:1400,bot:1000:1200,..."
// sf:<bot row>:<Stockfish UCI_Elo>   bot:<row>:<row>
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { loadEngine, Core } from '../js/chess.js';
import { botMove } from '../js/brain.js';
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
if (isMainThread) {
  const [,, games = 28, spec, threads = 14] = process.argv, jobs = [];
  for (let g = 0; g < games / 2; g++) for (const s of spec.split(',')) jobs.push([s, g]);
  const res = {}; let live = +threads;
  for (let i = 0; i < threads; i++) { const w = new Worker(new URL(import.meta.url), { workerData: { id: i } }); const next = () => w.postMessage(jobs.shift() || null);
    w.on('message', (m) => { if (m.s) { (res[m.s] ||= []).push(...m.r); } next(); }); w.on('exit', () => { if (!--live) for (const s of spec.split(',')) { const r = res[s] || [], n = r.length, p = Math.min(0.98, Math.max(0.02, r.reduce((a, b) => a + b, 0) / n)), [, a, b] = s.split(':'), d = -400 * Math.log10(1 / p - 1); console.log(s.padEnd(16), `score ${(p * 100).toFixed(0)}% of ${n}  -> row ${a} plays about ${Math.round(+b + d)} (+-${Math.round(400 / Math.log(10) * 1.96 * Math.sqrt(1 / (p * (1 - p) * n)))})`); } }); }
} else {
  const A = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 19); let s = 91 + workerData.id * 7907; const rnd = (k) => (s = (s * 48271) % 2147483647) % k;
  let sf, buf = '', want;
  const boot = () => { sf = spawn(process.execPath, [new URL('./out/sf/node_modules/stockfish/bin/stockfish-19-lite-single.js', import.meta.url).pathname.slice(1)]); sf.stdout.on('data', (d) => { buf += d; const m = /bestmove (\S+)/.exec(buf); if (m && want) { buf = ''; const w = want; want = null; w(m[1]); } }); sf.stdin.write('uci\nsetoption name UCI_LimitStrength value true\n'); };
  const sfMove = (elo, moves) => new Promise((ok) => { want = ok; buf = ''; sf.stdin.write(`position startpos moves ${moves.join(' ')}\ngo movetime 80\n`); });
  parentPort.on('message', async (job) => {
    if (!job) { sf?.kill(); return process.exit(0); }
    const [spec] = job, [kind, a, b] = spec.split(':'), out = []; if (kind === 'sf') { if (!sf) boot(); sf.stdin.write(`setoption name UCI_Elo value ${b}\nucinewgame\n`); }
    let op; do { op = []; A.load(START); for (let i = 0; i < 6; i++) { const l = A.legal(); if (!l.length) break; const m = l[rnd(l.length)]; op.push(m); A.x.make(m); } if (op.length === 6 && A.legal().length) A.x.go(8, 1e9, 1e9, 0); } while (op.length < 6 || !A.legal().length || Math.abs(A.x.lastScore()) > 90);
    for (const white of [true, false]) {
      A.load(START); const mv = op.map(Core.uci); for (const m of op) A.x.make(m); A.x.clearTT(); let r = 0.5, adj = 0;
      for (let ply = 0; ply < 240; ply++) {
        const stm = A.x.side(), l = A.legal(); if (!l.length) { r = A.x.inCheck() ? (stm ? 1 : 0) : 0.5; break; } if (A.x.insufficient() || A.x.repetitions() >= 2 || A.x.halfmove() >= 100) break;
        const mine = (stm === 0) === white; let m;
        if (mine || kind === 'bot') m = botMove(A, mine ? +a : +b, {}, { seed: mine ? 3 : 5, maxMs: 1500 }).m;
        else { const u = await sfMove(+b, mv); m = l.find((x) => Core.uci(x) === u); if (!m) throw new Error('bad move ' + u); }
        A.x.make(m); mv.push(Core.uci(m));
        if (ply > 30 && ply % 2) { A.x.go(8, 60, 60, 0); const sc = A.x.side() ? -A.x.lastScore() : A.x.lastScore(); adj = Math.abs(sc) > 1000 ? adj + 1 : 0; if (adj >= 4) { r = sc > 0 ? 1 : 0; break; } }
      }
      out.push(white ? r : 1 - r);
    }
    parentPort.postMessage({ s: spec, r: out });
  });
  parentPort.postMessage({});
}
