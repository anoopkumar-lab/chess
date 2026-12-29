// Joins the progress of two devices so that neither loses anything.
// `base` is what both sides agreed on at the last sync. With it, counters add up exactly and removed items stay removed.
/** The same text for the same data, whatever order it was built in. */
export const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((q) => [q, v[q]])) : v));
const num = (x) => (Number.isFinite(x) ? x : 0), same = (a, b) => canon(a) === canon(b), obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), arr = (x) => (Array.isArray(x) ? x : []);
const keys = (...o) => [...new Set(o.flatMap((x) => Object.keys(obj(x))))].filter((k) => k !== '__proto__');
const each = (a, b, z, f) => Object.fromEntries(keys(a, b).map((k) => [k, f(obj(a)[k], obj(b)[k], obj(z)[k])]).filter((x) => x[1] !== undefined));
/** Ids from both lists, `a` last (newest), at most `cap`. */
const ids = (a, b, cap) => { const s = new Set(arr(a)); return [...arr(b).filter((x) => !s.has(x)), ...s].slice(-cap); };
/** For upload: everything but what belongs to this device only. */
export function trim(s) { const { live, ...r } = s; void live; return { ...r, games: arr(s.games).map(({ ev, ...g }) => (void ev, g)) }; }

const DONE = ['v', 'live', 'games', 'puzzles', 'echo', 'path', 'lessons', 'lines', 'badges', 'days', 'beaten', 'ratings', 'skills', 'set', 'coords', 'onboarded', 'start']; // each has its own rule below
/** a: this device, b: the online copy, base: the last agreed copy or null, plain: a new player's defaults. */
export function merge(a, b, base, plain) {
  const z = base || {}, twin = !base && arr(a.games).some((g) => arr(b.games).some((h) => h.id === g.id)); // the same history reached both sides another way, such as a restored backup
  const count = (x, y, o) => (base ? Math.max(num(y) + num(x) - num(o), 0) : twin ? Math.max(num(x), num(y)) : num(x) + num(y)), max = (x, y) => Math.max(num(x), num(y));
  /** A choice: what changed since the last sync wins, this device first. */
  const pick = (x, y, o, d) => (y === undefined ? x : x === undefined ? y : same(x, base ? o : d) ? y : x);
  const rated = (x, y, o) => {
    if (!x?.n) return y || x; if (!y?.n) return x; if (same(x, y)) return x; if (base && o && same(x, o)) return y; if (base && o && same(y, o)) return x;
    const wx = 1 / num(x.rd || 100) ** 2, wy = 1 / num(y.rd || 100) ** 2, late = num(x.t) >= num(y.t) ? x : y, hist = new Map([...arr(y.hist), ...arr(x.hist)].map((h) => [h[0], h]));
    const r = base && o?.n ? num(y.r) + num(x.r) - num(o.r) : twin ? late.r : (x.r * wx + y.r * wy) / (wx + wy);
    return { ...late, r: Math.max(100, Math.min(4000, r)), n: count(x.n, y.n, o?.n), ...(x.hist || y.hist ? { hist: [...hist.values()].sort((p, q) => p[0] - q[0]).slice(-400) } : {}), ...(x.best || y.best ? { best: max(x.best, y.best) } : {}) };
  };
  const out = { ...b, ...a }; for (const k of keys(a, b)) if (!DONE.includes(k)) out[k] = pick(a[k], b[k], z[k], plain[k]);
  out.v = 1; out.live = a.live ?? null; out.onboarded = !!(a.onboarded || b.onboarded); out.start = !a.onboarded && b.onboarded ? b.start : pick(a.start, b.start, z.start, plain.start);
  out.set = {}; for (const k of keys(a.set, b.set)) out.set[k] = pick(obj(a.set)[k], obj(b.set)[k], obj(z.set)[k], plain.set[k]);
  out.ratings = each(a.ratings, b.ratings, z.ratings, rated); out.skills = each(a.skills, b.skills, z.skills, rated);
  const G = new Map(arr(b.games).map((g) => [g.id, g])); for (const g of arr(a.games)) G.set(g.id, { ...G.get(g.id), ...g }); out.games = [...G.values()].sort((p, q) => num(q.t) - num(p.t)).slice(0, 300);
  out.beaten = each(a.beaten, b.beaten, z.beaten, (x, y, o) => [0, 1, 2].map((i) => count(x?.[i], y?.[i], o?.[i])));
  const P = obj(a.puzzles), Q = obj(b.puzzles), O = obj(z.puzzles), had = new Set(arr(O.mistakes).map((m) => m.key)), inP = new Set(arr(P.mistakes).map((m) => m.key)), inQ = new Set(arr(Q.mistakes).map((m) => m.key));
  out.puzzles = { ...Q, ...P, rating: rated(P.rating, Q.rating, O.rating) || null, solved: count(P.solved, Q.solved, O.solved), tried: count(P.tried, Q.tried, O.tried), fixed: count(P.fixed, Q.fixed, O.fixed), bestStreak: max(P.bestStreak, Q.bestStreak), seen: ids(P.seen, Q.seen, 6000),
    daily: each(P.daily, Q.daily, null, (x, y) => (x === 1 || y === 1 ? 1 : x ?? y)), rush: each(P.rush, Q.rush, null, max), mistakes: [...arr(P.mistakes).filter((m) => inQ.has(m.key) || !had.has(m.key)), ...arr(Q.mistakes).filter((m) => !inP.has(m.key) && !had.has(m.key))].slice(0, 120) };
  const R = obj(a.path), T = obj(b.path), U = obj(z.path); out.path = { lv: each(R.lv, T.lv, U.lv, (x, y, o) => ({ s: max(x?.s, y?.s), best: max(x?.best, y?.best), n: count(x?.n, y?.n, o?.n), seen: ids(x?.seen, y?.seen, 40) })), tests: each(R.tests, T.tests, null, max), run: R.run || (T.run && !same(T.run, U.run) ? T.run : null) };
  out.lessons = each(a.lessons, b.lessons, null, (x, y) => ({ ...y, ...x, step: max(x?.step, y?.step), done: x?.done || y?.done || 0 }));
  out.lines = each(a.lines, b.lines, z.lines, (x, y, o) => (!x ? y : !y ? x : same(x, o) ? y : same(y, o) ? x : num(x.due) >= num(y.due) ? x : y));
  out.coords = max(a.coords, b.coords); out.badges = each(a.badges, b.badges, null, (x, y) => (x && y ? Math.min(x, y) : x || y)); out.days = [...new Set([...arr(a.days), ...arr(b.days)])].sort().slice(-500);
  // Echo is one personality, so the side that has trained it more since the last sync carries on; its memories and score are joined.
  const E = obj(a.echo), F = obj(b.echo), H = obj(z.echo), lead = num(E.games) >= num(F.games) ? E : F, C = Object.fromEntries(['games', 'won', 'lost', 'drawn'].map((k) => [k, count(E[k], F[k], H[k])])), log = new Map([...arr(F.log), ...arr(E.log)].map((l) => [l.t, l]));
  const book = each(E.book, F.book, H.book, (x, y, o) => each(x, y, o, (p, q, w) => [0, 1].map((i) => count(p?.[i], q?.[i], w?.[i])))), bk = Object.keys(book); for (const k of bk.slice(0, Math.max(0, bk.length - 1500))) delete book[k];
  out.echo = { ...E, ...F, ...lead, ...C, gen: max(E.gen, F.gen), book, log: [...log.values()].sort((p, q) => q.t - p.t).slice(0, 20) };
  return out;
}
