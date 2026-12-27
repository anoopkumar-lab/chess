// Promise interface to the engine worker. cancel() drops the running search by replacing the worker.
export class Engine {
  constructor() { this.n = 0; this.wait = new Map(); }
  start() {
    this.w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    this.w.onmessage = ({ data }) => {
      const p = this.wait.get(data.id); if (!p) return;
      if (!data.done) return p.live?.(data.lines);
      this.wait.delete(data.id); data.error ? p.no(new Error(data.error)) : p.ok(data);
    };
    this.w.onerror = (e) => { for (const p of this.wait.values()) p.no(new Error(e.message || 'The engine could not start.')); this.wait.clear(); this.w = null; };
  }
  ask(q, live) {
    if (!this.w) this.start();
    const id = ++this.n;
    return new Promise((ok, no) => { this.wait.set(id, { ok, no, live }); this.w.postMessage({ ...q, id, live: !!live }); });
  }
  /** Outstanding promises are left unsettled on purpose: callers check a token. */
  cancel() { if (this.wait.size) { this.w?.terminate(); this.w = null; this.wait.clear(); } }
  game(g) { return { fen: g.startFen, variant: g.variant, moves: g.history.map((h) => h.m) }; }
  bot(g, rating, style, seed, maxMs) { return this.ask({ type: 'bot', ...this.game(g), rating, style, seed, maxMs }); }
  analyse(g, opt, live) { return this.ask({ type: 'analyse', ...this.game(g), ...opt }, live); }
  fen(fen, variant, opt) { return this.ask({ type: 'analyse', fen, variant, moves: [], ...opt }); }
}
