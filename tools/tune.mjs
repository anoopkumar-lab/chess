// Refit every evaluation weight to self-play results (Texel method, Adam optimiser).
import fs from 'node:fs';
import { loadEngine } from '../js/chess.js';
import { offsets, emit } from './weights-init.mjs';
const epochs = +(process.argv[2] || 60), maxPos = +(process.argv[3] || 1200000);
const src = fs.readFileSync(new URL('../engine/weights.ts', import.meta.url), 'utf8');
const grab = (n) => src.split(`${n}: StaticArray<i32> = [`)[1].split(']')[0].split(',').map(Number);
const O = offsets(), N = O.COUNT, w = new Float64Array(2 * N);
grab('MG').forEach((v, i) => (w[i] = v)); grab('EG').forEach((v, i) => (w[N + i] = v));
const start = w.slice();
const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 0), x = core.x;
const lines = fs.readFileSync(new URL('./out/positions.txt', import.meta.url), 'utf8').split('\n').filter(Boolean);
const step = Math.max(1, lines.length / maxPos), n = Math.floor(lines.length / step);
const off = new Uint32Array(n + 1), idx = new Uint16Array(n * 90), val = new Int8Array(n * 90), ph = new Float32Array(n), y = new Float32Array(n);
let p = 0; const tr = new Int32Array(x.memory.buffer, x.tracePtr(), N), K = 1 / 230;
for (let i = 0; i < n; i++) {
  const [fen, sc, r] = lines[Math.floor(i * step)].split(';');
  core.load(fen); ph[i] = x.traceEval() / 24;
  for (let j = 0; j < N; j++) if (tr[j]) { idx[p] = j; val[p++] = tr[j]; }
  off[i + 1] = p; y[i] = 0.55 * +r + 0.45 / (1 + Math.exp(-sc * K));
}
console.log(n, 'positions', (p / n).toFixed(1), 'features each');
const m = new Float64Array(2 * N), v = new Float64Array(2 * N), g = new Float64Array(2 * N);
let t = 0; const val0 = Math.floor(n * 0.95), B = 16384;
const pred = (i) => { let a = 0, b = 0; for (let j = off[i]; j < off[i + 1]; j++) { a += w[idx[j]] * val[j]; b += w[N + idx[j]] * val[j]; } return 1 / (1 + Math.exp(-(a * ph[i] + b * (1 - ph[i])) * K)); };
const loss = () => { let s = 0; for (let i = val0; i < n; i++) s += (pred(i) - y[i]) ** 2; return s / (n - val0); };
console.log('start', loss().toFixed(6));
for (let e = 0; e < epochs; e++) {
  const lr = e < epochs * 0.6 ? 1 : e < epochs * 0.85 ? 0.3 : 0.1;
  for (let b = 0; b < val0; b += B) {
    g.fill(0); const o = Math.floor(Math.random() * (val0 - B)), end = o + B;
    for (let i = o; i < end; i++) { const q = pred(i), d = (q - y[i]) * q * (1 - q); for (let j = off[i]; j < off[i + 1]; j++) { g[idx[j]] += d * val[j] * ph[i]; g[N + idx[j]] += d * val[j] * (1 - ph[i]); } }
    t++;
    for (let i = 0; i < 2 * N; i++) { const G = g[i] / B * 1000 + 2e-6 * (w[i] - start[i]) * 10; m[i] = 0.9 * m[i] + 0.1 * G; v[i] = 0.999 * v[i] + 0.001 * G * G; w[i] -= lr * (m[i] / (1 - 0.9 ** t)) / (Math.sqrt(v[i] / (1 - 0.999 ** t)) + 1e-8); }
  }
  if (e % 10 === 9) console.log(e + 1, loss().toFixed(6));
}
const MG = Array.from(w.slice(0, N), Math.round), EG = Array.from(w.slice(N), Math.round);
fs.writeFileSync(new URL('../data/weights.json', import.meta.url), JSON.stringify({ MG, EG }));
emit(MG, EG);
