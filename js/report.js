// What a finished game says about the players: move grades, accuracy, strength by area, good ideas and the coach's words.
import { inBook } from './openings.js';
export const winPct = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp)))) - 1);
const moveAcc = (drop) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669));
export const GRADES = { brilliant: ['Brilliant', '!!'], best: ['Best', '★'], good: ['Good', '✓'], book: ['Book', '≡'], inaccuracy: ['Inaccuracy', '?!'], mistake: ['Mistake', '?'], miss: ['Missed chance', '✕'], blunder: ['Blunder', '??'] };
/** Grade each move from white-side scores (s[i] = score before ply i) and the engine's choices. */
export function gradeGame(g, evals) {
  const out = []; let prevDrop = 0;
  g.history.forEach((h, i) => {
    const white = h.piece.color === 'w', sgn = white ? 1 : -1, before = winPct(sgn * evals[i].s), after = winPct(sgn * evals[i + 1].s), best = evals[i].best === h.uci, drop = best ? 0 : Math.max(0, before - after); let k;
    if (g.variant === 'standard' && !g.custom && i < 24 && inBook(g.fens[i + 1]) && drop < 12) k = 'book';
    else if (best || drop < 1.2) k = best && evals[i].sac && before < 92 && after > 45 ? 'brilliant' : 'best'; else if (drop < 5) k = 'good'; else if (drop < 10) k = 'inaccuracy'; else if (prevDrop > 12 && after > 40 && drop >= 10) k = 'miss'; else if (drop < 20) k = 'mistake'; else k = 'blunder';
    out.push({ k, drop, acc: moveAcc(drop), white, before, after }); prevDrop = drop;
  });
  const acc = (w) => { const a = out.filter((m) => m.white === w).map((m) => m.acc); if (!a.length) return null; const mean = a.reduce((x, y) => x + y, 0) / a.length, harm = a.length / a.reduce((x, y) => x + 1 / Math.max(y, 8), 0); return (mean + harm) / 2; };
  return { moves: out, w: acc(true), b: acc(false) };
}

const VAL = { p: 0, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const AREAS = ['opening', 'tactics', 'strategy', 'endgame'];
/** Which part of the game each move belongs to. Tactics: the best move takes, checks or answers a slip. Strategy: the quiet rest of the middlegame. */
export function areaOf(g, evals, moves, i) {
  if (i < 20 && g.startFen.endsWith(' 0 1') && !g.custom) return 'opening';
  const men = g.fens[i].split(' ')[0]; let n = 0; for (const c of men) n += VAL[c.toLowerCase()] || 0; if (n <= 26) return 'endgame';
  if (i && moves[i - 1].drop >= 10) return 'tactics'; const b = evals[i].best; if (!b) return 'strategy'; if (evals[i].hot != null) return evals[i].hot ? 'tactics' : 'strategy';
  const at = pieceOn(men, b.slice(2, 4)); return at || Math.abs(evals[i].s) > 28000 ? 'tactics' : 'strategy';
}
function pieceOn(men, sq) { const row = men.split('/')[8 - +sq[1]], f = 'abcdefgh'.indexOf(sq[0]); let x = 0; for (const c of row) { if (+c) x += +c; else { if (x === f) return c; x++; } if (x > f) return ''; } return ''; }
export const blend = (a) => { if (!a.length) return null; const mean = a.reduce((x, y) => x + y, 0) / a.length, harm = a.length / a.reduce((x, y) => x + 1 / Math.max(y, 8), 0); return (mean + harm) / 2; };
/** Accuracy in each area for one side: {opening: {acc, n}, …} */
export function byArea(g, evals, moves, side) { const o = Object.fromEntries(AREAS.map((a) => [a, []])); moves.forEach((m, i) => { if ((m.white ? 'w' : 'b') === side) o[areaOf(g, evals, moves, i)].push(m.acc); }); return Object.fromEntries(AREAS.map((a) => [a, { acc: blend(o[a]), n: o[a].length }])); }
// ---- good finds ----
export const FINDS = { mate: 'Checkmate', sac: 'Sacrifice', promo: 'Promotion', fork: 'Fork', pin: 'Pin', skewer: 'Skewer', free: 'Free piece', punish: 'Punished a slip' };
const RAYS = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] }; RAYS.q = [...RAYS.r, ...RAYS.b];
const LEAPS = { n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], k: RAYS.q };
const men = (fen) => { const b = Array(64).fill(''); fen.split(' ')[0].split('/').forEach((row, r) => { let f = 0; for (const c of row) if (+c) f += +c; else b[(7 - r) * 8 + f++] = c; }); return b; };
const sideOf = (c) => (c === c.toUpperCase() ? 'w' : 'b');
/** Squares holding pieces that the piece on `s` attacks, each with the next piece behind it. */
function hits(b, s) {
  const c = b[s], t = c.toLowerCase(), f = s & 7, r = s >> 3, out = [], on = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
  if (RAYS[t]) for (const [dx, dy] of RAYS[t]) { let x = f + dx, y = r + dy, first = -1; for (; on(x, y); x += dx, y += dy) if (b[y * 8 + x]) { if (first < 0) first = y * 8 + x; else { out.push([first, y * 8 + x]); first = -2; break; } } if (first >= 0) out.push([first, -1]); }
  else for (const [dx, dy] of LEAPS[t] || [[1, sideOf(c) === 'w' ? 1 : -1], [-1, sideOf(c) === 'w' ? 1 : -1]]) if (on(f + dx, r + dy) && b[(r + dy) * 8 + f + dx]) out.push([(r + dy) * 8 + f + dx, -1]);
  return out;
}
const guarded = (b, s, side) => b.some((c, i) => c && i !== s && sideOf(c) === side && hits(b, i).some((h) => h[0] === s));
/** The idea behind a strong move, or ''. */
export function findOf(g, moves, i) {
  const h = g.history[i], m = moves[i], prev = g.history[i - 1]; if (h.san.endsWith('#')) return 'mate'; if (m.k === 'brilliant') return 'sac'; if (m.drop >= 2 || m.k === 'book') return ''; if (h.promo) return 'promo'; if (h.castle) return '';
  const b = men(g.fens[i + 1]), foe = h.piece.color === 'w' ? 'b' : 'w', own = VAL[h.piece.type], v = (s) => VAL[b[s].toLowerCase()], king = (s) => b[s].toLowerCase() === 'k', enemy = (s) => s >= 0 && sideOf(b[s]) === foe;
  const worth = (s) => king(s) || v(s) > own || (v(s) >= 3 && !guarded(b, s, foe)), safe = !guarded(b, h.to, foe) || guarded(b, h.to, h.piece.color), a = hits(b, h.to).filter((x) => enemy(x[0]));
  if (h.taken && VAL[h.taken.type] >= 3 && !(prev?.capture && prev.to === h.to) && !guarded(b, h.to, foe)) return 'free';
  if (safe && a.filter((x) => worth(x[0])).length > 1) return 'fork';
  if (safe) for (const [p, q] of a) { if (!enemy(q)) continue; if (!king(p) && v(p) >= 3 && (king(q) || (v(q) === 9 && v(p) < 9))) return 'pin'; if ((king(p) || v(p) === 9) && v(q) >= 3 && !king(q) && v(q) > own - 3 && own < 9 && !guarded(b, q, foe)) return 'skewer'; }
  return i && moves[i - 1].drop >= 10 && !(h.capture && prev.to === h.to) ? 'punish' : '';
}
// ---- strength from accuracy ----
/** Accuracy that bots of each rating reach against an equal, measured by tools/accuracy.mjs. The measurement predates `lift` in brain.js, so the ratings here are the labels those bots carry now. */
const RATE = [150, 400, 650, 950, 1250, 1550, 1850, 2170, 2515, 2970];
const CURVE = { // smoothed, so that more accuracy never means a lower rating
  all: [71.6, 78.5, 82.3, 85.2, 88.2, 90.5, 92, 93.3, 95.7, 98.8], opening: [69.9, 77, 80.5, 83.5, 87, 90, 92.3, 93.9, 95.4, 97.2], tactics: [66, 78, 85.5, 89, 91, 92.3, 93.5, 95, 96.8, 99.5],
  strategy: [66, 75, 79, 83.5, 86, 87.5, 89, 91.2, 94.3, 98.7], endgame: [76.4, 85.5, 89.3, 92, 94.5, 96, 96.8, 97.4, 98.2, 99.3],
};
export function ratingOf(acc, area = 'all') { const c = CURVE[area], last = c.length - 1; if (acc == null) return null; if (acc <= c[0]) return Math.max(100, Math.round(RATE[0] - (c[0] - acc) * 12)); for (let i = 1; i <= last; i++) if (acc <= c[i]) return Math.round(RATE[i - 1] + ((acc - c[i - 1]) / (c[i] - c[i - 1])) * (RATE[i] - RATE[i - 1])); return RATE[last]; }
/** A whole game's rating, to the nearest 50. Too few moves say nothing. */
export const gameRating = (acc, n) => (acc == null || n < 10 ? null : Math.round(ratingOf(acc) / 50) * 50);
/** Fold one game into the player's running strength in each area. New areas start at the player's rating, so one short game cannot swing them far. Returns {area: [now, change, this game]}. */
export function learnSkills(skills, areas, start = 1000) { const out = {}; for (const a of AREAS) { const { acc, n } = areas[a]; if (acc == null || n < 4) continue; const x = ratingOf(acc, a), s = (skills[a] ||= { r: start, n: 0 }), old = Math.round(s.r); s.r += (x - s.r) * Math.max(0.12, 1 / (s.n + 4)); s.n++; out[a] = [Math.round(s.r), Math.round(s.r) - old, x]; } return out; }
// ---- the clock ----
/** tm: tenths of a second per move. */
export function timeUse(tm, moves, side) { if (!tm?.length) return null; const mine = moves.map((m, i) => ({ i, m, t: tm[i] })).filter((x) => (x.m.white ? 'w' : 'b') === side && x.t != null); if (mine.length < 3) return null; const slow = mine.reduce((a, x) => (x.t > a.t ? x : a)), slips = mine.filter((x) => ['mistake', 'miss', 'blunder'].includes(x.m.k)); return { avg: mine.reduce((a, x) => a + x.t, 0) / mine.length / 10, slow: slow.i, slowT: slow.t / 10, slips: slips.length, fast: slips.filter((x) => x.t < 30).length }; }
// ---- the coach ----
const turn = (i) => `move ${(i >> 1) + 1}`;
/** One or two plain sentences about the game. me: 'w', 'b' or null for two people on one device. */
export function coach({ g, moves, winner, reason, me, acc, nm }) {
  if (g.ply < 10) return 'That was a short one. A longer game will tell us more.';
  const worst = (c) => { let w = -1; moves.forEach((m, i) => { if ((!c || (m.white ? 'w' : 'b') === c) && m.drop >= 10 && m.before > 20 && (w < 0 || m.drop > moves[w].drop)) w = i; }); return w; };
  if (!me) { const w = worst(null); return w < 0 ? 'A careful game from both sides, with no big mistakes.' : `The game turned on ${turn(w)}, when ${nm(moves[w].white ? 'w' : 'b')} played ${g.history[w].san}.`; }
  const foe = me === 'w' ? 'b' : 'w', pct = moves.map((m) => ((m.white ? 'w' : 'b') === me ? m.after : 100 - m.after)), low = Math.min(...pct), high = Math.max(...pct), end = pct.at(-1), mine = worst(me), theirs = worst(foe);
  if (winner === me) {
    if (low < 25) return `You were in trouble around ${turn(pct.indexOf(low))}, and you still turned it around. Good fighting.`;
    if (reason === 'time' && end < 60) return 'You managed your clock better, and that won the game.';
    if (theirs >= 0) return `${nm(foe)} slipped on ${turn(theirs)} with ${g.history[theirs].san}, and you made it count.`;
    return acc >= 90 ? 'You stayed in control from start to finish. Very clean play.' : 'You built the win step by step, without needing a big mistake.';
  }
  if (winner === foe) {
    if (reason === 'time' && end > 45) return 'The board was fine. The clock is what beat you, so try to move a little sooner.';
    if (mine >= 0 && high > 78) return `You had a winning position. The turning point was ${turn(mine)}, ${g.history[mine].san}, so start there.`;
    if (mine >= 0) return `The move that hurt most was ${turn(mine)}, ${g.history[mine].san}. Let’s find a better one.`;
    return 'No single move lost this. Small steps added up, so look for the yellow marks.';
  }
  if (high > 80) return `You were close to winning around ${turn(pct.indexOf(high))}. Let’s see how it got away.`; if (low < 20) return 'You were worse and still saved half a point. That takes nerve.'; return 'An even fight, and a fair draw.';
}
