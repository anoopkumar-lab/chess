// Sorts candidate puzzles into the levels of the Puzzle Path. Each rule looks at the position, not only at the puzzle's label.
// usage: node tools/path.mjs tools/out/path-cand.json data/path.json
import fs from 'node:fs'; import { loadEngine, Game } from '../js/chess.js'; import { STAGES } from '../js/path-plan.js';
const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 1), [src, out] = process.argv.slice(2);
const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }, white = (c) => c === c.toUpperCase(), DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], LINE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Every pin `side` holds: {by, on, king} where a slider looks through one enemy piece at the king or a bigger piece. */
function pins(pos, side) {
  const r = []; pos.forEach((c, s) => { const t = c && c.toLowerCase(); if (!c || white(c) !== (side === 'w') || !'bqr'.includes(t)) return;
    for (const [df, dr] of [...(t !== 'r' ? DIAG : []), ...(t !== 'b' ? LINE : [])]) { let f = (s & 7) + df, k = (s >> 3) + dr, hit = -1; for (; f >= 0 && f < 8 && k >= 0 && k < 8; f += df, k += dr) { const q = k * 8 + f, x = pos[q]; if (!x) continue; if (white(x) === (side === 'w')) break; if (hit < 0) { hit = q; continue; } const a = pos[hit].toLowerCase(), b = x.toLowerCase(); if (a !== 'k' && V[b] > V[a] && (b === 'k' || V[b] > V[t])) r.push({ by: s, on: hit, king: b === 'k' }); break; } } }); return r;
}
/** Does the piece on s look at square q? */
function sees(pos, s, q) {
  const c = pos[s], t = c.toLowerCase(), df = (q & 7) - (s & 7), dr = (q >> 3) - (s >> 3), a = Math.abs(df), b = Math.abs(dr); if (s === q) return false;
  if (t === 'n') return a * b === 2; if (t === 'k') return a < 2 && b < 2; if (t === 'p') return a === 1 && dr === (white(c) ? 1 : -1); if (!((t !== 'r' && a === b) || (t !== 'b' && (!a || !b)))) return false;
  for (let i = 1, n = Math.max(a, b); i < n; i++) if (pos[s + (Math.sign(df) + 8 * Math.sign(dr)) * i]) return false; return true;
}
const has = (z, ...t) => t.some((x) => z.themes.includes(x));
function study(line) {
  const [id, fen, mv, r, th] = line.split('|'), moves = mv.split(' '), g = new Game(core, { fen: fen + ' 0 1' }); if (!g.move(moves[0])) return null;
  const z = { line, id, r: +r, themes: th.split(' '), solver: Math.floor(moves.length / 2), me: g.turn, inCheck: g.inCheck() }, before = g.position(); z.men = before.filter(Boolean).length; z.mePins = pins(before, z.me); z.caps = new Set(g.legal().filter((v) => before[v.to]).map((v) => v.to)).size;
  const sum = (w) => before.reduce((a, c) => a + (c && white(c) === w && c.toLowerCase() !== 'k' ? V[c.toLowerCase()] : 0), 0); z.balance = (sum(true) - sum(false)) * (z.me === 'w' ? 1 : -1);
  const h = g.move(moves[1]); if (!h) return null; z.piece = h.piece.type; z.take = h.taken?.type || ''; z.check = h.check; z.castle = !!h.castle; z.to = h.to; z.san = h.san; z.makes = pins(g.position(), z.me).filter((p) => p.by === h.to && !z.mePins.some((q) => q.on === p.on)); z.uses = z.mePins.some((p) => p.king && p.on !== h.to && p.by !== h.from && sees(before, p.on, h.to)) ? 'guard' : ''; if (z.mePins.some((p) => p.on === h.to)) z.uses = 'hit'; z.ep = h.piece.type === 'p' && !!h.taken && !before[h.to];
  z.checks = z.check ? 1 : 0; for (const m of moves.slice(2)) { const x = g.move(m); if (!x) return null; if (x.color ? x.color === z.me : g.turn !== z.me) z.checks += x.check ? 1 : 0; z.san = x.san; } z.end = g.status().reason || ''; return z;
}
const m1 = (p) => (z) => has(z, 'mateIn1') && z.piece === p && !has(z, 'doubleCheck', 'discoveredCheck', 'promotion', 'enPassant');
const RULE = {
  queenmate: m1('q'), rookmate: m1('r'), bishopmate: m1('b'), knightmate: m1('n'), pawnmate: (z) => has(z, 'mateIn1') && z.piece === 'p' && !has(z, 'promotion'),
  free: (z) => has(z, 'hangingPiece') && z.take && z.solver <= 2 && !z.inCheck && !has(z, 'mate'), choose: (z) => has(z, 'hangingPiece') && z.take && z.caps >= 3 && z.solver <= 2 && !z.inCheck && !has(z, 'mate'),
  escape: (z) => z.inCheck && z.solver <= 2 && !has(z, 'mate', 'equality'), defender: (z) => has(z, 'capturingDefender') && z.solver <= 2 && !z.inCheck && !has(z, 'mate'),
  knightfork: (z) => has(z, 'fork') && z.piece === 'n' && z.solver === 2 && !has(z, 'mate'), otherfork: (z) => has(z, 'fork') && 'qpbrk'.includes(z.piece) && z.solver === 2 && !has(z, 'mate', 'pin', 'skewer'),
  makepin: (z) => has(z, 'pin') && z.makes.length > 0 && !z.uses && z.solver <= 3 && !z.take && !has(z, 'mate'), usepin: (z) => has(z, 'pin') && z.uses && z.solver <= 3 && !has(z, 'mate', 'fork'), skewer: (z) => has(z, 'skewer') && z.solver <= 2 && 'qrb'.includes(z.piece) && !has(z, 'mate'),
  discovered: (z) => has(z, 'discoveredAttack') && z.solver === 2 && !has(z, 'mate', 'doubleCheck'), doublecheck: (z) => has(z, 'doubleCheck', 'discoveredCheck') && z.solver <= 2, trapped: (z) => has(z, 'trappedPiece') && z.solver === 2 && !has(z, 'mate'), backrow: (z) => has(z, 'backRankMate') && z.solver <= 2, inbetween: (z) => has(z, 'intermezzo') && z.solver <= 3 && !has(z, 'mate'),
  enpassant: (z) => z.ep && z.solver <= 3, castle: (z) => z.castle, newpiece: (z) => has(z, 'promotion') && !has(z, 'underPromotion') && z.solver <= 2 && z.piece === 'p', underpromo: (z) => has(z, 'underPromotion') && z.solver <= 3,
  perpetual: (z) => (has(z, 'equality') && z.balance < 0 && z.solver <= 3) || z.end === 'stalemate', calm: (z) => has(z, 'defensiveMove') && !z.inCheck && !z.check && !z.makes.length && z.solver <= 2 && !has(z, 'mate'), fightback: (z) => has(z, 'defensiveMove') && (z.check || z.makes.length > 0) && z.solver <= 3 && !has(z, 'mate'),
  smother: (z) => has(z, 'smotheredMate') && z.solver <= 2, corridor: (z) => has(z, 'arabianMate', 'anastasiaMate', 'hookMate') && z.solver <= 2, bishops: (z) => has(z, 'operaMate', 'bodenMate') && z.solver <= 2, pawnend: (z) => has(z, 'pawnEndgame') && z.solver <= 3, rookend: (z) => has(z, 'rookEndgame') && z.solver <= 3 && !has(z, 'mate'), queenend: (z) => has(z, 'queenEndgame') && z.solver <= 3 && !has(z, 'mate'),
  quick1: (z) => has(z, 'mateIn1') && z.men > 14, two: (z) => has(z, 'mateIn2') && !has(z, 'sacrifice'), giveup: (z) => has(z, 'mateIn2') && has(z, 'sacrifice'), overload: (z) => has(z, 'deflection', 'attraction') && z.solver === 2 && !has(z, 'mate'), three: (z) => has(z, 'mateIn3'),
};
const all = JSON.parse(fs.readFileSync(src, 'utf8')).map(study).filter(Boolean); console.log(all.length, 'studied', all.filter((z) => z.end === 'stalemate').length, 'end in stalemate');
const used = new Set(), res = {}, PER = 24, TEST = 4;
// Rare ideas choose first so that common ones cannot use up their puzzles.
const levels = STAGES.flatMap((s) => s.levels), pools = new Map(levels.map((l) => { if (!RULE[l.id]) throw new Error('no rule ' + l.id); return [l.id, all.filter((z) => z.r >= l.from && z.r <= l.to && RULE[l.id](z))]; }));
for (const l of [...levels].sort((a, b) => pools.get(a.id).length - pools.get(b.id).length)) {
  const n = PER + TEST, pool = pools.get(l.id).filter((z) => !used.has(z.id)), pick = []; // take evenly across the rating range, best liked first
  for (let i = 0; i < n && pool.length; i++) { const want = l.from + ((l.to - l.from) * i) / (n - 1); let bi = 0, bd = 1e9; pool.forEach((z, k) => { const d = Math.max(0, Math.abs(z.r - want) - 12) + k / 1e4; if (d < bd) { bd = d; bi = k; } }); pick.push(pool.splice(bi, 1)[0]); }
  pick.sort((a, b) => a.r - b.r); pick.forEach((z) => used.add(z.id)); const test = [6, 12, 18, 24].filter((i) => pick.length > 20 && i < pick.length).map((i) => pick[i]); res[l.id] = { p: pick.filter((z) => !test.includes(z)).map((z) => z.line), t: test.map((z) => z.line) };
}
for (const l of levels) { const p = res[l.id].p.map((x) => +x.split('|')[3]); console.log(l.id.padEnd(12), String(pools.get(l.id).length).padStart(5), p.length, res[l.id].t.length, p[0], p[p.length >> 1], p.at(-1)); }
fs.writeFileSync(out, JSON.stringify(Object.fromEntries(levels.map((l) => [l.id, res[l.id]])))); console.log(fs.statSync(out).size, 'bytes');
