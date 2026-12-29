// Everything the app remembers, in one versioned record on this device.
import { NAME } from './name.js';
import { newRating } from './glicko.js';
import { renameOld } from './bots.js';
const KEY = 'tabiya.v1'; // the app's first name; never change it, or saved progress is lost
export const fresh = () => ({
  v: 1, name: 'You', look: 'you #f2a93b #ffffff', onboarded: false, start: 1000,
  ratings: {}, games: [], beaten: {}, live: null,
  puzzles: { rating: null, seen: [], solved: 0, tried: 0, streak: 0, bestStreak: 0, daily: {}, rush: {}, mistakes: [], level: 0 },
  path: { lv: {}, tests: {}, run: null }, skills: {}, lessons: {}, lines: {}, coords: 0, badges: {}, days: [],
  echo: { gen: 1, offset: 0, games: 0, won: 0, lost: 0, drawn: 0, book: {}, genes: { attack: 100, mobility: 100 }, trial: null, log: [] },
  set: { theme: 'auto', board: 'green', boardV: 2, pieces: 'carved', sound: true, volume: 0.7, haptics: true, coords: true, dots: true, autoQueen: false, premove: true, anim: 180, confirm: false, lowTime: true },
});
let S = fresh();
try {
  const raw = JSON.parse(localStorage.getItem(KEY));
  if (raw?.v === 1) { const f = fresh(); S = { ...f, ...raw, puzzles: { ...f.puzzles, ...raw.puzzles }, echo: { ...f.echo, ...raw.echo }, set: { ...f.set, ...raw.set } }; if (!raw.set?.boardV) { if (S.set.board === 'dusk') S.set.board = 'green'; S.set.boardV = 2; } for (const g of [...S.games, S.live]) if (g?.mode === 'bot') g.opp = renameOld(g.opp); } // the standard board was purple before 1.0.3
} catch { /* unreadable storage: start clean */ }
export const store = S;
let t, off = false;
export function save(now) {
  clearTimeout(t); if (off) return;
  const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); dispatchEvent(new Event('chess-saved')); } catch { if (S.games.length > 40) { S.games.length = 40; w(); } } };
  now ? w() : (t = setTimeout(w, 250));
}
addEventListener('pagehide', () => save(true));
/** Take in merged progress. The settings object keeps its identity because screens hold on to it. */
export function adopt(n) { const set = Object.assign(S.set, n.set), live = S.live; for (const k of Object.keys(S)) if (!(k in n)) delete S[k]; Object.assign(S, n, { set, live: n.live ?? (n.live === null ? null : live) }); }
export const rating = (pool) => (S.ratings[pool] ||= newRating(S.start));
export const puzzleRating = () => (S.puzzles.rating ||= newRating(S.start));
export const POOLS = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapid', classical: 'No clock', variants: 'Variants' };
export const topPool = () => { const e = Object.entries(S.ratings).filter(([, r]) => r.n); return e.length ? e.sort((a, b) => b[1].n - a[1].n)[0][0] : 'rapid'; };
export const exportData = () => JSON.stringify(S);
export function importData(text) { const d = JSON.parse(text); if (d?.v !== 1 || !d.set || !Array.isArray(d.games)) throw new Error(`That is not a ${NAME} backup.`); localStorage.setItem(KEY, JSON.stringify(d)); disarm(); location.reload(); }
export function wipe() { localStorage.removeItem(KEY); disarm(); location.hash = ''; location.reload(); }
function disarm() { off = true; clearTimeout(t); }
export function touchDay(d) { if (S.days.at(-1) !== d) { S.days.push(d); if (S.days.length > 500) S.days.shift(); save(); } }
/** Consecutive days of activity ending today or yesterday. */
export function dayStreak(today) {
  const set = new Set(S.days); let n = 0; const d = new Date(today + 'T12:00'); const k = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (!set.has(k())) d.setDate(d.getDate() - 1);
  while (set.has(k())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
