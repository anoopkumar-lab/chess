// How bots think. Runs in the worker (and in tools/calibrate.mjs, which measures it).
import { Core } from './chess.js';

/**
 * Settings for a playing strength. Below ~1900 a bot looks at every move briefly, fails to notice some
 * replies, and picks among moves that look close. Above that it searches properly with a node budget.
 * The table is fitted by tools/calibrate.mjs against Stockfish's rated levels.
 */
export const LADDER = [
  // rating, depth, miss, temperature, noise, nodes
  [200, 1, 0.38, 85, 115, 0],
  [400, 1, 0.22, 55, 80, 0],
  [600, 2, 0.17, 46, 65, 0],
  [800, 2, 0.1, 32, 50, 0],
  [1000, 3, 0.08, 28, 45, 0],
  [1200, 3, 0.05, 22, 36, 0],
  [1400, 4, 0.032, 17, 30, 0],
  [1600, 4, 0.013, 9, 19, 0],
  [1800, 5, 0.01, 7, 17, 0],
  [2000, 5, 0.005, 4, 13, 0],
  [2200, 0, 0, 0, 12, 850],
  [2400, 0, 0, 0, 8, 2300],
  [2600, 0, 0, 0, 2, 14000],
  [2800, 0, 0, 0, 0, 95000],
  [3000, 0, 0, 0, 0, 450000],
  [3200, 0, 0, 0, 0, 4000000],
];
/**
 * Bots play above the row they are named for, because people found them soft for their rating (December 2026):
 * 50 points at 200, 150 from 600 to 2000, then fading to nothing at the top, where the engine has no more to give.
 */
export const lift = (r) => (r < 600 ? 50 + Math.max(0, r - 200) / 4 : r < 2000 ? 150 : Math.max(0, (3200 - r) / 8));
export function strength(r) {
  const L = LADDER; r += lift(r);
  if (r <= L[0][0]) r = L[0][0]; if (r >= L.at(-1)[0]) r = L.at(-1)[0];
  let i = 0; while (i < L.length - 2 && r > L[i + 1][0]) i++;
  const [a, b] = [L[i], L[i + 1]], t = (r - a[0]) / (b[0] - a[0]), mix = (k) => a[k] + (b[k] - a[k]) * t;
  const search = !a[1] && !b[1];
  // Depth and search type change in steps, so blend by chance: a bot halfway between plays each half the time.
  const pick = Math.random() < t ? b : a;
  if (search) return { depth: 0, miss: 0, temp: 0, noise: Math.round(mix(4)), nodes: Math.round(Math.exp(Math.log(a[5]) * (1 - t) + Math.log(b[5]) * t)) };
  if (!pick[1]) return { depth: 0, miss: 0, temp: 0, noise: pick[4], nodes: pick[5] };
  return { depth: pick[1], miss: a[1] && b[1] ? mix(2) : a[2], temp: a[1] && b[1] ? mix(3) : a[3], noise: Math.round(a[1] && b[1] ? mix(4) : a[4]), nodes: 0 };
}

/** Choose a move in the core's current position. style: {attack, mobility}; returns {m, score}. */
export function botMove(core, rating, style = {}, { seed = 1, maxMs = 4000, rnd = Math.random } = {}) {
  const x = core.x, s = strength(rating);
  x.setStyle(style.attack ?? 100, style.mobility ?? 100, s.noise, seed);
  x.excludeClear();
  try {
    if (s.nodes) return { m: x.go(60, maxMs, maxMs * 1.5, s.nodes), score: x.lastScore() };
    const legal = core.legal(); if (!legal.length) return { m: 0, score: 0 };
    if (legal.length === 1) return { m: legal[0], score: 0 };
    const opts = [];
    for (const m of legal) {
      x.make(m);
      let v;
      if (x.variantLost()) v = 30000;
      else if (!x.genLegal()) v = x.inCheck() ? 30000 : 0;
      else if (x.repetitions() >= 2) v = 0;
      // An overlooked reply: judge the position as it stands, without looking at what comes back.
      else if (rnd() < s.miss) v = -x.evaluate();
      else if (s.depth <= 1) v = -x.quiesce();
      else { x.go(s.depth - 1, 1e9, 1e9, 60000); v = -x.lastScore(); }
      x.unmake(m);
      opts.push({ m, v: Math.max(-2500, Math.min(2500, v)), v0: v });
    }
    // Even beginners usually spot mate in one; the weakest miss some.
    const mate = opts.find((o) => o.v0 >= 29999); if (mate && rnd() > s.miss * 0.6) return { m: mate.m, score: mate.v0 };
    const best = Math.max(...opts.map((o) => o.v)), T = Math.max(1, s.temp);
    let sum = 0; for (const o of opts) sum += o.w = Math.exp((o.v - best) / T);
    let r = rnd() * sum; for (const o of opts) if ((r -= o.w) <= 0) return { m: o.m, score: o.v0 };
    return { m: opts[0].m, score: opts[0].v0 };
  } finally { x.setStyle(100, 100, 0, 1); }
}

/** Top `lines` moves with scores (from the side to move) and principal variations. */
export function analyse(core, { depth = 18, ms = 800, lines = 1, onLine } = {}) {
  const x = core.x, out = []; x.setStyle(100, 100, 0, 1); x.excludeClear();
  const n = Math.min(lines, x.genLegal());
  for (let i = 0; i < n; i++) {
    const share = i ? ms * 0.6 : ms;
    const m = x.go(depth, share, share, 0); if (!m) break;
    out.push({ m, uci: Core.uci(m), score: x.lastScore(), depth: x.lastDepth(), pv: core.pv().map(Core.uci) });
    onLine?.(out);
    x.excludeAdd(m);
  }
  x.excludeClear();
  return out.sort((a, b) => b.score - a.score);
}
