// Echo, the rival that evolves. Three things change after every game you play against it:
//  1. strength: it re-aims at your current level so that games stay close;
//  2. memory: it keeps score of every opening position it reached against you and returns to what worked;
//  3. style: it tries a small mutation of its attacking and mobility weights, and keeps it only if results hold up.
import { store, save } from './store.js';
import { bookMoves } from './openings.js';
const key = (fen) => fen.split(' ').slice(0, 4).join(' ');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const echoRating = (mine) => Math.round(clamp(mine + store.echo.offset, 200, 3150));
export function echoStyle() { return store.echo.trial || store.echo.genes; }

/** Opening move from memory, or null. Balances what has scored well against trying something new. */
export function echoBook(fen, ply, rating) {
  if (ply > 13 || rating < 350) return null;
  const mem = store.echo.book[key(fen)] || {}, opts = bookMoves(fen);
  for (const u of Object.keys(mem)) if (!opts.some((o) => o.uci === u)) opts.push({ uci: u, n: 1 });
  if (!opts.length) return null;
  const total = Object.values(mem).reduce((a, m) => a + m[0], 0) + 1, n0 = Math.max(...opts.map((o) => o.n));
  let best = null, bv = -1;
  for (const o of opts) { const [n, s] = mem[o.uci] || [0, 0]; const v = (s + 0.5 * 2) / (n + 2) + 0.35 * Math.sqrt(Math.log(total + 1) / (n + 1)) + 0.15 * Math.sqrt(o.n / n0) + Math.random() * 0.08; if (v > bv) { bv = v; best = o; } }
  const m = mem[best.uci]; if (m && m[0] >= 2 && m[1] / m[0] < 0.2 && !bookMoves(fen).length) return null;
  return best.uci;
}
/** Learn from a finished game. result: 1 Echo won, 0.5 draw, 0 Echo lost. */
export function echoLearn(game, color, result, opening) {
  const E = store.echo; E.games++; E[result === 1 ? 'won' : result ? 'drawn' : 'lost']++;
  game.history.forEach((h, i) => { if (i > 15 || h.piece.color !== color) return; const row = (E.book[key(game.fens[i])] ||= {}), m = (row[h.uci] ||= [0, 0]); m[0]++; m[1] += result; });
  const ks = Object.keys(E.book); if (ks.length > 1500) for (const k of ks.slice(0, ks.length - 1500)) delete E.book[k];
  const step = 60 / Math.sqrt(Math.min(E.games, 9)); E.offset = clamp(E.offset + (0.5 - result) * 2 * step, -400, 400);
  const notes = [result === 1 ? 'will ease off a little' : result ? 'holds its strength' : 'will play stronger'];
  if (E.trial) { if (result >= 0.5) { E.genes = E.trial; E.gen++; notes.push(`kept its new style (${styleWord(E.genes)})`); } else notes.push('dropped a style that failed'); E.trial = null; }
  if (result < 1) { const j = (v) => Math.round(clamp(v + (Math.random() * 2 - 1) * 35, 50, 190)); E.trial = { attack: j(E.genes.attack), mobility: j(E.genes.mobility) }; notes.push(`will try ${styleWord(E.trial)} next time`); }
  if (opening) notes.push(result === 0 ? `now trusts the ${opening} less` : result === 1 ? `will repeat the ${opening}` : `is unsure about the ${opening}`);
  E.log.unshift({ t: Date.now(), r: result, note: `Echo ${notes.join(', ')}.` }); E.log.length = Math.min(E.log.length, 20);
  save(); return E.log[0].note;
}
export const styleWord = (g) => (g.attack > 125 ? 'a sharper attack' : g.attack < 80 ? 'calmer king play' : g.mobility > 125 ? 'more active pieces' : g.mobility < 80 ? 'a tighter setup' : 'a balanced style');
