import { loadEngine, Core } from './chess.js';
import { botMove, analyse } from './brain.js';
const core = fetch(new URL('./engine.wasm', import.meta.url)).then((r) => r.arrayBuffer()).then((b) => loadEngine(b, 20));
self.onmessage = async ({ data: q }) => {
  try {
    const c = await core;
    if (q.type === 'reset') { c.x.clearTT(); return postMessage({ id: q.id, done: true }); }
    // Replaying the whole game keeps repetition detection honest.
    c.load(q.fen, q.variant);
    for (const m of q.moves || []) c.x.make(m);
    if (q.type === 'bot') { const r = botMove(c, q.rating, q.style, { seed: q.seed, maxMs: q.maxMs }); postMessage({ id: q.id, done: true, m: r.m, uci: r.m ? Core.uci(r.m) : '', score: r.score }); }
    else if (q.type === 'analyse') { const lines = analyse(c, { ...q, onLine: q.live ? (l) => postMessage({ id: q.id, lines: l }) : null }); postMessage({ id: q.id, done: true, lines }); }
  } catch (e) { postMessage({ id: q.id, done: true, error: String(e.message || e) }); }
};
